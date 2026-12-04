import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db, ensureSchema, isDbConfigured } from "@/db";
import { trees, people } from "@/db/schema";
import { isAdmin } from "@/lib/auth";
import { addPerson, deleteTree } from "@/lib/actions";
import { buildTree, personLabel } from "@/lib/tree";
import FamilyTree from "@/components/FamilyTree";
import PersonForm from "@/components/PersonForm";
import ZoomBox from "@/components/ZoomBox";
import SetupNotice from "@/components/SetupNotice";

export const dynamic = "force-dynamic";

export default async function TreePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ added?: string }>;
}) {
  if (!isDbConfigured) return <SetupNotice />;
  await ensureSchema();
  const { id } = await params;
  const { added } = await searchParams;

  const [tree] = await db.select().from(trees).where(eq(trees.id, id));
  if (!tree) notFound();

  const [admin, list] = await Promise.all([
    isAdmin(),
    db.select().from(people).where(eq(people.treeId, id)),
  ]);
  const roots = buildTree(list);
  const generations = Math.max(0, ...flattenGenerations(roots));
  // Chỉ người trong dòng họ (không phải vợ/chồng) mới có thể làm cha/mẹ hoặc được chọn làm vợ/chồng
  const options = list
    .filter((p) => !p.spouseOfId)
    .sort((a, b) => a.fullName.localeCompare(b.fullName, "vi"))
    .map((p) => ({ id: p.id, label: personLabel(p) }));

  return (
    <>
      <div className="page-head">
        <div>
          <Link href="/" className="back">← Tất cả gia phả</Link>
          <h1>{tree.name}</h1>
          {tree.description && <p className="muted">{tree.description}</p>}
          <p className="stats">
            <span className="pill">{list.length} người</span>
            <span className="pill">{generations} đời</span>
          </p>
        </div>
      </div>

      {added && <div className="alert ok">Đã thêm người vào gia phả.</div>}

      <section className="card">
        <h2>Phả đồ</h2>
        {list.length === 0 ? (
          <p className="muted">
            Gia phả chưa có ai. {admin ? "Hãy thêm Thủy tổ (người đời thứ nhất) ở bên dưới." : "Người quản trị cần đăng nhập để thêm dữ liệu."}
          </p>
        ) : (
          <ZoomBox>
            <FamilyTree roots={roots} treeId={id} />
          </ZoomBox>
        )}
        <p className="legend">
          <span className="dot male" /> Nam <span className="dot female" /> Nữ <span className="dot spouse" /> Vợ/chồng (dâu, rể) · Bấm vào một người để xem chi tiết
        </p>
      </section>

      {admin && (
        <section className="card form-card">
          <h2>Thêm người vào gia phả</h2>
          <PersonForm action={addPerson} treeId={id} options={options} submitLabel="Thêm vào gia phả" />
        </section>
      )}

      {admin && (
        <details className="danger-zone">
          <summary>Xóa gia phả này</summary>
          <form action={deleteTree}>
            <input type="hidden" name="treeId" value={id} />
            <p>Thao tác này xóa vĩnh viễn gia phả và toàn bộ {list.length} người trong đó, không thể khôi phục.</p>
            <button className="btn btn-danger" type="submit">Tôi hiểu, xóa vĩnh viễn</button>
          </form>
        </details>
      )}
    </>
  );
}

function flattenGenerations(nodes: ReturnType<typeof buildTree>): number[] {
  return nodes.flatMap((n) => [n.generation, ...flattenGenerations(n.children)]);
}
