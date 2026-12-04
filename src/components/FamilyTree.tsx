import Link from "next/link";
import type { Person } from "@/db/schema";
import { lifeSpan, type TreeNode } from "@/lib/tree";

function PersonCard({ p, treeId, isSpouse, generation }: { p: Person; treeId: string; isSpouse?: boolean; generation?: number }) {
  return (
    <Link
      href={`/tree/${treeId}/person/${p.id}`}
      className={`person ${p.gender === "female" ? "female" : "male"} ${isSpouse ? "spouse" : ""} ${p.deathYear ? "deceased" : ""}`}
      title={p.notes || p.fullName}
    >
      {generation && <span className="gen">Đời {generation}</span>}
      {isSpouse && <span className="gen">{p.gender === "female" ? "Vợ" : "Chồng"}</span>}
      <strong>{p.fullName}</strong>
      <small>{lifeSpan(p)}</small>
    </Link>
  );
}

function Node({ node, treeId }: { node: TreeNode; treeId: string }) {
  return (
    <li>
      <div className="couple">
        <PersonCard p={node.person} treeId={treeId} generation={node.generation} />
        {node.spouses.map((s) => (
          <PersonCard key={s.id} p={s} treeId={treeId} isSpouse />
        ))}
      </div>
      {node.children.length > 0 && (
        <ul>
          {node.children.map((c) => (
            <Node key={c.person.id} node={c} treeId={treeId} />
          ))}
        </ul>
      )}
    </li>
  );
}

export default function FamilyTree({ roots, treeId }: { roots: TreeNode[]; treeId: string }) {
  return (
    <div className="tree">
      <ul>
        {roots.map((r) => (
          <Node key={r.person.id} node={r} treeId={treeId} />
        ))}
      </ul>
    </div>
  );
}
