# Danh mục màn hình MentorMatch

Phạm vi gồm mọi tệp `page.tsx` của App Router. Quyền trên trang khác quyền thao tác tại API. Nhãn cột Quyền áp dụng từ cấu trúc layout và guard hiện hành. Trang redirect được kiểm kê cùng page, còn 41 đường dẫn API nằm trong [truy vết](../SOURCE_TRACEABILITY.md). Hiện trạng lấy từ JSX, chưa mở ứng dụng.

| Route | Quyền | Nội dung và trạng thái hiển thị | Bằng chứng |
|---|---|---|---|
| `/` | Công khai | Trang giới thiệu; tài khoản có phiên nhận lối vào dashboard theo role. | `src/app/page.tsx:49–55,98–142` |
| `/login` | Công khai | AuthForm đăng nhập; lỗi tại form; chuyển theo redirectTo. | `src/app/login/page.tsx:4` |
| `/register` | Công khai | AuthForm chọn Mentee/Mentor; khởi tạo và chuyển onboarding. | `src/app/register/page.tsx:8–17` |
| `/mentors/[id]` | Công khai khi Mentor APPROVED/ACTIVE | Chi tiết chuyên môn, kết nối và chọn giờ; hành động ghi kiểm tra phiên/role tại API. | `src/app/mentors/[id]/page.tsx:16–25,30–65` |
| `/mentee/dashboard` | Mentee | Tổng quan và liên kết nhanh. | `src/app/mentee/dashboard/page.tsx:10–33` |
| `/mentee/onboarding` | Mentee | Wizard khi chưa có Intake hoặc edit=1; xem hồ sơ khi đã nộp. | `src/app/mentee/onboarding/page.tsx:11–15` |
| `/mentee/discover` | Mentee đã onboarding | Danh mục theo lọc, mở chi tiết Mentor. | `src/app/mentee/discover/page.tsx:5–12` |
| `/mentee/recommendations` | Mentee; API yêu cầu Intake | Top 5 và phân tích Matching theo Mentor. | `src/app/mentee/recommendations/page.tsx:4–5` |
| `/mentee/connections` | Mentee đã onboarding | Xem yêu cầu gửi và hủy khi còn chờ. | `src/app/mentee/connections/page.tsx:5–11` |
| `/mentee/bookings` | Mentee đã onboarding | Danh sách buổi và thao tác hủy. | `src/app/mentee/bookings/page.tsx:5–11` |
| `/mentee/roadmap` | Mentee; tạo cần Profile/Intake | Lộ trình, tiến độ và liên kết Booking. | `src/app/mentee/roadmap/page.tsx:5–10` |
| `/mentee/ai-chat` | Mentee | Trao đổi văn bản, tải và xóa lịch sử. | `src/app/mentee/ai-chat/page.tsx:5–10` |
| `/mentee/ai-advisor` | Mentee đã onboarding | Trợ lý tư vấn theo Mentor; route chuyên biệt ngoài menu chính. | `src/app/mentee/ai-advisor/page.tsx:4–5` |
| `/mentee/orders` | Mentee đã onboarding | Trang lịch sử theo API trả Booking; ngoài menu chính. | `src/app/mentee/orders/page.tsx:4–5` |
| `/mentee/orders/[id]` | Nhóm Mentee | Route tương thích chuyển về /mentee/orders. | `src/app/mentee/orders/[id]/page.tsx:2` |
| `/mentor/dashboard` | Mentor | Tổng quan hồ sơ, kết nối và lịch dạy. | `src/app/mentor/dashboard/page.tsx:9–24` |
| `/mentor/onboarding` | Mentor | Wizard, minh chứng và xem Intake đã nộp. | `src/app/mentor/onboarding/page.tsx:11–15` |
| `/mentor/profile` | Mentor; thiếu Intake chuyển onboarding | Hồ sơ chuyên môn, avatar và lối sửa hồ sơ. | `src/app/mentor/profile/page.tsx:12–20` |
| `/mentor/availability` | Mentor | Thiết lập lịch ngày và hàng loạt. | `src/app/mentor/availability/page.tsx:19–26` |
| `/mentor/requests` | Mentor | Danh sách yêu cầu đến và quyết định. | `src/app/mentor/requests/page.tsx:4–5` |
| `/mentor/sessions` | Mentor | Lịch dạy, hủy hoặc xác nhận hoàn thành. | `src/app/mentor/sessions/page.tsx:4–6` |
| `/mentor/pricing` | Mentor | Thiết lập giá theo thời lượng; route ngoài menu chính. | `src/app/mentor/pricing/page.tsx:4–5` |
| `/admin/dashboard` | Admin | Tổng quan số liệu người dùng, xét duyệt và lịch. | `src/app/admin/dashboard/page.tsx:10–24` |
| `/admin/mentees` | Admin | Danh sách Mentee, tìm/lọc ở giao diện. | `src/app/admin/mentees/page.tsx:12–39` |
| `/admin/mentors` | Admin | Danh sách Mentor, tìm/lọc ở giao diện. | `src/app/admin/mentors/page.tsx:12–39` |
| `/admin/mentor-approvals` | Admin | Danh sách chờ, minh chứng, duyệt hoặc từ chối. | `src/app/admin/mentor-approvals/page.tsx:6–16` |
| `/admin/bookings` | Admin | Tra cứu và lọc Booking, thống kê theo trạng thái. | `src/app/admin/bookings/page.tsx:5–6` |
| `/admin/profile` | Admin | Đổi tên, avatar và mật khẩu cá nhân. | `src/app/admin/profile/page.tsx:9–17` |

**Menu chính.** Mentee có tám mục, Mentor có năm mục và Admin có sáu mục. Sidebar có trạng thái active và chuyển sang menu bật/tắt trên màn nhỏ. Các tuyến Advisor, Pricing và Orders có mã nhưng không phải mục sidebar. Chi tiết Mentor đi từ danh mục/gợi ý; màn chi tiết công khai chỉ trả Mentor phù hợp điều kiện. `src/components/dashboard/portal-shell.tsx:11–35,67–90`; `src/components/mentor-discovery.tsx`; `src/app/mentors/[id]/page.tsx:16–25`.

**Trạng thái.** AuthForm hiển thị lỗi phản hồi và điều hướng bằng redirectTo. BookingForm gửi theo nhánh có hoặc chưa có kết nối. Roadmap xác nhận thay kế hoạch cũ. Chat xác nhận xóa lịch sử. Admin yêu cầu xác nhận duyệt/từ chối. `src/components/auth-form.tsx:49–59`; `src/components/booking-form.tsx:151–185`; `src/components/learning-roadmap.tsx:51–70`; `src/components/mentee-ai-chat.tsx:54–65`; `src/components/mentor-approval-list.tsx:35–61`.
