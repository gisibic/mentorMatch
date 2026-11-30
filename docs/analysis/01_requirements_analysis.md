# Phần A – Nghiên cứu và phân tích yêu cầu hệ thống MentorMatch

## A.1. Bối cảnh và bài toán

Trong hoạt động hướng dẫn tiếng Anh 1–1, thông tin về trình độ, kinh nghiệm, chuyên môn và lịch rảnh của Mentor có thể phân tán giữa nhiều kênh. Mentee phải tự so sánh hồ sơ, liên hệ và thống nhất lịch. Mentor cần quản lý yêu cầu kết nối và lịch dạy. Đơn vị vận hành cần kiểm tra minh chứng chuyên môn và theo dõi các buổi học tập trung. Đây là bối cảnh đề xuất trong bản nháp, chưa có số liệu khảo sát để định lượng quy mô hoặc tác động.

## A.2. Mục tiêu, phạm vi và phương pháp

Mục tiêu của MentorMatch là chuẩn hóa hồ sơ hai bên, hỗ trợ lựa chọn Mentor theo mục tiêu học, tổ chức kết nối và đặt lịch, đồng thời cung cấp công cụ hỗ trợ học tập bằng AI và các màn giám sát cho Admin. Phạm vi đối chiếu gồm ứng dụng web, API, mô hình dữ liệu và migration trong cây làm việc tại HEAD `ffa704d`. Bản nháp `MentorMatch_Phan_A_Phan_tich_yeu_cau.docx` là nguồn định nghĩa FR/NFR. README và README theo phase dùng để đối chiếu lịch sử, còn kết luận dựa trên triển khai trong mã. Tài liệu ghi nhận phân tích tĩnh. Trạng thái triển khai trên môi trường chạy, migration đã áp dụng và kết quả kiểm thử nghiệm thu đều **Chưa xác minh**.

Ứng dụng khai báo Next.js ^16.4.6, React 19.3.0, TypeScript ^5, Tailwind CSS ^4 và Prisma ^7.10.1 với PostgreSQL. AI có hai adapter Groq/OpenAI cho các tác vụ có cấu trúc, còn Chat gọi Groq trực tiếp. Provider cấu hình thực tế **Chưa xác minh**. `package.json:11–35`; `prisma/schema.prisma:1–8`; `src/lib/ai-provider.ts:3–14,45–59,118–125`; `src/app/api/mentee/ai-chat/route.ts:85–98`.

Ngoài phạm vi triển khai xác nhận qua mã gồm VNPAY và hoàn tiền, tạo giáo án riêng cho buổi học, đo lường tự động sau buổi học, gọi video tích hợp và đánh giá phát âm tự động. Ba yêu cầu đầu được đối chiếu tại FR-25–27. Hai năng lực còn lại nằm ngoài danh mục FR và **Chưa xác minh**.

## A.3. Tác nhân và ma trận phân quyền

**Mentee** quản lý hồ sơ học tập, tìm Mentor, gửi kết nối, đặt lịch và dùng công cụ AI cá nhân. **Mentor** quản lý hồ sơ chuyên môn, minh chứng, lịch rảnh, yêu cầu đến và lịch dạy. **Admin** xét duyệt Mentor, tra cứu danh sách người dùng và Booking, đồng thời sửa hồ sơ của chính mình. Phiên chỉ nhận người dùng ACTIVE. Phân quyền trên nhóm trang dựa vào `requireRole`. Bằng chứng tại `src/lib/auth.ts:20–35`, `src/app/mentee/layout.tsx:10`, `src/app/mentor/layout.tsx:10` và `src/app/admin/layout.tsx:10`.

