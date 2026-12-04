export default function SetupNotice() {
  return (
    <div className="card setup">
      <h1>Website chưa được kết nối cơ sở dữ liệu</h1>
      <p>Bạn cần thêm các biến môi trường sau trong Vercel (Settings → Environment Variables), sau đó bấm Redeploy:</p>
      <ul>
        <li><code>TURSO_DATABASE_URL</code> – địa chỉ database, dạng <code>libsql://ten-db-xxx.turso.io</code></li>
        <li><code>TURSO_AUTH_TOKEN</code> – token truy cập database</li>
        <li><code>ADMIN_PASSWORD</code> – mật khẩu để thêm/sửa gia phả</li>
      </ul>
    </div>
  );
}
