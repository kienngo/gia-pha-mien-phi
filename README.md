# Gia Phả Miễn Phí

Website gia phả dòng họ, **miễn phí 100%**, tự lập trong khoảng 15 phút và không cần biết lập trình.

- Tạo một hoặc nhiều gia phả (họ nội, họ ngoại...)
- Thêm người: Thủy tổ, con cháu, vợ/chồng; ghi năm sinh, năm mất, ghi chú
- Phả đồ (sơ đồ cây) tự vẽ, chia theo đời, phóng to/thu nhỏ, in hoặc lưu PDF
- Ai có link cũng xem được. Muốn thêm/sửa phải có mật khẩu quản trị.

Công nghệ: Next.js · Turso (cơ sở dữ liệu) · Vercel (hosting). Cả ba đều có gói miễn phí.

## Cài đặt nhanh (1 cú bấm)

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fkienngo%2Fgia-pha-mien-phi&project-name=gia-pha&repository-name=gia-pha&env=TURSO_DATABASE_URL,TURSO_AUTH_TOKEN,ADMIN_PASSWORD&envDescription=TURSO_DATABASE_URL%20v%C3%A0%20TURSO_AUTH_TOKEN%20l%E1%BA%A5y%20t%E1%BB%AB%20Turso.%20ADMIN_PASSWORD%20l%C3%A0%20m%E1%BA%ADt%20kh%E1%BA%A9u%20%C4%91%E1%BB%83%20th%C3%AAm%2Fs%E1%BB%ADa%20gia%20ph%E1%BA%A3.)


Bạn cần chuẩn bị 3 giá trị:

| Biến | Lấy ở đâu |
|---|---|
| `TURSO_DATABASE_URL` | Turso → tạo database → copy URL (dạng `libsql://ten-db-xxx.turso.io`) |
| `TURSO_AUTH_TOKEN` | Turso → database đó → tạo token (quyền Read & Write) |
| `ADMIN_PASSWORD` | Tự đặt. Đây là mật khẩu để thêm/sửa gia phả. |
| `NEXT_PUBLIC_SITE_NAME` | (Không bắt buộc) Tên hiện trên thanh tiêu đề, ví dụ "Gia Phả Họ Nguyễn" |

Lần đầu mở web, các bảng dữ liệu sẽ **tự được tạo**, bạn không cần chạy lệnh gì.

## Chạy thử trên máy (dành cho dev)

```bash
npm install
cp .env.example .env.local   # để trống TURSO_DATABASE_URL thì web dùng file local.db
npm run dev                  # mở http://localhost:3000
```

## Cấu trúc thư mục

```
src/
  app/                    # các trang: trang chủ, đăng nhập, phả đồ, chi tiết người
  components/FamilyTree   # vẽ phả đồ bằng HTML/CSS, không dùng thư viện ngoài
  components/PersonForm   # form thêm/sửa người
  db/                     # kết nối Turso + Drizzle, tự tạo bảng
  lib/actions.ts          # thêm/sửa/xóa (Server Actions, có kiểm tra mật khẩu)
```

## Lưu ý

- Gói Hobby của Vercel chỉ dành cho mục đích cá nhân, phi thương mại. Gia phả gia đình nằm trong phạm vi này.
- Mỗi gia đình nên tự deploy một bản riêng: dữ liệu nằm trong tài khoản Turso của chính bạn.
- Nên định kỳ sao lưu dữ liệu. Turso có chức năng xuất database.
