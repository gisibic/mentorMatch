# Từ điển dữ liệu MentorMatch

Nguồn cột vật lý, khả năng NULL và mặc định SQL là chuỗi migration trong repo. Tên camelCase là tên cột thực tế nếu field không có @map. Kiểu và quan hệ ORM lấy từ schema hiện hành. Đã kiểm tra từ schema/migration, chưa đối chiếu database runtime.

**Quy ước.** Required/Nullable trong cột PostgreSQL phản ánh NOT NULL của DDL; Prisma type giữ nguyên dấu ? và []. PK là khóa chính, FK là khóa ngoại, UK là unique index và IDX là index thường. @default(uuid()) sinh giá trị qua Prisma, @updatedAt do Prisma quản lý. Cột không có SQL DEFAULT được ghi “—”.

## User → `users`

Tài khoản, xác thực và định danh vai trò. `prisma/schema.prisma:36`; `prisma/migrations/20261026113601_init_foundation/migration.sql:14`.

| Field Prisma | Cột PostgreSQL | Prisma | PostgreSQL | NULL theo DDL | Khóa / index | Default Prisma → SQL | Tham chiếu và ý nghĩa | Bằng chứng |
|---|---|---|---|---|---|---|---|---|
| `id` | `id` | `String` | `UUID` | Required | PK | `uuid()` → — | Định danh bản ghi | `prisma/schema.prisma:37`; `prisma/migrations/20261026113601_init_foundation/migration.sql:15` |
| `email` | `email` | `String` | `VARCHAR(255)` | Required | UK `users_email_key` | — → — | Email dùng đăng nhập | `prisma/schema.prisma:38`; `prisma/migrations/20261026113601_init_foundation/migration.sql:16` |
| `passwordHash` | `password_hash` | `String` | `VARCHAR(255)` | Required | — | — → — | Giá trị băm mật khẩu | `prisma/schema.prisma:39`; `prisma/migrations/20261026113601_init_foundation/migration.sql:17` |
| `fullName` | `full_name` | `String` | `VARCHAR(120)` | Required | — | — → — | Họ tên hiển thị | `prisma/schema.prisma:40`; `prisma/migrations/20261026113601_init_foundation/migration.sql:18` |
| `avatarDataUrl` | `avatar_data_url` | `String?` | `TEXT` | Nullable | — | — → — | Ảnh đại diện lưu dạng data URL | `prisma/schema.prisma:41`; `prisma/migrations/20261126100000_user_avatar/migration.sql:1` |
| `role` | `role` | `UserRole` | `"UserRole"` | Required | — | — → — | Vai trò tài khoản hoặc bên gửi tin theo ngữ cảnh bảng | `prisma/schema.prisma:42`; `prisma/migrations/20261026113601_init_foundation/migration.sql:19` |
| `status` | `status` | `UserStatus` | `"UserStatus"` | Required | — | `ACTIVE` → `'ACTIVE'` | Trạng thái của bản ghi theo vòng đời tương ứng | `prisma/schema.prisma:43`; `prisma/migrations/20261026113601_init_foundation/migration.sql:20` |
| `createdAt` | `created_at` | `DateTime` | `TIMESTAMP(3)` | Required | — | `now()` → `CURRENT_TIMESTAMP` | Thời điểm tạo | `prisma/schema.prisma:46`; `prisma/migrations/20261026113601_init_foundation/migration.sql:21` |
| `updatedAt` | `updated_at` | `DateTime` | `TIMESTAMP(3)` | Required | — | `@updatedAt` → — | Thời điểm cập nhật do Prisma quản lý | `prisma/schema.prisma:47`; `prisma/migrations/20261026113601_init_foundation/migration.sql:22` |

**Field quan hệ Prisma.** Các field dưới đây được dùng khi truy vấn ORM và không tạo cột riêng.

| Field | Kiểu | Ánh xạ | Bằng chứng |
|---|---|---|---|
| `id` | `String` | Điều hướng ngược tới `String` | `prisma/schema.prisma:37` |
| `email` | `String` | Điều hướng ngược tới `String` | `prisma/schema.prisma:38` |
| `passwordHash` | `String` | Điều hướng ngược tới `String` | `prisma/schema.prisma:39` |
| `fullName` | `String` | Điều hướng ngược tới `String` | `prisma/schema.prisma:40` |
| `avatarDataUrl` | `String?` | Điều hướng ngược tới `String` | `prisma/schema.prisma:41` |
| `role` | `UserRole` | Điều hướng ngược tới `UserRole` | `prisma/schema.prisma:42` |
| `status` | `UserStatus` | Điều hướng ngược tới `UserStatus` | `prisma/schema.prisma:43` |
| `mentee` | `MenteeProfile?` | Điều hướng ngược tới `MenteeProfile` | `prisma/schema.prisma:44` |
| `mentor` | `MentorProfile?` | Điều hướng ngược tới `MentorProfile` | `prisma/schema.prisma:45` |
| `createdAt` | `DateTime` | Điều hướng ngược tới `DateTime` | `prisma/schema.prisma:46` |
| `updatedAt` | `DateTime` | Điều hướng ngược tới `DateTime` | `prisma/schema.prisma:47` |
| `sentRequests` | `ConnectionRequest[]` | Điều hướng ngược tới `ConnectionRequest` | `prisma/schema.prisma:48` |
| `receivedRequests` | `ConnectionRequest[]` | Điều hướng ngược tới `ConnectionRequest` | `prisma/schema.prisma:49` |
| `menteeBookings` | `Booking[]` | Điều hướng ngược tới `Booking` | `prisma/schema.prisma:50` |
| `mentorBookings` | `Booking[]` | Điều hướng ngược tới `Booking` | `prisma/schema.prisma:51` |
| `mentorIntake` | `MentorIntake?` | Điều hướng ngược tới `MentorIntake` | `prisma/schema.prisma:52` |
| `menteeIntake` | `MenteeIntake?` | Điều hướng ngược tới `MenteeIntake` | `prisma/schema.prisma:53` |
| `mentorEvidence` | `MentorEvidence?` | Điều hướng ngược tới `MentorEvidence` | `prisma/schema.prisma:54` |
| `learningRoadmap` | `LearningRoadmap?` | Điều hướng ngược tới `LearningRoadmap` | `prisma/schema.prisma:55` |
| `aiChatMessages` | `AiChatMessage[]` | Điều hướng ngược tới `AiChatMessage` | `prisma/schema.prisma:56` |

## MenteeProfile → `mentee_profiles`

Hồ sơ học tập cơ bản của Mentee. `prisma/schema.prisma:61`; `prisma/migrations/20261026113601_init_foundation/migration.sql:28`.

| Field Prisma | Cột PostgreSQL | Prisma | PostgreSQL | NULL theo DDL | Khóa / index | Default Prisma → SQL | Tham chiếu và ý nghĩa | Bằng chứng |
|---|---|---|---|---|---|---|---|---|
| `id` | `id` | `String` | `UUID` | Required | PK | `uuid()` → — | Định danh bản ghi | `prisma/schema.prisma:62`; `prisma/migrations/20261026113601_init_foundation/migration.sql:29` |
| `userId` | `user_id` | `String` | `UUID` | Required | FK, UK `mentee_profiles_user_id_key` | — → — | Định danh tài khoản gắn bản ghi. FK → `users.id` | `prisma/schema.prisma:63`; `prisma/migrations/20261026113601_init_foundation/migration.sql:30` |
| `currentLevel` | `current_level` | `EnglishLevel` | `"EnglishLevel"` | Required | — | `A1` → `'A1'` | Trình độ tiếng Anh hiện tại | `prisma/schema.prisma:65`; `prisma/migrations/20261026113601_init_foundation/migration.sql:31` |
| `weeklyHours` | `weekly_hours` | `Int` | `INTEGER` | Required | — | `3` → `3` | Số giờ học mỗi tuần | `prisma/schema.prisma:66`; `prisma/migrations/20261026113601_init_foundation/migration.sql:32` |
| `learningGoal` | `learning_goal` | `String?` | `TEXT` | Nullable | — | — → — | Mục tiêu học cơ bản | `prisma/schema.prisma:67`; `prisma/migrations/20261026113601_init_foundation/migration.sql:33` |
| `createdAt` | `created_at` | `DateTime` | `TIMESTAMP(3)` | Required | — | `now()` → `CURRENT_TIMESTAMP` | Thời điểm tạo | `prisma/schema.prisma:68`; `prisma/migrations/20261026113601_init_foundation/migration.sql:34` |
| `updatedAt` | `updated_at` | `DateTime` | `TIMESTAMP(3)` | Required | — | `@updatedAt` → — | Thời điểm cập nhật do Prisma quản lý | `prisma/schema.prisma:69`; `prisma/migrations/20261026113601_init_foundation/migration.sql:35` |

**Field quan hệ Prisma.** Các field dưới đây được dùng khi truy vấn ORM và không tạo cột riêng.

| Field | Kiểu | Ánh xạ | Bằng chứng |
|---|---|---|---|
| `id` | `String` | Điều hướng ngược tới `String` | `prisma/schema.prisma:62` |
| `userId` | `String` | Điều hướng ngược tới `String` | `prisma/schema.prisma:63` |
| `user` | `User` | Sở hữu FK qua `userId`, tham chiếu `User.id` | `prisma/schema.prisma:64` |
| `currentLevel` | `EnglishLevel` | Điều hướng ngược tới `EnglishLevel` | `prisma/schema.prisma:65` |
| `weeklyHours` | `Int` | Điều hướng ngược tới `Int` | `prisma/schema.prisma:66` |
| `learningGoal` | `String?` | Điều hướng ngược tới `String` | `prisma/schema.prisma:67` |
| `createdAt` | `DateTime` | Điều hướng ngược tới `DateTime` | `prisma/schema.prisma:68` |
| `updatedAt` | `DateTime` | Điều hướng ngược tới `DateTime` | `prisma/schema.prisma:69` |

