# Phần D – Kiến trúc hệ thống MentorMatch

## Ranh giới và cấu trúc

MentorMatch dùng một ứng dụng Next.js App Router. React dựng trang, layout và component. Thao tác tương tác gọi Route Handlers qua fetch; một số Server Components, gồm các dashboard/admin directory và chi tiết Mentor, đọc trực tiếp qua Prisma. Route Handlers nằm trong `src/app/api/**/route.ts` và trả phản hồi NextResponse. Kiểm tra phiên và role nằm ở helper và entry point. `package.json:5–35`; `src/app/admin/mentors/page.tsx:13–22`; `src/app/mentors/[id]/page.tsx:16–25`; `src/components/booking-form.tsx:151–185`; `src/lib/auth.ts:15–35`.

**Các thành phần.** Nhóm Identity xử lý phiên, onboarding, hồ sơ và xét duyệt. Nhóm Marketplace xử lý danh mục, lịch rảnh, kết nối và Booking. Nhóm học tập xử lý Matching, Advisor, Roadmap và Chat. Các nhóm cùng dùng Prisma Client + PrismaPg. Không có gói hoặc tiến trình NestJS trong manifest/cấu hình rà soát. `src/lib/prisma.ts:1–8`; xem [truy vết](../SOURCE_TRACEABILITY.md).

**Ranh giới ngoài.** AI Matching, Advisor và Roadmap sử dụng helper AI có tùy chọn Groq/OpenAI; Chat gọi Groq trực tiếp. Điểm Matching tính trong ứng dụng. Fallback tùy tính năng: Matching dùng rules, Roadmap dùng PROFILE, Chat trả lỗi. `src/lib/ai-provider.ts:45–125`; `src/app/api/ai/mentor-matching/route.ts:83–89,135–169`; `src/app/api/mentee/roadmap/route.ts:78–110`; `src/app/api/mentee/ai-chat/route.ts:85–110`.

**Triển khai phát triển.** Script dùng next dev hoặc build/start. Docker Compose mô tả PostgreSQL 16 Alpine, ánh xạ cổng và volume dữ liệu. Chưa xác minh topology production, chứng chỉ HTTPS, hạ tầng CDN, replica, provider được bật hoặc trạng thái container. `package.json:5–9`; `docker-compose.yml:1–18`; `next.config.ts:1–10`.

| Sơ đồ | Cách đọc |
|---|---|
| [01 · Ngữ cảnh](01_system_context.drawio) | Bốn nhóm tương tác và các dịch vụ AI theo điều kiện. |
| [02 · Kiến trúc tổng thể](02_high_level_architecture.drawio) | Browser, App Router, Route Handlers, ORM và provider. |
| [03 · Thành phần](03_component_diagram.drawio) | Phụ thuộc giữa nhóm chức năng và hạ tầng dùng chung. |
| [04 · Triển khai](04_deployment_diagram.drawio) | Cấu hình phát triển từ repo và dịch vụ ngoài. |
| [05 · DFD](05_data_flow.drawio) | Luồng dữ liệu tìm Mentor, kết nối/đặt lịch và xét duyệt. |

Luồng bổ sung có dữ liệu AI riêng. Roadmap lấy Profile và Intake, gọi provider có điều kiện rồi lưu LearningRoadmap/RoadmapWeek. Chat lấy hồ sơ/lịch sử theo chủ sở hữu, gọi Groq và ghi cặp tin nhắn khi thành công. Dữ liệu Chat có thể xóa qua API. `src/app/api/mentee/roadmap/route.ts:54–110`; `src/app/api/mentee/ai-chat/route.ts:24–28,52–118`.
