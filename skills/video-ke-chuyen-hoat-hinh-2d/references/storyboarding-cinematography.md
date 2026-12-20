## 8. Đạo diễn hình ảnh, storyboard và dựng

### 8.1. Shot hierarchy
`Episode → Chapter → Scene (storyboard gốc) → Beat (intent/event) → Shot (camera cut) → Frame (integer)`; beat có thể span nhiều shot; shot chỉ thuộc một primary scene để audit rõ. Shot IDs ổn định `S017-B02-SH03`, tracks phụ không làm thay đổi ID. EP002 giữ nguyên 42 scene IDs/mapping; hướng dẫn 120–160 shots (trung bình ~1.875–2.5s/shot nếu tính 300s). Không lấy mốc minh họa thay timestamp thật của scene.

| Shot tag | Mục tiêu tham khảo theo số SHOT | Ý nghĩa |
|---|---:|---|
| wide/establish | 15% | location/stakes |
| medium | 25% | action/interaction |
| close-up | 20% | facial emotion |
| insert/extreme close | 15% | contact detail |
| OTS | 10% | spatial relation |
| POV | 5% | immersion |
| high/low/dutch | 10% | emphasis / disorientation |

Vì size và angle có thể trùng, lưu size và angle riêng; phân bố dùng `primary_camera_tag` duy nhất để không đếm hai lần, không bắt quota trên mỗi chapter. Không quá nhiều wide chính diện liên tiếp trừ khi có rationale. Staging phải xác định focal subject, gaze, negative space, foreground overlap, visual hierarchy; eye-line match/180-degree axis, direction of motion, continuity props/trang phục/ánh sáng/positions; phá axis khi có re-establish shot và lý do. Pan, push-in, tracking, tilt, rotate chỉ khi reveal/action/emotion phù hợp. Camera path có start/end transform/ease/lens-like framing, overscan và safe area. Không zoom trang trí.

### 8.2. Editing rhythm
Reaction/insert 0.5–1.5s, main action 1.5–3s, explain 3–5s, tension 2–5s, pause 0.3–1s là tham khảo không phải hard timing; giữ hold để người xem đọc được. Cắt trên chuyển động/ý nghĩ/thông tin hoặc reaction. Vary chapter pacing and shape. Shot lâu >5s hoặc >3 shot giống nhau liên tục tạo warning, không tự fail nếu nội dung cần. End/start silhouette/lighting/props continuity. Không dùng transition giữa mọi scene; phần lớn cuts có động cơ.

| Transition | Điều kiện |
|---|---|
| hard cut | thông tin, reaction, re-establish |
| match/graphic cut | tương đồng shape/motion/meaning |
| object wipe | prop thật che khung, có mask |
| whip pan | direction match, motion appropriate |
| smash cut | expectation→consequence |
| zoom into object | continuity + camera enters same subject |
| J/L cut | âm môi trường tới trước hoặc còn sau tranh, không lệch impact event |

Transition overlap xác định trong shot window/transition handles, không được kéo dài toàn episode. Không đổi màn hình bằng bố cục trung tâm + title giống nhau liên tục. Cảnh freeze giữ ngang nhịp hài phải có purposeful hold.

### 8.3. Engine Đạo diễn hình ảnh, Ánh sáng, Paper Grain & Nhịp hài V3.4 (`scripts/cinematic_engine.cjs`)
Mọi tập mới bắt buộc tích hợp `scripts/cinematic_engine.cjs` để **chấm dứt hoàn toàn bố cục sân khấu phẳng 2D và cảm giác vector lập trình khô cứng**:
- **Phá bố cục sân khấu phẳng bằng `withCamera` & `auditCameraMix`**:
  - Không để `MEDIUM` vượt quá **45–50%** tổng số shot và **không xếp quá 3 shot `MEDIUM` phẳng liên tiếp**.
  - Bắt buộc đan xen **Cận mặt phản ứng (`CLOSE_UP` / `EXTREME_CLOSE_UP` ≥20%)** ở các câu punchline/liếc mắt, **Cận đạo cụ (`INSERT_PROP` ~15%)** để vật thể chiếm 65–75% khung hình, **Góc qua vai (`OTS` ~10%)** dùng `drawOtsForeground` (tiền cảnh vai/đầu bóng mờ tách lớp), và **Góc nghiêng kịch tính (`DUTCH_SHOCK` / `LOW_HERO`)** cho cú twist/giật mình.
- **Ánh sáng định hướng & Tách lớp chiều sâu (`drawDirectionalLight` + `drawDepthSeparation`)**:
  - Giữa lớp bối cảnh (BG) và nhân vật/đạo cụ chính (MG) luôn có lớp tách chiều sâu dịu nhẹ (`drawDepthSeparation`) để chủ thể bật khối rõ ràng.
  - Phủ ánh sáng định hướng theo 5 tâm trạng bối cảnh (`warm_day`, `gallery_spot`, `golden_hour`, `moody_night`, `comedy_pop`) kèm tia sáng chéo (light shafts) và vignette mềm gom ánh nhìn vào tâm hành động.
- **Texture giấy hữu cơ (`applyPaperGrain`)**:
  - Phủ lớp hạt giấy vẽ tay lưu cache (`getPaperGrainTile` — không giật/nhiễu ngẫu nhiên, hỗ trợ `boilFrame = Math.floor(frame / 4)` cho độ rung giấy 7,5fps tinh tế kiểu phim vẽ tay).
- **Nhịp hoạt hình & Cú tung hứng hài (Timing & Comedy Impact)**:
  - Thay chuyển động đều đều bằng `anticipationOvershoot` (lấy đà ngược `-14%` rồi bật vọt lố nảy về), `springOvershoot` (lò xo giảm chấn cho vật thể xuất hiện), `punchlineShake` (rung máy nhẹ 8–12 khung hình đúng nhịp câu đùa), kết hợp `drawSpeedLines` / `drawComicCue` (`shock`, `sweat`, `idea`, `anger`) và `drawWhipPanOverlay` cho chuyển cảnh có động cơ.

### 8.4. Text/subtitles
- On-screen labels ngắn, dễ đọc (English profile; Unicode/font tested); không subtitle + giant text lặp toàn câu; không phủ mặt/prop/axis quan trọng. Safe area có thể đặt 7% reference và kiểm mobile. Text track loại `label`, `caption`, `chapter`, `reveal` riêng. Caption tạo từ VO locked và word timing; 1–2 dòng, ngắt theo cụm, tốc độ đọc review (đề xuất 12–20 chars/s cho English, linh hoạt), không vượt cue duration; có SRT UTF-8, optional burned captions nếu user yêu cầu. Kiểm toàn bộ transcript nhất quán, không chèn caption spoiler trước khi tới từ/cụm tiết lộ. Cho phép subtitle phrase chứa từ reveal chỉ khi thời điểm xuất hiện không spoil; nếu cần tách cue.
- Reveal anchor is mandatory for any punchline including text, visual, expression, SFX, music sting. Anchor at end/start of specified word as directed from measured alignment, allow defined delayed reaction; pre-reveal silhouette/teaser can be `allowed_preview` only if not revealing payoff.

