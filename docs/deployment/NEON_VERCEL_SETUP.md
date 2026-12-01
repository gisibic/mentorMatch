# Thiết lập Neon PostgreSQL và Vercel

[Cấu hình hai môi trường](TWO_ENVIRONMENTS_SETUP.md) là hướng dẫn triển khai MentorMatch hiện hành. Các bước liên kết dưới đây dùng để tham chiếu khi vận hành cấu hình Neon đã có.

## Cấu hình biến môi trường

Nhập biến web tại Vercel Project Settings → Environment Variables với phạm vi Production. Local dùng Docker và `.env` hiện có. Tránh đặt thông tin xác thực dưới tiền tố `NEXT_PUBLIC_` hoặc trong Git.

| Tên biến | Ý nghĩa |
|---|---|
| `DATABASE_URL` | URL **pooled** của Neon cho PrismaPg lúc chạy ứng dụng. Trong Docker cục bộ dùng URL riêng của môi trường đó. |
| `DATABASE_URL_UNPOOLED` | URL **direct** cho Prisma CLI, chạy từ terminal/CI vận hành. Chỉ cấp ở nơi cần thực thi migration. |
| `AUTH_SECRET` | Khóa ký phiên, riêng cho môi trường triển khai. |
| `AI_PROVIDER` | Provider cho AI có cấu trúc. Chọn Groq nếu cần dùng AI Chat theo cấu hình hiện tại. |
| `GROQ_API_KEY` | Khóa máy chủ Groq, cần cho Chat và cho provider Groq. |
| `GROQ_MODEL` | Tên model Groq theo cấu hình đã kiểm chứng. |
| `OPENAI_API_KEY`, `OPENAI_MODEL` | Cấu hình tùy chọn cho các luồng AI có cấu trúc dùng OpenAI. |
| `GEMINI_API_KEY`, `GEMINI_MODEL` | Cấu hình tùy chọn cho các luồng AI có cấu trúc dùng Gemini. |
| `VNPAY_TMN_CODE` | Mã terminal của Sandbox. |
| `VNPAY_HASH_SECRET` | Khóa ký và xác minh chữ ký Sandbox. |
| `VNPAY_RETURN_URL` | URL HTTPS đầy đủ của callback trình duyệt, vào `/api/payments/vnpay/return`. |
| `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD`, `SEED_DEMO_PASSWORD` | Dùng riêng khi chạy các script tạo tài khoản được phê duyệt, không cần cho web runtime. |

`src/lib/vnpay.ts` giữ endpoint Sandbox trong mã. IPN là yêu cầu máy chủ đến máy chủ vào `/api/payments/vnpay/ipn`. Gateway cần domain HTTPS công khai có chứng chỉ hợp lệ và đường gọi không bị chặn bởi Vercel Deployment Protection; localhost hoặc URL chỉ truy cập sau xác thực sẽ không nhận được callback. Kiểm tra đúng domain và chữ ký trên môi trường thử trước khi đăng ký IPN. Return URL phục vụ điều hướng người dùng; IPN phục vụ xác nhận phía máy chủ.

## Liên kết Neon và kiểm tra mục tiêu

Workspace đã liên kết nhánh `production`. Neon CLI đã lưu các biến Postgres trong `.env.neon`, tệp riêng được Git bỏ qua. `.env` và `.env.local` không cần sửa. Từ PowerShell mới, khi chủ động kiểm tra Neon, dùng:

```powershell
node --env-file=.env.neon node_modules/prisma/build/index.js migrate status
node --env-file=.env.neon node_modules/next/dist/bin/next dev
```

Biến đã export ở shell có độ ưu tiên cao hơn `--env-file`. Dùng shell sạch hoặc bỏ các biến kết nối đang trỏ sang môi trường khác trước khi chạy. Lệnh Next.js này dùng branch production, phù hợp cho kiểm tra đọc. Dùng branch thử riêng cho tác vụ có ghi dữ liệu.