## MentorProfile → `mentor_profiles`

Hồ sơ chuyên môn và trạng thái xét duyệt của Mentor. `prisma/schema.prisma:74`; `prisma/migrations/20261026113601_init_foundation/migration.sql:41`.

| Field Prisma | Cột PostgreSQL | Prisma | PostgreSQL | NULL theo DDL | Khóa / index | Default Prisma → SQL | Tham chiếu và ý nghĩa | Bằng chứng |
|---|---|---|---|---|---|---|---|---|
| `id` | `id` | `String` | `UUID` | Required | PK | `uuid()` → — | Định danh bản ghi | `prisma/schema.prisma:75`; `prisma/migrations/20261026113601_init_foundation/migration.sql:42` |
| `userId` | `user_id` | `String` | `UUID` | Required | FK, UK `mentor_profiles_user_id_key` | — → — | Định danh tài khoản gắn bản ghi. FK → `users.id` | `prisma/schema.prisma:76`; `prisma/migrations/20261026113601_init_foundation/migration.sql:43` |
| `bio` | `bio` | `String?` | `TEXT` | Nullable | — | — → — | Tiểu sử chuyên môn | `prisma/schema.prisma:78`; `prisma/migrations/20261026113601_init_foundation/migration.sql:44` |
| `experienceYears` | `experience_years` | `Int` | `INTEGER` | Required | — | `0` → `0` | Số năm kinh nghiệm | `prisma/schema.prisma:79`; `prisma/migrations/20261026113601_init_foundation/migration.sql:45` |
| `approvalStatus` | `approval_status` | `MentorApprovalStatus` | `"MentorApprovalStatus"` | Required | — | `PENDING` → `'PENDING'` | Kết quả xét duyệt hồ sơ Mentor | `prisma/schema.prisma:80`; `prisma/migrations/20261026113601_init_foundation/migration.sql:46` |
| `maxMentees` | `max_mentees` | `Int` | `INTEGER` | Required | — | `5` → `5` | Chỉ tiêu Mentee Mentor khai báo | `prisma/schema.prisma:81`; `prisma/migrations/20261026113601_init_foundation/migration.sql:47` |
| `createdAt` | `created_at` | `DateTime` | `TIMESTAMP(3)` | Required | — | `now()` → `CURRENT_TIMESTAMP` | Thời điểm tạo | `prisma/schema.prisma:86`; `prisma/migrations/20261026113601_init_foundation/migration.sql:48` |
| `updatedAt` | `updated_at` | `DateTime` | `TIMESTAMP(3)` | Required | — | `@updatedAt` → — | Thời điểm cập nhật do Prisma quản lý | `prisma/schema.prisma:87`; `prisma/migrations/20261026113601_init_foundation/migration.sql:49` |

**Field quan hệ Prisma.** Các field dưới đây được dùng khi truy vấn ORM và không tạo cột riêng.

| Field | Kiểu | Ánh xạ | Bằng chứng |
|---|---|---|---|
| `id` | `String` | Điều hướng ngược tới `String` | `prisma/schema.prisma:75` |
| `userId` | `String` | Điều hướng ngược tới `String` | `prisma/schema.prisma:76` |
| `user` | `User` | Sở hữu FK qua `userId`, tham chiếu `User.id` | `prisma/schema.prisma:77` |
| `bio` | `String?` | Điều hướng ngược tới `String` | `prisma/schema.prisma:78` |
| `experienceYears` | `Int` | Điều hướng ngược tới `Int` | `prisma/schema.prisma:79` |
| `approvalStatus` | `MentorApprovalStatus` | Điều hướng ngược tới `MentorApprovalStatus` | `prisma/schema.prisma:80` |
| `maxMentees` | `Int` | Điều hướng ngược tới `Int` | `prisma/schema.prisma:81` |
| `topics` | `MentorTopic[]` | Điều hướng ngược tới `MentorTopic` | `prisma/schema.prisma:82` |
| `prices` | `MentorPricing[]` | Điều hướng ngược tới `MentorPricing` | `prisma/schema.prisma:83` |
| `availabilities` | `MentorAvailability[]` | Điều hướng ngược tới `MentorAvailability` | `prisma/schema.prisma:84` |
| `dateAvailabilities` | `MentorDateAvailability[]` | Điều hướng ngược tới `MentorDateAvailability` | `prisma/schema.prisma:85` |
| `createdAt` | `DateTime` | Điều hướng ngược tới `DateTime` | `prisma/schema.prisma:86` |
| `updatedAt` | `DateTime` | Điều hướng ngược tới `DateTime` | `prisma/schema.prisma:87` |

## Topic → `topics`

Danh mục chủ đề hướng dẫn. `prisma/schema.prisma:92`; `prisma/migrations/20261026113601_init_foundation/migration.sql:55`.

| Field Prisma | Cột PostgreSQL | Prisma | PostgreSQL | NULL theo DDL | Khóa / index | Default Prisma → SQL | Tham chiếu và ý nghĩa | Bằng chứng |
|---|---|---|---|---|---|---|---|---|
| `id` | `id` | `String` | `UUID` | Required | PK | `uuid()` → — | Định danh bản ghi | `prisma/schema.prisma:93`; `prisma/migrations/20261026113601_init_foundation/migration.sql:56` |
| `name` | `name` | `String` | `VARCHAR(120)` | Required | UK `topics_name_key` | — → — | Tên chủ đề | `prisma/schema.prisma:94`; `prisma/migrations/20261026113601_init_foundation/migration.sql:57` |
| `slug` | `slug` | `String` | `VARCHAR(120)` | Required | UK `topics_slug_key` | — → — | Mã chủ đề dạng slug | `prisma/schema.prisma:95`; `prisma/migrations/20261026113601_init_foundation/migration.sql:58` |
| `createdAt` | `created_at` | `DateTime` | `TIMESTAMP(3)` | Required | — | `now()` → `CURRENT_TIMESTAMP` | Thời điểm tạo | `prisma/schema.prisma:97`; `prisma/migrations/20261026113601_init_foundation/migration.sql:59` |

**Field quan hệ Prisma.** Các field dưới đây được dùng khi truy vấn ORM và không tạo cột riêng.

| Field | Kiểu | Ánh xạ | Bằng chứng |
|---|---|---|---|
| `id` | `String` | Điều hướng ngược tới `String` | `prisma/schema.prisma:93` |
| `name` | `String` | Điều hướng ngược tới `String` | `prisma/schema.prisma:94` |
| `slug` | `String` | Điều hướng ngược tới `String` | `prisma/schema.prisma:95` |
| `mentors` | `MentorTopic[]` | Điều hướng ngược tới `MentorTopic` | `prisma/schema.prisma:96` |
| `createdAt` | `DateTime` | Điều hướng ngược tới `DateTime` | `prisma/schema.prisma:97` |

## MentorTopic → `mentor_topics`

Bảng nối vật lý giữa hồ sơ Mentor và chủ đề. `prisma/schema.prisma:102`; `prisma/migrations/20261026113601_init_foundation/migration.sql:65`.

| Field Prisma | Cột PostgreSQL | Prisma | PostgreSQL | NULL theo DDL | Khóa / index | Default Prisma → SQL | Tham chiếu và ý nghĩa | Bằng chứng |
|---|---|---|---|---|---|---|---|---|
| `mentorId` | `mentor_id` | `String` | `UUID` | Required | PK ghép, FK | — → — | Định danh Mentor theo quan hệ của bảng. FK → `mentor_profiles.id` | `prisma/schema.prisma:103`; `prisma/migrations/20261026113601_init_foundation/migration.sql:66` |
| `topicId` | `topic_id` | `String` | `UUID` | Required | PK ghép, FK | — → — | Chủ đề được Mentor khai báo. FK → `topics.id` | `prisma/schema.prisma:104`; `prisma/migrations/20261026113601_init_foundation/migration.sql:67` |

**Field quan hệ Prisma.** Các field dưới đây được dùng khi truy vấn ORM và không tạo cột riêng.

| Field | Kiểu | Ánh xạ | Bằng chứng |
|---|---|---|---|
| `mentorId` | `String` | Điều hướng ngược tới `String` | `prisma/schema.prisma:103` |
| `topicId` | `String` | Điều hướng ngược tới `String` | `prisma/schema.prisma:104` |
| `mentor` | `MentorProfile` | Sở hữu FK qua `mentorId`, tham chiếu `MentorProfile.id` | `prisma/schema.prisma:105` |
| `topic` | `Topic` | Sở hữu FK qua `topicId`, tham chiếu `Topic.id` | `prisma/schema.prisma:106` |

## MentorPricing → `mentor_pricing`

Mức giá theo thời lượng của Mentor; không xác nhận có thanh toán. `prisma/schema.prisma:112`; `prisma/migrations/20261027144750_mentor_marketplace/migration.sql:5`.