| Nghiệp vụ | Mentee | Mentor | Admin | Truy vết |
|---|---|---|---|---|
| Sửa hồ sơ và avatar bản thân | Có | Có | Có | FR-02, FR-21 |
| Danh mục/chi tiết Mentor và giờ trống đã công bố | Có | Đọc qua bề mặt công khai | Đọc qua bề mặt công khai | FR-04, FR-22; `src/app/api/mentors/[id]/route.ts:4–9`, `src/app/api/mentors/[id]/slots/route.ts:5–14` |
| Gợi ý cá nhân và giải thích Matching | Có, sau onboarding | — | — | FR-05–06 |
| Kết nối | Gửi, xem của mình, hủy khi chờ | Xem yêu cầu đến, chấp nhận/từ chối khi chờ | — | FR-07, FR-16 |
| Hồ sơ chuyên môn và minh chứng | — | Nộp/sửa của mình | Xem minh chứng để xét duyệt | FR-13–14, FR-18 |
| Thiết lập lịch rảnh | — | Của mình, kể cả khi chưa được duyệt theo API | — | FR-15 |
| Tạo Booking | Có, sau onboarding và khi kết nối đã chấp nhận; có thể gửi ý định trước | — | — | FR-08 |
| Xem Booking | Lịch của mình | Lịch dạy của mình | Tra cứu/giám sát | FR-08, FR-17, FR-20 |
| Hủy Booking | Buổi của mình, đủ thời hạn | Buổi của mình, đủ thời hạn | — | FR-09, FR-17 |
| Xác nhận hoàn thành | — | Buổi của mình, khi đã kết thúc | — | FR-17 |
| Roadmap và AI Chat | Dữ liệu của mình | — | — | FR-10–12 |
| Xét duyệt Mentor / tra cứu người dùng | — | — | Có | FR-18–19 |

Dấu “—” biểu thị không được cấp quyền trong luồng đã rà soát. Khách cũng có thể đọc bề mặt công khai của danh mục/chi tiết Mentor. Trang khám phá của Mentee yêu cầu onboarding, còn API danh mục có điều kiện lọc dữ liệu công khai. Ảnh đại diện của tài khoản ACTIVE có thể đọc qua URL theo ID. `src/app/mentee/discover/page.tsx:3–6`; `src/app/api/mentors/route.ts:6–65`; `src/app/mentors/[id]/page.tsx:16–25`; `src/app/api/avatars/[id]/route.ts:4–14`.

## A.4. Yêu cầu chức năng và ma trận truy vết

Mức ưu tiên do người phân tích đề xuất. **Cao** dành cho các luồng cốt lõi và kiểm soát vận hành, **Trung bình** cho hỗ trợ học tập và AI, **Thấp** cho phần dự kiến mở rộng. **Implemented** có bằng chứng triển khai cho phạm vi ghi trong dòng. **Partial** có phần chức năng hoặc tiêu chí còn thiếu. **Missing** chưa tìm thấy luồng đáp ứng yêu cầu trong phạm vi rà soát. **Unverified** là Chưa xác minh khi bằng chứng chưa đủ. Trạng thái đánh giá mã nguồn tách biệt với kết quả nghiệm thu.

