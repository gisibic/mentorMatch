cd C:\Users\DELL\mentormatch
docker compose up -d
npm run dev

npx prisma studio

# MentorMatch — Phase 2: Authentication & Roles

Bộ mã bổ sung dành cho **Phase 1 đã chạy với Next.js 16 + Prisma 7**.

## Cài đặt trên Windows (PowerShell)

1. Sao chép **nội dung** thư mục `mentormatch-phase2` vào `C:\Users\DELL\mentormatch` (chọn Merge). Không thay `.env`, không xóa các file Phase 1.
2. Trong terminal tại thư mục project:

```powershell
npm install bcryptjs jose zod server-only
npm install -D tsx
```

3. Mở `.env`, giữ nguyên DATABASE_URL và thêm hoặc sửa AUTH_SECRET là một chuỗi ngẫu nhiên ít nhất 32 ký tự. Có thể tạo bằng PowerShell:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

**Không chia sẻ AUTH_SECRET hoặc mật khẩu. Không commit `.env`.**

4. Khởi động lại website: `npm run dev`.
5. Mở `/register` để thử tạo Mentee và Mentor, `/login` để đăng nhập.
6. Kiểm tra `/api/auth/me`: khi đăng nhập sẽ có thông tin người dùng; khi đăng xuất nhận `401`.
7. Kiểm tra phân quyền: tài khoản Mentee truy cập `/mentor/dashboard` phải bị chuyển về `/mentee/dashboard`.

## Tạo Admin nội bộ (tùy chọn)

Thêm vào `.env`:

```
SEED_ADMIN_EMAIL="admin@mentormatch.local"
SEED_ADMIN_PASSWORD="REPLACE_WITH_STRONG_12_PLUS_CHARACTER_PASSWORD"
```

Chạy `npx tsx scripts/create-admin.ts` và đăng nhập. Sau khi tạo xong, **xóa SEED_ADMIN_PASSWORD khỏi `.env`**, không đưa vào Git.

## Lưu ý giới hạn

- Đây là **authentication MVP**, chưa có email verification, reset password, rate limiting, CSRF token cho API, quản lý session đa thiết bị hoặc duyệt Mentor bằng UI.
- API sử dụng cookie HttpOnly SameSite=Lax. Với production cần bổ sung chống CSRF, giới hạn số lần đăng nhập, HTTPS, giám sát và quy trình khôi phục tài khoản.
- Cookie JWT còn hiệu lực tới khi hết hạn, nhưng mỗi lần gọi `currentUser()` đều kiểm tra trạng thái và vai trò mới nhất từ database. `logout` xóa cookie trên trình duyệt hiện tại.
- Các thay đổi thao tác ghi tiếp theo phải tiếp tục kiểm tra quyền ở **API/server**, không chỉ ẩn nút trên trang.