| Field Prisma | Cột PostgreSQL | Prisma | PostgreSQL | NULL theo DDL | Khóa / index | Default Prisma → SQL | Tham chiếu và ý nghĩa | Bằng chứng |
|---|---|---|---|---|---|---|---|---|
| `id` | `id` | `String` | `UUID` | Required | PK | `uuid()` → — | Định danh bản ghi | `prisma/schema.prisma:113`; `prisma/migrations/20261027144750_mentor_marketplace/migration.sql:6` |
| `mentorId` | `mentor_id` | `String` | `UUID` | Required | FK, UK ghép `mentor_pricing_mentor_id_duration_key` | — → — | Định danh Mentor theo quan hệ của bảng. FK → `mentor_profiles.id` | `prisma/schema.prisma:114`; `prisma/migrations/20261027144750_mentor_marketplace/migration.sql:7` |
| `duration` | `duration` | `Int` | `INTEGER` | Required | UK ghép `mentor_pricing_mentor_id_duration_key` | — → — | Thời lượng tính theo phút | `prisma/schema.prisma:116`; `prisma/migrations/20261027144750_mentor_marketplace/migration.sql:8` |
| `amountVnd` | `amount_vnd` | `Int` | `INTEGER` | Required | IDX `mentor_pricing_amount_vnd_idx` | — → — | Số tiền tính theo VND | `prisma/schema.prisma:117`; `prisma/migrations/20261027144750_mentor_marketplace/migration.sql:9` |
| `isActive` | `is_active` | `Boolean` | `BOOLEAN` | Required | — | `true` → `true` | Cờ sử dụng cấu hình giá | `prisma/schema.prisma:118`; `prisma/migrations/20261027144750_mentor_marketplace/migration.sql:10` |
| `createdAt` | `created_at` | `DateTime` | `TIMESTAMP(3)` | Required | — | `now()` → `CURRENT_TIMESTAMP` | Thời điểm tạo | `prisma/schema.prisma:119`; `prisma/migrations/20261027144750_mentor_marketplace/migration.sql:11` |
| `updatedAt` | `updated_at` | `DateTime` | `TIMESTAMP(3)` | Required | — | `@updatedAt` → — | Thời điểm cập nhật do Prisma quản lý | `prisma/schema.prisma:120`; `prisma/migrations/20261027144750_mentor_marketplace/migration.sql:12` |

**Field quan hệ Prisma.** Các field dưới đây được dùng khi truy vấn ORM và không tạo cột riêng.

| Field | Kiểu | Ánh xạ | Bằng chứng |
|---|---|---|---|
| `id` | `String` | Điều hướng ngược tới `String` | `prisma/schema.prisma:113` |
| `mentorId` | `String` | Điều hướng ngược tới `String` | `prisma/schema.prisma:114` |
| `mentor` | `MentorProfile` | Sở hữu FK qua `mentorId`, tham chiếu `MentorProfile.id` | `prisma/schema.prisma:115` |
| `duration` | `Int` | Điều hướng ngược tới `Int` | `prisma/schema.prisma:116` |
| `amountVnd` | `Int` | Điều hướng ngược tới `Int` | `prisma/schema.prisma:117` |
| `isActive` | `Boolean` | Điều hướng ngược tới `Boolean` | `prisma/schema.prisma:118` |
| `createdAt` | `DateTime` | Điều hướng ngược tới `DateTime` | `prisma/schema.prisma:119` |
| `updatedAt` | `DateTime` | Điều hướng ngược tới `DateTime` | `prisma/schema.prisma:120` |

## ConnectionRequest → `connection_requests`

Yêu cầu kết nối giữa tài khoản học và tài khoản hướng dẫn. `prisma/schema.prisma:134`; `prisma/migrations/20261027144750_mentor_marketplace/migration.sql:18`.

| Field Prisma | Cột PostgreSQL | Prisma | PostgreSQL | NULL theo DDL | Khóa / index | Default Prisma → SQL | Tham chiếu và ý nghĩa | Bằng chứng |
|---|---|---|---|---|---|---|---|---|
| `id` | `id` | `String` | `UUID` | Required | PK | `uuid()` → — | Định danh bản ghi | `prisma/schema.prisma:135`; `prisma/migrations/20261027144750_mentor_marketplace/migration.sql:19` |
| `menteeId` | `mentee_id` | `String` | `UUID` | Required | FK, IDX `connection_requests_mentee_id_status_idx` | — → — | Định danh Mentee theo ngữ cảnh bảng. FK → `users.id` | `prisma/schema.prisma:136`; `prisma/migrations/20261027144750_mentor_marketplace/migration.sql:20` |
| `mentorId` | `mentor_id` | `String` | `UUID` | Required | FK, IDX `connection_requests_mentor_id_status_idx` | — → — | Định danh Mentor theo quan hệ của bảng. FK → `users.id` | `prisma/schema.prisma:137`; `prisma/migrations/20261027144750_mentor_marketplace/migration.sql:21` |
| `message` | `message` | `String` | `VARCHAR(500)` | Required | — | — → — | Lời nhắn yêu cầu kết nối | `prisma/schema.prisma:140`; `prisma/migrations/20261027144750_mentor_marketplace/migration.sql:22` |
| `status` | `status` | `ConnectionRequestStatus` | `"ConnectionRequestStatus"` | Required | IDX `connection_requests_mentee_id_status_idx`, IDX `connection_requests_mentor_id_status_idx` | `PENDING` → `'PENDING'` | Trạng thái của bản ghi theo vòng đời tương ứng | `prisma/schema.prisma:142`; `prisma/migrations/20261027144750_mentor_marketplace/migration.sql:23` |
| `createdAt` | `created_at` | `DateTime` | `TIMESTAMP(3)` | Required | — | `now()` → `CURRENT_TIMESTAMP` | Thời điểm tạo | `prisma/schema.prisma:143`; `prisma/migrations/20261027144750_mentor_marketplace/migration.sql:24` |
| `updatedAt` | `updated_at` | `DateTime` | `TIMESTAMP(3)` | Required | — | `@updatedAt` → — | Thời điểm cập nhật do Prisma quản lý | `prisma/schema.prisma:144`; `prisma/migrations/20261027144750_mentor_marketplace/migration.sql:25` |

**Field quan hệ Prisma.** Các field dưới đây được dùng khi truy vấn ORM và không tạo cột riêng.

| Field | Kiểu | Ánh xạ | Bằng chứng |
|---|---|---|---|
| `id` | `String` | Điều hướng ngược tới `String` | `prisma/schema.prisma:135` |
| `menteeId` | `String` | Điều hướng ngược tới `String` | `prisma/schema.prisma:136` |
| `mentorId` | `String` | Điều hướng ngược tới `String` | `prisma/schema.prisma:137` |
| `mentee` | `User` | Sở hữu FK qua `menteeId`, tham chiếu `User.id` | `prisma/schema.prisma:138` |
| `mentor` | `User` | Sở hữu FK qua `mentorId`, tham chiếu `User.id` | `prisma/schema.prisma:139` |
| `message` | `String` | Điều hướng ngược tới `String` | `prisma/schema.prisma:140` |
| `pendingBookingIntent` | `PendingBookingIntent?` | Điều hướng ngược tới `PendingBookingIntent` | `prisma/schema.prisma:141` |
| `status` | `ConnectionRequestStatus` | Điều hướng ngược tới `ConnectionRequestStatus` | `prisma/schema.prisma:142` |
| `createdAt` | `DateTime` | Điều hướng ngược tới `DateTime` | `prisma/schema.prisma:143` |
| `updatedAt` | `DateTime` | Điều hướng ngược tới `DateTime` | `prisma/schema.prisma:144` |

## MentorAvailability → `mentor_availabilities`

Mô hình lịch tuần lưu trong schema; luồng đặt lịch hiện hành dùng lịch theo ngày. `prisma/schema.prisma:167`; `prisma/migrations/20261027152032_booking_foundation/migration.sql:8`.

| Field Prisma | Cột PostgreSQL | Prisma | PostgreSQL | NULL theo DDL | Khóa / index | Default Prisma → SQL | Tham chiếu và ý nghĩa | Bằng chứng |
|---|---|---|---|---|---|---|---|---|
| `id` | `id` | `String` | `UUID` | Required | PK | `uuid()` → — | Định danh bản ghi | `prisma/schema.prisma:168`; `prisma/migrations/20261027152032_booking_foundation/migration.sql:9` |
| `mentorId` | `mentor_id` | `String` | `UUID` | Required | FK, IDX `mentor_availabilities_mentor_id_day_of_week_idx` | — → — | Định danh Mentor theo quan hệ của bảng. FK → `mentor_profiles.id` | `prisma/schema.prisma:169`; `prisma/migrations/20261027152032_booking_foundation/migration.sql:10` |
| `dayOfWeek` | `day_of_week` | `Int` | `INTEGER` | Required | IDX `mentor_availabilities_mentor_id_day_of_week_idx` | — → — | Ngày trong tuần, thứ Hai = 1 | `prisma/schema.prisma:171`; `prisma/migrations/20261027152032_booking_foundation/migration.sql:11` |
| `startMin` | `start_min` | `Int` | `INTEGER` | Required | — | — → — | Phút bắt đầu tính từ 00:00 địa phương | `prisma/schema.prisma:172`; `prisma/migrations/20261027152032_booking_foundation/migration.sql:12` |
| `endMin` | `end_min` | `Int` | `INTEGER` | Required | — | — → — | Phút kết thúc tính từ 00:00 địa phương | `prisma/schema.prisma:173`; `prisma/migrations/20261027152032_booking_foundation/migration.sql:13` |
| `createdAt` | `created_at` | `DateTime` | `TIMESTAMP(3)` | Required | — | `now()` → `CURRENT_TIMESTAMP` | Thời điểm tạo | `prisma/schema.prisma:174`; `prisma/migrations/20261027152032_booking_foundation/migration.sql:14` |

**Field quan hệ Prisma.** Các field dưới đây được dùng khi truy vấn ORM và không tạo cột riêng.