| Mã | Actor | Ưu tiên | Trạng thái | Mô tả và kết quả đối chiếu | File và dòng bằng chứng |
|---|---|---|---|---|---|
| FR-01 | Chung | Cao | Implemented | Đăng ký công khai Mentee/Mentor, đăng nhập theo vai trò và đăng xuất. Admin có script khởi tạo riêng. | `src/app/api/auth/register/route.ts:6–31`; `src/app/api/auth/login/route.ts:7–19`; `src/app/api/auth/logout/route.ts:3`; `scripts/create-admin.ts:13–14` |
| FR-02 | Cả ba | Cao | Implemented | Xem, sửa hồ sơ theo trường được cấp quyền và cập nhật/xóa avatar của chính mình. | `src/app/api/mentee/profile/route.ts:8–22`; `src/app/api/mentor/profile/route.ts:8–30`; `src/app/api/admin/profile/route.ts:20–36`; `src/app/api/avatar/route.ts:6–31` |
| FR-03 | Mentee | Cao | Implemented | Khai trình độ hiện tại/đích, mục tiêu, kỹ năng, phong cách và quỹ thời gian. Lưu Profile và Intake trong cùng giao dịch. | `src/lib/onboarding-validation.ts:17–23`; `src/app/api/onboarding/mentee/route.ts:5–23` |
| FR-04 | Mentee; người xem công khai qua API | Cao | Implemented | Tìm theo tên/giới thiệu, lọc kỹ năng, lĩnh vực, cấp độ dạy, CEFR của Mentor và kinh nghiệm. Danh sách phân trang 24 hồ sơ. | `src/components/mentor-discovery.tsx:35–60`; `src/app/api/mentors/route.ts:6–65` |
| FR-05 | Mentee | Cao | Implemented | Hiển thị tối đa năm Mentor theo điểm Matching trong tập tối đa 200 ứng viên đã lọc. | `src/app/api/mentors/recommendations/route.ts:12–53,54–86`; `src/components/mentor-discovery.tsx:35–60` |
| FR-06 | Mentee | Trung bình | Implemented | Yêu cầu giải thích điểm mạnh, hạn chế và đề xuất buổi đầu. Điểm do máy chủ tính, có kết quả dự phòng. | `src/components/ai-matching-analysis.tsx:30–53,82–95`; `src/app/api/ai/mentor-matching/route.ts:46–89,135–173` |
| FR-07 | Mentee | Cao | Implemented | Gửi và theo dõi yêu cầu kết nối thuộc tài khoản, hủy yêu cầu đang chờ. | `src/app/api/connections/route.ts:6–30`; `src/app/api/connections/[id]/route.ts:13–34`; `prisma/schema.prisma:127–149` |
| FR-08 | Mentee | Cao | Implemented | Chọn ngày/giờ trống, đặt một hoặc nhiều buổi, xem Booking của mình. Chờ kết nối nếu chưa được chấp nhận. | `src/components/booking-form.tsx:108–185`; `src/app/api/bookings/route.ts:8–24`; `src/app/api/bookings/batch/route.ts:8–104`; `src/app/api/booking-intents/route.ts:29–73`; `src/app/api/connections/[id]/route.ts:30–72` |
| FR-09 | Mentee | Cao | Implemented | Hủy buổi đã xác nhận thuộc tài khoản trước giờ học ít nhất 12 giờ. | `src/components/bookings-list.tsx:19–35`; `src/app/api/bookings/[id]/status/route.ts:30–74` |
| FR-10 | Mentee | Trung bình | Implemented | Sinh, lưu và xem lộ trình 4–12 tuần, cập nhật hoàn thành theo tuần. | `src/app/api/mentee/roadmap/route.ts:17–113,117–134`; `src/components/learning-roadmap.tsx:34–89`; `prisma/schema.prisma:311–342` |
| FR-11 | Mentee | Trung bình | Implemented | Gắn hoặc gỡ một Booking hợp lệ của mình tại một tuần; một Booking chỉ gắn được một tuần. | `src/app/api/mentee/roadmap/route.ts:126–155`; `prisma/schema.prisma:326–339`; `prisma/migrations/20261126170000_learning_roadmap/migration.sql:27–28` |
| FR-12 | Mentee | Trung bình | Implemented | Gửi chat văn bản, nhận trả lời, xem tối đa 100 tin gần nhất và xóa toàn bộ lịch sử của mình. | `src/components/mentee-ai-chat.tsx:20–65`; `src/app/api/mentee/ai-chat/route.ts:6–56,85–118` |
| FR-13 | Mentor | Cao | Implemented | Khai chuyên môn, chủ đề, kinh nghiệm, trình độ và phong cách hướng dẫn qua Profile và Intake. | `src/app/api/mentor/profile/route.ts:6–30`; `src/lib/onboarding-validation.ts:6–16`; `src/app/api/onboarding/mentor/route.ts:15–29` |
| FR-14 | Mentor | Cao | Implemented | Nộp mô tả và một tệp minh chứng; hỗ trợ thay tệp, giới hạn định dạng/kích thước. | `src/lib/onboarding-validation.ts:6–16`; `src/app/api/mentor/evidence/route.ts:15–43`; `src/app/api/onboarding/mentor/route.ts:20–27` |
| FR-15 | Mentor | Cao | Implemented | Đọc, thiết lập theo ngày và thiết lập nhiều ngày; bảo vệ khung có Booking. | `src/app/api/mentor/availability/route.ts:7–53`; `src/app/api/mentor/availability/bulk/route.ts:31–85`; `prisma/schema.prisma:182–194` |
| FR-16 | Mentor | Cao | Implemented | Chấp nhận/từ chối yêu cầu PENDING gửi đến chính mình. | `src/app/api/connections/route.ts:7–12`; `src/app/api/connections/[id]/route.ts:13–34` |
| FR-17 | Mentor | Cao | Implemented | Xem lịch của mình, hủy theo điều kiện hoặc xác nhận hoàn thành sau thời điểm kết thúc dự kiến. | `src/app/api/mentor/sessions/route.ts:6–35`; `src/components/mentor-sessions-dashboard.tsx:65–84`; `src/app/api/bookings/[id]/status/route.ts:30–74` |
| FR-18 | Admin | Cao | Implemented | Xem hồ sơ chờ duyệt, mở minh chứng, chấp nhận/từ chối theo điều kiện. | `src/app/api/admin/mentor-approvals/route.ts:5–48`; `src/app/api/admin/mentor-evidence/[userId]/route.ts:5–13`; `src/app/api/admin/mentor-approvals/[id]/route.ts:8–58` |
| FR-19 | Admin | Cao | Implemented | Tra cứu danh sách Mentor/Mentee, tìm/lọc trên dữ liệu màn hình. | `src/app/admin/mentors/page.tsx:13–39`; `src/app/admin/mentees/page.tsx:13–39`; `src/components/dashboard/admin-user-directory.tsx:47–62` |
| FR-20 | Admin | Cao | Partial | Có thống kê, xem, tìm và lọc tối đa 200 Booking gần nhất theo thời điểm tạo. Nếu ‘quản lý’ gồm cập nhật trạng thái hoặc tra cứu toàn bộ thì còn thiếu. | `src/app/api/admin/bookings/route.ts:5–22`; `src/components/booking-management.tsx:17–43,61–67`; `src/app/api/bookings/[id]/status/route.ts:15–19` |
| FR-21 | Admin | Cao | Implemented | Xem hồ sơ của mình, đổi tên, thay/xóa avatar và đổi mật khẩu có kiểm tra mật khẩu hiện tại. | `src/app/api/admin/profile/route.ts:7–51`; `src/components/admin-profile-editor.tsx:24–57`; `src/app/api/avatar/route.ts:13–31` |
| FR-22 | Hệ thống | Cao | Implemented | Áp dụng phiên, vai trò và chủ sở hữu ở các trang/API nghiệp vụ nhạy cảm được rà soát. Danh mục Mentor và các endpoint đọc công khai cần được công bố trong đặc tả. | `src/lib/auth.ts:15–35`; `src/app/mentee/layout.tsx:10`; `src/app/mentor/layout.tsx:10`; `src/app/admin/layout.tsx:10`; `src/app/api/connections/[id]/route.ts:13–29`; `src/app/api/mentee/roadmap/route.ts:117–148`; `src/app/api/mentors/route.ts:6–65` |
| FR-23 | Hệ thống | Cao | Partial | Lưu hồ sơ, lịch, Booking, Roadmap và chat trong PostgreSQL. Phân tích AI Matching dùng bộ nhớ tiến trình, chưa thấy lưu bền vững. | `prisma/schema.prisma:36–90,182–217,243–277,311–354`; `src/app/api/mentee/roadmap/route.ts:96–110`; `src/app/api/mentee/ai-chat/route.ts:112–118`; `src/app/api/ai/mentor-matching/route.ts:8–19,39–43,164–169` |
| FR-24 | Hệ thống | Trung bình | Implemented | Matching và Roadmap có dự phòng kèm nhãn nguồn; Chat trả lỗi rõ khi Groq không khả dụng. | `src/app/api/ai/mentor-matching/route.ts:135–169`; `src/app/api/mentee/roadmap/route.ts:78–110`; `src/app/api/mentee/ai-chat/route.ts:43–49,85–110`; `src/components/ai-matching-analysis.tsx:85`; `src/components/learning-roadmap.tsx:105` |
| FR-25 | Mentee/Mentor | Thấp | Missing | Thanh toán VNPAY và hoàn tiền. Chỉ có cấu trúc đơn và mã liên quan lịch sử; đường tạo Booking hiện hành ghi 0 VND. | `prisma/schema.prisma:159–165,219–241`; `src/app/api/bookings/batch/route.ts:90–99`; `src/app/api/orders/route.ts:4–14`; `src/components/order-detail.tsx:50` |
| FR-26 | Mentor | Thấp | Missing | AI tạo giáo án riêng cho từng buổi. Mã AI gần nhất cung cấp đề xuất hoạt động buổi đầu hoặc lộ trình theo tuần. | `src/app/api/ai/mentor-matching/route.ts:135–169`; `src/app/api/mentee/roadmap/route.ts:67–110` |
| FR-27 | Mentee/Mentor | Thấp | Missing | AI tổng hợp phản hồi và đo lường tiến bộ sau buổi học. Cơ chế gần nhất cập nhật trạng thái Booking và đánh dấu tuần thủ công. | `src/app/api/bookings/[id]/status/route.ts:43–74`; `src/app/api/mentee/roadmap/route.ts:126–134` |

