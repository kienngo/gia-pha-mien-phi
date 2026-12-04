import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { isAdmin } from "@/lib/auth";
import { logout } from "@/lib/actions";

const siteName = process.env.NEXT_PUBLIC_SITE_NAME || "Gia Phả Dòng Họ";

export const metadata: Metadata = {
  title: siteName,
  description: "Gia phả trực tuyến miễn phí – lưu giữ cội nguồn dòng họ",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const admin = await isAdmin();
  return (
    <html lang="vi">
      <body>
        <header className="topbar">
          <Link href="/" className="brand">
            <span className="brand-mark">譜</span>
            {siteName}
          </Link>
          <nav>
            {admin ? (
              <form action={logout}>
                <span className="badge">Đang ở chế độ quản trị</span>
                <button className="btn btn-ghost" type="submit">Đăng xuất</button>
              </form>
            ) : (
              <Link className="btn btn-ghost" href="/login">Quản trị</Link>
            )}
          </nav>
        </header>
        <main className="container">{children}</main>
        <footer className="footer">Gia phả trực tuyến miễn phí · Next.js + Turso + Vercel</footer>
      </body>
    </html>
  );
}
