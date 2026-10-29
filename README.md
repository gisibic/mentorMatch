# MentorMatch – Fix lỗi PowerShell reset-local.ps1

## Nguyên nhân
Windows PowerShell có thể làm mất dấu nháy của biểu thức `node -e '...'` khi truyền đối số native executable, gây `SyntaxError: require(@next/env)` trước khi chạy reset. Script cũ dừng ở bước an toàn; thông báo đó **không** chứng minh dữ liệu đã bị xóa.

## Cài đặt
1. Giải nén ZIP; chép **cả hai file** trong `scripts/` vào `C:\Users\DELL\mentormatch\scripts\` (thay file `reset-local.ps1` cũ, thêm `check-local-db.cjs`). **Giữ nguyên** `seed-phase8-3.ts` đã có.
2. Mở VS Code tại project và mở Docker Desktop.
3. Nếu cần giữ dữ liệu, sao lưu trước. Reset là thao tác xóa toàn bộ dữ liệu local.
4. Chạy:

```powershell
cd C:\Users\DELL\mentormatch
docker compose up -d
npx prisma validate
node .\scripts\check-local-db.cjs > $null
```

Lệnh kiểm tra cuối chỉ in `SAFETY OK: host=localhost, database=...` (không in mật khẩu). Nếu báo FAILED, **dừng**; xem `.env` và biến môi trường trong PowerShell.

5. Chỉ khi muốn xóa dữ liệu, chạy:

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\reset-local.ps1
```

Nhập chính xác `RESET LOCAL MENTORMATCH` khi được hỏi. Sau khi reset, script tự gọi `prisma generate` và `scripts/seed-phase8-3.ts`.

6. Nếu muốn thêm Admin sau reset, dùng `npx tsx scripts/create-admin.ts` sau khi đặt các biến cấu hình admin như trước.

## Lưu ý an toàn
- Chỉ cho phép host PostgreSQL `localhost`, `127.0.0.1`, `::1`. Không dùng với Neon/Vercel.
- Không hiển thị đầy đủ `DATABASE_URL` hoặc mật khẩu trong log.
- Giả định `prisma.config.ts` lấy URL từ `DATABASE_URL` giống project hiện tại.
- Nếu migration lỗi hoặc yêu cầu xử lý schema, **dừng lại**, không chạy reset liên tục.
