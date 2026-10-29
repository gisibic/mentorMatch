# Phase 7 – Sửa lỗi Gemini AI Advisor

Đã cập nhật model mặc định sang `gemini-3.5-flash-lite` vì Gemini 2.5 bị hạn chế cho dự án mới. API giờ báo rõ hơn các lỗi HTTP 400/403/404/429/5xx mà không lộ API key.

## Cài đặt
1. Sao lưu hai file có sẵn ở project.
2. Chép `src` từ ZIP vào thư mục `C:\Users\DELL\mentormatch`.
3. Kiểm tra `.env`:

```dotenv
AI_PROVIDER="gemini"
GEMINI_API_KEY="<API_KEY_GOOGLE_AI_STUDIO>"
GEMINI_MODEL="gemini-3.5-flash-lite"
```

4. Dừng và chạy lại `npm run dev`, sau đó thử AI Advisor. Nếu còn lỗi hãy gửi **dòng lỗi trong Terminal**, không gửi API key.

Nếu hiện `429`: tài khoản Gemini đã đạt hạn mức. Nếu `403`: kiểm tra quyền truy cập API key. Nếu `404`: đổi model theo danh sách trong AI Studio. Nếu `AI không trả về kết quả hợp lệ`: gửi log trong Terminal để phân tích JSON/timeout.

Không cần migration, không thay đổi database, không chỉnh API Matching.