**Danh mục theo hiện trạng.** Có 22 FR được triển khai theo phạm vi ghi trong bảng; FR-20 và FR-23 có nền tảng triển khai một phần; FR-25–27 chưa có luồng đáp ứng. Trạng thái Partial mô tả phạm vi đã thấy trong mã; tiến độ phát triển thực tế **Chưa xác minh**.

## A.5. Luồng nghiệp vụ và quy tắc

### BR-01. Đăng ký, khai hồ sơ và xét duyệt Mentor

1. Người dùng chọn Mentee hoặc Mentor. Mentor tự khai CEFR B2 trở lên ở đăng ký và khi nộp Intake. Tài khoản hoạt động và trạng thái duyệt hồ sơ là hai thuộc tính riêng. `src/app/api/auth/register/route.ts:6–31`; `src/lib/onboarding-validation.ts:6–16`; `prisma/schema.prisma:16–25,36–49,74–90`.
2. Mentor nộp mô tả chứng chỉ/kinh nghiệm 1–500 ký tự và tải một tệp JPEG, PNG, WebP hoặc PDF, tối đa 5 MiB. Backend kiểm tra dấu hiệu định dạng và đuôi tệp rồi lưu bytes. Có thể thay tệp, nhưng việc tải tệp riêng giữ nguyên trạng thái duyệt. Hệ thống chặn xóa nếu đã có Intake. `src/lib/onboarding-validation.ts:12`; `src/lib/mentor-evidence.ts:1–10`; `src/app/api/mentor/evidence/route.ts:15–43`.
3. Lưu Intake thành công đưa hồ sơ về PENDING. Sửa tiểu sử, kinh nghiệm, chỉ tiêu Mentee và chủ đề qua PATCH hồ sơ cũng đưa trạng thái về PENDING. Admin chỉ quyết định đối với hồ sơ PENDING có Intake. APPROVED yêu cầu thêm mô tả minh chứng và tệp; REJECTED không có điều kiện bổ sung này. Nộp lại Intake có thể đưa hồ sơ từ REJECTED hoặc APPROVED về hàng chờ. `src/app/api/onboarding/mentor/route.ts:15–29`; `src/app/api/mentor/profile/route.ts:14–30`; `src/app/api/admin/mentor-approvals/[id]/route.ts:24–58`.
4. Mentor APPROVED và ACTIVE mới xuất hiện trong danh mục/gợi ý và đủ điều kiện nhận kết nối mới hay Booking. Quyền sửa lịch rảnh kiểm tra vai trò/chủ sở hữu, không đòi APPROVED. Xử lý kết nối đang chờ cũng không kiểm tra approval trước khi chuyển kết nối, nhưng nhánh tự tạo Booking kiểm tra lại. `src/app/api/mentors/route.ts:32–45`; `src/app/api/connections/route.ts:22–29`; `src/app/api/bookings/batch/route.ts:53–62`; `src/app/api/mentor/availability/route.ts:10–15`; `src/app/api/connections/[id]/route.ts:13–49`.

