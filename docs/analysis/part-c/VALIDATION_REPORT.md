# Báo cáo kiểm tra Phần C

## Phạm vi và kết quả tĩnh

Đã kiểm tra từ schema/migration, chưa đối chiếu database runtime. Docker CLI có sẵn nhưng quyền hiện tại không truy cập được daemon. Không thực hiện truy vấn cơ sở dữ liệu.

- Đối chiếu độc lập 19 Prisma model với 19 bảng vật lý và 140 cột. Từ điển liệt kê thêm 44 field quan hệ ORM.
- Đối chiếu 22 FK từ schema với chuỗi migration cuối, gồm cả việc thay FK của payment_orders. Kiểm tra nullable và unique theo cột để xác định cardinality hai đầu.
- Kiểm kê DDL được 19 PK, 22 FK, 16 unique index ngoài PK và 11 index thường; 118 cột NOT NULL, 22 cột nullable và 36 cột có SQL DEFAULT. Bảy PostgreSQL enum. Không thấy CHECK hoặc EXCLUDE. Mười tám FK CASCADE khi xóa, hai RESTRICT, hai SET NULL; cả 22 FK ON UPDATE CASCADE.
- Ghi nhận tám cột mảng có mặc định mảng rỗng nhưng DDL không có NOT NULL; xem danh sách trong [Database Constraints](DATABASE_CONSTRAINTS.md).

## Tệp ERD native

| Tệp | Bảng | Vertex | Edge FK | XML |
|---|---:|---:|---:|---|
| 01_ERD_Overview.drawio | 19 | 181 | 22 | Đạt |
| 02_ERD_Identity_Profiles.drawio | 8 | 80 | 7 | Đạt |
| 03_ERD_Matching_Booking.drawio | 12 | 106 | 14 | Đạt |
| 04_ERD_AI_Features.drawio | 5 | 56 | 6 | Đạt |
| 05_ERD_All.drawio | 4 trang | Theo từng trang | Theo từng trang | Đạt |

Python ElementTree đọc đủ năm tệp. Bốn trang của tệp tổng hợp khớp nội dung tệp riêng. Kiểm tra ID duy nhất, cell gốc 0/1, parent, vertex và geometry, edge source/target và geometry relative, số hàng cột vật lý, hình học trong vùng vẽ, mã Crow’s Foot hai đầu và số đường nối ở các SVG. Các đoạn định tuyến SVG không xuyên qua vùng bên trong bảng thứ ba. Ký hiệu native tham chiếu [mẫu ER của draw.io](https://gist.github.com/davidjgraph/5969564).

## Kiểm tra trực quan

Đã tạo và xem cả bốn SVG bằng bản raster hóa cục bộ. Quan sát được khung entity, hàng cột, cạnh FK và ký hiệu 1, 0..1, 0..N. Kiểm tra chiều rộng từng nhãn hàng theo font Arial. Các điểm đích trên viền bảng cha được giãn để dễ phân biệt nhiều FK. Cột đích có tên chính xác trong bảng ràng buộc. Trang tổng thể cần phóng to khi đọc và vẫn có vài giao điểm connector. Các trang phân hệ phù hợp hơn để in.

**Chưa kiểm thử trực quan trực tiếp trong diagrams.net.** Bản xem trước được dựng từ cùng hình học bằng bộ vẽ tương đương. Lần rà soát này xác minh XML, bố cục bản xem trước và mã ký hiệu, chưa xác minh hành vi trình nhập hoặc bố cục sau khi người dùng di chuyển bảng trong trình biên tập.

Chỉ ghi tệp bên dưới `docs/analysis/part-c/`. Không đọc `.env`, không thực thi migration, không truy vấn dữ liệu người dùng và không chỉnh sửa mã ứng dụng.