Neon Skills `neon` và `neon-postgres` nằm trong `.agents/skills`. MCP project trong `.codex/config.toml` dùng OAuth, chỉ đọc và giới hạn project. Nạp lại workspace Codex và hoàn tất OAuth khi Codex yêu cầu lúc dùng MCP lần đầu. Phiên đăng nhập Neon CLI độc lập với phiên OAuth MCP.

1. Xác thực Neon CLI bằng `neon login` trên máy người vận hành nếu CLI yêu cầu. Giữ thông tin xác thực trong trình duyệt/CLI. Trước khi chạy init, sao lưu `.env` và `.env.local` nếu có vào thư mục Git bỏ qua; xác nhận ignore bằng `git check-ignore`.
2. Trong thư mục dự án, liên kết đúng organization, project và branch. Lệnh có `--no-agent-setup` để giới hạn phạm vi thay đổi ở cấu hình kết nối.

   ```powershell
   neon init -y --no-agent-setup --org-id org-noisy-bonus-74398762 --project-id snowy-violet-67011919 --branch production --services postgres
   neon config plan
   ```

3. Kiểm tra `neon.ts` chỉ khai báo Postgres, kiểm tra liên kết đúng branch và xem kế hoạch trước khi dùng `neon deploy`. Không phê duyệt thay đổi ngoài phạm vi. Xác định URL pooled/direct trong Neon Connect theo endpoint; tên biến do công cụ cấp có thể khác. Đối chiếu tên biến và sự hiện diện bằng cách chỉ xuất tên khóa, không xuất giá trị. Giữ nguyên các biến phiên, AI và thanh toán hiện có, kể cả khi init ghi tệp env.
4. Nạp URL pooled cho Next.js và direct cho Prisma CLI. Prisma CLI nạp `.env` qua dotenv hoặc biến tiến trình do terminal/CI cấp. Nếu cấu hình Neon ở `.env.local`, nạp URL direct vào môi trường tiến trình CLI một cách riêng tư trước khi migrate. Lưu ý `prisma.config.ts` fallback sang `DATABASE_URL` cho Docker; xác nhận host Neon/direct trước khi dùng CLI trên môi trường đích.
5. Dùng tài khoản được cấp quyền để kiểm tra catalog schema đích và bảng lịch sử migration ở chế độ read-only. Xác nhận DB mới, không có đối tượng ứng dụng ngoài dự kiến, không có lịch sử lỗi/drift, và chạy `npx prisma migrate status`. Chỉ chạy `npx prisma migrate deploy` khi đáp ứng điều kiện. Sau khi chạy, kiểm tra lại status rồi thử `SELECT 1` qua Prisma và `/api/db-check` trên Next.js với URL pooled của Neon.
6. Chạy `npx prisma validate`, `npx prisma generate`, `npx tsc --noEmit`, `npm run build`. Build sinh Prisma Client mỗi lần, phù hợp cả khi Vercel tái sử dụng cache dependency. PrismaPg dùng Node.js mặc định của Next.js với Cache Components và giới hạn pool hai kết nối mỗi instance production. Neon pooler điều phối kết nối giữa nhiều instance. Migration chạy riêng, có kiểm tra đích, trước khi deploy ứng dụng.
7. Khi đủ điều kiện, import repo trên Vercel, chọn Next.js và workspace root, cấu hình biến Production và triển khai theo [hướng dẫn hai môi trường](TWO_ENVIRONMENTS_SETUP.md). Chạy smoke test chỉ đọc qua domain Production. Xác nhận callback VNPAY Sandbox sau khi có URL công khai.

Nguồn tham khảo: [Neon init](https://neon.com/docs/cli/init), [Neon deploy](https://neon.com/docs/cli/deploy), [Prisma 7 trên Vercel](https://www.prisma.io/docs/orm/v7/prisma-client/deployment/serverless/deploy-to-vercel), [cấu hình PostgreSQL trong Prisma](https://www.prisma.io/docs/orm/v7/core-concepts/supported-databases/postgresql).
