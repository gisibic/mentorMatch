# MentorMatch Phase 5 — Availability & Booking (chưa thanh toán VNPAY)

## Lưu ý
- Đảm bảo Phase 4 đã chạy tốt. Sao lưu `prisma/schema.prisma` và dữ liệu PostgreSQL.
- Gói này KHÔNG thay thế code Phase 4. Copy thư mục `src` vào project, chọn Merge.
- KHÔNG copy đè toàn bộ `schema.prisma`. Đọc phần bổ sung bên dưới.
- Không có dữ liệu thanh toán thật; đơn ở trạng thái PENDING, buổi học PENDING_PAYMENT.

## 1. Bổ sung schema.prisma
Trong `model User`, trước `@@map("users")` thêm:
```prisma
  menteeBookings Booking[] @relation("MenteeBookings")
  mentorBookings Booking[] @relation("MentorBookings")
```
Trong `model MentorProfile`, trước `@@map("mentor_profiles")` thêm:
```prisma
  availabilities MentorAvailability[]
```
Sau đó sao chép TOÀN BỘ phần `enum BookingStatus` đến hết file `prisma/PHASE5-ADD-TO-SCHEMA.txt` vào cuối schema.prisma. Chỉ thêm một lần.

## 2. Lệnh Windows PowerShell, chạy từng dòng
```powershell
cd C:\Users\DELL\mentormatch
docker compose up -d
npx prisma format
npx prisma validate
npx prisma migrate dev --name booking_foundation
npx prisma generate
npm run dev
```
Không chạy `migrate reset` và không xóa volume Docker.

## 3. Mentor thiết lập lịch rảnh
- Đăng nhập Mentor đã được Admin duyệt.
- Truy cập http://localhost:3000/mentor/availability
- Thêm Thứ Hai 09:00–12:00, nhấn 'Thêm khung giờ' và 'Lưu lịch rảnh'.
- Tải lại trang F5 để kiểm tra lịch còn.

## 4. Mentee đặt lịch
- Đăng nhập Mentee đã có kết nối `ACCEPTED` với Mentor trên.
- Mở http://localhost:3000/mentors/ID_CUA_MENTOR (trang Phase 4).
- Để hiển thị phần đặt lịch, chỉnh `src/app/mentors/[id]/page.tsx` theo hướng dẫn tích hợp bên dưới.
- Chọn ngày có lịch rảnh (Thứ Hai), 30 hoặc 60 phút, nhấn 'Xem lịch trống'.
- Nhấn một khung giờ. Đơn hàng được tạo ở `PENDING` và Booking ở `PENDING_PAYMENT`, giữ chỗ 15 phút.
- Xem danh sách tại http://localhost:3000/mentee/bookings

### Tích hợp BookingForm vào trang Mentor Detail Phase 4
Mở `src/app/mentors/[id]/page.tsx`.
Thêm vào đầu file:
```tsx
import { BookingForm } from "@/components/booking-form";
```
Trong JSX hiện có của trang chi tiết, thêm:
```tsx
<BookingForm mentorId={id} />
```
`id` phải là User ID của Mentor nhận từ params (như endpoint Phase 4). Đặt gần phần giá, dưới phần kết nối. Giữ nguyên mọi thành phần cũ.

## 5. Kiểm tra API / dữ liệu
- Mentor Availability API: GET/PUT `/api/mentor/availability`
- Public Slots API: GET `/api/mentors/{mentorUserId}/slots?date=2026-11-02&duration=60`
- Mentee Booking API: GET/POST `/api/bookings`
- Prisma Studio có các bảng: `MentorAvailability`, `Booking`, `PaymentOrder`.

## Quy tắc bản đầu
- Múi giờ cố định Asia/Ho_Chi_Minh, không có DST.
- Lịch rảnh hàng tuần, chọn giờ theo bước 30 phút; chưa có ngoại lệ từng ngày.
- Đặt trước tối thiểu 30 phút, tối đa 60 ngày.
- Kiểm tra kết nối ACCEPTED; Mentor APPROVED và có giá đang mở.
- Chống đặt trùng slot bằng transaction + advisory lock PostgreSQL theo Mentor.
- Giữ booking 15 phút; booking hết hạn được bỏ qua khi chọn slot mới (trạng thái EXPIRED được cập nhật ở Phase 6).
- Chưa có nút Thanh toán, chưa xác nhận CONFIRMED, chưa chuyển tiền.
- Các vấn đề triển khai production như đồng thời đặt lịch của Mentee với các Mentor khác nhau, ngoại lệ lịch rảnh, rate limiting, audit, expiration job, refund cần làm thêm trước phát hành.
