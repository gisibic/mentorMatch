# MentorMatch – Phase 10.1.3 · Admin Profile

Thêm trang `/admin/profile` đồng bộ với giao diện Lavender.

## Các file
- `src/app/admin/profile/page.tsx`: route riêng, yêu cầu đăng nhập vai trò ADMIN.
- `src/components/admin-profile-editor.tsx`: chỉnh họ tên, avatar, đổi mật khẩu.
- `src/app/api/admin/profile/route.ts`: GET/PATCH thông tin và PUT đổi mật khẩu có kiểm tra mật khẩu cũ.
- `src/app/api/avatar/route.ts`: cho phép vai trò ADMIN dùng API avatar hiện có (POST/DELETE).
- `src/components/dashboard/portal-shell.tsx`: thêm mục **Hồ sơ Admin** vào menu. File xuất phát từ Phase 10.1.1, vẫn giữ liên kết AI Chat/Learning Roadmap của Mentee.

## Cài đặt
1. Sao lưu các file trùng tên trước khi chép.
2. Giải nén ZIP, chép thư mục `src` vào thư mục gốc MentorMatch.
3. Chạy `npx tsc --noEmit` và `npm run dev`.
4. Đăng nhập Admin, mở `http://localhost:3000/admin/profile`.

**Không cần Prisma migration, cập nhật env hoặc seed lại dữ liệu.**

## Kiểm tra
- Admin truy cập được trang, Mentor/Mentee không chỉnh hồ sơ Admin.
- Đổi họ tên hiển thị lại trong sidebar/header sau khi lưu.
- Avatar tải JPG/PNG/WebP tối đa 512KB; có thể đổi và xóa.
- Email chỉ đọc, không cho sửa tại đây.
- Đổi mật khẩu yêu cầu đúng mật khẩu hiện tại, ít nhất 8 ký tự, xác nhận trùng khớp.
- Đăng xuất và đăng nhập bằng mật khẩu mới.

**Giới hạn:** Bản vá đã kiểm tra parse cú pháp TS/TSX và ZIP. Chưa chạy typecheck toàn bộ project hoặc kiểm thử database local của người dùng.
