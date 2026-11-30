# Tổng hợp audit MentorMatch

Đối chiếu tại HEAD `0ead438`. So sánh với mốc tài liệu `ffa704d` cho thấy source ứng dụng và schema/migration không đổi. Đợt audit này chỉ ghi trong `docs/analysis/`.

| Nhóm | Hiện trạng và xử lý |
|---|---|
| Phần A | Giữ cấu trúc và ma trận FR/NFR. Bổ sung ghi chú tuyến Advisor, Pricing, Orders và lối vào gợi ý. Bổ sung vào phân tích chênh lệch thông báo cấu hình lỗi thời của Advisor. |
| Phần B | Giữ 10 sơ đồ và bộ tổng hợp, quy tắc, truy vết, preview. Bổ sung trình tự login/logout vì sơ đồ 08 tập trung đăng ký/duyệt. |
| Phần C | Giữ 4 ERD và bộ tổng hợp, từ điển, ràng buộc, báo cáo và preview. Kiểm tra lại độ bao phủ schema. |
| Phần D | Tạo context, high-level, component, deployment và DFD; sitemap, navigation theo role và screen flow, danh mục màn hình và design system. |
| Tổ chức hồ sơ | Thêm đầu mục 01–06 và các liên kết đến tài liệu gốc. Giữ đường dẫn Phần A–C đã dùng ở những đợt trước. |

**Thống kê.** 23 sơ đồ độc lập trong 25 tệp draw.io, gồm hai tệp tổng hợp có lại các trang từ tệp riêng. Có 19 bảng, 140 cột, 22 FK vật lý. Phần A có 27 FR (22 Implemented, 2 Partial, 3 Missing) và 12 NFR Unverified. App Router có 28 tuyến trang, 41 tuyến API và 61 handler method được export. Những tuyến phụ được ghi nhận riêng và không thay đổi số FR gốc.

[Kiểm kê](INVENTORY.md) ghi từng tệp đã có. [Truy vết](SOURCE_TRACEABILITY.md) dẫn tới mã và API. [Báo cáo kiểm tra](06_VALIDATION/VALIDATION_REPORT.md) phân biệt kết quả kiểm tra cấu trúc, bố cục bản xem trước và phần chưa xác minh. Database runtime, UI chạy thực tế và các chỉ tiêu NFR chưa được đối chiếu. Phạm vi triển khai thực tế của nhà cung cấp AI chưa xác minh.
