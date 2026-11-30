# Báo cáo thiết lập Neon cho MentorMatch

Rà soát ngày 30/11/2026. Đích yêu cầu là project `snowy-violet-67011919`, organization `org-noisy-bonus-74398762`, branch `production`, service PostgreSQL.

| Hạng mục | Kết quả |
|---|---|
| Toolchain | Next.js 16.4.6, Prisma/@prisma/adapter-pg 7.10.1, pg 8.23.1, Node.js 24.22.1. Với Cache Components, Next.js dùng Node.js mặc định. |
| Cài Neon CLI | Lần mặc định gặp EACCES với registry/cache. Cài lại qua HTTPS sau khi được cấp quyền thành công. CLI 9.10.0. |
| Bảo vệ env | Sao lưu trong thư mục `.env.neon-backup-20261130-173327-350` được Git bỏ qua. Hash của `.env` sau init khớp bản sao. Không có `.env.local`. Git không tracking tệp env thực. |
| Liên kết Neon | `neon me` thoát 0 sau khi người dùng đăng nhập. Đối chiếu từ xa đúng organization, project và branch `production`. Tái sử dụng `neon.ts` và `.neon` đã tạo ở lượt trước. |
| Skills và MCP | Chưa phát hiện plugin Neon đã cài hoặc cấu hình Neon sẵn có. Neon CLI cài hai skill `neon`, `neon-postgres` và thêm MCP OAuth chỉ đọc, giới hạn project vào `.codex/config.toml`. Đã kiểm tra cấu hình không chứa khóa xác thực. OAuth MCP lần đầu trong Codex **chưa xác minh**. |
| Biến Neon | Neon CLI ghi riêng vào `.env.neon`, được Git bỏ qua. Kiểm tra trong tiến trình xác nhận `DATABASE_URL` pooled và `DATABASE_URL_UNPOOLED` direct cùng đích. `.env` khớp hash với bản sao trước đó. |
| Neon deploy | **PASS**. Kế hoạch đúng đích, chỉ có hành động no-op, không xung đột. `neon deploy --no-env-pull` thoát 0. |
| Prisma validate/generate | **PASS**. Sinh Prisma Client từ schema hiện tại. |
| TypeScript và build | **PASS** sau khi bổ sung kiểu `READY_FOR_PAYMENT` đã được API sử dụng. Build dùng giá trị giả trong tiến trình. Next.js ghi thông báo prerender cho `/api/mentors` và `/api/mentor/sessions`, sau đó phân loại cả hai route là Dynamic và thoát 0. |
| Catalog và migration status | **PASS**. Kiểm tra read-only trước triển khai thấy schema public trống và chưa có lịch sử Prisma. Trạng thái ban đầu là pending. Sau deploy, status thoát 0 và báo schema up to date. |
| Prisma migrate deploy | **PASS**. Áp dụng 11 migration qua URL direct sau khi kiểm tra lại catalog đích trống và rà soát SQL. |
| Prisma và API runtime | **PASS**. PrismaPg pooled trả kết quả `SELECT 1`; catalog xác nhận `payment_transactions`. Next.js production cục bộ với biến Neon trả HTTP 200 từ `/api/db-check`. |
| E2E có ghi dữ liệu | **NOT RUN**. Kiểm tra runtime trên production chỉ đọc. |
| Deploy Vercel, chỉnh merchant/IPN | **NOT RUN**. Giới hạn theo yêu cầu. |

## File thay đổi trong bước thiết lập

- `prisma.config.ts` ưu tiên URL direct cho CLI, có fallback cho PostgreSQL cục bộ.
- `src/lib/prisma.ts` giữ PrismaPg, dùng URL runtime, dùng lại client theo tiến trình và giới hạn pool production ở hai kết nối.
- `package.json` và `package-lock.json` bổ sung dependency cấu hình Neon do CLI cài; build chạy generate trước Next.js để tránh client cũ khi dùng cache dependency.
- `neon.ts` và `.gitignore` do init tạo hoặc cập nhật. Metadata `.neon` được Git bỏ qua.
- `src/components/booking-form.tsx` chỉ bổ sung kiểu cho trạng thái API đã có.
- `src/generated/prisma/` được sinh lại, gồm kiểu PaymentTransaction từ schema đã có trước nhiệm vụ.
- `docs/deployment/NEON_VERCEL_SETUP.md` và báo cáo này.
- Trong lượt tiếp tục, Neon CLI thêm `.agents/skills/neon/`, `.agents/skills/neon-postgres/`, `skills-lock.json`, `.codex/config.toml` và `.env.neon` (ignored). Lượt này không sửa mã nghiệp vụ.

Các thay đổi Booking, VNPAY và migration đã có trong cây làm việc trước nhiệm vụ được giữ lại. Không seed, copy dữ liệu Docker hoặc ghi DB.

## Migration đã rà soát

1. `20261026113601_init_foundation`
2. `20261027144750_mentor_marketplace`
3. `20261027152032_booking_foundation`
4. `20261027164029_multi_booking_order`
5. `20261029150801_mentor_daily_availability`
6. `20261029193000_pending_booking_intents`
7. `20261126100000_user_avatar`
8. `20261126120000_mentor_evidence`
9. `20261126170000_learning_roadmap`
10. `20261126180000_ai_chat`
11. `20261130190000_vnpay_payment_transactions`

Migration multi-booking thay FK để liên kết đơn có thể nullable và dùng SET NULL. Migration VNPAY đã có trong cây làm việc tạo bảng giao dịch, enum, index, CHECK số tiền và FK. Cả 11 migration hiện có đã được áp dụng; không seed hay sao chép dữ liệu Docker.

## Checklist trước Vercel

- [x] Cấu hình runtime/CLI, dùng lại Prisma Client, tự sinh client ở build.
- [x] Kiểm tra Git ignore, sao lưu và bảo toàn env.
- [x] Xác minh phiên Neon CLI, kế hoạch branch và Neon deploy.
- [x] Xác minh pooled/direct, kiểm tra catalog và áp dụng migration an toàn.
- [x] Xác minh SQL và route read-only qua Neon.
- [ ] Nạp lại workspace Codex và hoàn tất OAuth MCP lần đầu nếu cần dùng.
- [ ] Chạy E2E có ghi dữ liệu trên branch thử độc lập.
- [ ] Cấu hình biến Vercel theo môi trường và kiểm tra Sandbox sau khi có domain HTTPS công khai.

Xem [hướng dẫn thiết lập Vercel](NEON_VERCEL_SETUP.md).

Hướng dẫn agent đã đối chiếu từ [Neon Agent Skill](https://github.com/neondatabase/agent-skills/blob/main/skills/neon/SKILL.md), [Neon Postgres Skill](https://github.com/neondatabase/agent-skills/blob/main/skills/neon-postgres/SKILL.md) và [tài liệu Neon MCP](https://neon.com/docs/cli/mcp).
