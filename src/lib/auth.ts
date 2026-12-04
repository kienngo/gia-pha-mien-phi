import { cookies } from "next/headers";
import { createHmac, timingSafeEqual } from "crypto";

const COOKIE = "giapha_admin";

function tokenFor(password: string) {
  return createHmac("sha256", password).update("gia-pha-admin-v1").digest("hex");
}

export function isPasswordConfigured() {
  return Boolean(process.env.ADMIN_PASSWORD);
}

export function checkPassword(input: string) {
  const real = process.env.ADMIN_PASSWORD;
  if (!real) return false;
  const a = Buffer.from(tokenFor(input));
  const b = Buffer.from(tokenFor(real));
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function isAdmin() {
  const real = process.env.ADMIN_PASSWORD;
  if (!real) return false;
  const store = await cookies();
  const value = store.get(COOKIE)?.value;
  return value === tokenFor(real);
}

export async function setAdminCookie() {
  const store = await cookies();
  store.set(COOKIE, tokenFor(process.env.ADMIN_PASSWORD!), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30, // 30 ngày
  });
}

export async function clearAdminCookie() {
  const store = await cookies();
  store.delete(COOKIE);
}

export async function requireAdmin() {
  if (!(await isAdmin())) throw new Error("Bạn cần đăng nhập quản trị để thực hiện thao tác này.");
}
