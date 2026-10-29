# MentorMatch Phase 5.4 — Order lifecycle & Detail UI

## Vì sao cần Phase 5.4?
Phase 5.3 mới liệt kê đơn. Phase 5.4 cho Mentee mở chi tiết một đơn, hủy toàn bộ đơn PENDING, tự đồng bộ EXPIRED nếu 15 phút giữ chỗ đã qua khi truy cập chi tiết. API phải kiểm tra chủ sở hữu, không tin vào giao diện.

## File đưa vào project
- `src/lib/order-lifecycle.ts` (mới)
- `src/app/api/orders/[id]/route.ts` (mới, GET và DELETE)
- `src/app/mentee/orders/[id]/page.tsx` (mới)
- `src/components/order-detail.tsx` (mới)
- `src/components/order-history.tsx` (thay file Phase 5.3 để thêm link chi tiết)

## Cài đặt trên Windows
1. Backup thư mục `src` hoặc commit Git. Chỉ dùng nếu đã triển khai Phase 5.1 schema (PaymentOrderItem) và Phase 5.3.
2. Chép thư mục `src` vào `C:\Users\DELL\mentormatch`, chọn merge và replace duy nhất file `order-history.tsx`.
3. Chạy `npx prisma generate`, `npx tsc --noEmit`, `npm run dev`. Không cần migrate và không thay .env.
4. Mentee => Đơn hàng của tôi => Xem chi tiết / Hủy đơn. Sau khi hủy, tất cả buổi thuộc đơn phải thành CANCELLED.

## Case test
- 1 buổi (legacy): GET detail hiển thị, DELETE PENDING -> CANCELLED ở PaymentOrder và Booking.
- 3 buổi (batch): một lần hủy -> cả 3 Booking CANCELLED, 1 order CANCELLED.
- Đăng nhập Mentee B, gọi GET/DELETE order của Mentee A => 404, dữ liệu không lộ.
- Mentor/Admin gọi route => 403; chưa đăng nhập => 401.
- Đơn PENDING với holdUntil đã qua => lần GET detail tự cập nhật EXPIRED cho order và bookings; DELETE trả 409.
- Đơn PAID => không hủy được; tránh thay đổi tiền và lịch của đơn đã trả.

## Giới hạn cố ý, chưa phải thanh toán VNPAY
- Không tự chạy cron/background; EXPIRED được đồng bộ khi Mentee gọi GET chi tiết đơn. GET danh sách vẫn có thể hiển thị PENDING cho tới khi mở chi tiết, vì chưa có job định kỳ.
- Chưa triển khai IPN VNPAY, hoàn tiền và xử lý tranh chấp.
- Khi tích hợp IPN, phải dùng guard `status=PENDING`, khóa transaction nhất quán và kiểm tra `holdUntil` trên server trước khi chuyển sang PAID.
- Chưa thực thi được test end-to-end trên PostgreSQL máy anh; cần chạy theo checklist.
