# Ma trận truy vết audit MentorMatch

HEAD `0ead438`. Các dẫn chứng ở đây bổ sung bản đồ triển khai cho [FR/NFR](01_requirements_analysis.md), [UML](02_UML/README.md) và [ERD](03_DATABASE/README.md). Trạng thái mô tả bằng chứng trong mã. Không phải kết quả nghiệm thu runtime.

| Nghiệp vụ | Phạm vi thực tế | Trạng thái | Bằng chứng |
|---|---|---|---|
| Phiên, hồ sơ và onboarding | Đăng ký Mentee/Mentor, login/logout và chuyển đường dẫn theo role/Intake. Hồ sơ bản thân và avatar. | Implemented | `src/app/api/auth/register/route.ts:23–31`; `src/app/api/auth/login/route.ts:7–19`; `src/lib/auth.ts:15–35`; `src/app/api/avatar/route.ts:6–31` |
| Mentor approval | Intake và tệp; xét duyệt PENDING theo điều kiện, nộp lại đưa về PENDING. | Implemented | `src/app/api/onboarding/mentor/route.ts:15–29`; `src/app/api/mentor/evidence/route.ts:15–43`; `src/app/api/admin/mentor-approvals/[id]/route.ts:24–58` |
| Khám phá, Matching và Advisor | Danh mục công khai; Top 5 có guard Intake; phân tích AI tùy chọn. Advisor có trang/API riêng ngoài sidebar. | Implemented | `src/app/api/mentors/route.ts:6–65`; `src/app/api/mentors/recommendations/route.ts:12–86`; `src/app/api/ai/mentor-matching/route.ts:135–169`; `src/components/ai-mentor-advisor.tsx:20–36`; `src/app/api/ai/mentor-advisor/route.ts:13–63` |
| Kết nối và lịch | Connection PENDING/ACCEPTED/REJECTED/CANCELLED; lịch ngày; batch đặt trực tiếp và lưu intent; quy tắc hủy/hoàn thành. | Implemented | `src/app/api/connections/route.ts:14–30`; `src/app/api/connections/[id]/route.ts:13–72`; `src/app/api/mentor/availability/route.ts:7–53`; `src/app/api/bookings/batch/route.ts:19–104`; `src/app/api/bookings/[id]/status/route.ts:30–74` |
| Dữ liệu học AI | Roadmap/tuần, gắn Booking và xóa lịch sử Chat; kết quả Matching lưu cache tiến trình. | Implemented; lưu toàn bộ nội dung AI Partial (FR-23) | `src/app/api/mentee/roadmap/route.ts:78–155`; `src/app/api/mentee/ai-chat/route.ts:17–28,112–118`; `src/app/api/ai/mentor-matching/route.ts:8–19,164–169` |
| Quản trị | Dashboard, danh sách, duyệt Mentor, tra cứu Booking và hồ sơ Admin. Quyền quản lý Booking ngoài tra cứu còn thiếu. | Implemented; FR-20 Partial | `src/app/admin/dashboard/page.tsx:10–24`; `src/app/admin/mentees/page.tsx:12–39`; `src/app/admin/mentors/page.tsx:12–39`; `src/app/api/admin/bookings/route.ts:5–22`; `src/app/api/admin/profile/route.ts:20–51` |
| Tuyến phụ và tương thích | Mentor Pricing ghi cấu hình giá. Mentee Orders đọc Booking; route chi tiết cũ redirect. Schema đơn và mã hủy đơn thuộc đường phụ. | Implemented trong phạm vi mã hiện có | `src/app/api/mentor/pricing/route.ts:7–24`; `src/app/api/orders/route.ts:4–14`; `src/app/mentee/orders/[id]/page.tsx:2`; `src/app/api/orders/[id]/route.ts:11–50` |
| Thanh toán/hoàn tiền, giáo án riêng và đánh giá AI sau buổi | FR-25–27 không có luồng đáp ứng. Pricing và đơn cũ không chứng minh VNPAY. | Missing | `src/app/api/bookings/batch/route.ts:90–99`; `prisma/schema.prisma:219–241`; `src/app/api/mentee/roadmap/route.ts:126–134` |
| Môi trường và NFR | Chưa chạy app hoặc đo; chưa đối chiếu catalog DB và provider runtime. | Unverified | [NFR Phần A](01_requirements_analysis.md); [kiểm tra Phần C](part-c/VALIDATION_REPORT.md). |

## Bản đồ App Router

[Screen Inventory](05_UI_UX/SCREEN_INVENTORY.md) trình bày toàn bộ 28 page. Bảng dưới có 41 đường dẫn Route Handler và 61 phương thức export trực tiếp. Các phương thức HEAD/OPTIONS framework có thể xử lý tự động nằm ngoài số đếm. API cần đọc thân hàm để xác định guard; trang có guard không đồng nghĩa endpoint tương ứng có cùng điều kiện.