| Field | Kiểu | Ánh xạ | Bằng chứng |
|---|---|---|---|
| `id` | `String` | Điều hướng ngược tới `String` | `prisma/schema.prisma:168` |
| `mentorId` | `String` | Điều hướng ngược tới `String` | `prisma/schema.prisma:169` |
| `mentor` | `MentorProfile` | Sở hữu FK qua `mentorId`, tham chiếu `MentorProfile.id` | `prisma/schema.prisma:170` |
| `dayOfWeek` | `Int` | Điều hướng ngược tới `Int` | `prisma/schema.prisma:171` |
| `startMin` | `Int` | Điều hướng ngược tới `Int` | `prisma/schema.prisma:172` |
| `endMin` | `Int` | Điều hướng ngược tới `Int` | `prisma/schema.prisma:173` |
| `createdAt` | `DateTime` | Điều hướng ngược tới `DateTime` | `prisma/schema.prisma:174` |

## MentorDateAvailability → `mentor_date_availabilities`

Khung rảnh cụ thể theo ngày giờ Việt Nam. `prisma/schema.prisma:182`; `prisma/migrations/20261029150801_mentor_daily_availability/migration.sql:2`.

| Field Prisma | Cột PostgreSQL | Prisma | PostgreSQL | NULL theo DDL | Khóa / index | Default Prisma → SQL | Tham chiếu và ý nghĩa | Bằng chứng |
|---|---|---|---|---|---|---|---|---|
| `id` | `id` | `String` | `UUID` | Required | PK | `uuid()` → — | Định danh bản ghi | `prisma/schema.prisma:183`; `prisma/migrations/20261029150801_mentor_daily_availability/migration.sql:3` |
| `mentorId` | `mentor_id` | `String` | `UUID` | Required | FK, IDX `mentor_date_availabilities_mentor_id_date_idx`, UK ghép `mentor_date_availabilities_mentor_id_date_start_min_key` | — → — | Định danh Mentor theo quan hệ của bảng. FK → `mentor_profiles.id` | `prisma/schema.prisma:184`; `prisma/migrations/20261029150801_mentor_daily_availability/migration.sql:4` |
| `date` | `date` | `String` | `VARCHAR(10)` | Required | IDX `mentor_date_availabilities_mentor_id_date_idx`, UK ghép `mentor_date_availabilities_mentor_id_date_start_min_key` | — → — | Ngày địa phương dạng YYYY-MM-DD | `prisma/schema.prisma:186`; `prisma/migrations/20261029150801_mentor_daily_availability/migration.sql:5` |
| `startMin` | `start_min` | `Int` | `INTEGER` | Required | UK ghép `mentor_date_availabilities_mentor_id_date_start_min_key` | — → — | Phút bắt đầu tính từ 00:00 địa phương | `prisma/schema.prisma:187`; `prisma/migrations/20261029150801_mentor_daily_availability/migration.sql:6` |
| `endMin` | `end_min` | `Int` | `INTEGER` | Required | — | — → — | Phút kết thúc tính từ 00:00 địa phương | `prisma/schema.prisma:188`; `prisma/migrations/20261029150801_mentor_daily_availability/migration.sql:7` |
| `createdAt` | `created_at` | `DateTime` | `TIMESTAMP(3)` | Required | — | `now()` → `CURRENT_TIMESTAMP` | Thời điểm tạo | `prisma/schema.prisma:189`; `prisma/migrations/20261029150801_mentor_daily_availability/migration.sql:8` |

**Field quan hệ Prisma.** Các field dưới đây được dùng khi truy vấn ORM và không tạo cột riêng.

| Field | Kiểu | Ánh xạ | Bằng chứng |
|---|---|---|---|
| `id` | `String` | Điều hướng ngược tới `String` | `prisma/schema.prisma:183` |
| `mentorId` | `String` | Điều hướng ngược tới `String` | `prisma/schema.prisma:184` |
| `mentor` | `MentorProfile` | Sở hữu FK qua `mentorId`, tham chiếu `MentorProfile.id` | `prisma/schema.prisma:185` |
| `date` | `String` | Điều hướng ngược tới `String` | `prisma/schema.prisma:186` |
| `startMin` | `Int` | Điều hướng ngược tới `Int` | `prisma/schema.prisma:187` |
| `endMin` | `Int` | Điều hướng ngược tới `Int` | `prisma/schema.prisma:188` |
| `createdAt` | `DateTime` | Điều hướng ngược tới `DateTime` | `prisma/schema.prisma:189` |

## Booking → `bookings`

Buổi học đã được ghi nhận cùng người tham gia, thời gian và trạng thái. `prisma/schema.prisma:196`; `prisma/migrations/20261027152032_booking_foundation/migration.sql:20`.

| Field Prisma | Cột PostgreSQL | Prisma | PostgreSQL | NULL theo DDL | Khóa / index | Default Prisma → SQL | Tham chiếu và ý nghĩa | Bằng chứng |
|---|---|---|---|---|---|---|---|---|
| `id` | `id` | `String` | `UUID` | Required | PK | `uuid()` → — | Định danh bản ghi | `prisma/schema.prisma:197`; `prisma/migrations/20261027152032_booking_foundation/migration.sql:21` |
| `menteeId` | `mentee_id` | `String` | `UUID` | Required | FK, IDX `bookings_mentee_id_start_at_idx` | — → — | Định danh Mentee theo ngữ cảnh bảng. FK → `users.id` | `prisma/schema.prisma:198`; `prisma/migrations/20261027152032_booking_foundation/migration.sql:22` |
| `mentorId` | `mentor_id` | `String` | `UUID` | Required | FK, IDX `bookings_mentor_id_start_at_end_at_idx` | — → — | Định danh Mentor theo quan hệ của bảng. FK → `users.id` | `prisma/schema.prisma:199`; `prisma/migrations/20261027152032_booking_foundation/migration.sql:23` |
| `startAt` | `start_at` | `DateTime` | `TIMESTAMP(3)` | Required | IDX `bookings_mentor_id_start_at_end_at_idx`, IDX `bookings_mentee_id_start_at_idx` | — → — | Thời điểm bắt đầu buổi | `prisma/schema.prisma:202`; `prisma/migrations/20261027152032_booking_foundation/migration.sql:24` |
| `endAt` | `end_at` | `DateTime` | `TIMESTAMP(3)` | Required | IDX `bookings_mentor_id_start_at_end_at_idx` | — → — | Thời điểm kết thúc buổi | `prisma/schema.prisma:203`; `prisma/migrations/20261027152032_booking_foundation/migration.sql:25` |
| `duration` | `duration` | `Int` | `INTEGER` | Required | — | — → — | Thời lượng tính theo phút | `prisma/schema.prisma:204`; `prisma/migrations/20261027152032_booking_foundation/migration.sql:26` |
| `amountVnd` | `amount_vnd` | `Int` | `INTEGER` | Required | — | — → — | Số tiền tính theo VND | `prisma/schema.prisma:205`; `prisma/migrations/20261027152032_booking_foundation/migration.sql:27` |
| `status` | `status` | `BookingStatus` | `"BookingStatus"` | Required | — | `PENDING_PAYMENT` → `'PENDING_PAYMENT'` | Trạng thái của bản ghi theo vòng đời tương ứng | `prisma/schema.prisma:206`; `prisma/migrations/20261027152032_booking_foundation/migration.sql:28` |
| `holdUntil` | `hold_until` | `DateTime` | `TIMESTAMP(3)` | Required | — | — → — | Mốc hết hạn giữ chỗ của mô hình lịch sử. Luồng xác nhận hiện hành ghi bằng end_at | `prisma/schema.prisma:207`; `prisma/migrations/20261027152032_booking_foundation/migration.sql:29` |
| `createdAt` | `created_at` | `DateTime` | `TIMESTAMP(3)` | Required | — | `now()` → `CURRENT_TIMESTAMP` | Thời điểm tạo | `prisma/schema.prisma:208`; `prisma/migrations/20261027152032_booking_foundation/migration.sql:30` |
| `updatedAt` | `updated_at` | `DateTime` | `TIMESTAMP(3)` | Required | — | `@updatedAt` → — | Thời điểm cập nhật do Prisma quản lý | `prisma/schema.prisma:209`; `prisma/migrations/20261027152032_booking_foundation/migration.sql:31` |

**Field quan hệ Prisma.** Các field dưới đây được dùng khi truy vấn ORM và không tạo cột riêng.

| Field | Kiểu | Ánh xạ | Bằng chứng |
|---|---|---|---|
| `id` | `String` | Điều hướng ngược tới `String` | `prisma/schema.prisma:197` |
| `menteeId` | `String` | Điều hướng ngược tới `String` | `prisma/schema.prisma:198` |
| `mentorId` | `String` | Điều hướng ngược tới `String` | `prisma/schema.prisma:199` |
| `mentee` | `User` | Sở hữu FK qua `menteeId`, tham chiếu `User.id` | `prisma/schema.prisma:200` |
| `mentor` | `User` | Sở hữu FK qua `mentorId`, tham chiếu `User.id` | `prisma/schema.prisma:201` |
| `startAt` | `DateTime` | Điều hướng ngược tới `DateTime` | `prisma/schema.prisma:202` |
| `endAt` | `DateTime` | Điều hướng ngược tới `DateTime` | `prisma/schema.prisma:203` |
| `duration` | `Int` | Điều hướng ngược tới `Int` | `prisma/schema.prisma:204` |
| `amountVnd` | `Int` | Điều hướng ngược tới `Int` | `prisma/schema.prisma:205` |
| `status` | `BookingStatus` | Điều hướng ngược tới `BookingStatus` | `prisma/schema.prisma:206` |
| `holdUntil` | `DateTime` | Điều hướng ngược tới `DateTime` | `prisma/schema.prisma:207` |
| `createdAt` | `DateTime` | Điều hướng ngược tới `DateTime` | `prisma/schema.prisma:208` |
| `updatedAt` | `DateTime` | Điều hướng ngược tới `DateTime` | `prisma/schema.prisma:209` |
| `order` | `PaymentOrder?` | Điều hướng ngược tới `PaymentOrder` | `prisma/schema.prisma:210` |
| `orderItem` | `PaymentOrderItem?` | Điều hướng ngược tới `PaymentOrderItem` | `prisma/schema.prisma:211` |
| `roadmapWeek` | `RoadmapWeek?` | Điều hướng ngược tới `RoadmapWeek` | `prisma/schema.prisma:212` |

