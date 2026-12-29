# MOCADOX V3.9 Plugin for Antigravity (Độc lập)

Plugin đóng gói trọn bộ quy trình, thư viện diễn xuất và tài sản lõi **MOCADOX V3.9** dưới dạng một gói độc lập hoàn toàn, có thể sử dụng ở bất kỳ thư mục dự án mới nào mà **không cần dự án gốc**.

## Điểm mới nổi bật đến MOCADOX V3.9

- **Rig Hair-v2 V3.9 (`scripts/hair_v2_costumes.cjs`):** Cánh tay gốc 2 khúc có khớp khuỷu (`leftBend`/`rightBend`), tách lớp tiền cảnh Z-order chuẩn (`leftFront`/`rightFront`) loại bỏ 100% lỗi tay đè ngực/cằm, `leftProp`/`rightProp` khóa chặt đạo cụ vào bàn tay, 7 biểu cảm Studio Native + `sip` cắt bóng gọn dưới mái tóc, biến dạng hài thẩm mỹ (`headScaleX/Y`, `bodySkew`, `squash`), lip-sync 8 khẩu hình từ WAV, và bộ trang phục hoá thân liền khối (`roman_emperor` + `laurel` khóa đầu, `roman_citizen`, `roman_architect`, `press_host`, `inspector`, `victorian`, `scientist`, `doctor`, `engineer`, `bride`, `groom`, `date`...).
- **Phong Cách Riêng V3.8 & 13 Động Tác Meme 3 Pha (`scripts/comedy_acting_v37.cjs`):** `CAST_PERSONALITY_BIBLE` 5 tính cách đáng nhớ, vật lý uống nước chạm môi thật (`actSpitTake`), bấm điện thoại 2 tay gầm bàn ngón tay di chuyển từng phím (`actSecretPhoneCall`), đạo cụ hiện đại hài giả tưởng (`drawAnachronisticProp`), nền kem tối giản có chủ đích (`drawCleanCreamPunchlineStage`).
- **Đạo diễn hình ảnh V3.4 & Thumbnail V8 Editorial (`scripts/cinematic_engine.cjs`, `scripts/thumbnail_ctr_engine.cjs`):** Góc máy điện ảnh, ánh sáng định hướng, texture giấy hữu cơ, 3 concept Thumbnail V8 Editorial A/B/C Test (4-Panel Lineup, 1 khuôn mặt nền đen, Bìa tạp chí giấy kem), Bridge End-Screen & Shorts 9:16.
- **Biên tập & ElevenLabs 100% Người Thật (`references/editorial.md`, `references/quality.md`):** Quy trình 3 cổng duyệt, văn nói 4 nhịp khử 100% mùi AI, thang chấm QA `/100`.

## Thành phần đi kèm

- **Skill**: `skills/video-ke-chuyen-hoat-hinh-2d/` — toàn bộ quy trình (`SKILL.md`, `references/`), bộ CLI (`scripts/moc`) và schema/template (`assets/templates/`).
- **Rules**: `rules/AGENTS.md` — các quy tắc nhận diện thương hiệu (`brand.json`), nhân vật `Hair-v2`, khóa đầu vào và outro tự động từ EP003.
- **Bundle lõi độc lập (`bundle/`)**:
  - `brand.json` và `Branding/current/outro.mp4` (Outro V1 đã duyệt, kiểm định SHA-256).
  - `01_NHAN_VAT/hair-v2/` (đủ 183 tệp đã duyệt: `draw.cjs`, `sheet.png`, `360.mp4` và 5 nhân vật xoay 360°).
  - Thư viện chạy đi kèm (`pydeps/` với `jsonschema==4.26.0`, `node_modules/` với `@napi-rs/canvas`, `ffmpeg`, `ffprobe`).
- **Logo**: `assets/logo.svg`.

## Sử dụng độc lập từ bất kỳ thư mục nào

Không cần sao chép `brand.json`, `01_NHAN_VAT` hay `Branding` từ dự án gốc (nếu dự án hiện tại có bản riêng thì ưu tiên bản tại thư mục làm việc, ngược lại tự dùng bản chuẩn trong `bundle/`):

```sh
S="$HOME/.gemini/config/plugins/mocadox/skills/video-ke-chuyen-hoat-hinh-2d/scripts"
sh "$S/moc" brand show
sh "$S/moc" tests/test_v3
sh "$S/moc" new_episode script.txt vo.wav --episode EP003
```
