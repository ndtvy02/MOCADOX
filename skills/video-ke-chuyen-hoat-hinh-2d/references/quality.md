# Sản xuất, QA và phân tích YouTube

## Chấm ý tưởng /100
Tò mò 20; hiếm/kỳ quái 15; đại chúng 15; thumbnail 15; hài 10; kiến thức 10; retention 10; chia sẻ 5. Mục tiêu >=85, không thay thế phê duyệt người dùng.

## Hình ảnh và âm thanh
1920×1080, 30fps; video 8 phút khoảng 180–240 shot nếu phù hợp, không cắt máy móc. Thư viện >=24 biểu cảm; acting có suy nghĩ trước hành động; anticipation, arcs, ease, follow-through, foot plant, hand contact. Bối cảnh 3 lớp khi phù hợp, đa dạng wide/medium/CU/ECU/POV. Đạo cụ có cấu trúc và trạng thái. Tránh nhân vật đứng cạnh vật thể, chớp mắt lặp lại. Dùng visual comedy, match cut, object wipe, J/L cut có mục đích. Âm thanh 48kHz stereo; mục tiêu -14 đến -16 LUFS, true peak <= -1 dBTP; thoại rõ hơn nhạc; SFX đồng bộ; nhạc thay đổi theo diễn biến; khoảng lặng tạo hài. Đo bằng công cụ thực tế, không suy đoán.

## QA /100
Ý tưởng 15; title/thumbnail 15; hook/retention 15; kịch bản/kiến thức/hài 15; animation/acting 15; bối cảnh/props 10; âm thanh 5; dựng/chuyển cảnh 5; nguyên bản/an toàn 5. <60 làm lại; 60–74 sửa lớn; 75–84 cải thiện; 85–89 đủ chuẩn nội bộ; 90–94 cao; 95–100 mục tiêu. Không tự phê duyệt nếu chưa kiểm tra render.

Checklist: nguồn xác thực; title trung thực; 3 thumbnail; hook 3s; 30s đầu gọn; lời thoại tự nhiên; twist xuyên suốt; kết mạnh; acting đa dạng; bối cảnh không lặp; camera phù hợp; audio rõ; phụ đề đúng; không lỗi hình; giấy phép asset/voice; kiểm tra chính sách; end screen liên quan; metadata tiếng Việt; xem toàn bộ render; báo cáo lỗi còn lại.

## Chính sách (đã đối chiếu trực tiếp ngày 2026-12-23)
- https://support.google.com/youtube/answer/1311392?hl=vi *(Kiếm tiền kênh YPP — Inauthentic Content & Reused Content)*
- https://support.google.com/youtube/answer/6162278?hl=vi *(Nội dung phù hợp với nhà quảng cáo — Green/Yellow/Red Dollar)*
- https://support.google.com/youtube/answer/14328491?hl=vi *(Khai báo nội dung đã thay đổi hoặc tổng hợp — AI Disclosure)*

Kiểm tra phiên bản hiện hành trước xuất bản; mọi vi phạm nghiêm trọng ở 3 hàng rào dưới đây **chặn xuất bản bắt buộc**:
1. **Chống lỗi *Inauthentic Content* & *Reused Content* (`answer/1311392` — xét trên toàn bộ kênh):**
   - Kịch bản phải có phân tích, góc nhìn và biên tập gốc của con người; không sản xuất hàng loạt kiểu rập khuôn/slideshow tĩnh; không tái sử dụng clip, ảnh hay lời thoại của kênh khác (kể cả kênh tham chiếu `@VuiVe`).
   - Lưu đầy đủ giấy phép asset, font, nhạc nền và giọng đọc trong `RIGHTS_LEDGER.csv`; không dùng nhạc/ảnh thiếu quyền; không mua view/sub/bot hay khuyến khích click quảng cáo.
2. **Đạt chuẩn Xanh tiền (*Advertiser-Friendly* — `answer/6162278`):**
   - Nêu rõ ngữ cảnh giáo dục/lịch sử/châm biếm ngay từ đầu với chủ đề nhạy cảm; không máu me, thi thể, bạo lực tả thực, ngôn từ thô tục (đặc biệt trong title, thumbnail và 30 giây đầu), không hướng dẫn hành vi nguy hiểm hay chế giễu nạn nhân, không nội dung thù địch/quấy rối.
   - Tránh đóng vai chuyên gia tư vấn YMYL nhạy cảm (y tế, tài chính/đầu tư, pháp lý, bầu cử). Tự đánh giá (*Self-certification*) trung thực khi tải lên.
3. **Khai báo AI minh bạch & Chọn đúng đối tượng khán giả (`answer/14328491` + COPPA):**
   - *Hình ảnh:* hoạt hình 2D vẽ cách điệu rõ rệt của MOCADOX thuộc diện **không giống đời thực** (miễn khai báo AI cho phần hình); tuyệt đối không chèn cảnh AI tả thực, giả tư liệu hay mô phỏng người thật.
   - *Âm thanh/Giọng đọc:* nếu dùng giọng AI/ElevenLabs nghe giống người thật hoặc nhạc AI làm trọng tâm → **bắt buộc tích "Có"** mục *Nội dung đã thay đổi hoặc tổng hợp* trong YouTube Studio; nếu dùng giọng thật của chủ kênh (chỉ lọc ồn/EQ cơ bản) → không cần tích nhãn AI.
   - Luôn chọn đúng đối tượng khán giả (*Không, nội dung này không dành cho trẻ em* cho nội dung kiến thức 16–35). Không đảm bảo YPP hay doanh thu quảng cáo.

## KPI thử nghiệm (không phải ngưỡng thuật toán)
CTR 5–8%; retention 30s 65–75%; tỷ lệ xem trung bình 45–55%; cuối video 25–35%; like/view 3–5%. Mẫu nhỏ dao động mạnh; phân tích theo nguồn traffic và video tương đương. Theo dõi 24h, 72h, 7 ngày, tổng kết 30 ngày. Ít impressions: chưa đủ dữ liệu hoặc hạn chế phân phối; nhiều impressions CTR thấp: thử packaging; CTR tốt retention thấp: xem hook và nội dung. Không kết luận nguyên nhân chỉ từ một chỉ số.

## Đăng tải
Tiếng Việt nhất quán. Thử 2–3 video dài/tuần và 3–5 Shorts nếu đủ chất lượng; 18–21h chỉ là khung thử nghiệm. Không tự thay đổi visibility. Video tiếng Anh cũ có thể chuyển không công khai nếu chủ kênh quyết định; không reset thuật toán. Không xóa video cũ. Không công khai không tính giờ xem công khai hợp lệ cho ngưỡng YPP.
