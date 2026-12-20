## 7. Art direction: đạo cụ có nhận diện và môi trường có chiều sâu

### 7.1. Style lock
Giữ cartoon chibi 2D vẽ tay của series, flat color có texture nhẹ nếu được duyệt, line nâu đen, tỉ lệ theo Hair-v2, màu phân chương, shadows mềm phẳng / contact shadows, không 3D/anime/cinematic photoreal, không chữ bị render vào ảnh AI (text hậu kỳ editable), không watermark. Các tiêu chuẩn cũ như line ngoài 5–9px, phụ đề 40–52px, safe margin ~7% chỉ là điểm xuất phát 1080p; test trên màn hình nhỏ. Biến texture/line có chủ đích, không random flicker. Giữ 3–5 màu chính mỗi cảnh nếu phù hợp; môi trường được phép đa dạng, nền kem không phải background mặc định mọi shot.

### 7.2. Environment registry
Bắt buộc shot ENV có `location_id`, time_of_day, light_direction, color_palette, camera_bounds, floor plane, layer IDs, `foreground`, `midground`, `background` (3 lớp logical, có thể không cùng hiện ở extreme closeup), occlusion masks, interactable props, contact shadow, continuity. Chuẩn bị asset overscan theo chuyển động camera hoặc extended canvas; chừa vùng ngoài camera an toàn. Không pan tới vùng trống. Bối cảnh dùng perspective nội bộ thống nhất, người/đồ có scale. Parallax hệ số tham khảo foreground 1.2, midground 1.0, background 0.4 so với dịch chuyển camera 2D; điều chỉnh theo độ sâu và không fake zoom mọi layer.

| Set | Các vật định vị, chi tiết và motion phụ |
|---|---|
| Bedroom | giường, bệ cửa sổ, bàn, sách, quần áo, ánh sáng, rèm |
| City | phố/quán/nhà khác nhau, sidewalk, xe, crowd silhouettes, traffic |
| Office | bàn, laptop, đồng hồ, máy in, shelves, charts, nhân viên |
| Lab | panel, bench, máy đo, dây, màn hình, safety labels cần thiết |
| Backyard | hàng rào, vườn rau, BBQ, cây, lối đi; continuity hai hàng xóm |
| Living room | sofa, đèn, tranh, ly, bàn, nhiều surfaces cho gravity |
| Space | foreground hành tinh/đá, midground Earth, background stars parallax |
| Factory | băng chuyền, rack, hộp hàng, máy, worker silhouette |

Mục tiêu phân bố **theo thời lượng** nội dung (shot tags primary, không tính trùng): ENV khoảng 70%, EXPLAIN khoảng 20%, BRAND/CHAPTER khoảng 10%. Báo số giây và %; intro 5s tính BRAND. Tập 300 giây tham chiếu 210/60/30s. Dung sai review ví dụ ±10 điểm phần trăm dựa nội dung; không đổi shot chỉ để đạt quota. Đối với profile khác hoặc nội dung cần sơ đồ nhiều, ghi rationale. Cảnh đặc tả ENV vẫn tính ENV nếu continuity trong set. Màu kem dành cho diagram/comparison/host hoặc brand thực sự có mục đích; đừng đặt title xanh ở mọi shot.

### 7.3. Props phải có thiết kế và state machine
Mỗi asset hero prop cần `concept_sheet`, ID, author/license, silhouette, dimension relative to actor, views, split layers, controls/pivots, anchors, `states` idle/activating/active/malfunction/reset (chỉ những state phù hợp), FX/SFX event mapping, collision/occlusion, consistency across scenes. State transition must be cause-linked. Thiết kế theo ý tưởng nhưng hình hoàn toàn gốc, không sao chép model từ anime/nhãn hiệu.

| Hero prop EP002 | Thiết kế và diễn hoạt cần làm |
|---|---|
| Hypothetical phone booth | retro-future silhouette riêng, cửa kính có độ sâu/hinge, handset & coiled cable, đèn đợi/active, năng lượng lan ra environment |
| Time cloth | hai mặt pattern khác nhau, fold silhouettes, drape & grip anchor, cloth contact/shape, trạng thái vật thể trước/sau, reverse-time FX |
| Duplication mirror | original frame, mirror plane & reflection mask, diverging double with continuity, perspective/reflection geometry và emergence |
| Weather controller | dial/lever/buttons/display (post text), từng weather state; gió=môi trường động, mưa=ướt, tuyết=tích tụ, nắng=bóng & cây |
| Gravity paint | can/brush, pigment, drip/painted mask, local-gravity rule visualized via objects, wall/ceiling interaction |

Không dùng chung một hình tròn đơn giản cho Earth/indicator/dial. Xe đạp phải thật sự có frame/wheels/chain, trạng thái gỉ/méo vs repaired. Bản đơn giản có thể làm diagram, không thay hero prop. Trạng thái bối cảnh có thể biến đổi có lưu vết (ướt, đổ vỡ, đồ di chuyển); tránh cả set reset sau cut trừ transition có lý do.

