# Phần C – Thiết kế cơ sở dữ liệu MentorMatch

Mở [05_ERD_All.drawio](05_ERD_All.drawio) bằng **File > Open From > Device** trong diagrams.net để xem bốn trang. Có thể mở riêng [Tổng thể](01_ERD_Overview.drawio), [Tài khoản và hồ sơ](02_ERD_Identity_Profiles.drawio), [Matching và Booking](03_ERD_Matching_Booking.drawio) và [Tính năng AI](04_ERD_AI_Features.drawio). Tên bảng, hàng cột và đường FK chỉnh sửa độc lập. Dùng **Fit Page** để xem bố cục và phóng to để đọc hàng. Để đưa vào Word, chọn **File > Export As > SVG** và dùng từng trang phân hệ nếu khổ in hẹp. Xem các [bản xem trước](previews/).

- [Báo cáo thiết kế](DATABASE_DESIGN_REPORT.md)
- [Từ điển dữ liệu](DATA_DICTIONARY.md)
- [Ràng buộc cơ sở dữ liệu](DATABASE_CONSTRAINTS.md)
- [Quy tắc toàn vẹn](DATA_INTEGRITY_RULES.md)
- [Truy vết nguồn](SOURCE_TRACEABILITY.md)
- [Báo cáo kiểm tra](VALIDATION_REPORT.md)

Mỗi đường nối xuất phát ở hàng FK và kết thúc tại viền bảng cha. Các điểm kết thúc được giãn theo chiều dọc để phân biệt các cạnh. Tra cột đích theo tên FK trong bảng ràng buộc.

Đã kiểm tra từ schema/migration, chưa đối chiếu database runtime.
