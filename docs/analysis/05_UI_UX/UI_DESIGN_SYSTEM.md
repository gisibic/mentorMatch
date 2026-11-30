# Hệ thống giao diện hiện có

Ghi nhận mẫu thiết kế từ CSS và JSX tại HEAD 0ead438. Các giá trị dưới đây dùng cho ứng dụng. Bộ màu học thuật dành cho sơ đồ được quy định riêng trong [README](../README.md).

| Chủ đề | Triển khai quan sát được | Bằng chứng |
|---|---|---|
| Màu | Nền #F8F7FC, chữ #221C34, primary #7356D8, hover #5E42BE, nền lavender #EDE9FE/#F5F2FF, viền #D6CCE9. JSX có giá trị cục bộ; landing và portal sử dụng gradient tại một số vùng. | `src/app/globals.css:3–33`; `src/components/dashboard/portal-shell.tsx:71–80` |
| Typography | Thân 16px, stack Segoe UI → Inter → Noto Sans → Arial; nhóm helper nội dung 15px, trợ giúp 13px. H1 có trọng lượng 850, H2/H3 800. | `src/app/globals.css:31–51,102–105` |
| Spacing | Dùng utility Tailwind kết hợp gap, padding theo component; sidebar dùng px-5, gap-3, menu min-h-12. Các dashboard dùng space-y-6. | `src/components/dashboard/portal-shell.tsx:71–88`; `src/app/mentor/dashboard/page.tsx:16` |
| Button | mm-btn-primary/mm-btn-secondary có chiều cao tối thiểu và biến thể hover; biểu mẫu có trạng thái đang gửi. | `src/app/globals.css:119–137`; `src/components/auth-form.tsx:49–62` |
| Input | mm-input có viền và focus ring; form thực tế thể hiện label và thông báo theo trường/luồng. | `src/app/globals.css:138–143`; `src/components/booking-management.tsx:61–65` |
| Card | Token bán kính card 18px, nền trắng và shadow nhẹ; có biến thể theo ngữ cảnh dashboard. | `src/app/globals.css:17–22,63–105` |
| Badge | Nhãn trạng thái Booking dùng màu theo trạng thái và nội dung văn bản; menu đánh dấu mục hiện hành bằng aria-current. | `src/components/booking-management.tsx:6–17,67`; `src/components/dashboard/portal-shell.tsx:78` |
| Table | Bảng Booking có vùng overflow-x-auto, chiều rộng tối thiểu 660px; lọc theo tên/trạng thái phía giao diện. | `src/components/booking-management.tsx:38–43,61–67` |
| Responsive | Menu di động lg:hidden cùng aria-expanded và aria-controls; thông tin header thu gọn bằng sm. | `src/components/dashboard/portal-shell.tsx:83–90` |
| States | Suspense/loading, thông báo lỗi/rỗng/tải lại, focus-visible, hỗ trợ prefers-reduced-motion; xóa Chat và thay Roadmap có xác nhận. | `src/app/globals.css:46,145–148`; `src/components/booking-management.tsx:63–67`; `src/components/mentee-ai-chat.tsx:54–65`; `src/components/learning-roadmap.tsx:51–70` |

Chưa kiểm tra trực quan giao diện chạy, viewport, độ tương phản hay thao tác bàn phím. [Screen Flow](03_key_screen_flows.drawio) biểu diễn lựa chọn và phản hồi ở các màn chính từ code. Các sơ đồ [Sitemap](01_sitemap.drawio) và [Navigation theo vai trò](02_navigation_roles.drawio) dùng cùng danh mục route.
