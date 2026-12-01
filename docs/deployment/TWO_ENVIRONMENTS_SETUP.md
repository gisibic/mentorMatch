# MentorMatch · Hai môi trường triển khai

| Môi trường | Next.js | PostgreSQL | Thanh toán |
|---|---|---|---|
| Local Development | Windows, `http://localhost:3000` | Docker Compose service `postgres`, cổng loopback 5432, cấu hình từ `.env` | Có thể phát triển giao diện; localhost không phải IPN công khai |
| Production/Demo | Vercel Production | Neon project `snowy-violet-67011919`, branch `production`, URL pooled | VNPAY Sandbox cho đồ án |

Git branch triển khai hiện tại là `main`. Tên branch PostgreSQL `production` thuộc Neon. Không kết nối các deployment Preview hoặc Vercel Development với DB production. Không cần tạo thêm nhánh Neon hay cấu hình biến Preview.

## Kiểm tra ngày 30/11/2026

- **Local:** `.env` giữ nguyên theo hash bản sao trước đó. URL trỏ loopback cổng 5432; trình nạp env của Next.js ở chế độ dev chọn cùng đích. Container Compose `mentormatch-postgres-1` đang healthy và publish `127.0.0.1:5432`. Prisma chạy `SELECT 1` thành công.
- **Neon:** `prisma migrate status` qua URL direct báo **up to date**, 11 migration. Không chạy lại migrate deploy.
- **Git:** Quy tắc `.env*` bao phủ `.env`, `.env.local`, `.env.neon` và bản sao. Không có đường dẫn env được track. Kiểm tra index và HEAD không thấy mẫu Groq key, private key hoặc URL Neon mang thông tin xác thực. Kiểm tra theo mẫu không thay thế rà soát toàn bộ secret khi commit.
- **Build:** `npm run build` thoát 0, sinh Prisma Client và qua TypeScript. Next.js vẫn ghi thông báo prerender ở `/api/mentors` và `/api/mentor/sessions`. Build dùng biến giả riêng trong tiến trình, các kết nối thật được kiểm tra bằng các phép thử đọc riêng.
- **Vercel/VNPAY:** Chưa deploy Vercel và chưa xác minh callback từ gateway. Website URL, Return URL và IPN URL thực tế phụ thuộc domain Production sau khi tạo project.

## Chạy local

Mở PowerShell mới trong repo để tránh biến DB đã export từ phiên kiểm tra Neon. Giữ `.env` hiện tại. Nếu Docker đang dừng, mở Docker Desktop và dùng `docker compose up -d postgres` để khởi động service với volume hiện tại. Chạy:

```powershell
npm run dev -- --hostname localhost --port 3000
```

Mở `http://localhost:3000/api/db-check` để xác nhận ứng dụng báo kết nối. `.env.neon` là tệp phục vụ kiểm tra Neon thủ công, nằm ngoài chuỗi tên env Next.js tự nạp. Không nạp tệp này khi phát triển local.

## Biến Production trên Vercel

Trong **Project → Settings → Environment Variables**, chọn **Production** cho các mục sau.

| Biến | Giá trị hoặc nguồn nhập |
|---|---|
| `DATABASE_URL` | Chuỗi **pooled** từ Neon Connect của đúng project và branch, host có `-pooler`. Đây là biến mà `src/lib/prisma.ts` dùng. |
| `AUTH_SECRET` | Khóa ký phiên độc lập cho Vercel, tạo và nhập trực tiếp trong phần cài đặt bảo mật. |
| `AI_PROVIDER` | `groq` cho cấu hình demo có AI Chat. |
| `GROQ_API_KEY` | Khóa Groq phía máy chủ. |
| `GROQ_MODEL` | Model được tài khoản Groq cấp quyền. Code có mặc định nếu bỏ trống. |
| `VNPAY_TMN_CODE` | Mã terminal **Sandbox**. |
| `VNPAY_HASH_SECRET` | Khóa ký của terminal **Sandbox**. |
| `VNPAY_RETURN_URL` | URL đầy đủ với HTTPS, dạng `https://<production-domain>/api/payments/vnpay/return`. |

`DATABASE_URL_UNPOOLED` dành cho CLI migration thủ công, lưu ở môi trường vận hành đã xác minh. Build hiện chỉ sinh client và chạy Next.js, nên Vercel Production không cần URL direct. IPN URL đăng ký bên VNPAY Sandbox, code không đọc biến `VNPAY_IPN_URL`. Endpoint Sandbox được cố định trong mã; code không dùng `VNPAY_SANDBOX_URL`. Các biến seed không cần cho runtime. OpenAI/Gemini là tùy chọn của những luồng AI khác; cấu hình này dùng Groq.

## Triển khai và lấy URL thực tế

1. Trên Vercel, import repo đã push, chọn framework **Next.js**, root của dự án và Production Branch `main` nếu đó là branch bạn muốn phát hành. Giữ Build Command `npm run build`. Chỉ gán các kết nối và biến ở bảng trên cho Production.
2. Nếu domain ổn định đã được hiển thị trong **Project → Settings → Domains**, dùng ngay domain đó cho Return URL. Nếu chưa có, triển khai Production lần đầu với DB/Auth/AI và để trống cấu hình VNPAY; lấy domain Production, bổ sung ba biến VNPAY, rồi redeploy Production để nhận biến mới.
3. Trong **Deployments**, mở bản deploy có nhãn **Production** và trạng thái **Ready**. Dùng domain Production ổn định được gán trong **Domains** làm **Website URL**, theo dạng `https://<production-domain>`. Tránh dùng URL riêng của một lần build cho callback cố định. [Vercel Environments](https://vercel.com/docs/deployments/environments) · [Environment Variables](https://vercel.com/docs/environment-variables).
4. Mở Website URL và `<Website URL>/api/db-check`; mong đợi HTTP 200 và `database: connected`. **IPN URL** là `<Website URL>/api/payments/vnpay/ipn`. **Return URL** là `<Website URL>/api/payments/vnpay/return`. Dùng domain HTTPS công khai mà VNPAY gọi được, không qua màn đăng nhập Vercel. [Vercel Deployment Protection](https://vercel.com/docs/deployment-protection).
5. Đăng ký Website URL và IPN URL cho terminal **VNPAY Sandbox** theo kênh quản lý merchant của bạn. Truy cập IPN bằng GET không kèm callback có chữ ký phải nhận JSON `RspCode: "97"` thay vì màn xác thực Vercel; phép thử này chỉ xác nhận khả năng truy cập route. Dùng giao dịch Sandbox để kiểm tra Return URL và thông báo IPN có chữ ký, rồi đối chiếu kết quả trên website. [Tài liệu VNPAY Sandbox](https://sandbox.vnpayment.vn/apis/docs/thanh-toan-pay/pay.html) · [Phân biệt Return và IPN](https://sandbox.vnpayment.vn/apis/docs/faqs/).
