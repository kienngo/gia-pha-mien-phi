"use client";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="card setup">
      <h1>Có lỗi xảy ra</h1>
      <p>Website chưa kết nối được cơ sở dữ liệu, hoặc thao tác vừa rồi không hợp lệ. Hãy kiểm tra lại:</p>
      <ul>
        <li><code>TURSO_DATABASE_URL</code> phải bắt đầu bằng <code>libsql://</code></li>
        <li><code>TURSO_AUTH_TOKEN</code> phải là token của đúng database đó và có quyền ghi (read-write)</li>
        <li>Sau khi sửa biến môi trường trên Vercel, cần bấm <b>Redeploy</b> thì mới có hiệu lực</li>
      </ul>
      <button className="btn btn-primary" onClick={() => reset()}>Thử lại</button>
    </div>
  );
}
