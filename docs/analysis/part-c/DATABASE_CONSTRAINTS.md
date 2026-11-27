# Ràng buộc cơ sở dữ liệu

Đã kiểm tra từ schema/migration, chưa đối chiếu database runtime. Bảng dưới đây tổng hợp trạng thái cuối của chuỗi SQL. Tên và thứ tự cột là tên vật lý.

## Khóa chính

| Bảng | Constraint | Cột theo thứ tự | Migration |
|---|---|---|---|
| `users` | `users_pkey` | `id` | `prisma/migrations/20261026113601_init_foundation/migration.sql:24` |
| `mentee_profiles` | `mentee_profiles_pkey` | `id` | `prisma/migrations/20261026113601_init_foundation/migration.sql:37` |
| `mentor_profiles` | `mentor_profiles_pkey` | `id` | `prisma/migrations/20261026113601_init_foundation/migration.sql:51` |
| `topics` | `topics_pkey` | `id` | `prisma/migrations/20261026113601_init_foundation/migration.sql:61` |
| `mentor_topics` | `mentor_topics_pkey` | `mentor_id`, `topic_id` | `prisma/migrations/20261026113601_init_foundation/migration.sql:69` |
| `mentor_pricing` | `mentor_pricing_pkey` | `id` | `prisma/migrations/20261027144750_mentor_marketplace/migration.sql:14` |
| `connection_requests` | `connection_requests_pkey` | `id` | `prisma/migrations/20261027144750_mentor_marketplace/migration.sql:27` |
| `mentor_availabilities` | `mentor_availabilities_pkey` | `id` | `prisma/migrations/20261027152032_booking_foundation/migration.sql:16` |
| `bookings` | `bookings_pkey` | `id` | `prisma/migrations/20261027152032_booking_foundation/migration.sql:33` |
| `payment_orders` | `payment_orders_pkey` | `id` | `prisma/migrations/20261027152032_booking_foundation/migration.sql:45` |
| `payment_order_items` | `payment_order_items_pkey` | `id` | `prisma/migrations/20261027164029_multi_booking_order/migration.sql:13` |
| `mentor_date_availabilities` | `mentor_date_availabilities_pkey` | `id` | `prisma/migrations/20261029150801_mentor_daily_availability/migration.sql:10` |
| `mentor_intakes` | `mentor_intakes_pkey` | `id` | `prisma/migrations/20261029150801_mentor_daily_availability/migration.sql:31` |
| `mentee_intakes` | `mentee_intakes_pkey` | `id` | `prisma/migrations/20261029150801_mentor_daily_availability/migration.sql:46` |
| `pending_booking_intents` | `pending_booking_intents_pkey` | `id` | `prisma/migrations/20261029193000_pending_booking_intents/migration.sql:12` |
| `mentor_evidences` | `mentor_evidences_pkey` | `id` | `prisma/migrations/20261126120000_mentor_evidence/migration.sql:9` |
| `learning_roadmaps` | `learning_roadmaps_pkey` | `id` | `prisma/migrations/20261126170000_learning_roadmap/migration.sql:12` |
| `roadmap_weeks` | `roadmap_weeks_pkey` | `id` | `prisma/migrations/20261126170000_learning_roadmap/migration.sql:24` |
| `ai_chat_messages` | `ai_chat_messages_pkey` | `id` | `prisma/migrations/20261126180000_ai_chat/migration.sql:7` |

## Khóa ngoại và hành vi tham chiếu