## PaymentOrder → `payment_orders`

Cấu trúc đơn thanh toán và liên kết Booking trực tiếp tùy chọn. `prisma/schema.prisma:219`; `prisma/migrations/20261027152032_booking_foundation/migration.sql:37`.

| Field Prisma | Cột PostgreSQL | Prisma | PostgreSQL | NULL theo DDL | Khóa / index | Default Prisma → SQL | Tham chiếu và ý nghĩa | Bằng chứng |
|---|---|---|---|---|---|---|---|---|
| `id` | `id` | `String` | `UUID` | Required | PK | `uuid()` → — | Định danh bản ghi | `prisma/schema.prisma:220`; `prisma/migrations/20261027152032_booking_foundation/migration.sql:38` |
| `bookingId` | `booking_id` | `String?` | `UUID` | Nullable | FK, UK `payment_orders_booking_id_key` | — → — | Buổi học được liên kết. FK → `bookings.id` | `prisma/schema.prisma:221`; `prisma/migrations/20261027152032_booking_foundation/migration.sql:39`; `prisma/migrations/20261027164029_multi_booking_order/migration.sql:5` |
| `amountVnd` | `amount_vnd` | `Int` | `INTEGER` | Required | — | — → — | Số tiền tính theo VND | `prisma/schema.prisma:224`; `prisma/migrations/20261027152032_booking_foundation/migration.sql:40` |
| `status` | `status` | `OrderStatus` | `"OrderStatus"` | Required | — | `PENDING` → `'PENDING'` | Trạng thái của bản ghi theo vòng đời tương ứng | `prisma/schema.prisma:225`; `prisma/migrations/20261027152032_booking_foundation/migration.sql:41` |
| `createdAt` | `created_at` | `DateTime` | `TIMESTAMP(3)` | Required | — | `now()` → `CURRENT_TIMESTAMP` | Thời điểm tạo | `prisma/schema.prisma:226`; `prisma/migrations/20261027152032_booking_foundation/migration.sql:42` |
| `updatedAt` | `updated_at` | `DateTime` | `TIMESTAMP(3)` | Required | — | `@updatedAt` → — | Thời điểm cập nhật do Prisma quản lý | `prisma/schema.prisma:227`; `prisma/migrations/20261027152032_booking_foundation/migration.sql:43` |

**Field quan hệ Prisma.** Các field dưới đây được dùng khi truy vấn ORM và không tạo cột riêng.

| Field | Kiểu | Ánh xạ | Bằng chứng |
|---|---|---|---|
| `id` | `String` | Điều hướng ngược tới `String` | `prisma/schema.prisma:220` |
| `bookingId` | `String?` | Điều hướng ngược tới `String` | `prisma/schema.prisma:221` |
| `booking` | `Booking?` | Sở hữu FK qua `bookingId`, tham chiếu `Booking.id` | `prisma/schema.prisma:222` |
| `items` | `PaymentOrderItem[]` | Điều hướng ngược tới `PaymentOrderItem` | `prisma/schema.prisma:223` |
| `amountVnd` | `Int` | Điều hướng ngược tới `Int` | `prisma/schema.prisma:224` |
| `status` | `OrderStatus` | Điều hướng ngược tới `OrderStatus` | `prisma/schema.prisma:225` |
| `createdAt` | `DateTime` | Điều hướng ngược tới `DateTime` | `prisma/schema.prisma:226` |
| `updatedAt` | `DateTime` | Điều hướng ngược tới `DateTime` | `prisma/schema.prisma:227` |

## PaymentOrderItem → `payment_order_items`

Chi tiết đơn liên kết từng Booking với đơn thanh toán. `prisma/schema.prisma:232`; `prisma/migrations/20261027164029_multi_booking_order/migration.sql:8`.

| Field Prisma | Cột PostgreSQL | Prisma | PostgreSQL | NULL theo DDL | Khóa / index | Default Prisma → SQL | Tham chiếu và ý nghĩa | Bằng chứng |
|---|---|---|---|---|---|---|---|---|
| `id` | `id` | `String` | `UUID` | Required | PK | `uuid()` → — | Định danh bản ghi | `prisma/schema.prisma:233`; `prisma/migrations/20261027164029_multi_booking_order/migration.sql:9` |
| `orderId` | `order_id` | `String` | `UUID` | Required | FK, IDX `payment_order_items_order_id_idx` | — → — | Đơn chứa dòng chi tiết. FK → `payment_orders.id` | `prisma/schema.prisma:234`; `prisma/migrations/20261027164029_multi_booking_order/migration.sql:10` |
| `bookingId` | `booking_id` | `String` | `UUID` | Required | FK, UK `payment_order_items_booking_id_key` | — → — | Buổi học được liên kết. FK → `bookings.id` | `prisma/schema.prisma:235`; `prisma/migrations/20261027164029_multi_booking_order/migration.sql:11` |

**Field quan hệ Prisma.** Các field dưới đây được dùng khi truy vấn ORM và không tạo cột riêng.

| Field | Kiểu | Ánh xạ | Bằng chứng |
|---|---|---|---|
| `id` | `String` | Điều hướng ngược tới `String` | `prisma/schema.prisma:233` |
| `orderId` | `String` | Điều hướng ngược tới `String` | `prisma/schema.prisma:234` |
| `bookingId` | `String` | Điều hướng ngược tới `String` | `prisma/schema.prisma:235` |
| `order` | `PaymentOrder` | Sở hữu FK qua `orderId`, tham chiếu `PaymentOrder.id` | `prisma/schema.prisma:236` |
| `booking` | `Booking` | Sở hữu FK qua `bookingId`, tham chiếu `Booking.id` | `prisma/schema.prisma:237` |

## MentorIntake → `mentor_intakes`

Khai báo năng lực, minh chứng dạng mô tả và lựa chọn hướng dẫn. `prisma/schema.prisma:243`; `prisma/migrations/20261029150801_mentor_daily_availability/migration.sql:14`.

| Field Prisma | Cột PostgreSQL | Prisma | PostgreSQL | NULL theo DDL | Khóa / index | Default Prisma → SQL | Tham chiếu và ý nghĩa | Bằng chứng |
|---|---|---|---|---|---|---|---|---|
| `id` | `id` | `String` | `UUID` | Required | PK | `uuid()` → — | Định danh bản ghi | `prisma/schema.prisma:244`; `prisma/migrations/20261029150801_mentor_daily_availability/migration.sql:15` |
| `userId` | `userId` | `String` | `UUID` | Required | FK, UK `mentor_intakes_userId_key` | — → — | Định danh tài khoản gắn bản ghi. FK → `users.id` | `prisma/schema.prisma:245`; `prisma/migrations/20261029150801_mentor_daily_availability/migration.sql:16` |
| `englishLevel` | `englishLevel` | `String?` | `VARCHAR(5)` | Nullable | — | — → — | Mức tiếng Anh Mentor khai báo | `prisma/schema.prisma:247`; `prisma/migrations/20261029150801_mentor_daily_availability/migration.sql:17` |
| `englishEvidence` | `englishEvidence` | `String?` | `VARCHAR(500)` | Nullable | — | — → — | Mô tả chứng chỉ hoặc kinh nghiệm | `prisma/schema.prisma:248`; `prisma/migrations/20261029150801_mentor_daily_availability/migration.sql:18` |
| `educationLevel` | `educationLevel` | `String?` | `VARCHAR(20)` | Nullable | — | — → — | Bậc học khai báo | `prisma/schema.prisma:249`; `prisma/migrations/20261029150801_mentor_daily_availability/migration.sql:19` |
| `institution` | `institution` | `String?` | `VARCHAR(160)` | Nullable | — | — → — | Cơ sở đào tạo khai báo | `prisma/schema.prisma:250`; `prisma/migrations/20261029150801_mentor_daily_availability/migration.sql:20` |
| `major` | `major` | `String?` | `VARCHAR(160)` | Nullable | — | — → — | Chuyên ngành khai báo | `prisma/schema.prisma:251`; `prisma/migrations/20261029150801_mentor_daily_availability/migration.sql:21` |
| `degreeNote` | `degreeNote` | `String?` | `VARCHAR(500)` | Nullable | — | — → — | Ghi chú văn bằng | `prisma/schema.prisma:252`; `prisma/migrations/20261029150801_mentor_daily_availability/migration.sql:22` |
| `skills` | `skills` | `String[]` | `TEXT[]` | Nullable | — | `[]` → `ARRAY[]::TEXT[]` | Các kỹ năng Mentor khai báo | `prisma/schema.prisma:253`; `prisma/migrations/20261029150801_mentor_daily_availability/migration.sql:23` |
| `focusAreas` | `focusAreas` | `String[]` | `TEXT[]` | Nullable | — | `[]` → `ARRAY[]::TEXT[]` | Danh sách lĩnh vực ưu tiên | `prisma/schema.prisma:254`; `prisma/migrations/20261029150801_mentor_daily_availability/migration.sql:24` |
| `teachingLevels` | `teachingLevels` | `String[]` | `TEXT[]` | Nullable | — | `[]` → `ARRAY[]::TEXT[]` | Trình độ Mentor có thể hướng dẫn | `prisma/schema.prisma:255`; `prisma/migrations/20261029150801_mentor_daily_availability/migration.sql:25` |
| `teachingStyles` | `teachingStyles` | `String[]` | `TEXT[]` | Nullable | — | `[]` → `ARRAY[]::TEXT[]` | Phong cách Mentor sử dụng | `prisma/schema.prisma:256`; `prisma/migrations/20261029150801_mentor_daily_availability/migration.sql:26` |
| `introduction` | `introduction` | `String` | `TEXT` | Required | — | — → — | Phần giới thiệu Mentor | `prisma/schema.prisma:257`; `prisma/migrations/20261029150801_mentor_daily_availability/migration.sql:27` |
| `submittedAt` | `submittedAt` | `DateTime` | `TIMESTAMP(3)` | Required | — | `now()` → `CURRENT_TIMESTAMP` | Thời điểm tạo hồ sơ khai báo | `prisma/schema.prisma:258`; `prisma/migrations/20261029150801_mentor_daily_availability/migration.sql:28` |
| `updatedAt` | `updatedAt` | `DateTime` | `TIMESTAMP(3)` | Required | — | `@updatedAt` → — | Thời điểm cập nhật do Prisma quản lý | `prisma/schema.prisma:259`; `prisma/migrations/20261029150801_mentor_daily_availability/migration.sql:29` |

