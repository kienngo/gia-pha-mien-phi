import type { Person } from "@/db/schema";

export type TreeNode = {
  person: Person;
  spouses: Person[];
  children: TreeNode[];
  generation: number;
};

function byBirth(a: Person, b: Person) {
  const ya = parseInt(a.birthYear || "", 10);
  const yb = parseInt(b.birthYear || "", 10);
  if (!isNaN(ya) && !isNaN(yb) && ya !== yb) return ya - yb;
  return a.createdAt - b.createdAt;
}

// Dựng cây từ danh sách phẳng. Có chặn vòng lặp để dữ liệu nhập sai không làm treo trang.
export function buildTree(list: Person[]): TreeNode[] {
  const childrenOf = new Map<string, Person[]>();
  const spousesOf = new Map<string, Person[]>();
  const ids = new Set(list.map((p) => p.id));

  for (const p of list) {
    if (p.spouseOfId && ids.has(p.spouseOfId)) {
      spousesOf.set(p.spouseOfId, [...(spousesOf.get(p.spouseOfId) || []), p]);
    } else if (p.parentId && ids.has(p.parentId)) {
      childrenOf.set(p.parentId, [...(childrenOf.get(p.parentId) || []), p]);
    }
  }

  const visited = new Set<string>();
  function make(p: Person, generation: number): TreeNode {
    visited.add(p.id);
    const kids = (childrenOf.get(p.id) || []).filter((c) => !visited.has(c.id)).sort(byBirth);
    return {
      person: p,
      spouses: (spousesOf.get(p.id) || []).sort(byBirth),
      generation,
      children: kids.map((c) => make(c, generation + 1)),
    };
  }

  // Gốc = người không phải vợ/chồng và không có cha/mẹ hợp lệ trong gia phả
  const roots = list
    .filter(
      (p) =>
        !(p.spouseOfId && ids.has(p.spouseOfId)) && !(p.parentId && ids.has(p.parentId))
    )
    .sort(byBirth);

  return roots.map((r) => make(r, 1));
}

export function lifeSpan(p: Person) {
  if (!p.birthYear && !p.deathYear) return "";
  return `${p.birthYear || "?"} – ${p.deathYear || (p.birthYear ? "nay" : "?")}`;
}

// Nhãn hiển thị trong ô chọn "Con của / Vợ chồng của"
export function personLabel(p: Person) {
  const span = lifeSpan(p);
  return span ? `${p.fullName} (${span})` : p.fullName;
}
