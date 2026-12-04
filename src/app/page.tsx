import Link from "next/link";
import { desc } from "drizzle-orm";
import { db, ensureSchema, isDbConfigured } from "@/db";
import { trees, people } from "@/db/schema";
import { isAdmin, isPasswordConfigured } from "@/lib/auth";
import { createTree } from "@/lib/actions";
import SetupNotice from "@/components/SetupNotice";

export const dynamic = "force-dynamic";

export default async function Home() {
  if (!isDbConfigured) return <SetupNotice />;
  await ensureSchema();

  const [admin, list, all] = await Promise.all([
    isAdmin(),
    db.select().from(trees).orderBy(desc(trees.createdAt)),
    db.select({ treeId: people.treeId }).from(people),
  ]);
  const count = new Map<string, number>();
  for (const p of all) count.set(p.treeId, (count.get(p.treeId) || 0) + 1);

  return (
    <>
      <section className="hero">
        <h1>Gia phả dòng họ</h1>
        <p>Lưu giữ cội nguồn, kết nối các thế hệ. Chọn một gia phả để xem phả đồ.</p>
      </section>

      {!isPasswordConfigured() && (
        <div className="alert">
          Chưa đặt mật khẩu quản trị. Hãy thêm biến môi trường <code>ADMIN_PASSWORD</code> trên Vercel
          rồi Redeploy để có thể thêm và sửa dữ liệu.
        </div>
      )}

      <div className="grid">
        {list.map((t) => (
          <Link key={t.id} href={`/tree/${t.id}`} className="card tree-card">
            <h3>{t.name}</h3>
            {t.description && <p className="muted">{t.description}</p>}
            <span className="pill">{count.get(t.id) || 0} người</span>
          </Link>
        ))}
        {list.length === 0 && (
          <div className="card empty">
            Chưa có gia phả nào.{" "}
            {admin ? "Hãy tạo gia phả đầu tiên ở bên dưới." : "Đăng nhập quản trị để tạo gia phả."}
          </div>
        )}
      </div>

      {admin && (
        <section className="card form-card">
          <h2>Tạo gia phả mới</h2>
          <form action={createTree} className="form">
            <label>
              Tên gia phả <span className="req">*</span>
              <input name="name" required placeholder="Ví dụ: Họ Nguyễn – Làng Đông Ngạc" />
            </label>
            <label>
              Giới thiệu ngắn
              <textarea name="description" rows={2} placeholder="Nguồn gốc, quê quán, nhà thờ họ..." />
            </label>
            <button className="btn btn-primary" type="submit">Tạo gia phả</button>
          </form>
        </section>
      )}
    </>
  );
}