**Field quan hệ Prisma.** Các field dưới đây được dùng khi truy vấn ORM và không tạo cột riêng.

| Field | Kiểu | Ánh xạ | Bằng chứng |
|---|---|---|---|
| `id` | `String` | Điều hướng ngược tới `String` | `prisma/schema.prisma:244` |
| `userId` | `String` | Điều hướng ngược tới `String` | `prisma/schema.prisma:245` |
| `user` | `User` | Sở hữu FK qua `userId`, tham chiếu `User.id` | `prisma/schema.prisma:246` |
| `englishLevel` | `String?` | Điều hướng ngược tới `String` | `prisma/schema.prisma:247` |
| `englishEvidence` | `String?` | Điều hướng ngược tới `String` | `prisma/schema.prisma:248` |
| `educationLevel` | `String?` | Điều hướng ngược tới `String` | `prisma/schema.prisma:249` |
| `institution` | `String?` | Điều hướng ngược tới `String` | `prisma/schema.prisma:250` |
| `major` | `String?` | Điều hướng ngược tới `String` | `prisma/schema.prisma:251` |
| `degreeNote` | `String?` | Điều hướng ngược tới `String` | `prisma/schema.prisma:252` |
| `skills` | `String[]` | Điều hướng ngược tới `String` | `prisma/schema.prisma:253` |
| `focusAreas` | `String[]` | Điều hướng ngược tới `String` | `prisma/schema.prisma:254` |
| `teachingLevels` | `String[]` | Điều hướng ngược tới `String` | `prisma/schema.prisma:255` |
| `teachingStyles` | `String[]` | Điều hướng ngược tới `String` | `prisma/schema.prisma:256` |
| `introduction` | `String` | Điều hướng ngược tới `String` | `prisma/schema.prisma:257` |
| `submittedAt` | `DateTime` | Điều hướng ngược tới `DateTime` | `prisma/schema.prisma:258` |
| `updatedAt` | `DateTime` | Điều hướng ngược tới `DateTime` | `prisma/schema.prisma:259` |

## MenteeIntake → `mentee_intakes`

Khai báo đích học, kỹ năng, lĩnh vực và phong cách học. `prisma/schema.prisma:263`; `prisma/migrations/20261029150801_mentor_daily_availability/migration.sql:35`.

| Field Prisma | Cột PostgreSQL | Prisma | PostgreSQL | NULL theo DDL | Khóa / index | Default Prisma → SQL | Tham chiếu và ý nghĩa | Bằng chứng |
|---|---|---|---|---|---|---|---|---|
| `id` | `id` | `String` | `UUID` | Required | PK | `uuid()` → — | Định danh bản ghi | `prisma/schema.prisma:264`; `prisma/migrations/20261029150801_mentor_daily_availability/migration.sql:36` |
| `userId` | `userId` | `String` | `UUID` | Required | FK, UK `mentee_intakes_userId_key` | — → — | Định danh tài khoản gắn bản ghi. FK → `users.id` | `prisma/schema.prisma:265`; `prisma/migrations/20261029150801_mentor_daily_availability/migration.sql:37` |
| `targetLevel` | `targetLevel` | `String` | `VARCHAR(5)` | Required | — | — → — | Trình độ đích Mentee | `prisma/schema.prisma:267`; `prisma/migrations/20261029150801_mentor_daily_availability/migration.sql:38` |
| `targetSkills` | `targetSkills` | `String[]` | `TEXT[]` | Nullable | — | `[]` → `ARRAY[]::TEXT[]` | Kỹ năng Mentee muốn cải thiện | `prisma/schema.prisma:268`; `prisma/migrations/20261029150801_mentor_daily_availability/migration.sql:39` |
| `focusAreas` | `focusAreas` | `String[]` | `TEXT[]` | Nullable | — | `[]` → `ARRAY[]::TEXT[]` | Danh sách lĩnh vực ưu tiên | `prisma/schema.prisma:269`; `prisma/migrations/20261029150801_mentor_daily_availability/migration.sql:40` |
| `learningStyles` | `learningStyles` | `String[]` | `TEXT[]` | Nullable | — | `[]` → `ARRAY[]::TEXT[]` | Phong cách học ưu tiên | `prisma/schema.prisma:270`; `prisma/migrations/20261029150801_mentor_daily_availability/migration.sql:41` |
| `maxBudgetVnd` | `maxBudgetVnd` | `Int?` | `INTEGER` | Nullable | — | — → — | Ngân sách tối đa lưu trong Intake | `prisma/schema.prisma:271`; `prisma/migrations/20261029150801_mentor_daily_availability/migration.sql:42` |
| `detailGoal` | `detailGoal` | `String` | `TEXT` | Required | — | — → — | Mô tả chi tiết mục tiêu học | `prisma/schema.prisma:272`; `prisma/migrations/20261029150801_mentor_daily_availability/migration.sql:43` |
| `updatedAt` | `updatedAt` | `DateTime` | `TIMESTAMP(3)` | Required | — | `@updatedAt` → — | Thời điểm cập nhật do Prisma quản lý | `prisma/schema.prisma:273`; `prisma/migrations/20261029150801_mentor_daily_availability/migration.sql:44` |

**Field quan hệ Prisma.** Các field dưới đây được dùng khi truy vấn ORM và không tạo cột riêng.

| Field | Kiểu | Ánh xạ | Bằng chứng |
|---|---|---|---|
| `id` | `String` | Điều hướng ngược tới `String` | `prisma/schema.prisma:264` |
| `userId` | `String` | Điều hướng ngược tới `String` | `prisma/schema.prisma:265` |
| `user` | `User` | Sở hữu FK qua `userId`, tham chiếu `User.id` | `prisma/schema.prisma:266` |
| `targetLevel` | `String` | Điều hướng ngược tới `String` | `prisma/schema.prisma:267` |
| `targetSkills` | `String[]` | Điều hướng ngược tới `String` | `prisma/schema.prisma:268` |
| `focusAreas` | `String[]` | Điều hướng ngược tới `String` | `prisma/schema.prisma:269` |
| `learningStyles` | `String[]` | Điều hướng ngược tới `String` | `prisma/schema.prisma:270` |
| `maxBudgetVnd` | `Int?` | Điều hướng ngược tới `Int` | `prisma/schema.prisma:271` |
| `detailGoal` | `String` | Điều hướng ngược tới `String` | `prisma/schema.prisma:272` |
| `updatedAt` | `DateTime` | Điều hướng ngược tới `DateTime` | `prisma/schema.prisma:273` |

## PendingBookingIntent → `pending_booking_intents`

Nguyện vọng đặt lịch trong khi chờ kết nối; không giữ chỗ. `prisma/schema.prisma:279`; `prisma/migrations/20261029193000_pending_booking_intents/migration.sql:1`.