| Đường dẫn API | Phương thức | Handler và dòng khai báo |
|---|---|---|
| `/api/admin/bookings` | GET | `src/app/api/admin/bookings/route.ts:5` |
| `/api/admin/mentor-approvals/[id]` | PATCH | `src/app/api/admin/mentor-approvals/[id]/route.ts:8` |
| `/api/admin/mentor-approvals` | GET | `src/app/api/admin/mentor-approvals/route.ts:5` |
| `/api/admin/mentor-evidence/[userId]` | GET | `src/app/api/admin/mentor-evidence/[userId]/route.ts:5` |
| `/api/admin/profile` | GET, PATCH, PUT | `src/app/api/admin/profile/route.ts:20,28,39` |
| `/api/ai/mentor-advisor` | POST | `src/app/api/ai/mentor-advisor/route.ts:13` |
| `/api/ai/mentor-matching` | POST | `src/app/api/ai/mentor-matching/route.ts:46` |
| `/api/auth/login` | POST | `src/app/api/auth/login/route.ts:7` |
| `/api/auth/logout` | POST | `src/app/api/auth/logout/route.ts:3` |
| `/api/auth/me` | GET | `src/app/api/auth/me/route.ts:3` |
| `/api/auth/register` | POST | `src/app/api/auth/register/route.ts:9` |
| `/api/avatar` | GET, POST, DELETE | `src/app/api/avatar/route.ts:6,13,26` |
| `/api/avatars/[id]` | GET | `src/app/api/avatars/[id]/route.ts:4` |
| `/api/booking-intents` | GET, POST | `src/app/api/booking-intents/route.ts:16,29` |
| `/api/bookings/[id]/status` | PATCH | `src/app/api/bookings/[id]/status/route.ts:11` |
| `/api/bookings/batch` | POST | `src/app/api/bookings/batch/route.ts:19` |
| `/api/bookings` | GET, POST | `src/app/api/bookings/route.ts:8,17` |
| `/api/connections/[id]` | PATCH | `src/app/api/connections/[id]/route.ts:13` |
| `/api/connections` | GET, POST | `src/app/api/connections/route.ts:7,14` |
| `/api/db-check` | GET | `src/app/api/db-check/route.ts:4` |
| `/api/health` | GET | `src/app/api/health/route.ts:3` |
| `/api/mentee/ai-chat` | GET, DELETE, POST | `src/app/api/mentee/ai-chat/route.ts:17,24,31` |
| `/api/mentee/profile` | GET, PATCH | `src/app/api/mentee/profile/route.ts:8,14` |
| `/api/mentee/roadmap` | GET, POST, PATCH | `src/app/api/mentee/roadmap/route.ts:32,41,117` |
| `/api/mentor/availability/bulk` | POST | `src/app/api/mentor/availability/bulk/route.ts:31` |
| `/api/mentor/availability` | GET, PUT | `src/app/api/mentor/availability/route.ts:17,28` |
| `/api/mentor/evidence/file` | GET | `src/app/api/mentor/evidence/file/route.ts:4` |
| `/api/mentor/evidence` | GET, POST, DELETE | `src/app/api/mentor/evidence/route.ts:8,15,37` |
| `/api/mentor/pricing` | GET, PUT | `src/app/api/mentor/pricing/route.ts:7,13` |
| `/api/mentor/profile` | GET, PATCH | `src/app/api/mentor/profile/route.ts:8,14` |
| `/api/mentor/sessions` | GET | `src/app/api/mentor/sessions/route.ts:6` |
| `/api/mentors/[id]/available-dates` | GET | `src/app/api/mentors/[id]/available-dates/route.ts:4` |
| `/api/mentors/[id]` | GET | `src/app/api/mentors/[id]/route.ts:3` |
| `/api/mentors/[id]/slots` | GET | `src/app/api/mentors/[id]/slots/route.ts:4` |
| `/api/mentors/recommendations` | GET | `src/app/api/mentors/recommendations/route.ts:12` |
| `/api/mentors` | GET | `src/app/api/mentors/route.ts:6` |
| `/api/onboarding/mentee` | GET, PUT | `src/app/api/onboarding/mentee/route.ts:5,11` |
| `/api/onboarding/mentor` | GET, PUT | `src/app/api/onboarding/mentor/route.ts:5,15` |
| `/api/orders/[id]` | GET, DELETE | `src/app/api/orders/[id]/route.ts:11,36` |
| `/api/orders` | GET | `src/app/api/orders/route.ts:4` |
| `/api/topics` | GET | `src/app/api/topics/route.ts:3` |