### BR-02. Khám phá, tính điểm và phân tích AI

1. Mentee hoàn tất onboarding khi có bản ghi MenteeIntake. Màn khám phá dùng danh mục phân trang. Màn gợi ý lọc trước, chỉ lấy đến 200 hồ sơ phù hợp trong truy vấn chưa có thứ tự, tính điểm rồi sắp giảm dần theo điểm, đồng điểm sắp tên tiếng Việt và lấy năm kết quả. `src/lib/mentee-onboarding.ts:6–15`; `src/components/mentor-discovery.tsx:35–60`; `src/app/api/mentors/recommendations/route.ts:6–86`.
2. Điểm tối đa 100. Kỹ năng tối đa 35, lĩnh vực 30, phong cách 10. Mỗi điểm thành phần này bằng làm tròn của trọng số nhân số lựa chọn Mentee có trong danh sách Mentor chia tổng số lựa chọn Mentee; nếu danh sách Mentee rỗng thì bằng 0. Trình độ có 15 điểm nếu cấp hiện tại thuộc nhóm Mentor dạy. Kinh nghiệm bằng giá trị nhỏ hơn giữa 10 và số năm nhân 2 rồi làm tròn. Học phí không tham gia. Có nhánh dự phòng khi biến intake trống trong hàm gợi ý, song đường vào API kiểm tra đã có Intake trước truy vấn. `src/app/api/mentors/recommendations/route.ts:6–15,54–86`.
3. Khi Mentee yêu cầu phân tích một Mentor đủ điều kiện, backend tính lại điểm theo công thức trên, xây dữ liệu đầu vào và yêu cầu AI tạo tóm tắt, điểm mạnh, hạn chế, gợi ý buổi đầu. Backend kiểm tra hình dạng kết quả, giữ điểm đã tính, dùng dự phòng theo quy tắc khi AI chưa cấu hình hoặc lỗi, và gắn nhãn `ai`/`rules`. Có cache trong tiến trình và giới hạn 10 giây giữa các yêu cầu phân tích mới theo người dùng. `src/app/api/ai/mentor-matching/route.ts:8–43,46–118,135–173`; `src/components/ai-matching-analysis.tsx:82–95`.

