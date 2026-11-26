# MentorMatch Phase 9.5 – Lavender Readability System

Bản cập nhật giao diện toàn hệ thống: tăng tương phản chữ phụ, chuẩn hóa cỡ chữ ở nội dung/nhãn/menu, cải thiện cấp bậc thông tin và card.

## Cài đặt
1. Sao lưu thư mục `src` hiện tại.
2. Giải nén ZIP và chép thư mục `src` vào `C:\Users\DELL\mentormatch`, chỉ thay các file trùng.
3. Chạy `npx tsc --noEmit`, tiếp theo `npm run dev`.
4. Kiểm tra tất cả khu vực Public/Auth/Mentee/Mentor/Admin trên desktop và mobile.

## Lưu ý
- Chỉ thay UI/CSS; không thay Prisma Schema, migrations, API hoặc nghiệp vụ.
- Không reset hoặc seed database.
- Cần kiểm thử tích hợp trên máy đang chạy Next.js/PostgreSQL; việc transpile thành công không tương đương với test E2E.
- File patch được xây dựng từ source gần nhất của Phase 9.4.1; nếu máy đã có sửa đổi UI mới hơn, sao lưu/diff trước khi ghi đè.
