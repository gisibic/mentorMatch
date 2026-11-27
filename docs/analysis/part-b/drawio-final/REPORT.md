# Báo cáo đối chiếu Phần B

Đối chiếu mã nguồn, schema, migrations và [Phần A](../../01_requirements_analysis.md) tại HEAD `ffa704d`. Không tìm thấy bộ sơ đồ .drawio hay tài liệu Phần B riêng theo tên trong repo trước khi tạo bộ mới. Các điều chỉnh dưới đây ghi theo bằng chứng mã và các điểm dễ nhập nhằng trong bản phân tích hiện có.

| Chủ đề | Nội dung thể hiện trong bộ UML |
|---|---|
| Khách và quyền Admin | Khách có thể đăng ký Mentee/Mentor, đăng nhập và đọc hồ sơ Mentor công khai. Admin tra cứu Booking và xét duyệt Mentor; quyền đổi trạng thái Booking thuộc các bên tham gia theo điều kiện. BR-B01, BR-B02, BR-B10, BR-B12. |
| Duyệt Mentor | Dùng trạng thái hồ sơ PENDING, APPROVED, REJECTED tách biệt với tình trạng tài khoản. Lưu Intake đặt PENDING; tải tệp riêng giữ trạng thái. BR-B03–04. |
| Matching và Groq | Tính điểm trong API trước khi xếp hạng và trước khi gọi provider. Groq chỉ minh họa nhánh provider của một yêu cầu mới. Dự phòng dựa trên quy tắc. BR-B05–06. |
| Kết nối và Booking | Phân biệt ConnectionRequest, Booking và PendingBookingIntent. Intent không giữ chỗ. Từ chối/hủy và cần chọn lại là các kết quả khác nhau. BR-B07–09. |
| Vòng đời Booking | Tạo mới CONFIRMED, hủy có ngưỡng 12 giờ, hoàn thành chỉ Mentor sau giờ kết thúc. PENDING_PAYMENT và EXPIRED được ghi chú dưới dạng trạng thái còn trong enum. BR-B08–10. |
| Phạm vi tương lai | FR-25–27 nằm ngoài các luồng hiện hành. Tệp thanh toán/đơn hàng và trạng thái legacy trong schema không tạo bằng chứng nghiệm thu VNPAY, hoàn tiền, giáo án AI riêng cho từng buổi hoặc đánh giá AI sau buổi. |

Đường dẫn và dòng chứng minh chi tiết có trong [BUSINESS_RULES.md](BUSINESS_RULES.md) và [SOURCE_TRACEABILITY.md](SOURCE_TRACEABILITY.md). Trạng thái chức năng là kết luận đọc mã. Việc triển khai thực tế, lựa chọn provider và kết quả NFR chưa được xác minh trong đợt mô hình hóa.