### BR-03. Kết nối

1. Mentee đã onboarding gửi yêu cầu tới Mentor APPROVED và ACTIVE, với lời nhắn 10–500 ký tự. API kiểm tra chưa có yêu cầu PENDING/ACCEPTED cho cùng cặp và tối đa năm yêu cầu PENDING của Mentee tại thời điểm kiểm tra. Sau REJECTED/CANCELLED có thể gửi lại nếu đủ điều kiện. `src/app/api/connections/route.ts:6–30`; `prisma/schema.prisma:127–149`.
2. Từ PENDING, Mentor nhận yêu cầu có thể chuyển sang ACCEPTED hoặc REJECTED; Mentee sở hữu yêu cầu có thể chuyển sang CANCELLED. Backend kiểm tra quyền và trạng thái khi ghi. Lưu ý luồng ý định đặt lịch có thể tạo yêu cầu kèm lời nhắn mặc định hoặc tái sử dụng PENDING hiện hữu. `src/app/api/connections/[id]/route.ts:13–34`; `src/app/api/booking-intents/route.ts:55–70`.

### BR-04. Lịch rảnh, đặt lịch, hủy và hoàn thành

1. Mentor thiết lập khoảng theo ngày với bước 30 phút. API sửa theo ngày giới hạn từ hôm nay đến 180 ngày tới, bác khoảng chồng nhau và giữ phạm vi đang có Booking chiếm chỗ. API hàng loạt hỗ trợ thêm hoặc thay thế. Giờ lịch được diễn giải theo giờ Việt Nam. `src/app/api/mentor/availability/route.ts:7–53`; `src/app/api/mentor/availability/bulk/route.ts:31–85`; `src/lib/booking-time.ts:1–14`.
2. Mentee đã onboarding chọn 1–5 buổi 30 hoặc 60 phút. Backend kiểm tra giờ bắt đầu hơn 30 phút kể từ thời điểm kiểm tra và không quá 60 ngày, theo bước 30 phút, cùng ngày địa phương với giờ kết thúc, không chồng nhau và nằm trong khoảng khả dụng. Nếu đã kết nối, batch xác nhận ngay trong giao dịch, ghi `CONFIRMED`, `amountVnd = 0`. Tìm xung đột ở cả Mentor và Mentee với CONFIRMED, COMPLETED hoặc PENDING_PAYMENT còn hạn giữ. `src/components/booking-form.tsx:108–185`; `src/app/api/bookings/batch/route.ts:8–101`.
3. Nếu chưa kết nối, form lưu `PendingBookingIntent` PENDING. Đây là ý định đặt lịch; lúc này không sinh Booking hay khóa chỗ trong suốt thời gian chờ. Khi Mentor chấp nhận, cùng giao dịch kiểm tra lại điều kiện và tạo toàn bộ Booking hoặc đưa ý định sang NEEDS_RESELECTION, trong trường hợp này kết nối vẫn ACCEPTED. Từ chối hoặc hủy kết nối đưa ý định sang CANCELLED. `src/app/api/booking-intents/route.ts:29–73`; `src/app/api/connections/[id]/route.ts:23–72`.
4. Chỉ Booking CONFIRMED được chuyển trạng thái qua API nghiệp vụ. Hai bên tham gia có thể hủy khi còn ít nhất 12 giờ trước giờ bắt đầu. Chỉ Mentor được chuyển COMPLETED từ thời điểm buổi dự kiến kết thúc. Backend kiểm tra trạng thái và điều kiện thời gian khi ghi. Schema còn PENDING_PAYMENT và EXPIRED, hai trạng thái thuộc mô hình lịch sử thanh toán/giữ chỗ. `src/app/api/bookings/[id]/status/route.ts:15–74`; `prisma/schema.prisma:151–165,196–217`.

### BR-05. Roadmap và AI Chat

