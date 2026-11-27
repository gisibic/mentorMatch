# Phần C – Thiết kế cơ sở dữ liệu MentorMatch

## C.1. Mục tiêu thiết kế dữ liệu

Lưu định danh, quyền sở hữu hồ sơ, minh chứng, kết nối, lịch và dữ liệu hỗ trợ học. Phân tích tách liên kết vật lý của PostgreSQL khỏi điều kiện nghiệp vụ do API thực thi. Đã kiểm tra từ schema/migration, chưa đối chiếu database runtime.

## C.2. Lựa chọn PostgreSQL và Prisma ORM

Schema khai báo PostgreSQL, client Prisma sinh mã và cấu hình thư mục migration. PostgreSQL lưu UUID, enum, mảng và JSONB phù hợp cấu trúc quan sát được. Prisma ánh xạ tên, cung cấp kiểu cho truy vấn và biểu diễn giao dịch theo luồng. `prisma/schema.prisma:1–8,279–295`; `prisma.config.ts:1–8`; `src/lib/prisma.ts`.

## C.3. Phân nhóm thực thể

| Nhóm | Bảng |
|---|---|
| Tài khoản | users |
| Hồ sơ và minh chứng | mentee_profiles, mentor_profiles, mentee_intakes, mentor_intakes, mentor_evidences |
| Danh mục và lịch Mentor | topics, mentor_topics, mentor_pricing, mentor_availabilities, mentor_date_availabilities |
| Kết nối và đặt lịch | connection_requests, pending_booking_intents, bookings |
| Cấu trúc đơn | payment_orders, payment_order_items |
| Hỗ trợ học tập AI | learning_roadmaps, roadmap_weeks, ai_chat_messages |

## C.4. ERD tổng thể và quan hệ chính

[ERD](01_ERD_Overview.drawio) thể hiện đủ 19 bảng và 22 FK. Profile, Intake và minh chứng gắn User qua FK duy nhất. Connection và Booking có hai FK tới User theo vai trò, còn các bảng giá/lịch tham chiếu MentorProfile. MentorTopic là bảng nối nhiều-nhiều có PK ghép. Mỗi User có tối đa một Roadmap; một kế hoạch có 0..N tuần theo DDL. Một tuần có thể gắn tối đa một Booking và mỗi Booking có tối đa một tuần. Intent chỉ có FK đến ConnectionRequest; các ID còn lại dùng trong mã ứng dụng. [Từ điển dữ liệu](DATA_DICTIONARY.md).

## C.5. Chuẩn hóa dữ liệu

Tách User với Profile/Intake, chủ đề với bảng nối, đơn với chi tiết và Roadmap với tuần để giảm lặp. Profile và Intake cùng lưu thông tin mục tiêu, thời lượng Booking liên hệ với thời gian bắt đầu/kết thúc, còn Intent lặp UUID người tham gia đã có trên ConnectionRequest. Mảng và JSON cần phân tích thêm theo phụ thuộc hàm và đơn vị dữ liệu. Chưa có chứng minh toàn hệ thống đạt 3NF. `src/app/api/onboarding/mentee/route.ts:18–22`; `prisma/schema.prisma:196–217,263–295`.

## C.6. Khóa chính, khóa ngoại, unique và indexes

Có 19 PK, 22 FK, 16 unique indexes ngoài PK, 11 indexes thường và 7 enum SQL. Các index thời điểm/trạng thái phù hợp dạng truy vấn quan sát; chi phí thực thi và độ chọn lọc chưa đo. [Danh mục ràng buộc](DATABASE_CONSTRAINTS.md).

## C.7. Ràng buộc toàn vẹn dữ liệu

DDL bảo vệ FK, NOT NULL, unique và hành vi CASCADE, SET NULL, RESTRICT. API kiểm tra điều kiện xét duyệt, đặt trùng, hủy và hoàn thành. Giao dịch và khóa theo Mentor hỗ trợ nhất quán luồng tạo lịch; chưa có biên bản kiểm tra bảo đảm đồng thời qua nhiều khóa hoặc phục hồi sau lỗi. [Quy tắc toàn vẹn](DATA_INTEGRITY_RULES.md).

## C.8. Kiểm soát truy cập và bảo vệ dữ liệu

Ứng dụng băm mật khẩu, dùng phiên và kiểm tra role/chủ sở hữu. Tệp minh chứng có endpoint cho Mentor sở hữu và Admin. Chat cách ly theo userId và có gửi phần ngữ cảnh tới provider. Avatar có bề mặt đọc công khai. Quyền PostgreSQL, RLS, mã hóa, sao lưu và chính sách lưu tại provider chưa xác minh. `src/app/api/auth/register/route.ts:27–30`; `src/lib/auth.ts:15–35`; `src/app/api/mentor/evidence/file/route.ts`; `src/app/api/admin/mentor-evidence/[userId]/route.ts:5–13`; `src/app/api/mentee/ai-chat/route.ts:17–28,52–98`; `src/app/api/avatars/[id]/route.ts:4–14`.

## C.9. Giới hạn, rủi ro và hướng phát triển

Đối chiếu metadata PostgreSQL read-only khi có quyền, ưu tiên tám cột mảng nullable trong DDL và xác nhận FK/index đã áp dụng. Cần kiểm thử anti-overlap và giới hạn kết nối đồng thời, thống nhất lưu giữ hậu xóa cứng và xử lý ID logic của Intent. Bảng đơn không chứng minh tích hợp VNPAY. Điểm Matching do backend tính, phân tích không có bảng lưu bền vững. [Truy vết nguồn](SOURCE_TRACEABILITY.md).

## C.10. Tổng kết

Thiết kế bao quát tài khoản, dữ liệu hai vai trò học, lịch và dữ liệu hỗ trợ AI. ERD, từ điển và ma trận quy tắc cung cấp cơ sở truy vết đến DDL, Prisma và API. Kết quả runtime và các tiêu chí chất lượng cần biên bản đo riêng.