| Constraint | Cột con → cột cha | Cột con bắt buộc | Con/cha | ON DELETE | ON UPDATE | Migration |
|---|---|---|---|---|---|---|
| `mentee_profiles_user_id_fkey` | `mentee_profiles.user_id` → `users.id` | Có | 0..1 | CASCADE | CASCADE | `prisma/migrations/20261026113601_init_foundation/migration.sql:88` |
| `mentor_profiles_user_id_fkey` | `mentor_profiles.user_id` → `users.id` | Có | 0..1 | CASCADE | CASCADE | `prisma/migrations/20261026113601_init_foundation/migration.sql:91` |
| `mentor_topics_mentor_id_fkey` | `mentor_topics.mentor_id` → `mentor_profiles.id` | Có | 0..N | CASCADE | CASCADE | `prisma/migrations/20261026113601_init_foundation/migration.sql:94` |
| `mentor_topics_topic_id_fkey` | `mentor_topics.topic_id` → `topics.id` | Có | 0..N | CASCADE | CASCADE | `prisma/migrations/20261026113601_init_foundation/migration.sql:97` |
| `mentor_pricing_mentor_id_fkey` | `mentor_pricing.mentor_id` → `mentor_profiles.id` | Có | 0..N | CASCADE | CASCADE | `prisma/migrations/20261027144750_mentor_marketplace/migration.sql:43` |
| `connection_requests_mentee_id_fkey` | `connection_requests.mentee_id` → `users.id` | Có | 0..N | CASCADE | CASCADE | `prisma/migrations/20261027144750_mentor_marketplace/migration.sql:46` |
| `connection_requests_mentor_id_fkey` | `connection_requests.mentor_id` → `users.id` | Có | 0..N | CASCADE | CASCADE | `prisma/migrations/20261027144750_mentor_marketplace/migration.sql:49` |
| `mentor_availabilities_mentor_id_fkey` | `mentor_availabilities.mentor_id` → `mentor_profiles.id` | Có | 0..N | CASCADE | CASCADE | `prisma/migrations/20261027152032_booking_foundation/migration.sql:61` |
| `bookings_mentee_id_fkey` | `bookings.mentee_id` → `users.id` | Có | 0..N | RESTRICT | CASCADE | `prisma/migrations/20261027152032_booking_foundation/migration.sql:64` |
| `bookings_mentor_id_fkey` | `bookings.mentor_id` → `users.id` | Có | 0..N | RESTRICT | CASCADE | `prisma/migrations/20261027152032_booking_foundation/migration.sql:67` |
| `payment_orders_booking_id_fkey` | `payment_orders.booking_id` → `bookings.id` | Không | 0..1 | SET NULL | CASCADE | `prisma/migrations/20261027164029_multi_booking_order/migration.sql:23` |
| `payment_order_items_order_id_fkey` | `payment_order_items.order_id` → `payment_orders.id` | Có | 0..N | CASCADE | CASCADE | `prisma/migrations/20261027164029_multi_booking_order/migration.sql:26` |
| `payment_order_items_booking_id_fkey` | `payment_order_items.booking_id` → `bookings.id` | Có | 0..1 | CASCADE | CASCADE | `prisma/migrations/20261027164029_multi_booking_order/migration.sql:29` |
| `mentor_date_availabilities_mentor_id_fkey` | `mentor_date_availabilities.mentor_id` → `mentor_profiles.id` | Có | 0..N | CASCADE | CASCADE | `prisma/migrations/20261029150801_mentor_daily_availability/migration.sql:62` |
| `mentor_intakes_userId_fkey` | `mentor_intakes.userId` → `users.id` | Có | 0..1 | CASCADE | CASCADE | `prisma/migrations/20261029150801_mentor_daily_availability/migration.sql:65` |
| `mentee_intakes_userId_fkey` | `mentee_intakes.userId` → `users.id` | Có | 0..1 | CASCADE | CASCADE | `prisma/migrations/20261029150801_mentor_daily_availability/migration.sql:68` |
| `pending_booking_intents_connection_request_id_fkey` | `pending_booking_intents.connection_request_id` → `connection_requests.id` | Có | 0..1 | CASCADE | CASCADE | `prisma/migrations/20261029193000_pending_booking_intents/migration.sql:16` |
| `mentor_evidences_user_id_fkey` | `mentor_evidences.user_id` → `users.id` | Có | 0..1 | CASCADE | CASCADE | `prisma/migrations/20261126120000_mentor_evidence/migration.sql:12` |
| `learning_roadmaps_mentee_id_fkey` | `learning_roadmaps.mentee_id` → `users.id` | Có | 0..1 | CASCADE | CASCADE | `prisma/migrations/20261126170000_learning_roadmap/migration.sql:30` |
| `roadmap_weeks_roadmap_id_fkey` | `roadmap_weeks.roadmap_id` → `learning_roadmaps.id` | Có | 0..N | CASCADE | CASCADE | `prisma/migrations/20261126170000_learning_roadmap/migration.sql:31` |
| `roadmap_weeks_booking_id_fkey` | `roadmap_weeks.booking_id` → `bookings.id` | Không | 0..1 | SET NULL | CASCADE | `prisma/migrations/20261126170000_learning_roadmap/migration.sql:32` |
| `ai_chat_messages_user_id_fkey` | `ai_chat_messages.user_id` → `users.id` | Có | 0..N | CASCADE | CASCADE | `prisma/migrations/20261126180000_ai_chat/migration.sql:11` |

Bảng cha cho một bản ghi con là đúng một nếu FK NOT NULL, và 0..1 nếu nullable. Cardinality được tính riêng theo từng FK. Không thấy NO ACTION trong FK cuối chuỗi. FK Booking → users dùng RESTRICT; hai FK nullable đến Booking dùng SET NULL. FK của Chat được khai báo qua hai dòng SQL liên tiếp.

## Index khai báo ngoài khóa chính

