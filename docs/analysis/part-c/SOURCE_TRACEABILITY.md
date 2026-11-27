# Truy vết thiết kế dữ liệu

| Nguồn | Bằng chứng | Đầu ra |
|---|---|---|
| Schema và cấu hình | `prisma/schema.prisma:1–354`; `prisma.config.ts:1–8`; `prisma/migrations/migration_lock.toml`; `src/lib/prisma.ts`; `package.json:11–35` | Kiểu ORM và ánh xạ tất cả bảng |
| Tài khoản | `prisma/migrations/20261026113601_init_foundation/migration.sql`; `prisma/migrations/20261126100000_user_avatar/migration.sql`; `src/app/api/auth/register/route.ts:23–31`; `src/app/api/avatar/route.ts:13–31` | ERD 01/02, DIR-01–02 |
| Profile, Intake, minh chứng | `prisma/schema.prisma:61–90,243–277,297–309`; `prisma/migrations/20261029150801_mentor_daily_availability/migration.sql`; `prisma/migrations/20261126120000_mentor_evidence/migration.sql`; `src/app/api/onboarding/mentee/route.ts:11–23`; `src/app/api/onboarding/mentor/route.ts:15–29`; `src/app/api/admin/mentor-approvals/[id]/route.ts:24–58` | ERD 01/02, DIR-01/03, chênh lệch mảng |
| Marketplace và lịch | `prisma/migrations/20261027144750_mentor_marketplace/migration.sql`; `prisma/migrations/20261027152032_booking_foundation/migration.sql`; `src/app/api/mentor/availability/route.ts:7–53`; `src/app/api/mentors/recommendations/route.ts:27–86` | ERD 01/03, DIR-04–06/10 |
| Booking, ý định và đơn | `prisma/migrations/20261027164029_multi_booking_order/migration.sql`; `prisma/migrations/20261029193000_pending_booking_intents/migration.sql`; `src/app/api/bookings/batch/route.ts:48–101`; `src/app/api/connections/[id]/route.ts:23–72`; `src/app/api/bookings/[id]/status/route.ts:9–74` | ERD 01/03, DIR-07–09/14 |
| Roadmap và Chat | `prisma/migrations/20261126170000_learning_roadmap/migration.sql`; `prisma/migrations/20261126180000_ai_chat/migration.sql`; `src/app/api/mentee/roadmap/route.ts:41–158`; `src/app/api/mentee/ai-chat/route.ts:17–118`; `src/app/api/ai/mentor-matching/route.ts:135–169` | ERD 01/04, DIR-10–14 |
| Bối cảnh chức năng | [Phần A](../01_requirements_analysis.md); [Phần B](../part-b/drawio-final/README.md) | Kiểm tra phạm vi nghiệp vụ và truy vết tài liệu |

Từng cột và constraint có dòng nguồn tại [Data Dictionary](DATA_DICTIONARY.md) và [Database Constraints](DATABASE_CONSTRAINTS.md).
