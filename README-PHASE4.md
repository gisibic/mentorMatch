# MentorMatch — Phase 4: Marketplace

## Trước khi bắt đầu
- Backup `prisma/schema.prisma` (copy thành `schema.backup.prisma.txt` bên ngoài thư mục prisma).
- Đảm bảo Docker Desktop, `docker compose up -d`, và Next.js hoạt động.
- **Không ghi đè schema.prisma**: file `prisma/PHASE4-ADD-TO-SCHEMA.txt` là hướng dẫn để THÊM vào schema hiện có.

## Bước 1: Ghép source
- Giải nén ZIP.
- Sao chép **thư mục `src` bên trong** gói Phase 4 vào `C:\Users\DELL\mentormatch\src`. Chọn gộp thư mục.
- Những file có sẵn (Phase 1–3) được giữ nguyên.

## Bước 2: Cập nhật Prisma schema (quan trọng)
Mở `prisma/schema.prisma` (file dự án đang dùng):
1. Trong `model User { ... }`, thêm ngay trước dấu `}`:

```prisma
  sentRequests     ConnectionRequest[] @relation("MenteeRequests")
  receivedRequests ConnectionRequest[] @relation("MentorRequests")
```

2. Trong `model MentorProfile { ... }`, thêm ngay trước dấu `}`:

```prisma
  prices MentorPricing[]
```

3. Mở `prisma/PHASE4-ADD-TO-SCHEMA.txt` trong gói ZIP, sao chép **đoạn bắt đầu từ `model MentorPricing {` đến hết** và dán vào cuối `schema.prisma`.
4. Không thay thế các model cũ. Lưu bằng Ctrl+S.

## Bước 3: Tạo các bảng mới
Mở terminal trong `C:\Users\DELL\mentormatch`:

```powershell
docker compose up -d
npx prisma validate
npx prisma migrate dev --name mentor_marketplace
npx prisma generate
```

**Không dùng `migrate reset`**. Nếu migration báo lỗi, dừng lại và gửi nguyên thông báo.

## Bước 4: Khởi động lại Next.js

```powershell
npm run dev
```

## Bước 5: Kiểm thử đúng thứ tự
1. Login Mentor đã được APPROVED: `http://localhost:3000/mentor/pricing` → nhập 70.000đ/30 phút và 120.000đ/60 phút → nhấn Lưu bảng giá.
2. Login Mentee: `http://localhost:3000/mentee/discover` → nhìn thấy Mentor có bảng giá.
3. Lọc tên/chủ đề/giá. Nhấn `Xem hồ sơ` → kiểm tra chi tiết và giá.
4. `http://localhost:3000/mentee/recommendations` → xem Top 5 theo **điểm demo có công thức tạm thời**, chưa có lịch trống hay cấp độ Mentor.
5. Trong hồ sơ Mentor, nhập lời nhắn (10+ ký tự), nhấn Gửi yêu cầu.
6. Login Mentor, mở `http://localhost:3000/mentor/requests` → Chấp nhận.
7. Login Mentee, mở `http://localhost:3000/mentee/connections` → xem ACCEPTED.

## Những giới hạn đã biết
- Không có trang quản lý lịch rảnh và hỗ trợ cấp độ Mentor trong Phase 4. Do đó level selector chỉ mang tính minh họa; matching chưa dùng các tiêu chí này.
- Chưa có bảng `Mentorship`; ở Phase 4, request `ACCEPTED` là bằng chứng kết nối, Phase 5 sẽ bổ sung quan hệ chính thức.
- Bộ API connection đã kiểm tra tính trùng theo nghiệp vụ nhưng **chưa an toàn tuyệt đối trước các request đồng thời**. Cần thêm partial unique indexes PostgreSQL trước khi public website.
- Phần thanh toán VNPAY Sandbox chưa triển khai. Tất cả giá hiển thị là VND; không thu tiền tại bước này.
- Không chấp nhận dữ liệu từ bên ngoài nếu chưa xác minh; đây là bản đồ án chạy local.