- **Roadmap.** Mentee có Profile và Intake mới sinh kế hoạch 4–12 tuần. Backend xác thực JSON AI hoặc sinh từ dữ liệu hồ sơ, gắn `AI`/`PROFILE`, và lưu một kế hoạch cho mỗi Mentee. Tạo lại cần xác nhận, giới hạn 30 giây kể từ lần cập nhật kế hoạch và thay toàn bộ tuần cũ, gồm tiến độ và liên kết Booking. Mentee đánh dấu/bỏ hoàn thành, gắn/gỡ Booking CONFIRMED hoặc COMPLETED của mình. Một Booking chỉ được gắn một tuần nhờ ràng buộc duy nhất. `src/app/api/mentee/roadmap/route.ts:41–110,117–158`; `src/lib/learning-roadmap.ts:24–46`; `prisma/schema.prisma:311–339`; `src/components/learning-roadmap.tsx:51–70`.
- **Chat.** API yêu cầu Mentee ACTIVE và chấp nhận cả tài khoản chưa có Intake. Tin gửi 1–1.500 ký tự, cooldown 3 giây dựa trên tin USER gần nhất đã lưu. Groq nhận tối đa 16 tin trước đó, có thể kèm ngữ cảnh hồ sơ và Roadmap, với timeout 22 giây. Khi thành công, giao dịch lưu cả hỏi và đáp; khi Groq lỗi, trả thông báo và không lưu cặp tin. Lấy tối đa 100 tin; xóa toàn bộ tin theo chủ tài khoản. `src/app/api/mentee/ai-chat/route.ts:6–69,83–118`; `src/components/mentee-ai-chat.tsx:54–65`.

### BR-06. Hồ sơ và giám sát Admin

Admin xem hồ sơ cá nhân bằng GET, đổi họ tên 2–120 ký tự bằng PATCH và đổi mật khẩu bằng PUT sau khi xác thực mật khẩu hiện tại. Mật khẩu mới khác mật khẩu cũ, dài 8–72 ký tự, lưu dạng bcrypt. Avatar dùng route chung theo tài khoản, lưu data URL trong PostgreSQL, tối đa 512 KiB và nhận JPEG, PNG hoặc WebP. Admin tra cứu người dùng và Booking qua màn giám sát; thao tác đổi trạng thái Booking dành cho người tham gia theo BR-04. `src/app/api/admin/profile/route.ts:7–51`; `src/components/admin-profile-editor.tsx:24–57`; `src/app/api/avatar/route.ts:13–31`; `src/lib/avatar.ts:2–16`; `prisma/schema.prisma:36–49`; `src/app/api/admin/bookings/route.ts:5–22`.

## A.6. Yêu cầu phi chức năng và truy vết kiểm chứng

Tất cả tiêu chí dưới đây **Unverified (Chưa xác minh)** về kết quả nghiệm thu. Đối chiếu tĩnh xác nhận một số cơ chế thiết kế, chưa có kết quả kiểm thử hoặc số liệu đo trong đợt rà soát.

