"use client";

import { useState } from "react";

// Khung chứa phả đồ: cuộn ngang/dọc + phóng to/thu nhỏ (hữu ích trên điện thoại)
export default function ZoomBox({ children }: { children: React.ReactNode }) {
  const [zoom, setZoom] = useState(1);
  const step = (d: number) => setZoom((z) => Math.min(1.6, Math.max(0.4, +(z + d).toFixed(2))));
  return (
    <div className="zoombox">
      <div className="zoom-controls">
        <button type="button" onClick={() => step(-0.1)} aria-label="Thu nhỏ">−</button>
        <span>{Math.round(zoom * 100)}%</span>
        <button type="button" onClick={() => step(0.1)} aria-label="Phóng to">+</button>
        <button type="button" onClick={() => setZoom(1)}>Mặc định</button>
        <button type="button" onClick={() => window.print()}>In / Lưu PDF</button>
      </div>
      <div className="zoom-viewport">
        <div className="zoom-inner" style={{ zoom }}>{children}</div>
      </div>
    </div>
  );
}
