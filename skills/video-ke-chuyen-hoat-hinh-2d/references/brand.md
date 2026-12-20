# Nhận diện từ EP003

Từ EP003 dùng brand.json tại gốc dự án làm nguồn duy nhất cho nhận diện. Dùng name, handle, tagline, language, category, style, colors và metadata từ cấu hình. Không chép chữ từ ảnh tham khảo. EP001 và EP002 là lịch sử, không sửa, ghi đè hay dựng lại. Giữ thoại và VO, báo số dòng và mốc thoại nếu gặp tên cũ. Không dùng intro từ EP003. Các slot pending chưa được phép dùng. Giữ Hair-v2 nguyên vẹn, chỉ dùng sheet và clip xoay làm tham chiếu, không đưa tiêu đề cũ lên phim.

Chạy từ gốc dự án với S trỏ đến thư mục scripts của Skill.

- `"$S/moc" brand show` kiểm cấu hình. Tên hiển thị trong giao diện Skill là nhãn tĩnh. Đồng bộ nhãn khi đổi tên.
- `new_episode` tạo bản chụp production/brand.json và sáu mẫu trong production/brand/. Giữ mẫu nguyên trạng. Phát triển nội dung trong shots.json, captions-plan.json và các tệp sản xuất riêng. Không thay schema V3. Không tự đổi chữ đã đọc trong phụ đề.
- Worker nhận brand và brand_render qua JSON. Dùng logo đã duyệt cho thumbnail, đặt outro trong thời lượng đã duyệt, không nối thêm thời gian. Không vẽ watermark lên intro. Kiểm duyệt quyền và hình ảnh trước khi đưa từng slot vào shot. Không tự chèn tài sản pending.
- `"$S/moc" brand youtube EP003 "Topic" "Summary"` in bản nháp metadata. Không đăng. Từ V3.5, ngôn ngữ mặc định khóa cứng là **Tiếng Việt (`language: "vi"`)** kèm **phụ đề Tiếng Anh (`secondary_captions: ["en"]`)**, mục tiêu tập dài **7–10 phút** và **3 Shorts dọc 9:16/tập**.
- Không dùng bộ sinh, trình cài đặt hay các bản sao cũ trong V3/stage và V3/*.py để cập nhật Skill. V3/deps vẫn là thư viện chạy.
Từ EP003 mở thẳng ở khung 0, không intro. Từ V3.5 mặc định thay Outro tĩnh bằng **Bridge End-Screen động (5 giây cuối dẫn thẳng sang video kế tiếp qua `drawBridgeEndScreen`)** để tối ưu giữ chân & xem liên hoàn; giữ `Branding/current/outro.mp4` V1 làm bản dự phòng khi cần. Không cắt VO để nhường chỗ.