| Mã | Nhóm | Quan sát và cách kiểm chứng | Kết quả nghiệm thu | Bằng chứng mã nguồn |
|---|---|---|---|---|
| NFR-01 | Bảo mật xác thực | Hash bcrypt, cookie HttpOnly, SameSite=Lax, Secure khi production. Kiểm tra vòng đời phiên và bundle khi nghiệm thu. | Unverified | `src/app/api/auth/register/route.ts:23–31`; `src/app/api/auth/login/route.ts:7–19`; `src/lib/auth.ts:15–34` |
| NFR-02 | Phân quyền | Có kiểm tra role/chủ sở hữu ở trang và API được chọn. Thử truy cập chéo theo ba vai trò, ID và phiên bị vô hiệu. | Unverified | `src/lib/auth.ts:20–34`; `src/app/api/connections/[id]/route.ts:13–29`; `src/app/api/mentee/roadmap/route.ts:117–148` |
| NFR-03 | Toàn vẹn dữ liệu | Giao dịch và khóa theo Mentor. Kiểm tra đồng thời một Mentor và một Mentee đặt qua nhiều Mentor; đối chiếu trạng thái và dữ liệu sau lỗi. | Unverified | `src/app/api/bookings/batch/route.ts:48–101`; `src/app/api/connections/[id]/route.ts:23–72`; `prisma/schema.prisma:196–217` |
| NFR-04 | Bảo vệ dữ liệu cá nhân | Payload AI xây theo danh sách trường nhưng có văn bản tự do và lịch sử. Có xóa lịch sử nội bộ. Dùng dữ liệu giả lập để kiểm tra payload, quyền và chính sách lưu giữ. | Unverified | `src/app/api/ai/mentor-matching/route.ts:90–118`; `src/app/api/mentee/roadmap/route.ts:67–82`; `src/app/api/mentee/ai-chat/route.ts:24–28,52–98` |
| NFR-05 | Hiệu năng | Mục tiêu p95 ≤ 2 giây cho tác vụ đọc nội bộ. Chạy 100–300 request với bộ dữ liệu và môi trường có ghi nhận; giới hạn truy vấn chỉ là bằng chứng thiết kế. | Unverified | `src/app/api/mentors/route.ts:47–65`; `src/app/api/admin/bookings/route.ts:11–22` |
| NFR-06 | Dịch vụ AI | Có timeout yêu cầu, cơ chế dự phòng hoặc lỗi có thông báo. Giả lập 429, 503, timeout, JSON sai và response body bị chậm. | Unverified | `src/lib/ai-provider.ts:30–39,75–116`; `src/app/api/mentee/ai-chat/route.ts:85–110`; `src/app/api/mentee/roadmap/route.ts:78–93` |
| NFR-07 | Khả dụng | Có xác nhận trước xóa chat/thay lộ trình và trạng thái lỗi/rỗng ở màn Booking. Kiểm thử tác vụ đại diện theo mỗi vai trò. | Unverified | `src/components/mentee-ai-chat.tsx:54–65`; `src/components/learning-roadmap.tsx:51–70`; `src/components/booking-management.tsx:63–67` |
| NFR-08 | Responsive | Bảng Booking có vùng cuộn riêng. Kiểm tra tràn trang và thao tác tại 375, 768, 1024, 1440 px. | Unverified | `src/components/booking-management.tsx:61–67` |
| NFR-09 | Dễ bảo trì | Có TypeScript strict, phân tách UI/API/lib và migration theo phiên bản. Chạy typecheck, lint và build ở môi trường nghiệm thu. | Unverified | `tsconfig.json:7–8`; `package.json:5–9`; `src/lib/learning-roadmap.ts:19–46`; `prisma/migrations/20261126170000_learning_roadmap/migration.sql:1–28` |
| NFR-10 | Khả năng truy cập | Có focus-visible và nhãn tại một số form. Kiểm thử bàn phím, thứ tự focus, tương phản và axe/Lighthouse. | Unverified | `src/app/globals.css:46`; `src/components/booking-management.tsx:61–65` |
| NFR-11 | Tương thích | Mục tiêu Chrome, Edge và Firefox. Chạy cùng bộ ca chính trên phiên bản được chốt, gồm ngày giờ, tải tệp và đặt lịch. | Unverified | `package.json:17–20`; `src/components/booking-form.tsx:108–185` |
| NFR-12 | Giám sát lỗi | Chat ghi mã HTTP/tên lỗi và DB check trả kết quả tổng quát. Một số route ghi đối tượng lỗi nguyên gốc. Gây lỗi có kiểm soát rồi kiểm tra log và dữ liệu nhạy cảm. | Unverified | `src/app/api/mentee/ai-chat/route.ts:99–109`; `src/app/api/db-check/route.ts:4–11`; `src/app/api/bookings/batch/route.ts:105–107` |

Phân tích chênh lệch và các ca nghiệm thu ưu tiên được ghi tại [02_gap_analysis.md](02_gap_analysis.md).

## A.7. Tuyến triển khai bổ sung

- Trang `/mentee/recommendations` kiểm tra vai trò. API gợi ý kiểm tra thêm MenteeIntake; đây là điều kiện truy xuất Top 5. `src/app/mentee/recommendations/page.tsx:4–5`; `src/app/api/mentors/recommendations/route.ts:12–15`.
- `/mentee/ai-advisor` có trang và API tư vấn theo Mentor ngoài menu chính. `/mentor/pricing` có màn cấu hình giá. `/mentee/orders` hiển thị lịch sử Booking qua API, còn tuyến chi tiết cũ chuyển hướng về trang danh sách. Các tuyến này không thay đổi phạm vi FR-25–27. `src/components/dashboard/portal-shell.tsx:11–35`; `src/app/mentee/ai-advisor/page.tsx:4–5`; `src/app/api/ai/mentor-advisor/route.ts:13–59`; `src/app/mentor/pricing/page.tsx:4–5`; `src/app/mentee/orders/[id]/page.tsx:2`; `src/app/api/orders/route.ts:4–14`.

Xem [danh mục màn hình](05_UI_UX/SCREEN_INVENTORY.md) và [bản đồ Route Handler](SOURCE_TRACEABILITY.md) để đối chiếu các tuyến công khai, tuyến theo vai trò và tuyến phụ.
