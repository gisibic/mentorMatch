# MentorMatch Phase 3 — Profiles & Mentor Approval

## Chức năng
- Mentee nhập trình độ A1–B1, thời gian học, mục tiêu.
- Mentor nhập giới thiệu, kinh nghiệm, số Mentee tối đa và chủ đề tiếng Anh; lưu sẽ đưa trạng thái về PENDING.
- Admin duyệt hoặc từ chối hồ sơ Mentor.
- API kiểm tra quyền trên server. Không cần sửa schema hay chạy migration.

## Chuẩn bị
1. Đảm bảo PostgreSQL và Next.js đã chạy, các vai trò đăng nhập hoạt động.
2. Giải nén ZIP, sao chép thư mục `src` và `scripts` vào thư mục gốc dự án, chọn gộp thư mục. Không xóa bất kỳ file cũ.
3. Trong terminal ở `C:\Users\DELL\mentormatch` chạy `npx tsx scripts/seed-topics.ts`. Cần `dotenv` và `tsx` (đã cài ở Phase 1–2).
4. Chạy `npm run dev` hoặc để Next.js tự tải lại.

## Thử nghiệm
1. Đăng nhập Mentee -> mở http://localhost:3000/mentee/onboarding -> điền và lưu -> tải lại để xem dữ liệu giữ nguyên.
2. Đăng xuất, đăng nhập Mentor -> mở http://localhost:3000/mentor/profile -> điền ít nhất 30 ký tự, chọn chủ đề, lưu.
3. Đăng xuất, đăng nhập Admin -> mở http://localhost:3000/admin/mentor-approvals -> duyệt hoặc từ chối.
4. Kiểm tra trong Prisma Studio: `MenteeProfile`, `MentorProfile`, `MentorTopic`.

## Chú ý
- Phải đăng nhập đúng vai trò; Admin được tạo bằng script Phase 2.
- Nếu Mentor đã được duyệt mà sửa hồ sơ, trạng thái sẽ về PENDING (cần duyệt lại).
- Đây là bản MVP, chưa có lịch/giá, chưa có đánh giá chứng chỉ. Chưa triển khai log lịch sử duyệt.
- Tránh truy cập API nhạy cảm khi không có phiên; backend trả 403.
- Các file dashboard cũ vẫn giữ nguyên. Truy cập các trang mới bằng URL trên.