| Bảng | Index | Loại | Cột theo thứ tự | Migration |
|---|---|---|---|---|
| `users` | `users_email_key` | UNIQUE | `email` | `prisma/migrations/20261026113601_init_foundation/migration.sql:73` |
| `mentee_profiles` | `mentee_profiles_user_id_key` | UNIQUE | `user_id` | `prisma/migrations/20261026113601_init_foundation/migration.sql:76` |
| `mentor_profiles` | `mentor_profiles_user_id_key` | UNIQUE | `user_id` | `prisma/migrations/20261026113601_init_foundation/migration.sql:79` |
| `topics` | `topics_name_key` | UNIQUE | `name` | `prisma/migrations/20261026113601_init_foundation/migration.sql:82` |
| `topics` | `topics_slug_key` | UNIQUE | `slug` | `prisma/migrations/20261026113601_init_foundation/migration.sql:85` |
| `mentor_pricing` | `mentor_pricing_amount_vnd_idx` | Thường | `amount_vnd` | `prisma/migrations/20261027144750_mentor_marketplace/migration.sql:31` |
| `mentor_pricing` | `mentor_pricing_mentor_id_duration_key` | UNIQUE | `mentor_id`, `duration` | `prisma/migrations/20261027144750_mentor_marketplace/migration.sql:34` |
| `connection_requests` | `connection_requests_mentee_id_status_idx` | Thường | `mentee_id`, `status` | `prisma/migrations/20261027144750_mentor_marketplace/migration.sql:37` |
| `connection_requests` | `connection_requests_mentor_id_status_idx` | Thường | `mentor_id`, `status` | `prisma/migrations/20261027144750_mentor_marketplace/migration.sql:40` |
| `mentor_availabilities` | `mentor_availabilities_mentor_id_day_of_week_idx` | Thường | `mentor_id`, `day_of_week` | `prisma/migrations/20261027152032_booking_foundation/migration.sql:49` |
| `bookings` | `bookings_mentor_id_start_at_end_at_idx` | Thường | `mentor_id`, `start_at`, `end_at` | `prisma/migrations/20261027152032_booking_foundation/migration.sql:52` |
| `bookings` | `bookings_mentee_id_start_at_idx` | Thường | `mentee_id`, `start_at` | `prisma/migrations/20261027152032_booking_foundation/migration.sql:55` |
| `payment_orders` | `payment_orders_booking_id_key` | UNIQUE | `booking_id` | `prisma/migrations/20261027152032_booking_foundation/migration.sql:58` |
| `payment_order_items` | `payment_order_items_booking_id_key` | UNIQUE | `booking_id` | `prisma/migrations/20261027164029_multi_booking_order/migration.sql:17` |
| `payment_order_items` | `payment_order_items_order_id_idx` | Thường | `order_id` | `prisma/migrations/20261027164029_multi_booking_order/migration.sql:20` |
| `mentor_date_availabilities` | `mentor_date_availabilities_mentor_id_date_idx` | Thường | `mentor_id`, `date` | `prisma/migrations/20261029150801_mentor_daily_availability/migration.sql:50` |
| `mentor_date_availabilities` | `mentor_date_availabilities_mentor_id_date_start_min_key` | UNIQUE | `mentor_id`, `date`, `start_min` | `prisma/migrations/20261029150801_mentor_daily_availability/migration.sql:53` |
| `mentor_intakes` | `mentor_intakes_userId_key` | UNIQUE | `userId` | `prisma/migrations/20261029150801_mentor_daily_availability/migration.sql:56` |
| `mentee_intakes` | `mentee_intakes_userId_key` | UNIQUE | `userId` | `prisma/migrations/20261029150801_mentor_daily_availability/migration.sql:59` |
| `pending_booking_intents` | `pending_booking_intents_connection_request_id_key` | UNIQUE | `connection_request_id` | `prisma/migrations/20261029193000_pending_booking_intents/migration.sql:14` |
| `pending_booking_intents` | `pending_booking_intents_mentee_id_mentor_id_idx` | Thường | `mentee_id`, `mentor_id` | `prisma/migrations/20261029193000_pending_booking_intents/migration.sql:15` |
| `mentor_evidences` | `mentor_evidences_user_id_key` | UNIQUE | `user_id` | `prisma/migrations/20261126120000_mentor_evidence/migration.sql:11` |
| `learning_roadmaps` | `learning_roadmaps_mentee_id_key` | UNIQUE | `mentee_id` | `prisma/migrations/20261126170000_learning_roadmap/migration.sql:26` |
| `roadmap_weeks` | `roadmap_weeks_booking_id_key` | UNIQUE | `booking_id` | `prisma/migrations/20261126170000_learning_roadmap/migration.sql:27` |
| `roadmap_weeks` | `roadmap_weeks_roadmap_id_week_number_key` | UNIQUE | `roadmap_id`, `week_number` | `prisma/migrations/20261126170000_learning_roadmap/migration.sql:28` |
| `roadmap_weeks` | `roadmap_weeks_roadmap_id_week_number_idx` | Thường | `roadmap_id`, `week_number` | `prisma/migrations/20261126170000_learning_roadmap/migration.sql:29` |
| `ai_chat_messages` | `ai_chat_messages_user_id_created_at_idx` | Thường | `user_id`, `created_at` | `prisma/migrations/20261126180000_ai_chat/migration.sql:9` |

