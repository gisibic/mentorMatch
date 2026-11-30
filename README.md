# MentorMatch Phase 11.0 + 11.1 – VNPAY trả trước (Sandbox)

## Phạm vi
- Mentor thiết lập bảng giá 30/60 phút qua API `/api/mentor/pricing` **đã tồn tại trong source**.
- Mentee chọn giờ, backend giữ 15 phút (`PENDING_PAYMENT`), khóa giá tại thời điểm đặt và tạo PaymentOrder/PaymentOrderItem.
- Mentee chuyển đến cổng VNPAY Sandbox thông qua URL ký HMAC-SHA512.
- VNPAY gọi IPN: xác minh chữ ký, merchant, số tiền, trạng thái, chống xử lý lặp; chỉ khi thành công mới đánh dấu `PAID`/`CONFIRMED`.
- Return URL **không sửa database**, chỉ đưa về trang theo dõi trạng thái.
- Admin có màn `/admin/payments` và API xem đơn. Mentor có API đọc tổng doanh thu được ghi nhận (`/api/mentor/earnings`), **không phải ví rút tiền**.
- Mentor chấp nhận yêu cầu kết nối: lưu intent `READY_FOR_PAYMENT`, **không tự động tạo Booking CONFIRMED giá 0đ**.
- **Không hỗ trợ trả sau**. Không tự động chia tiền cho Mentor. Refund/QueryDr/Payout thực tế thuộc Phase 11.3, chưa triển khai.

## Lưu ý về source
Đây là bản vá từ các file MentorMatch đã có trong các phase bàn giao, **không phải bản export mới nhất từ máy tính của người dùng**. Cần đối chiếu bản hiện có trước khi ghi đè. Đặc biệt `schema.prisma` trong ZIP dựa trên bản Phase 10.1.1. Nếu đã có thêm model/enum, chỉ MERGE `PaymentTransaction`, enum `PaymentTransactionStatus` và relation `transactions` vào `PaymentOrder`; không ghi đè schema mới hơn.

## Thay file
- `src/app/api/bookings/batch/route.ts` – thay xác nhận ngay bằng giữ slot + tạo đơn.
- `src/app/api/bookings/route.ts` – đảm bảo POST đặt 1 buổi cũng đi qua batch an toàn.
- `src/app/api/orders/route.ts` và `src/components/order-history.tsx` – tiếp tục thanh toán trong danh sách lịch đã đặt.
- `src/app/api/bookings/[id]/status/route.ts` – không hủy Booking đã trả tiền khi Refund chưa được tích hợp.
- `src/app/api/connections/[id]/route.ts` – ngừng auto-confirm 0đ.
- `src/components/booking-form.tsx` – Mentee thanh toán qua VNPAY, dựa trên form đã có intent từ phase9.5. Nếu đã có chỉnh sửa UI sau đó, merge thay đổi trong hàm `confirm()` và xử lý `READY_FOR_PAYMENT`, không ghi đè UI.
- Thêm các file API và component khác trong `src/`.
- Merge `prisma/schema.prisma`; thêm migration SQL đã kèm.

## Cấu hình .env (điền giá trị riêng của bạn, không commit)
```
VNPAY_TMN_CODE="<merchant-code-from-VNPAY>"
VNPAY_HASH_SECRET="<secret-from-VNPAY>"
VNPAY_RETURN_URL="https://YOUR-PUBLIC-HTTPS-DOMAIN/api/payments/vnpay/return"
```
- Cấu hình VNPAY Sandbox IPN URL trên dashboard merchant:
  `https://YOUR-PUBLIC-HTTPS-DOMAIN/api/payments/vnpay/ipn`
- Domain HTTPS phải truy cập được từ VNPAY. `localhost` không dùng làm IPN URL public.
- Không commit key/token; không dùng credential production tại môi trường dev.

## Lệnh
```
cd C:\Users\DELL\mentormatch
docker compose up -d
npx prisma validate
npx prisma migrate dev
npx prisma generate
npx tsc --noEmit
npm run dev
```

## Kiểm tra nghiệp vụ bắt buộc
1. Mentor đã APPROVED, có bảng giá 30/60 phút `isActive=true`. Giá không phải 0đ.
2. Mentee đã kết nối -> đặt giờ -> order PENDING, booking PENDING_PAYMENT (15 phút).
3. Chuyển VNPAY Sandbox -> thanh toán thành công -> IPN hợp lệ -> order PAID, booking CONFIRMED.
4. Return URL mà không có IPN -> KHÔNG tự đổi trạng thái PAID.
5. IPN chữ ký sai -> `RspCode=97`, không ghi DB.
6. IPN sai amount -> `RspCode=04`, không xác nhận.
7. IPN thành công gọi lại -> `RspCode=02`, không tạo xác nhận trùng.
8. Thanh toán sau khi booking hết hạn -> transaction REVIEW, không xác nhận chỗ đã giải phóng. Admin phải đối soát.
9. Mentor chấp nhận kết nối đang có booking intent -> `READY_FOR_PAYMENT`, Mentee tự quyết định thanh toán.
10. Booking/status API cũ, seed, scripts tạo booking tự động phải được rà soát để **không còn code path CONFIRMED 0đ**.
11. Kiểm tra UI lịch học: `PENDING_PAYMENT` được hiển thị đúng và có đường dẫn tới trang `/mentee/payments/[orderId]`.
13. Không cho hủy buổi đã thanh toán cho tới khi Refund Phase 11.3 được triển khai hoặc Admin xử lý thủ công có đối soát.
12. Test đủ case chồng lịch và giao dịch gần hết hạn bằng DB test riêng.

## Chưa được xác minh
- Chưa chạy Next.js full project typecheck, Prisma migration hoặc giao dịch VNPAY thực tế trong môi trường của bạn.
- Chưa kiểm tra tất cả các file booking-intent / seed / admin API cập nhật sau source tham chiếu.
- Bản này là **Sandbox foundation + checkout + IPN**, chưa bao gồm QueryDr/Refund/Payout và đối soát tự động.
- Gateway state `REVIEW` cần Admin kiểm tra thủ công, không tự coi là thanh toán thành công của Booking.

## Tài liệu kỹ thuật
- https://sandbox.vnpayment.vn/apis/docs/thanh-toan-pay/pay.html
- https://sandbox.vnpayment.vn/apis/docs/truy-van-hoan-tien/querydr%26refund.html
