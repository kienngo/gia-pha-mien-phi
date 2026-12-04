import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";

// Mỗi gia phả (ví dụ: "Họ Nguyễn - Làng Đông Ngạc")
export const trees = sqliteTable("trees", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  createdAt: integer("created_at").notNull(),
});

// Mỗi người trong gia phả
export const people = sqliteTable("people", {
  id: text("id").primaryKey(),
  treeId: text("tree_id").notNull(),
  fullName: text("full_name").notNull(),
  gender: text("gender").notNull(), // "male" | "female"
  birthYear: text("birth_year"),
  deathYear: text("death_year"),
  // Người này là con của ai (người trong dòng họ). Để trống = Thủy tổ.
  parentId: text("parent_id"),
  // Người này là vợ/chồng của ai (người từ dòng họ khác về).
  spouseOfId: text("spouse_of_id"),
  notes: text("notes"),
  createdAt: integer("created_at").notNull(),
});

export type Tree = typeof trees.$inferSelect;
export type Person = typeof people.$inferSelect;
