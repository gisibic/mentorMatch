# Kiểm tra tổng hợp hồ sơ phân tích và thiết kế

## Kết quả đã kiểm tra

- Python ElementTree đọc 25 tệp draw.io (37 trang tính cả trang lặp trong hai bộ tổng hợp). Mỗi trang có mô hình, vertex, edge, ID duy nhất, cell gốc 0/1, tham chiếu parent và đầu nối hợp lệ. Hai bộ tổng hợp cũ khớp các tệp sơ đồ riêng.
- Đối chiếu ERD tổng thể có 19 bảng và 22 cạnh FK; đối chiếu 140 scalar fields của Data Dictionary với schema. Chi tiết schema/migration ở [báo cáo C](../part-c/VALIDATION_REPORT.md).
- Đếm 27 FR, 12 NFR, 28 page và 41 đường dẫn Route Handler có 61 phương thức khai báo. Danh mục trang và API khớp cấu trúc tệp. Kiểm tra đường dẫn tài liệu nội bộ.
- Bộ 23 SVG đọc được. Chín SVG mới được dựng từ hình học nguồn, raster hóa cục bộ để xem bố cục và kiểm tra giới hạn văn bản. Đã rút gọn nhãn đường nối ở sơ đồ ngữ cảnh và DFD, đưa truy vấn User ra ngoài khung alt trong trình tự xác thực, rồi kiểm tra lại. Có các điểm giao của connector khi nhiều cạnh đi chung vùng; chúng không biểu thị nút nối.
- Chỉnh trích dẫn vượt dòng trong bản nháp tài liệu mới. Hai sửa đổi vào tài liệu cũ được ghi ở [tổng hợp audit](../00_AUDIT_SUMMARY.md).

| Sơ đồ bổ sung | Vertex | Edge |
|---|---:|---:|
| 11_sequence_authentication.drawio | 43 | 12 |
| 01_system_context.drawio | 9 | 6 |
| 02_high_level_architecture.drawio | 11 | 7 |
| 03_component_diagram.drawio | 10 | 9 |
| 04_deployment_diagram.drawio | 12 | 5 |
| 05_data_flow.drawio | 10 | 9 |
| 01_sitemap.drawio | 7 | 4 |
| 02_navigation_roles.drawio | 13 | 10 |
| 03_key_screen_flows.drawio | 22 | 10 |

## Các mục chưa xác minh

**Chưa kiểm thử trực quan trực tiếp trong diagrams.net.** Không có CLI/desktop khả dụng trong phiên này. SVG và bản raster dùng bộ vẽ tương đương; không xác nhận cách trình biên tập bố trí lại đường đi hoặc nhập tệp.

**Chưa mở ứng dụng và chưa đối chiếu database runtime.** Responsive trực quan, quyền khi chạy, hành vi timeout, hiệu năng, provider được cấu hình và trạng thái migration trên môi trường chạy đều chưa được nghiệm thu. Kết quả đọc mã không được tính là kết quả NFR.

Phạm vi thay đổi chỉ ở `docs/analysis/`. Không đọc giá trị cấu hình bí mật hoặc truy vấn dữ liệu cá nhân.
