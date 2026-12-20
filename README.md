# MOCADOX V3.0 Plugin for Antigravity (Độc lập)

Plugin đóng gói trọn bộ quy trình và tài sản lõi **MOCADOX V3.0** dưới dạng một gói độc lập hoàn toàn, có thể sử dụng ở bất kỳ thư mục dự án mới nào mà **không cần dự án gốc**.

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
