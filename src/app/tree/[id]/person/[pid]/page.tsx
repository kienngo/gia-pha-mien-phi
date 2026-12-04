import Link from "next/link";
import { notFound } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { db, ensureSchema } from "@/db";
import { people } from "@/db/schema";
import { isAdmin } from "@/lib/auth";
import { updatePerson, deletePerson } from "@/lib/actions";
import { lifeSpan, personLabel } from "@/lib/tree";
import PersonForm from "@/components/PersonForm";

export const dynamic = "force-dynamic";

export default async function PersonPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string; pid: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  await ensureSchema();
  const { id, pid } = await params;
  const { error } = await searchParams;

  const list = await db.select().from(people).where(eq(people.treeId, id));
  const p = list.find((x) => x.id === pid);
  if (!p) notFound();
  const admin = await isAdmin();

  const byId = new Map(list.map((x) => [x.id, x]));
  const parent = p.parentId ? byId.get(p.parentId) : undefined;
  const spouseOf = p.spouseOfId ? byId.get(p.spouseOfId) : undefined;
  const spouses = list.filter((x) => x.spouseOfId === p.id);
  const children = list.filter((x) => x.parentId === p.id);

  const options = list
    .filter((x) => !x.spouseOfId)
    .sort((a, b) => a.fullName.localeCompare(b.fullName, "vi"))
    .map((x) => ({ id: x.id, label: personLabel(x) }));

  const link = (x: typeof p) => (
    <Link key={x.id} href={`/tree/${id}/person/${x.id}`}>{x.fullName}</Link>
  );

  return (
    <>
      <Link href={`/tree/${id}`} className="back">← Về phả đồ</Link>
      <section className="card">
        <h1>{p.fullName}</h1>
        <dl className="info">
          <dt>Giới tính</dt><dd>{p.gender === "female" ? "Nữ" : "Nam"}</dd>
          {lifeSpan(p) && (<><dt>Năm sinh – mất</dt><dd>{lifeSpan(p)}</dd></>)}
          {parent && (<><dt>Con của</dt><dd>{link(parent)}</dd></>)}
          {spouseOf && (<><dt>Vợ/chồng của</dt><dd>{link(spouseOf)}</dd></>)}
          {spouses.length > 0 && (<><dt>Vợ/chồng</dt><dd>{spouses.map((s, i) => <span key={s.id}>{i > 0 && ", "}{link(s)}</span>)}</dd></>)}
          {children.length > 0 && (<><dt>Các con</dt><dd>{children.map((c, i) => <span key={c.id}>{i > 0 && ", "}{link(c)}</span>)}</dd></>)}
          {p.notes && (<><dt>Ghi chú</dt><dd className="pre">{p.notes}</dd></>)}
        </dl>
      </section>

      {admin && (
        <section className="card form-card">
          <h2>Sửa thông tin</h2>
          <PersonForm
            action={updatePerson}
            treeId={id}
            options={options}
            submitLabel="Lưu thay đổi"
            initial={{
              personId: p.id,
              fullName: p.fullName,
              gender: p.gender,
              birthYear: p.birthYear,
              deathYear: p.deathYear,
              notes: p.notes,
              parentId: p.parentId,
              spouseOfId: p.spouseOfId,
            }}
          />
        </section>
      )}

      {admin && (
        <details className="danger-zone" open={error === "haslinks"}>
          <summary>Xóa người này</summary>
          {error === "haslinks" ? (
            <div className="alert">Không thể xóa vì người này còn con hoặc vợ/chồng trong gia phả. Hãy xóa hoặc chuyển những người đó trước.</div>
          ) : (
            <form action={deletePerson}>
              <input type="hidden" name="treeId" value={id} />
              <input type="hidden" name="personId" value={p.id} />
              <p>Xóa vĩnh viễn {p.fullName} khỏi gia phả, không thể khôi phục.</p>
              <button className="btn btn-danger" type="submit">Xóa vĩnh viễn</button>
            </form>
          )}
        </details>
      )}
    </>
  );
}
