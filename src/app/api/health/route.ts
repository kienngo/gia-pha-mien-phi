import { dbUrl, dbToken } from "@/db";

export const dynamic = "force-dynamic";

// Trang kiểm tra kết nối Turso. KHÔNG bao giờ trả về token, chỉ trả về "hình dạng" của nó
// và thông báo lỗi do chính Turso gửi về, để biết cấu hình sai ở đâu.
export async function GET() {
  const token = dbToken || "";
  const info: Record<string, unknown> = {
    urlConfigured: Boolean(dbUrl),
    urlScheme: dbUrl ? dbUrl.split("://")[0] : null,
    dbHost: null,
    token: {
      present: token.length > 0,
      length: token.length,
      startsWithEyJ: token.startsWith("eyJ"),
      dotCount: (token.match(/\./g) || []).length,
      hasWhitespaceOrQuotes: /[\s"']/.test(token),
    },
  };

  if (!dbUrl) return Response.json({ ok: false, reason: "Thiếu TURSO_DATABASE_URL", ...info });

  let httpUrl: string;
  try {
    const u = new URL(dbUrl.replace(/^libsql:/, "https:"));
    info.dbHost = u.host;
    httpUrl = `https://${u.host}/v2/pipeline`;
  } catch {
    return Response.json({ ok: false, reason: "TURSO_DATABASE_URL không đúng định dạng", ...info });
  }

  try {
    const res = await fetch(httpUrl, {
      method: "POST",
      headers: { "content-type": "application/json", ...(token ? { authorization: `Bearer ${token}` } : {}) },
      body: JSON.stringify({ requests: [{ type: "execute", stmt: { sql: "select 1" } }, { type: "close" }] }),
      cache: "no-store",
    });
    const body = (await res.text()).slice(0, 300);
    return Response.json({ ok: res.ok, tursoStatus: res.status, tursoMessage: res.ok ? "Kết nối thành công" : body, ...info });
  } catch (e) {
    return Response.json({ ok: false, reason: "Không gọi được tới Turso: " + String(e).slice(0, 200), ...info });
  }
}