DDL dùng CREATE UNIQUE INDEX, gồm 16 index duy nhất ngoài PK. Theo khai báo SQL, unique trên cột nullable cho phép nhiều NULL. Index thường tuần Roadmap có cùng thứ tự cột với unique index tương ứng; lợi ích hoặc dư thừa trong workload chưa đo.

## Enum PostgreSQL

| Enum | Giá trị | Prisma / migration |
|---|---|---|
| `UserRole` | `MENTEE`, `MENTOR`, `ADMIN` | `prisma/schema.prisma:10`; `prisma/migrations/20261026113601_init_foundation/migration.sql:2` |
| `UserStatus` | `ACTIVE`, `SUSPENDED` | `prisma/schema.prisma:16`; `prisma/migrations/20261026113601_init_foundation/migration.sql:5` |
| `MentorApprovalStatus` | `PENDING`, `APPROVED`, `REJECTED` | `prisma/schema.prisma:21`; `prisma/migrations/20261026113601_init_foundation/migration.sql:8` |
| `EnglishLevel` | `A1`, `A2`, `B1`, `B2`, `C1`, `C2` | `prisma/schema.prisma:27`; `prisma/migrations/20261026113601_init_foundation/migration.sql:11` |
| `ConnectionRequestStatus` | `PENDING`, `ACCEPTED`, `REJECTED`, `CANCELLED` | `prisma/schema.prisma:127`; `prisma/migrations/20261027144750_mentor_marketplace/migration.sql:2` |
| `BookingStatus` | `PENDING_PAYMENT`, `CONFIRMED`, `EXPIRED`, `CANCELLED`, `COMPLETED` | `prisma/schema.prisma:151`; `prisma/migrations/20261027152032_booking_foundation/migration.sql:2` |
| `OrderStatus` | `PENDING`, `PAID`, `EXPIRED`, `CANCELLED`, `REFUNDED` | `prisma/schema.prisma:159`; `prisma/migrations/20261027152032_booking_foundation/migration.sql:5` |

## NOT NULL, DEFAULT, CHECK và đối chiếu

- Danh sách NOT NULL và DEFAULT theo từng cột nằm trong [Data Dictionary](DATA_DICTIONARY.md). Mỗi PK có thêm chỉ mục hỗ trợ do PostgreSQL tạo. DDL UUID PK không đặt default SQL; @default(uuid()) và @updatedAt thuộc cơ chế Prisma. @default(now()) tương ứng CURRENT_TIMESTAMP ở các cột liên quan.
- Tám cột mảng khai báo String[] trong Prisma nhưng SQL để nullable dù default là mảng rỗng: `mentor_intakes.skills`, `mentor_intakes.focusAreas`, `mentor_intakes.teachingLevels`, `mentor_intakes.teachingStyles`, `mentee_intakes.targetSkills`, `mentee_intakes.focusAreas`, `mentee_intakes.learningStyles`, `roadmap_weeks.activities`. SQL cho phép ghi NULL trực tiếp. DDL của pending_booking_intents.booking_ids khai báo NOT NULL. Xem migration 20261029150801 và 20261126170000.
- payment_orders.booking_id ban đầu NOT NULL và ON DELETE RESTRICT; migration 20261027164029 đổi thành nullable và SET NULL, giữ unique index. Đây là thay đổi lịch sử, phù hợp schema hiện hành. users.avatar_data_url được bổ sung sau migration khởi tạo.
- Không thấy CHECK hoặc EXCLUDE trong các migration. Vai trò tương thích với profile, giá trị trạng thái dạng VARCHAR, khung giờ, độ dài mảng, điều kiện chuyển trạng thái và Booking giao nhau cần đối chiếu tầng ứng dụng. Index hai mốc thời gian dùng truy vấn và không loại trừ khoảng giao nhau.
- pending_booking_intents.mentee_id, mentor_id, booking_ids và sessions không có FK. Quan hệ vật lý duy nhất từ Intent là connection_request_id → connection_requests.id. Giá trị VARCHAR của Intent, nguồn Roadmap và role tin nhắn không phải enum PostgreSQL.
