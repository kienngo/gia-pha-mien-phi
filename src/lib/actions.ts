"use server";

import { randomUUID } from "crypto";
import { eq, and, or } from "drizzle-orm";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db, ensureSchema } from "@/db";
import { trees, people } from "@/db/schema";
import { checkPassword, setAdminCookie, clearAdminCookie, requireAdmin, isPasswordConfigured } from "./auth";

function str(form: FormData, key: string) {
  const v = form.get(key);
  return typeof v === "string" ? v.trim() : "";
}

// ---------- Đăng nhập ----------
export async function login(form: FormData) {
  const next = str(form, "next") || "/";
  if (!isPasswordConfigured()) redirect("/login?error=nopass");
  if (!checkPassword(str(form, "password"))) redirect(`/login?error=wrong&next=${encodeURIComponent(next)}`);
  await setAdminCookie();
  redirect(next.startsWith("/") ? next : "/");
}

export async function logout() {
  await clearAdminCookie();
  redirect("/");
}

// ---------- Gia phả ----------
export async function createTree(form: FormData) {
  await requireAdmin();
  await ensureSchema();
  const name = str(form, "name");
  if (!name) throw new Error("Vui lòng nhập tên gia phả.");
  const id = randomUUID();
  await db.insert(trees).values({
    id,
    name,
    description: str(form, "description") || null,
    createdAt: Date.now(),
  });
  revalidatePath("/");
  redirect(`/tree/${id}`);
}

export async function deleteTree(form: FormData) {
  await requireAdmin();
  await ensureSchema();
  const id = str(form, "treeId");
  await db.delete(people).where(eq(people.treeId, id));
  await db.delete(trees).where(eq(trees.id, id));
  revalidatePath("/");
  redirect("/");
}

// ---------- Người trong gia phả ----------
// relation: "root" (thủy tổ) | "child" (con của) | "spouse" (vợ/chồng của)
function readPerson(form: FormData) {
  const relation = str(form, "relation");
  const relatedId = str(form, "relatedId");
  const fullName = str(form, "fullName");
  if (!fullName) throw new Error("Vui lòng nhập họ tên.");
  if ((relation === "child" || relation === "spouse") && !relatedId) {
    throw new Error("Vui lòng chọn người liên quan.");
  }
  return {
    fullName,
    gender: str(form, "gender") === "female" ? "female" : "male",
    birthYear: str(form, "birthYear") || null,
    deathYear: str(form, "deathYear") || null,
    notes: str(form, "notes") || null,
    parentId: relation === "child" ? relatedId : null,
    spouseOfId: relation === "spouse" ? relatedId : null,
  };
}

export async function addPerson(form: FormData) {
  await requireAdmin();
  await ensureSchema();
  const treeId = str(form, "treeId");
  const data = readPerson(form);
  await db.insert(people).values({ id: randomUUID(), treeId, createdAt: Date.now(), ...data });
  revalidatePath(`/tree/${treeId}`);
  redirect(`/tree/${treeId}?added=1`);
}

export async function updatePerson(form: FormData) {
  await requireAdmin();
  await ensureSchema();
  const treeId = str(form, "treeId");
  const id = str(form, "personId");
  const data = readPerson(form);
  if (data.parentId === id || data.spouseOfId === id) throw new Error("Không thể liên kết một người với chính họ.");
  await db.update(people).set(data).where(and(eq(people.id, id), eq(people.treeId, treeId)));
  revalidatePath(`/tree/${treeId}`);
  redirect(`/tree/${treeId}`);
}

export async function deletePerson(form: FormData) {
  await requireAdmin();
  await ensureSchema();
  const treeId = str(form, "treeId");
  const id = str(form, "personId");
  const linked = await db
    .select({ id: people.id })
    .from(people)
    .where(or(eq(people.parentId, id), eq(people.spouseOfId, id)))
    .limit(1);
  if (linked.length > 0) {
    redirect(`/tree/${treeId}/person/${id}?error=haslinks`);
  }
  await db.delete(people).where(and(eq(people.id, id), eq(people.treeId, treeId)));
  revalidatePath(`/tree/${treeId}`);
  redirect(`/tree/${treeId}`);
}
