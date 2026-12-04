"use client";

import { useState } from "react";

type Option = { id: string; label: string };

type Props = {
  action: (form: FormData) => Promise<void>;
  treeId: string;
  options: Option[]; // những người có thể chọn làm cha/mẹ hoặc vợ/chồng
  submitLabel: string;
  initial?: {
    personId: string;
    fullName: string;
    gender: string;
    birthYear: string | null;
    deathYear: string | null;
    notes: string | null;
    parentId: string | null;
    spouseOfId: string | null;
  };
};

export default function PersonForm({ action, treeId, options, submitLabel, initial }: Props) {
  const initialRelation = initial
    ? initial.spouseOfId
      ? "spouse"
      : initial.parentId
        ? "child"
        : "root"
    : options.length === 0
      ? "root"
      : "child";
  const [relation, setRelation] = useState(initialRelation);
  const selectable = options.filter((o) => o.id !== initial?.personId);

  return (
    <form action={action} className="form">
      <input type="hidden" name="treeId" value={treeId} />
      {initial && <input type="hidden" name="personId" value={initial.personId} />}

      <label>
        Họ và tên <span className="req">*</span>
        <input name="fullName" required defaultValue={initial?.fullName} placeholder="Nguyễn Văn A" />
      </label>

      <div className="row">
        <label>
          Giới tính
          <select name="gender" defaultValue={initial?.gender || "male"}>
            <option value="male">Nam</option>
            <option value="female">Nữ</option>
          </select>
        </label>
        <label>
          Năm sinh
          <input name="birthYear" inputMode="numeric" defaultValue={initial?.birthYear || ""} placeholder="1950" />
        </label>
        <label>
          Năm mất
          <input name="deathYear" inputMode="numeric" defaultValue={initial?.deathYear || ""} placeholder="Để trống nếu còn sống" />
        </label>
      </div>

      <label>
        Quan hệ trong gia phả
        <select name="relation" value={relation} onChange={(e) => setRelation(e.target.value)}>
          <option value="root">Thủy tổ (người đứng đầu, đời thứ nhất)</option>
          <option value="child" disabled={selectable.length === 0}>Là con của…</option>
          <option value="spouse" disabled={selectable.length === 0}>Là vợ / chồng của…</option>
        </select>
      </label>

      {relation !== "root" && (
        <label>
          {relation === "child" ? "Con của" : "Vợ / chồng của"} <span className="req">*</span>
          <select
            key={relation}
            name="relatedId"
            required
            defaultValue={(relation === "child" ? initial?.parentId : initial?.spouseOfId) || ""}
          >
            <option value="" disabled>
              — Chọn người —
            </option>
            {selectable.map((o) => (
              <option key={o.id} value={o.id}>
                {o.label}
              </option>
            ))}
          </select>
        </label>
      )}

      <label>
        Ghi chú
        <textarea name="notes" rows={2} defaultValue={initial?.notes || ""} placeholder="Tên tự, chức tước, nơi an táng, ngày giỗ..." />
      </label>

      <button className="btn btn-primary" type="submit">{submitLabel}</button>
    </form>
  );
}
