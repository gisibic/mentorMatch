# Kiểm tra bộ sơ đồ UML MentorMatch

## Cấu trúc tệp

**Đạt kiểm tra cấu trúc XML.** Python ElementTree đọc đủ 10 tệp riêng, tệp tổng hợp và 10 bản xem trước SVG. Tệp tổng hợp có đúng 10 trang theo thứ tự và mô hình XML của từng trang trùng nội dung tệp riêng tương ứng. Mỗi trang có hai cell gốc, ID duy nhất, parent hợp lệ, geometry trong vùng trang và edge có source/target là vertex tồn tại. Kiểm tra thêm hình người UML, ellipse, association không mũi tên, hình thoi, nút kết thúc, lifeline nét đứt và tin nhắn ngang.

| Tệp | Khổ trang (px) | Vertex | Hình và đường dọc¹ | Edge |
|---|---|---:|---:|---:|
| 01_use_case_overview.drawio | 1480x1100 | 24 | 22 | 23 |
| 02_activity_registration.drawio | 1380x1400 | 17 | 15 | 16 |
| 03_activity_mentor_approval.drawio | 1380x1200 | 16 | 14 | 15 |
| 04_activity_matching_ai.drawio | 1380x1095 | 13 | 11 | 11 |
| 05_activity_connection.drawio | 1380x1205 | 17 | 15 | 14 |
| 06_activity_booking.drawio | 1380x1195 | 22 | 20 | 16 |
| 07_activity_booking_lifecycle.drawio | 1380x1035 | 20 | 18 | 14 |
| 08_sequence_registration_approval.drawio | 1540x1435 | 83 | 23 | 27 |
| 09_sequence_matching_groq.drawio | 1540x1175 | 61 | 20 | 18 |
| 10_sequence_connection_booking.drawio | 1540x1510 | 72 | 22 | 22 |

¹ Không tính nhãn văn bản hoặc điểm neo trong suốt. Cột Vertex gồm cả nhãn và điểm neo. Tất cả đường nối nghiệp vụ vẫn là edge riêng.

## Bản xem trước và kiểm tra trực quan

- Đã xuất 10 SVG trong `previews/` từ cùng hình học và nội dung nhãn của sơ đồ. Đã kiểm tra số đường nối trong SVG khớp với số edge của từng tệp native.
- Đã kiểm tra trực quan bản xem trước bằng ảnh tổng hợp raster từ SVG. Quan sát được bốn actor hình người và các ellipse ở sơ đồ 01, hình thoi và nút kết thúc ở các sơ đồ activity, cùng lifeline, thanh kích hoạt và mũi tên ngang ở các sơ đồ sequence.
- Kiểm tra hình học phát hiện đường từ trạng thái CANCELLED ở sơ đồ 05 từng cắt nút ACCEPTED. Đã đổi tuyến và kiểm tra lại SVG. Sơ đồ ca sử dụng còn các giao điểm association do nhiều vai trò dùng ca chung. Giao điểm không biểu thị nút nối.
- **Chưa kiểm thử trực quan trực tiếp trong diagrams.net.** Môi trường không có bản desktop/CLI khả dụng; thử hiển thị bằng trình duyệt headless không tạo được ảnh. Bản xem trước dùng bộ vẽ tương đương; dàn chữ, cách bám đường nối, thao tác chỉnh sửa và kết xuất của trình nhập diagrams.net chưa được xác nhận trực tiếp.

Việc kiểm tra sơ đồ đánh giá cấu trúc và khả năng đọc hình. Kết quả kiểm thử nghiệp vụ chạy thực tế và các NFR tiếp tục được theo dõi trong [Phần A](../../01_requirements_analysis.md).