| Field Prisma | Cột PostgreSQL | Prisma | PostgreSQL | NULL theo DDL | Khóa / index | Default Prisma → SQL | Tham chiếu và ý nghĩa | Bằng chứng |
|---|---|---|---|---|---|---|---|---|
| `id` | `id` | `String` | `UUID` | Required | PK | `uuid()` → — | Định danh bản ghi | `prisma/schema.prisma:280`; `prisma/migrations/20261029193000_pending_booking_intents/migration.sql:2` |
| `connectionRequestId` | `connection_request_id` | `String` | `UUID` | Required | FK, UK `pending_booking_intents_connection_request_id_key` | — → — | Yêu cầu kết nối gắn với ý định. FK → `connection_requests.id` | `prisma/schema.prisma:281`; `prisma/migrations/20261029193000_pending_booking_intents/migration.sql:3` |
| `menteeId` | `mentee_id` | `String` | `UUID` | Required | IDX `pending_booking_intents_mentee_id_mentor_id_idx` | — → — | Định danh Mentee theo ngữ cảnh bảng. UUID logic; không có FK tới users | `prisma/schema.prisma:283`; `prisma/migrations/20261029193000_pending_booking_intents/migration.sql:4` |
| `mentorId` | `mentor_id` | `String` | `UUID` | Required | IDX `pending_booking_intents_mentee_id_mentor_id_idx` | — → — | Định danh Mentor theo quan hệ của bảng. UUID logic; không có FK tới users | `prisma/schema.prisma:284`; `prisma/migrations/20261029193000_pending_booking_intents/migration.sql:5` |
| `sessions` | `sessions` | `Json` | `JSONB` | Required | — | — → — | Các buổi mong muốn ở dạng JSON | `prisma/schema.prisma:285`; `prisma/migrations/20261029193000_pending_booking_intents/migration.sql:6` |
| `status` | `status` | `String` | `VARCHAR(32)` | Required | — | `"PENDING"` → `'PENDING'` | Trạng thái của bản ghi theo vòng đời tương ứng | `prisma/schema.prisma:286`; `prisma/migrations/20261029193000_pending_booking_intents/migration.sql:7` |
| `failureReason` | `failure_reason` | `String?` | `VARCHAR(500)` | Nullable | — | — → — | Lý do không xác nhận được lịch | `prisma/schema.prisma:287`; `prisma/migrations/20261029193000_pending_booking_intents/migration.sql:8` |
| `bookingIds` | `booking_ids` | `String[]` | `UUID[]` | Required | — | `[]` → `ARRAY[]::UUID[]` | Mảng UUID Booking đã tạo, không có FK | `prisma/schema.prisma:288`; `prisma/migrations/20261029193000_pending_booking_intents/migration.sql:9` |
| `createdAt` | `created_at` | `DateTime` | `TIMESTAMP(3)` | Required | — | `now()` → `CURRENT_TIMESTAMP` | Thời điểm tạo | `prisma/schema.prisma:289`; `prisma/migrations/20261029193000_pending_booking_intents/migration.sql:10` |
| `updatedAt` | `updated_at` | `DateTime` | `TIMESTAMP(3)` | Required | — | `@updatedAt` → — | Thời điểm cập nhật do Prisma quản lý | `prisma/schema.prisma:290`; `prisma/migrations/20261029193000_pending_booking_intents/migration.sql:11` |

**Field quan hệ Prisma.** Các field dưới đây được dùng khi truy vấn ORM và không tạo cột riêng.

| Field | Kiểu | Ánh xạ | Bằng chứng |
|---|---|---|---|
| `id` | `String` | Điều hướng ngược tới `String` | `prisma/schema.prisma:280` |
| `connectionRequestId` | `String` | Điều hướng ngược tới `String` | `prisma/schema.prisma:281` |
| `connectionRequest` | `ConnectionRequest` | Sở hữu FK qua `connectionRequestId`, tham chiếu `ConnectionRequest.id` | `prisma/schema.prisma:282` |
| `menteeId` | `String` | Điều hướng ngược tới `String` | `prisma/schema.prisma:283` |
| `mentorId` | `String` | Điều hướng ngược tới `String` | `prisma/schema.prisma:284` |
| `sessions` | `Json` | Điều hướng ngược tới `Json` | `prisma/schema.prisma:285` |
| `status` | `String` | Điều hướng ngược tới `String` | `prisma/schema.prisma:286` |
| `failureReason` | `String?` | Điều hướng ngược tới `String` | `prisma/schema.prisma:287` |
| `bookingIds` | `String[]` | Điều hướng ngược tới `String` | `prisma/schema.prisma:288` |
| `createdAt` | `DateTime` | Điều hướng ngược tới `DateTime` | `prisma/schema.prisma:289` |
| `updatedAt` | `DateTime` | Điều hướng ngược tới `DateTime` | `prisma/schema.prisma:290` |

## MentorEvidence → `mentor_evidences`

Tệp ảnh hoặc PDF minh chứng gắn tài khoản Mentor. `prisma/schema.prisma:297`; `prisma/migrations/20261126120000_mentor_evidence/migration.sql:1`.

| Field Prisma | Cột PostgreSQL | Prisma | PostgreSQL | NULL theo DDL | Khóa / index | Default Prisma → SQL | Tham chiếu và ý nghĩa | Bằng chứng |
|---|---|---|---|---|---|---|---|---|
| `id` | `id` | `String` | `UUID` | Required | PK | `uuid()` → — | Định danh bản ghi | `prisma/schema.prisma:298`; `prisma/migrations/20261126120000_mentor_evidence/migration.sql:2` |
| `userId` | `user_id` | `String` | `UUID` | Required | FK, UK `mentor_evidences_user_id_key` | — → — | Định danh tài khoản gắn bản ghi. FK → `users.id` | `prisma/schema.prisma:299`; `prisma/migrations/20261126120000_mentor_evidence/migration.sql:3` |
| `fileName` | `file_name` | `String` | `VARCHAR(255)` | Required | — | — → — | Tên tệp minh chứng | `prisma/schema.prisma:301`; `prisma/migrations/20261126120000_mentor_evidence/migration.sql:4` |
| `mimeType` | `mime_type` | `String` | `VARCHAR(80)` | Required | — | — → — | Kiểu MIME minh chứng | `prisma/schema.prisma:302`; `prisma/migrations/20261126120000_mentor_evidence/migration.sql:5` |
| `content` | `content` | `Bytes` | `BYTEA` | Required | — | — → — | Nội dung lưu của tệp hoặc tin nhắn | `prisma/schema.prisma:303`; `prisma/migrations/20261126120000_mentor_evidence/migration.sql:6` |
| `createdAt` | `created_at` | `DateTime` | `TIMESTAMP(3)` | Required | — | `now()` → `CURRENT_TIMESTAMP` | Thời điểm tạo | `prisma/schema.prisma:304`; `prisma/migrations/20261126120000_mentor_evidence/migration.sql:7` |
| `updatedAt` | `updated_at` | `DateTime` | `TIMESTAMP(3)` | Required | — | `@updatedAt` → — | Thời điểm cập nhật do Prisma quản lý | `prisma/schema.prisma:305`; `prisma/migrations/20261126120000_mentor_evidence/migration.sql:8` |

**Field quan hệ Prisma.** Các field dưới đây được dùng khi truy vấn ORM và không tạo cột riêng.

| Field | Kiểu | Ánh xạ | Bằng chứng |
|---|---|---|---|
| `id` | `String` | Điều hướng ngược tới `String` | `prisma/schema.prisma:298` |
| `userId` | `String` | Điều hướng ngược tới `String` | `prisma/schema.prisma:299` |
| `user` | `User` | Sở hữu FK qua `userId`, tham chiếu `User.id` | `prisma/schema.prisma:300` |
| `fileName` | `String` | Điều hướng ngược tới `String` | `prisma/schema.prisma:301` |
| `mimeType` | `String` | Điều hướng ngược tới `String` | `prisma/schema.prisma:302` |
| `content` | `Bytes` | Điều hướng ngược tới `Bytes` | `prisma/schema.prisma:303` |
| `createdAt` | `DateTime` | Điều hướng ngược tới `DateTime` | `prisma/schema.prisma:304` |
| `updatedAt` | `DateTime` | Điều hướng ngược tới `DateTime` | `prisma/schema.prisma:305` |

## LearningRoadmap → `learning_roadmaps`

Lộ trình đang lưu theo tài khoản Mentee. `prisma/schema.prisma:311`; `prisma/migrations/20261126170000_learning_roadmap/migration.sql:2`.

| Field Prisma | Cột PostgreSQL | Prisma | PostgreSQL | NULL theo DDL | Khóa / index | Default Prisma → SQL | Tham chiếu và ý nghĩa | Bằng chứng |
|---|---|---|---|---|---|---|---|---|
| `id` | `id` | `String` | `UUID` | Required | PK | `uuid()` → — | Định danh bản ghi | `prisma/schema.prisma:312`; `prisma/migrations/20261126170000_learning_roadmap/migration.sql:3` |
| `menteeId` | `mentee_id` | `String` | `UUID` | Required | FK, UK `learning_roadmaps_mentee_id_key` | — → — | Định danh Mentee theo ngữ cảnh bảng. FK → `users.id` | `prisma/schema.prisma:313`; `prisma/migrations/20261126170000_learning_roadmap/migration.sql:4` |
| `title` | `title` | `String` | `VARCHAR(180)` | Required | — | — → — | Tiêu đề lộ trình hoặc tuần | `prisma/schema.prisma:315`; `prisma/migrations/20261126170000_learning_roadmap/migration.sql:5` |
| `overview` | `overview` | `String` | `TEXT` | Required | — | — → — | Tóm tắt lộ trình | `prisma/schema.prisma:316`; `prisma/migrations/20261126170000_learning_roadmap/migration.sql:6` |
| `durationWeeks` | `duration_weeks` | `Int` | `INTEGER` | Required | — | — → — | Số tuần của lộ trình | `prisma/schema.prisma:317`; `prisma/migrations/20261126170000_learning_roadmap/migration.sql:7` |
| `source` | `source` | `String` | `VARCHAR(24)` | Required | — | — → — | Nguồn tạo kế hoạch AI hoặc PROFILE | `prisma/schema.prisma:318`; `prisma/migrations/20261126170000_learning_roadmap/migration.sql:8` |
| `profileHash` | `profile_hash` | `String` | `VARCHAR(64)` | Required | — | — → — | Dấu vân tay của đầu vào sinh lộ trình | `prisma/schema.prisma:319`; `prisma/migrations/20261126170000_learning_roadmap/migration.sql:9` |
| `createdAt` | `created_at` | `DateTime` | `TIMESTAMP(3)` | Required | — | `now()` → `CURRENT_TIMESTAMP` | Thời điểm tạo | `prisma/schema.prisma:320`; `prisma/migrations/20261126170000_learning_roadmap/migration.sql:10` |
| `updatedAt` | `updated_at` | `DateTime` | `TIMESTAMP(3)` | Required | — | `@updatedAt` → — | Thời điểm cập nhật do Prisma quản lý | `prisma/schema.prisma:321`; `prisma/migrations/20261126170000_learning_roadmap/migration.sql:11` |

