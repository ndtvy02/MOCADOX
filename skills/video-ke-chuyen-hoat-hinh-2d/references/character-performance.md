## 5. Nhân vật: Hair-v2 là asset chuẩn, không phải chỉ tên

Giữ 5 nhân vật gốc, xác minh file Hair-v2 đã duyệt, tạo registry `character_id`, reference path/hash, version, màu/tỉ lệ, 360° view ids, rig layers, pivot anchors, height relationship, permitted outfits, accessory visibility, pose compatibility. Không dùng prompt DNA cũ để tái thiết kế tóc/áo nếu Hair-v2 khác. Cấm trộn model cũ, cấm tự đổi tóc/khuôn mặt giữa shot, không lấy model từ project khác.

| Nhân vật | Tính cách (`CAST_PERSONALITY_BIBLE` V3.8/V3.9) | Khuynh hướng diễn (không thay hình chuẩn) |
|---|---|---|
| Mộc | Host nghiêm túc → dần bất lực | Cố giải thích thế giới logic rồi sụp đổ trước sự vô lý của loài người |
| Lina | Sắc sảo, thực tế, khịa gắt | Tỉnh táo, bắt bài nhanh, chuyên ném bảng điểm âm hoặc bóc mẽ sự phi lý |
| Theo | Tự tin thái quá, hay làm quá | Tỷ phú, quý tộc, hoàng đế, ông trùm ra quyết định đi vào lòng đất với vẻ tự hào |
| June | Mọt sách, tận tâm quá mức | Nghệ nhân, kiến trúc sư, bác sĩ, nhà khoa học làm chuyện kỳ quặc với gương mặt cực nghiêm túc |
| Sam | Người thường đại diện khán giả | Hỏi đúng câu khán giả nghĩ, hay gánh hậu quả, sặc nước, quê độ hoặc há hốc mồm chứng kiến |

> **Luật Rig V3.9 (Khớp khuỷu, Tách lớp Z-order & Hoá thân):** Mọi nhân vật khi đóng vai lịch sử/nghề nghiệp phải mặc trang phục hoá thân liền khối trong `scripts/hair_v2_costumes.cjs` (`roman_emperor`, `roman_citizen`, `roman_architect`, `press_host`, `inspector`, `victorian`, `scientist`, `doctor`, `engineer`...) và tương tác trực diện với bạn diễn. Cấm tuyệt đối dán tay rời `drawClampedActionArm` đè lên ngực/cằm; luôn dùng cánh tay gốc 2 khúc `leftBend`/`rightBend` + lớp tiền cảnh `leftFront`/`rightFront` + `leftProp`/`rightProp` để đảm bảo vật lý chạm môi/bấm màn hình thật và 0% lỗi layer.

### 5.1. Asset library bắt buộc
- 24 mặt: smile, happy, excited, proud; sad, disappointed, bored, tired; surprised, amazed, shocked, panic; curious, skeptical, focused, confused; helpless, awkward-smile, smug, embarrassed; anxious, afraid, angry, determined. Neutral riêng. Không chỉ thay miệng: define eyebrow, eyelid, gaze, mouth corners, head tilt, torso, shoulder, hand pose, silhouette; intensity low/med/high khi cần. Tạo contact sheet theo character và angle. Không cần nhân 24×360 ở mọi góc khi chưa dùng; ưu tiên pose chính và thêm theo shot, đồng nhất bằng references.
- Góc tối thiểu front, front 3/4 L/R, profile L/R, back 3/4 L/R, back; dùng sheet cung cấp để xác định hướng thật. Chuyển hướng bằng pose/view phù hợp, không ép xoay phẳng mặt 2D. Mirroring chỉ nếu tóc/phụ kiện đối xứng hoặc view được duyệt.
- Action primitives reusable: idle/breath, walk/run/jump/land, slip/trip/fall/recover, sit/stand/bend, turn head/body, reach/grab/release, hold one/two hands, push/pull, press/lever, open/close, point, fold arms, scratch head, think, recoil, backstep, dash, sigh/shrug/shake, eye scan, interact. Mỗi action có pose neutral/start/anticipation/impact/settle; có loop seam nếu loop; speed, contact frame, foot/hand anchor, direction, compatible rig state. Không chỉ di chuyển nguyên sprite.
- Hand variants: relaxed, open, point, grip, pinch, fist, push, hold handset/phone/cup; rõ ngón theo style gốc, không đổi số chi tùy shot. Occlusion trước/sau đạo cụ phải đúng. Hair/clothes follow-through giữ form, tránh bị kéo méo.
- Mouth shape/viseme set nếu nhân vật có thoại được duyệt, không biến VO Mộc thành môi mọi nhân vật; nhịp nói phải dựa audio thực tế, không random.

### 5.2. Diễn xuất theo shot
Mỗi diễn viên có `objective`, `emotion_from/to`, `gaze_target`, `stance`, `action_phases[]`, `key_poses[]`, `contact_constraints[]`, `body_direction`, `screen_position`, `facial_controls`, `secondary_motion`, continuity start/end. Không bắt mọi shot phải có tất cả pha: cận đặc tả tay chỉ cần hành động; beat tĩnh có hold hoặc bất động chủ đích. Mắt thấy trước → lông mày/đầu → vai/thân → tay/chân khi tình huống cần. Mỗi major reaction phải có ít nhất một clear pre-pose, action pose và settle/reaction; không thay expression trong một frame trừ smash gag đã duyệt.

## 6. Animation mechanics và độ tự nhiên

Áp dụng anticipation, squash/stretch (giữ thể tích biểu kiến khi hợp style), staging, pose-to-pose hoặc straight-ahead theo hiệu ứng, follow-through, overlapping action, slow in/out, arcs, secondary action, timing, exaggeration, appeal, solid drawing. Camera và effects có thể ở 30fps; nhân vật on-twos 15 pose updates/s hoặc on-threes 10 nếu phù hợp, cadence rõ; mục tiêu 12–15 có thể dùng mixed holds khi cần, không frame interpolation làm méo rig. Không bắt tất cả shot chuyển động liên tục.

- Đường đi cong của tay, weight shift ở hông/chân, cử động thường bắt đầu/chậm lại theo ease, dùng linear chỉ khi có lý do (đồ vật chuyển đều). Walk cycle tiếp xúc không foot sliding: foot world anchor cố định trong contact phase, tua frame và overlay đường chân kiểm tra; chạy không dùng animation đứng yên rồi trượt theo x.
- Hand contact: define `hand_anchor` và `prop_anchor` trong world space, attach parent constraint từ contact frame, release đúng thời điểm, tránh xuyên đối tượng; tolerance đề xuất <= 5px với contact rõ ở master 1080p (review ngoại lệ theo design); foot <= 5px khi đứng/bám; transform phải xét camera. Validator có thể dùng anchors nếu engine hỗ trợ, không tuyên bố đo contact nếu chỉ có pixels mà không tracking.
- Object mass: đặt trọng lượng biểu kiến, anticipation, acceleration, impact, bounce/damping, shadow, contact reaction. Exaggeration phải có luật nội bộ nhất quán. Action marker cho impact, switch, door slam, cloth break, footsteps. Field gravity define surface normals, regions, local acceleration, collisions, anchored objects, liquids, camera orientation; không chỉ xoay nhân vật trên nền tĩnh.
- Key pose / breakdown / inbetween / settle; mỗi action có state before→after, không teleport, đối tượng đột nhiên biến mất chỉ khi plot. Tạo pose/rig preview có skeleton anchors debug overlay (không xuất overlay vào final).

