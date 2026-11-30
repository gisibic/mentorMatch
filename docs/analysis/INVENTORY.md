# Kiểm kê tài liệu trước audit

Baseline HEAD `0ead438`. Quét tệp Markdown, draw.io, Word, PDF, PlantUML và Mermaid trong repo và các tài liệu dưới docs. Không tìm thấy tệp .puml, .plantuml hoặc .mmd. COMPLETE mô tả phạm vi tài liệu và bằng chứng tĩnh; kiểm tra runtime hoặc trình nhập sơ đồ được ghi riêng.

| Tên tài liệu | Đường dẫn | Loại | Nội dung | Trạng thái | Lỗi/vấn đề | Đề xuất xử lý |
|---|---|---|---|---|---|---|
| 5250015_HoangThiNgocBich_CNTT1_K29.1.pdf | `5250015_HoangThiNgocBich_CNTT1_K29.1.pdf` | PDF | PDF nguồn tại thư mục gốc | UNVERIFIED | Chưa đối chiếu nội dung PDF, không dùng làm bằng chứng | Giữ nguyên |
| AGENTS.md | `AGENTS.md` | MD | Hướng dẫn làm việc trong repo | COMPLETE | — | Giữ nguyên |
| MentorMatch_Phan_A_Phan_tich_yeu_cau.docx | `MentorMatch_Phan_A_Phan_tich_yeu_cau.docx` | DOCX | Bản nháp Phần A đã được đối chiếu trong báo cáo yêu cầu | NEEDS_FIX | Là bản nháp, không cập nhật theo code | Giữ làm đầu vào, dùng báo cáo Markdown |
| README-PHASE2.md | `README-PHASE2.md` | MD | Hướng dẫn gốc hoặc ghi chú bàn giao theo phase | UNVERIFIED | Không dùng mô tả phase để xác nhận runtime | Giữ nguyên, đối chiếu handler khi cần |
| README-PHASE3.md | `README-PHASE3.md` | MD | Hướng dẫn gốc hoặc ghi chú bàn giao theo phase | UNVERIFIED | Không dùng mô tả phase để xác nhận runtime | Giữ nguyên, đối chiếu handler khi cần |
| README-PHASE4.md | `README-PHASE4.md` | MD | Hướng dẫn gốc hoặc ghi chú bàn giao theo phase | UNVERIFIED | Không dùng mô tả phase để xác nhận runtime | Giữ nguyên, đối chiếu handler khi cần |
| README-PHASE5.md | `README-PHASE5.md` | MD | Hướng dẫn gốc hoặc ghi chú bàn giao theo phase | UNVERIFIED | Không dùng mô tả phase để xác nhận runtime | Giữ nguyên, đối chiếu handler khi cần |
| README.md | `README.md` | MD | Hướng dẫn gốc hoặc ghi chú bàn giao theo phase | UNVERIFIED | Không dùng mô tả phase để xác nhận runtime | Giữ nguyên, đối chiếu handler khi cần |
| 01_requirements_analysis.md | `docs/analysis/01_requirements_analysis.md` | MD | Phân tích yêu cầu Phần A và ma trận 27 FR/12 NFR | NEEDS_FIX | Danh mục trước chưa nêu các tuyến phụ | Bổ sung mục A.7 và dẫn chứng |
| 02_gap_analysis.md | `docs/analysis/02_gap_analysis.md` | MD | Phân tích chênh lệch Phần A | COMPLETE | — | Giữ nguyên |
| 01_use_case_overview.drawio | `docs/analysis/part-b/drawio-final/01_use_case_overview.drawio` | DRAWIO | Sơ đồ UML native 01_use_case_overview | COMPLETE | Chưa xác minh trình nhập diagrams.net | Giữ nguyên |
| 02_activity_registration.drawio | `docs/analysis/part-b/drawio-final/02_activity_registration.drawio` | DRAWIO | Sơ đồ UML native 02_activity_registration | COMPLETE | Chưa xác minh trình nhập diagrams.net | Giữ nguyên |
| 03_activity_mentor_approval.drawio | `docs/analysis/part-b/drawio-final/03_activity_mentor_approval.drawio` | DRAWIO | Sơ đồ UML native 03_activity_mentor_approval | COMPLETE | Chưa xác minh trình nhập diagrams.net | Giữ nguyên |
| 04_activity_matching_ai.drawio | `docs/analysis/part-b/drawio-final/04_activity_matching_ai.drawio` | DRAWIO | Sơ đồ UML native 04_activity_matching_ai | COMPLETE | Chưa xác minh trình nhập diagrams.net | Giữ nguyên |
| 05_activity_connection.drawio | `docs/analysis/part-b/drawio-final/05_activity_connection.drawio` | DRAWIO | Sơ đồ UML native 05_activity_connection | COMPLETE | Chưa xác minh trình nhập diagrams.net | Giữ nguyên |
| 06_activity_booking.drawio | `docs/analysis/part-b/drawio-final/06_activity_booking.drawio` | DRAWIO | Sơ đồ UML native 06_activity_booking | COMPLETE | Chưa xác minh trình nhập diagrams.net | Giữ nguyên |
| 07_activity_booking_lifecycle.drawio | `docs/analysis/part-b/drawio-final/07_activity_booking_lifecycle.drawio` | DRAWIO | Sơ đồ UML native 07_activity_booking_lifecycle | COMPLETE | Chưa xác minh trình nhập diagrams.net | Giữ nguyên |
| 08_sequence_registration_approval.drawio | `docs/analysis/part-b/drawio-final/08_sequence_registration_approval.drawio` | DRAWIO | Sơ đồ UML native 08_sequence_registration_approval | COMPLETE | Chưa xác minh trình nhập diagrams.net | Giữ nguyên |
| 09_sequence_matching_groq.drawio | `docs/analysis/part-b/drawio-final/09_sequence_matching_groq.drawio` | DRAWIO | Sơ đồ UML native 09_sequence_matching_groq | COMPLETE | Chưa xác minh trình nhập diagrams.net | Giữ nguyên |
| 10_sequence_connection_booking.drawio | `docs/analysis/part-b/drawio-final/10_sequence_connection_booking.drawio` | DRAWIO | Sơ đồ UML native 10_sequence_connection_booking | COMPLETE | Chưa xác minh trình nhập diagrams.net | Giữ nguyên |
| BUSINESS_RULES.md | `docs/analysis/part-b/drawio-final/BUSINESS_RULES.md` | MD | Tài liệu nghiệp vụ, báo cáo hoặc truy vết Phần B | COMPLETE | — | Giữ nguyên |
| MentorMatch_All_Diagrams.drawio | `docs/analysis/part-b/drawio-final/MentorMatch_All_Diagrams.drawio` | DRAWIO | Sơ đồ UML native MentorMatch_All_Diagrams | COMPLETE | Chưa xác minh trình nhập diagrams.net | Giữ nguyên |
| README.md | `docs/analysis/part-b/drawio-final/README.md` | MD | Tài liệu nghiệp vụ, báo cáo hoặc truy vết Phần B | COMPLETE | — | Giữ nguyên |
| REPORT.md | `docs/analysis/part-b/drawio-final/REPORT.md` | MD | Tài liệu nghiệp vụ, báo cáo hoặc truy vết Phần B | COMPLETE | — | Giữ nguyên |
| SOURCE_TRACEABILITY.md | `docs/analysis/part-b/drawio-final/SOURCE_TRACEABILITY.md` | MD | Tài liệu nghiệp vụ, báo cáo hoặc truy vết Phần B | COMPLETE | — | Giữ nguyên |
| VALIDATION_REPORT.md | `docs/analysis/part-b/drawio-final/VALIDATION_REPORT.md` | MD | Tài liệu nghiệp vụ, báo cáo hoặc truy vết Phần B | COMPLETE | — | Giữ nguyên |
| 01_use_case_overview.svg | `docs/analysis/part-b/drawio-final/previews/01_use_case_overview.svg` | SVG | Bản xem trước đi cùng sơ đồ | COMPLETE | Chưa mở trực tiếp trong diagrams.net | Giữ nguyên |
| 02_activity_registration.svg | `docs/analysis/part-b/drawio-final/previews/02_activity_registration.svg` | SVG | Bản xem trước đi cùng sơ đồ | COMPLETE | Chưa mở trực tiếp trong diagrams.net | Giữ nguyên |
| 03_activity_mentor_approval.svg | `docs/analysis/part-b/drawio-final/previews/03_activity_mentor_approval.svg` | SVG | Bản xem trước đi cùng sơ đồ | COMPLETE | Chưa mở trực tiếp trong diagrams.net | Giữ nguyên |
| 04_activity_matching_ai.svg | `docs/analysis/part-b/drawio-final/previews/04_activity_matching_ai.svg` | SVG | Bản xem trước đi cùng sơ đồ | COMPLETE | Chưa mở trực tiếp trong diagrams.net | Giữ nguyên |
| 05_activity_connection.svg | `docs/analysis/part-b/drawio-final/previews/05_activity_connection.svg` | SVG | Bản xem trước đi cùng sơ đồ | COMPLETE | Chưa mở trực tiếp trong diagrams.net | Giữ nguyên |
| 06_activity_booking.svg | `docs/analysis/part-b/drawio-final/previews/06_activity_booking.svg` | SVG | Bản xem trước đi cùng sơ đồ | COMPLETE | Chưa mở trực tiếp trong diagrams.net | Giữ nguyên |
| 07_activity_booking_lifecycle.svg | `docs/analysis/part-b/drawio-final/previews/07_activity_booking_lifecycle.svg` | SVG | Bản xem trước đi cùng sơ đồ | COMPLETE | Chưa mở trực tiếp trong diagrams.net | Giữ nguyên |
| 08_sequence_registration_approval.svg | `docs/analysis/part-b/drawio-final/previews/08_sequence_registration_approval.svg` | SVG | Bản xem trước đi cùng sơ đồ | COMPLETE | Chưa mở trực tiếp trong diagrams.net | Giữ nguyên |
| 09_sequence_matching_groq.svg | `docs/analysis/part-b/drawio-final/previews/09_sequence_matching_groq.svg` | SVG | Bản xem trước đi cùng sơ đồ | COMPLETE | Chưa mở trực tiếp trong diagrams.net | Giữ nguyên |
| 10_sequence_connection_booking.svg | `docs/analysis/part-b/drawio-final/previews/10_sequence_connection_booking.svg` | SVG | Bản xem trước đi cùng sơ đồ | COMPLETE | Chưa mở trực tiếp trong diagrams.net | Giữ nguyên |
| 01_ERD_Overview.drawio | `docs/analysis/part-c/01_ERD_Overview.drawio` | DRAWIO | ERD Crow’s Foot 01_ERD_Overview | COMPLETE | Chưa đối chiếu database runtime | Giữ nguyên |
| 02_ERD_Identity_Profiles.drawio | `docs/analysis/part-c/02_ERD_Identity_Profiles.drawio` | DRAWIO | ERD Crow’s Foot 02_ERD_Identity_Profiles | COMPLETE | Chưa đối chiếu database runtime | Giữ nguyên |
| 03_ERD_Matching_Booking.drawio | `docs/analysis/part-c/03_ERD_Matching_Booking.drawio` | DRAWIO | ERD Crow’s Foot 03_ERD_Matching_Booking | COMPLETE | Chưa đối chiếu database runtime | Giữ nguyên |
| 04_ERD_AI_Features.drawio | `docs/analysis/part-c/04_ERD_AI_Features.drawio` | DRAWIO | ERD Crow’s Foot 04_ERD_AI_Features | COMPLETE | Chưa đối chiếu database runtime | Giữ nguyên |
| 05_ERD_All.drawio | `docs/analysis/part-c/05_ERD_All.drawio` | DRAWIO | ERD Crow’s Foot 05_ERD_All | COMPLETE | Chưa đối chiếu database runtime | Giữ nguyên |
| DATABASE_CONSTRAINTS.md | `docs/analysis/part-c/DATABASE_CONSTRAINTS.md` | MD | Thiết kế dữ liệu, quy tắc, báo cáo hoặc truy vết Phần C | COMPLETE | Chưa đối chiếu database runtime | Giữ nguyên |
| DATABASE_DESIGN_REPORT.md | `docs/analysis/part-c/DATABASE_DESIGN_REPORT.md` | MD | Thiết kế dữ liệu, quy tắc, báo cáo hoặc truy vết Phần C | COMPLETE | Chưa đối chiếu database runtime | Giữ nguyên |
| DATA_DICTIONARY.md | `docs/analysis/part-c/DATA_DICTIONARY.md` | MD | Thiết kế dữ liệu, quy tắc, báo cáo hoặc truy vết Phần C | COMPLETE | Chưa đối chiếu database runtime | Giữ nguyên |
| DATA_INTEGRITY_RULES.md | `docs/analysis/part-c/DATA_INTEGRITY_RULES.md` | MD | Thiết kế dữ liệu, quy tắc, báo cáo hoặc truy vết Phần C | COMPLETE | Chưa đối chiếu database runtime | Giữ nguyên |
| README.md | `docs/analysis/part-c/README.md` | MD | Thiết kế dữ liệu, quy tắc, báo cáo hoặc truy vết Phần C | COMPLETE | Chưa đối chiếu database runtime | Giữ nguyên |
| SOURCE_TRACEABILITY.md | `docs/analysis/part-c/SOURCE_TRACEABILITY.md` | MD | Thiết kế dữ liệu, quy tắc, báo cáo hoặc truy vết Phần C | COMPLETE | Chưa đối chiếu database runtime | Giữ nguyên |
| VALIDATION_REPORT.md | `docs/analysis/part-c/VALIDATION_REPORT.md` | MD | Thiết kế dữ liệu, quy tắc, báo cáo hoặc truy vết Phần C | COMPLETE | Chưa đối chiếu database runtime | Giữ nguyên |
| 01_ERD_Overview.svg | `docs/analysis/part-c/previews/01_ERD_Overview.svg` | SVG | Bản xem trước đi cùng sơ đồ | COMPLETE | Chưa mở trực tiếp trong diagrams.net | Giữ nguyên |
| 02_ERD_Identity_Profiles.svg | `docs/analysis/part-c/previews/02_ERD_Identity_Profiles.svg` | SVG | Bản xem trước đi cùng sơ đồ | COMPLETE | Chưa mở trực tiếp trong diagrams.net | Giữ nguyên |
| 03_ERD_Matching_Booking.svg | `docs/analysis/part-c/previews/03_ERD_Matching_Booking.svg` | SVG | Bản xem trước đi cùng sơ đồ | COMPLETE | Chưa mở trực tiếp trong diagrams.net | Giữ nguyên |
| 04_ERD_AI_Features.svg | `docs/analysis/part-c/previews/04_ERD_AI_Features.svg` | SVG | Bản xem trước đi cùng sơ đồ | COMPLETE | Chưa mở trực tiếp trong diagrams.net | Giữ nguyên |
| Trình tự xác thực | `docs/analysis/02_UML/11_sequence_authentication.drawio` | DRAWIO | Đăng nhập, lỗi, phiên và đăng xuất | MISSING | Trình tự cũ 08 tập trung đăng ký và duyệt | Đã bổ sung sơ đồ 11 |
| Kiến trúc | `docs/analysis/04_ARCHITECTURE/` | DRAWIO, MD | Context, high-level, component, deployment, DFD | MISSING | Chưa có nhóm tài liệu kiến trúc | Đã tạo năm sơ đồ và thuyết minh |
| UI/UX | `docs/analysis/05_UI_UX/` | DRAWIO, MD | Sitemap, navigation, screen flow, screen inventory, design system | MISSING | Chưa có nhóm tài liệu giao diện | Đã bổ sung |
| Điều phối kiểm tra | `docs/analysis/06_VALIDATION/` | MD | Kết quả kiểm tra xuyên Phần A–D | MISSING | Trước đây báo cáo kiểm tra nằm riêng theo phần | Đã tổng hợp |

Tài liệu cũ được bảo toàn ở đường dẫn ban đầu. Các thư mục nhóm mới liên kết đến bản gốc để tránh tạo bản sao.