**Field quan hệ Prisma.** Các field dưới đây được dùng khi truy vấn ORM và không tạo cột riêng.

| Field | Kiểu | Ánh xạ | Bằng chứng |
|---|---|---|---|
| `id` | `String` | Điều hướng ngược tới `String` | `prisma/schema.prisma:312` |
| `menteeId` | `String` | Điều hướng ngược tới `String` | `prisma/schema.prisma:313` |
| `mentee` | `User` | Sở hữu FK qua `menteeId`, tham chiếu `User.id` | `prisma/schema.prisma:314` |
| `title` | `String` | Điều hướng ngược tới `String` | `prisma/schema.prisma:315` |
| `overview` | `String` | Điều hướng ngược tới `String` | `prisma/schema.prisma:316` |
| `durationWeeks` | `Int` | Điều hướng ngược tới `Int` | `prisma/schema.prisma:317` |
| `source` | `String` | Điều hướng ngược tới `String` | `prisma/schema.prisma:318` |
| `profileHash` | `String` | Điều hướng ngược tới `String` | `prisma/schema.prisma:319` |
| `createdAt` | `DateTime` | Điều hướng ngược tới `DateTime` | `prisma/schema.prisma:320` |
| `updatedAt` | `DateTime` | Điều hướng ngược tới `DateTime` | `prisma/schema.prisma:321` |
| `weeks` | `RoadmapWeek[]` | Điều hướng ngược tới `RoadmapWeek` | `prisma/schema.prisma:322` |

## RoadmapWeek → `roadmap_weeks`

Nội dung, tiến độ và liên kết Booking theo tuần. `prisma/schema.prisma:326`; `prisma/migrations/20261126170000_learning_roadmap/migration.sql:14`.

| Field Prisma | Cột PostgreSQL | Prisma | PostgreSQL | NULL theo DDL | Khóa / index | Default Prisma → SQL | Tham chiếu và ý nghĩa | Bằng chứng |
|---|---|---|---|---|---|---|---|---|
| `id` | `id` | `String` | `UUID` | Required | PK | `uuid()` → — | Định danh bản ghi | `prisma/schema.prisma:327`; `prisma/migrations/20261126170000_learning_roadmap/migration.sql:15` |
| `roadmapId` | `roadmap_id` | `String` | `UUID` | Required | FK, UK ghép `roadmap_weeks_roadmap_id_week_number_key`, IDX `roadmap_weeks_roadmap_id_week_number_idx` | — → — | Lộ trình chứa tuần học. FK → `learning_roadmaps.id` | `prisma/schema.prisma:328`; `prisma/migrations/20261126170000_learning_roadmap/migration.sql:16` |
| `weekNumber` | `week_number` | `Int` | `INTEGER` | Required | UK ghép `roadmap_weeks_roadmap_id_week_number_key`, IDX `roadmap_weeks_roadmap_id_week_number_idx` | — → — | Số thứ tự tuần trong lộ trình | `prisma/schema.prisma:330`; `prisma/migrations/20261126170000_learning_roadmap/migration.sql:17` |
| `title` | `title` | `String` | `VARCHAR(160)` | Required | — | — → — | Tiêu đề lộ trình hoặc tuần | `prisma/schema.prisma:331`; `prisma/migrations/20261126170000_learning_roadmap/migration.sql:18` |
| `objective` | `objective` | `String` | `VARCHAR(500)` | Required | — | — → — | Mục tiêu của tuần | `prisma/schema.prisma:332`; `prisma/migrations/20261126170000_learning_roadmap/migration.sql:19` |
| `activities` | `activities` | `String[]` | `TEXT[]` | Nullable | — | `[]` → `ARRAY[]::TEXT[]` | Danh sách hoạt động học trong tuần | `prisma/schema.prisma:333`; `prisma/migrations/20261126170000_learning_roadmap/migration.sql:20` |
| `completedAt` | `completed_at` | `DateTime?` | `TIMESTAMP(3)` | Nullable | — | — → — | Mốc đánh dấu hoàn thành tuần | `prisma/schema.prisma:334`; `prisma/migrations/20261126170000_learning_roadmap/migration.sql:21` |
| `bookingId` | `booking_id` | `String?` | `UUID` | Nullable | FK, UK `roadmap_weeks_booking_id_key` | — → — | Buổi học được liên kết. FK → `bookings.id` | `prisma/schema.prisma:335`; `prisma/migrations/20261126170000_learning_roadmap/migration.sql:22` |
| `createdAt` | `created_at` | `DateTime` | `TIMESTAMP(3)` | Required | — | `now()` → `CURRENT_TIMESTAMP` | Thời điểm tạo | `prisma/schema.prisma:337`; `prisma/migrations/20261126170000_learning_roadmap/migration.sql:23` |

**Field quan hệ Prisma.** Các field dưới đây được dùng khi truy vấn ORM và không tạo cột riêng.

| Field | Kiểu | Ánh xạ | Bằng chứng |
|---|---|---|---|
| `id` | `String` | Điều hướng ngược tới `String` | `prisma/schema.prisma:327` |
| `roadmapId` | `String` | Điều hướng ngược tới `String` | `prisma/schema.prisma:328` |
| `roadmap` | `LearningRoadmap` | Sở hữu FK qua `roadmapId`, tham chiếu `LearningRoadmap.id` | `prisma/schema.prisma:329` |
| `weekNumber` | `Int` | Điều hướng ngược tới `Int` | `prisma/schema.prisma:330` |
| `title` | `String` | Điều hướng ngược tới `String` | `prisma/schema.prisma:331` |
| `objective` | `String` | Điều hướng ngược tới `String` | `prisma/schema.prisma:332` |
| `activities` | `String[]` | Điều hướng ngược tới `String` | `prisma/schema.prisma:333` |
| `completedAt` | `DateTime?` | Điều hướng ngược tới `DateTime` | `prisma/schema.prisma:334` |
| `bookingId` | `String?` | Điều hướng ngược tới `String` | `prisma/schema.prisma:335` |
| `booking` | `Booking?` | Sở hữu FK qua `bookingId`, tham chiếu `Booking.id` | `prisma/schema.prisma:336` |
| `createdAt` | `DateTime` | Điều hướng ngược tới `DateTime` | `prisma/schema.prisma:337` |

## AiChatMessage → `ai_chat_messages`

Một tin nhắn lưu trong lịch sử AI Chat theo tài khoản. `prisma/schema.prisma:345`; `prisma/migrations/20261126180000_ai_chat/migration.sql:1`.

| Field Prisma | Cột PostgreSQL | Prisma | PostgreSQL | NULL theo DDL | Khóa / index | Default Prisma → SQL | Tham chiếu và ý nghĩa | Bằng chứng |
|---|---|---|---|---|---|---|---|---|
| `id` | `id` | `String` | `UUID` | Required | PK | `uuid()` → — | Định danh bản ghi | `prisma/schema.prisma:346`; `prisma/migrations/20261126180000_ai_chat/migration.sql:2` |
| `userId` | `user_id` | `String` | `UUID` | Required | FK, IDX `ai_chat_messages_user_id_created_at_idx` | — → — | Định danh tài khoản gắn bản ghi. FK → `users.id` | `prisma/schema.prisma:347`; `prisma/migrations/20261126180000_ai_chat/migration.sql:3` |
| `role` | `role` | `String` | `VARCHAR(12)` | Required | — | — → — | Vai trò tài khoản hoặc bên gửi tin theo ngữ cảnh bảng | `prisma/schema.prisma:349`; `prisma/migrations/20261126180000_ai_chat/migration.sql:4` |
| `content` | `content` | `String` | `TEXT` | Required | — | — → — | Nội dung lưu của tệp hoặc tin nhắn | `prisma/schema.prisma:350`; `prisma/migrations/20261126180000_ai_chat/migration.sql:5` |
| `createdAt` | `created_at` | `DateTime` | `TIMESTAMP(3)` | Required | IDX `ai_chat_messages_user_id_created_at_idx` | `now()` → `CURRENT_TIMESTAMP` | Thời điểm tạo | `prisma/schema.prisma:351`; `prisma/migrations/20261126180000_ai_chat/migration.sql:6` |

**Field quan hệ Prisma.** Các field dưới đây được dùng khi truy vấn ORM và không tạo cột riêng.

| Field | Kiểu | Ánh xạ | Bằng chứng |
|---|---|---|---|
| `id` | `String` | Điều hướng ngược tới `String` | `prisma/schema.prisma:346` |
| `userId` | `String` | Điều hướng ngược tới `String` | `prisma/schema.prisma:347` |
| `user` | `User` | Sở hữu FK qua `userId`, tham chiếu `User.id` | `prisma/schema.prisma:348` |
| `role` | `String` | Điều hướng ngược tới `String` | `prisma/schema.prisma:349` |
| `content` | `String` | Điều hướng ngược tới `String` | `prisma/schema.prisma:350` |
| `createdAt` | `DateTime` | Điều hướng ngược tới `DateTime` | `prisma/schema.prisma:351` |
