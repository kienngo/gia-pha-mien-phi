import { createClient, type Client } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import * as schema from "./schema";

// Trên Vercel: dùng Turso (TURSO_DATABASE_URL + TURSO_AUTH_TOKEN).
// Chạy thử trên máy: nếu không có biến môi trường thì dùng file local.db.
// Bỏ dấu cách, ngoặc kép và chữ "Bearer " nếu người dùng lỡ dán thừa.
export function cleanEnv(v?: string) {
  const s = (v || "").trim().replace(/^Bearer\s+/i, "").replace(/^["']+|["']+$/g, "").trim();
  return s || undefined;
}

export const dbUrl = cleanEnv(process.env.TURSO_DATABASE_URL);
export const dbToken = cleanEnv(process.env.TURSO_AUTH_TOKEN);
const url = dbUrl || "file:local.db";
const authToken = dbToken;

export const isDbConfigured = Boolean(dbUrl) || !process.env.VERCEL;

const globalForDb = globalThis as unknown as { libsql?: Client; schemaReady?: Promise<void> };

const client = globalForDb.libsql ?? createClient({ url, authToken });
globalForDb.libsql = client;

export const db = drizzle(client, { schema });

// Tự tạo bảng ở lần chạy đầu tiên -> người dùng không cần chạy lệnh migrate nào.
export function ensureSchema(): Promise<void> {
  if (!globalForDb.schemaReady) {
    globalForDb.schemaReady = client
      .batch(
        [
          `CREATE TABLE IF NOT EXISTS trees (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            description TEXT,
            created_at INTEGER NOT NULL
          )`,
          `CREATE TABLE IF NOT EXISTS people (
            id TEXT PRIMARY KEY,
            tree_id TEXT NOT NULL,
            full_name TEXT NOT NULL,
            gender TEXT NOT NULL,
            birth_year TEXT,
            death_year TEXT,
            parent_id TEXT,
            spouse_of_id TEXT,
            notes TEXT,
            created_at INTEGER NOT NULL
          )`,
          `CREATE INDEX IF NOT EXISTS idx_people_tree ON people(tree_id)`,
        ],
        "write"
      )
      .then(() => undefined)
      .catch((err) => {
        globalForDb.schemaReady = undefined; // cho phép thử lại ở request sau
        throw err;
      });
  }
  return globalForDb.schemaReady;
}
