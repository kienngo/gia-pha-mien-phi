import { login } from "@/lib/actions";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; next?: string }>;
}) {
  const { error, next } = await searchParams;
  return (
    <section className="card form-card narrow">
      <h2>Đăng nhập quản trị</h2>
      <p className="muted">Chỉ người giữ mật khẩu mới thêm, sửa, xóa được dữ liệu. Ai cũng xem được phả đồ.</p>
      {error === "wrong" && <div className="alert">Mật khẩu không đúng.</div>}
      {error === "nopass" && (
        <div className="alert">Website chưa đặt mật khẩu. Thêm biến <code>ADMIN_PASSWORD</code> trên Vercel rồi Redeploy.</div>
      )}
      <form action={login} className="form">
        <input type="hidden" name="next" value={next || "/"} />
        <label>
          Mật khẩu
          <input type="password" name="password" required autoFocus />
        </label>
        <button className="btn btn-primary" type="submit">Đăng nhập</button>
      </form>
    </section>
  );
}
