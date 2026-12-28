# Phân tích tham chiếu và quy chuẩn biên tập

Nguồn tham chiếu: https://www.youtube.com/@VuiVe . Tài liệu này tổng hợp phân tích đã được người dùng duyệt trong cuộc trò chuyện; chưa phải audit toàn bộ video hoặc xác minh số liệu hiện hành. Không dùng số lượt xem/subscriber chưa kiểm chứng làm bằng chứng.

## Tiêu đề
Ưu tiên tự nhiên, bao quát, dễ hiểu, không giật gân kiểu quảng cáo. Công thức linh hoạt: Những…; Tổng hợp…; Tất cả…; Toàn bộ…; … trong 8 phút; Tại sao…; Những… từng thực sự tồn tại; châm biếm trong ngoặc. Chỉ dùng “tất cả/toàn bộ” khi phạm vi thật sự đầy đủ. Khoảng 40–65 ký tự là gợi ý, không bắt buộc. Không lạm dụng LMAO, vô tri, chữ hoa, sốc, 99%. Tiêu đề và thumbnail bổ sung nhau.

Ví dụ chuyển thể (chỉ dùng khi đúng nội dung):
- Những thứ kỳ quái từng được con người dùng làm tiền
- Những bảo bối Doraemon có thể khiến nhân loại toang
- Những phương pháp chữa bệnh lmao nhất trong lịch sử
- Những nghiên cứu khoa học vô tri từng thực sự đoạt giải
- Những cách đọc sách mà không cần mở sách

## Thumbnail (Chuẩn V8 Editorial — Thần thái Kênh Triệu View Lâu Năm)
16:9, thiết kế `1920×1080`, mục tiêu **kéo khán giả lạnh (người lạ chưa biết kênh) bấm ngay trong 0,2 giây** mà **0% nhìn như vẽ bằng code & 0% sao chép `@VuiVe`**.

### 5 nguyên tắc thiết kế bắt buộc của chuẩn V8 Editorial
1. **Ảnh tư liệu gốc siêu nét (`>=960px–2000px`):** Tải ảnh gốc độ phân giải cao (Wikimedia Commons / tư liệu sạch bản quyền), **tuyệt đối cấm phóng to ảnh cắt mờ**; xử lý đen trắng tương phản cao kiểu ảnh phim bạc (`toArchivalBW`) kết hợp hạt phim 35mm mịn (`applyFineFilmGrain`).
2. **Kỷ luật màu sắc & bố cục biên tập:** Chỉ dùng **1 màu nhấn duy nhất** (Đỏ thẫm hồ sơ `#D91E36` hoặc Vàng đồng `#F2B830`) trên nền đen mờ `#0B0D12` hoặc giấy tạp chí kem ấm `#F4EFE4`.
3. **Cấm hiệu ứng "kênh mới làm":** Tuyệt đối **KHÔNG** vẽ hào quang nổi khối/viền phát sáng quanh nhân vật, **KHÔNG** dùng mũi tên đỏ neon lòe loẹt, **KHÔNG** dùng thanh banner đen PowerPoint, **KHÔNG** xoay nghiêng chữ hoạt hình viền dày, và **KHÔNG** vẽ icon hình học code đơn giản.
4. **Chữ thẳng `0°` tối giản & Thanh che mắt đỏ (`drawCensorBar`):** Đặt thanh đỏ phẳng cắt ngang mắt nhân vật/tâm điểm nghịch lý (mang 1–3 từ hoặc con số gây sốc như `$9,000,000,000`, `GIẢ 100%`, `ĐẤT NƯỚC ẢO`); chữ tiêu đề phụ đặt thẳng hàng `0°`, gọn gàng, khoảng thở rộng.
5. **Mộc Hair-v2 đặt phẳng làm dấu ấn kênh:** Nhân vật Mộc (hoặc dàn Hair-v2 hóa trang đúng tập) đặt phẳng sắc nét ở góc/cột trái nhìn về phía tâm điểm nghịch lý (`skeptical` / `smug`, miệng nguyên bản Hair-v2), không hào quang giả tạo.

### Bộ 3 Concept A/B/C Test bắt buộc cho YouTube Studio (*Test & Compare*)
1. **V8-A — *4-Panel Redacted Lineup (Tối):*** 3–4 lát cắt dọc ảnh tư liệu gốc siêu nét kèm thanh che mắt đỏ sắc lẹm + năm mốc tối giản + chữ thẳng `2–3` từ + Mộc Hair-v2 ló mặt góc dưới trái.
2. **V8-B — *Single-Face Documentary Minimalism (Tối):*** 1 chân dung/vật thể gốc siêu nét chiếm 60% bên phải hòa vào nền đen mờ `#0B0D12` + thanh đỏ ngang mắt mang con số nghịch lý + 2 từ chốt thẳng bên trái + Mộc Hair-v2 đặt phẳng góc dưới trái.
3. **V8-C — *Editorial Magazine Cover (Sáng — Giấy kem `#F4EFE4`):*** Phong cách bìa tạp chí *Vox / The New Yorker* (nổi bật tuyệt đối trên Dark Mode YouTube mà 0% giống `@VuiVe`): cột trái Mộc Hair-v2 cao rõ nét, cột phải 2–3 khung ảnh tư liệu đen trắng che mắt đỏ + 1 dòng chữ gắt (`GIẢ 100%.` + 1 câu phụ tinh tế).

Giữ góc phải dưới sạch cho mốc thời lượng YouTube; không dùng hình gây hiểu lầm.

## Giọng kể & Công thức văn nói 4 nhịp (Bắt buộc cho 100% lời thoại mới)
Tỷ lệ định hướng: 65% kiến thức, 20% hài/châm biếm, 10% liên tưởng bất ngờ, 5% tiếng lóng/meme (không phải quota cứng). Viết **100% bằng văn nói tự nhiên như một người bạn thông minh đang ngồi cà phê kể chuyện** — tuyệt đối **CẤM** giọng văn viết sách giáo khoa, văn dịch cứng hay kiểu MC sân khấu (*“Hôm nay chúng ta hãy cùng khám phá…”, “Điểm dừng chân đầu tiên là…”, “Qua đó ta thấy…”*).

### 1. Luật văn nói tự nhiên & xưng hô ngang hàng
- Mở bằng hành động gây tò mò nhất trên thumbnail. Không dùng mẫu câu mở cố định.
- **Xưng hô thân mật:** xưng `tôi`, gọi người xem là `anh em` / `mình` / `bạn`; gọi nhân vật lịch sử như người quen gần gũi (`ông này`, `bà này`, `ông kia`, `hai vợ chồng nhà này`) thay vì mỹ từ hàn lâm.
- **Từ đệm văn nói đúng nhịp thở (dùng tiết chế, tự nhiên):** `nhá`, `ấy`, `phết`, `đấy`, `nhỉ`, `chứ`, `cơ`, `xong rồi`, `tức là`, `thành ra là`. Xen kẽ câu dài – câu ngắn, đôi khi tự vặn lại chính mình rồi gật gù.
- **Sạch quảng cáo (Xanh tiền `answer/6162278`):** giữ nguyên độ đời thường và độ lầy nhưng **tránh từ thô tục nặng**; thay bằng từ ngang lực an toàn (*chịu thật, đỉnh thật sự, choáng thật, quá gắt, tốn kém phết, hơi xấu tính một tí*).

### 2. Công thức 4 nhịp cho MỌI câu chuyện
1. **Nhịp 1 — Đặt sự thật lịch sử cực gọn (1–2 câu):** nói thẳng chuyện gì đã xảy ra, không nhồi năm tháng khô khan.
2. **Nhịp 2 — Bóc tách hậu cần / con số thực tế:** tính nhẩm chi phí, công sức, số người, quy mô thật để người nghe tự thấy sự cồng kềnh hoặc vô lý.
3. **Nhịp 3 — Quy đổi thẳng về đời sống hiện đại (16–35 tuổi):** so sánh trực diện với trải nghiệm quen thuộc ngày nay (đi làm văn phòng, uống trà sữa, chuyển khoản, quán cà phê, đồng hồ, mạng xã hội…).
4. **Nhịp 4 — Chốt tỉnh bơ (Deadpan Drop 1–5 từ) hoặc Hoài nghi nguồn sử:** buông một câu bình luận cực ngắn (*“Ok, chất chơi đấy.”*, *“Tốn kém thế nhỉ.”*, *“Nghe hơi điêu nhưng có thật.”*), hoặc vặn ngược lại logic/nguồn tư liệu để vừa gây cười vừa tách bạch rõ **sự thật vs. giai thoại**.

### 3. Chuyển cảnh móc xích & Callback (CẤM đếm “Số 1, Số 2, Số 3”)
- Mọi phân cảnh nối nhau bằng **1 chi tiết chung** hoặc **1 cú đối lập/lật ngược** (*“Mấy ông bà vừa rồi ít nhất còn vì… Còn có kiểu ngược hẳn lại…”*).
- Tận dụng **callback** nhắc lại nhân vật/chi tiết ở đầu video để tạo dòng chảy liền mạch và cảm giác thông minh.
- Hài xuất phát từ sự thật, không chế giễu nạn nhân, không giảng đạo dài dòng, không lặp câu cửa miệng máy móc.

### 4. Luật khử 100% mùi AI cho ElevenLabs (Bắt buộc — Giọng người thật kiểu `@VuiVe`)
Mục tiêu: thả văn bản vào ElevenLabs là đọc ra **giọng người Việt thật 100%**, không cứng, không "diễn", không mùi ChatGPT/AI.
- **Tách câu ngắn + ngắt đúng chỗ thở:** Mỗi câu chỉ dài **1–2 nhịp thở (`8–16` chữ)**, dùng dấu `.` và `,` tự nhiên (tuyệt đối **cấm câu dài ngoằng dùng dấu gạch ngang `—`** và **cấm cấu trúc đối xứng kiểu AI** như *"Giả sử bây giờ..."*, *"Thực tế là suốt..."*, *"Không chỉ A mà còn B"*, *"Mà đỉnh cao nhất phải kể tới..."*). Xen kẽ câu hỏi tự nhiên (`đúng không?`, `nhỉ?`) và vài câu phản ứng cực ngắn (`Thật luôn.`, `Ảo phết.`, `Chịu thật.`).
- **Tự ngập ngừng nhẹ 1–2 chỗ rất đời:** Chêm tự nhiên các cụm tự nghĩ thành tiếng như *"nghe nó cứ bị vô lý ấy nhỉ"*, *"thực ra hồi đầu tôi nghe tôi cũng bảo điêu"*, *"xong lúc tra lại thì... ừ, có thật"* để xóa sạch cảm giác AI đọc bài.
- **Không đọc năm tháng hay con số quá dày liên tục:** Viết thành chữ và phiên âm mềm ở những chỗ giọng Việt ElevenLabs dễ vấp (ví dụ: `bốn lăm ngày`, `chín tỷ đô`, `phây-búc`, `Luân Đôn`, `Xi-Ai-Ây`).
- **Hook mẫu đã duyệt (Mẫu 2 — Vào thẳng vấn đề, cà khịa nhẹ, giữ người lạ cực tốt):**
  > *"Anh em có bao giờ tự hỏi là sao mấy người cực kỳ giỏi, cực kỳ giàu, lại vẫn bị lừa mấy quả nghe rất là... ngây thơ không? Kiểu mình ngồi ngoài nghe kể lại thì thấy lộ liễu vãi, thế mà hồi đấy cả trăm ông tỷ phú vẫn xếp hàng đưa tiền. Thậm chí có bà chế ra cái hộp xét nghiệm chả chạy được cái gì cả, mà vẫn lừa cả nước Mỹ định giá lên tận chín tỷ đô. Nghe nó cứ bị vô lý ấy nhỉ? Nhưng mà hôm nay mình thử bóc bốn quả lừa to nhất lịch sử ra xem, bọn họ nói kiểu gì mà mấy ông tiến sĩ cũng tin sái cổ được."*

### 5. Hệ thống "Khóa Chân Không Thoát Giữa Chừng" (Anti-Drop-Off Retention `0:00 → 8:00`)
Áp dụng kỹ thuật dẫn chuyện & giữ nhịp chuẩn 100% kiểu `@VuiVe` kết hợp tâm lý giữ chân người xem lâu năm để **càng coi càng cuốn, không thể tắt giữa chừng**:
1. **Đảo nhịp tốc độ chống chán tai trên ElevenLabs (Cứ mỗi 45–60 giây):** Không bao giờ để 5 câu dài bằng nhau đọc đều đều một tông! Xen kẽ **3 câu kể nhanh dồn dập** → **khựng lại bằng 1 câu chốt 2–4 từ** (*"Thật luôn."*, *"Chịu thật."*, *"Căng phết."*, *"Ảo ma thật sự."*) hoặc **1 câu tự vặn lại chính mình** (*"À mà khoan, nói thế cũng hơi oan cho ông này..."*, *"Thực ra hồi đấy sống tới sáu sáu tuổi cũng thọ phết đấy chứ."*).
2. **Đánh thức não người nghe định kỳ (*Brain-Ping* mỗi 45–60 giây):** Chèn 1 câu hỏi trực diện cực ngắn để người nghe vô thức gật đầu theo mạch (*"Nghe vô lý không?"*, *"Đúng không?"*, *"Bạn mà ở đấy bạn có tin không?"*).
3. **Thang độ điên tăng dần (Escalation Ladder):** Sắp xếp câu chuyện từ nhẹ → nặng → điên rồ nhất ở **2/3 cuối video (phút `5:30–7:00`)** — tuyệt đối **CẤM** dồn hết chất liệu hay vào đầu rồi nửa sau bị đuối!
4. **Móc câu chống thoát trước mỗi lần chuyển cảnh (*Micro-Cliffhanger* mỗi 60–90 giây):** Không bao giờ khép hẳn cảm xúc ở cuối một vụ để người xem có cớ bấm tắt! Luôn thả ngay **1 câu mồi nâng cấp** cho vụ tiếp theo (*"Đấy mới là thời xưa chưa có mạng thôi nhá. Sang thời hiện đại toàn máy tính với tiến sĩ mới gọi là điên thật sự này..."*).
5. **Vòng lặp mở xuyên suốt & Callback chốt hạ (`7:30–8:00`):** Gieo 1 câu hỏi lớn ở giây `0:15` (chưa giải đáp ngay), chỉ mở khóa trọn vẹn ở phút cuối cùng kèm **callback** nhắc lại nhân vật đầu video → nối mượt vào **Bridge End-Screen** sang tập liên quan.

### 6. Checklist "Sạch 100% mùi AI" bắt buộc trước khi gửi file đọc ElevenLabs
- [ ] **0 dấu gạch ngang `—`** trong toàn bộ văn bản đọc (đổi hết sang `.` hoặc `,` theo đúng hơi thở).
- [ ] **0 câu mở kiểu AI/MC** (*"Giả sử..."*, *"Thực tế là..."*, *"Hôm nay chúng ta hãy cùng khám phá..."*, *"Không chỉ A mà còn B..."*, *"Qua đó ta thấy..."*).
- [ ] **100% câu ngắn 1–2 nhịp thở (`8–16` chữ)**, có đủ câu hỏi ngắn (`đúng không?`, `nhỉ?`), câu phản ứng ngắn (`Thật luôn.`, `Ảo phết.`) và `1–2` nhịp tự ngập ngừng tự nhiên mỗi chương.
- [ ] **100% con số/tên nước ngoài dễ vấp đã viết thành chữ hoặc phiên âm mềm** (*bốn lăm ngày*, *chín tỷ đô*, *phây-búc*, *Luân Đôn*, *Xi-Ai-Ây*).
- [ ] **100% chuyển cảnh móc xích + thang độ điên tăng dần**, không đếm *"Số 1, Số 2, Số 3"*.

Ví dụ giọng kể chuẩn ElevenLabs: *"Ê nhá. Bây giờ anh em đi mua đồ mà quên ví, thì rút điện thoại chuyển khoản cái rẹt là xong đúng không? Cơ mà nếu sống trên đảo Yap ngày xưa ấy, cái ví của bạn có khi nặng tận vài tấn đá. Thật luôn. Người ở đây từng dùng hẳn mấy tảng đá khổng lồ để làm tiền. Mà cái ảo nhất là lúc mua bán xong, họ chả thèm khiêng đá đi đâu cả. Cứ để nguyên ngoài sân, rồi cả làng tự nhớ với nhau là hòn đá này đổi chủ rồi. Nghe quen phết đấy chứ, khác gì sổ cái chuyển khoản thời nay đâu."* (Xác minh chi tiết trước khi sản xuất.)

## Cấu trúc 8 phút (Hook tốc độ cao & Thế mạnh hoạt hình 2D Hair-v2)
**`00:00–00:03` khớp trực tiếp hình ảnh Thumbnail** (tạo cảm giác "đúng hàng" ngay lập tức, giảm thoát 5s đầu) → `00:03–00:08` nghịch lý gây tò mò → **cắt thẳng vào Ví dụ / Câu chuyện 1 trước giây thứ `20–25`** kèm ngay **1 câu cà khịa đời thường sắc gọn** (không kéo dài mở bài lan man). Toàn bộ các phân cảnh tiếp theo (`0:25–2:00` câu chuyện 1; `2:00–3:30` câu 2; `3:30–5:00` câu 3; `5:00–6:20` câu 4; `6:20–7:40` cao trào; `7:40–8:00` callback/Bridge End-Screen) khai thác trọn thế mạnh **hoạt hình 2D 5 nhân vật Hair-v2 tự đóng vai thật theo cốt truyện** trên bối cảnh 3 lớp sống động (giữ vùng nhân vật sạch, không đè chữ lên mặt). Điều chỉnh linh hoạt theo chất liệu. Câu cuối thuộc nhóm mạnh nhất.

## Ngân hàng ý tưởng (chưa xác minh)
1. Những công việc lmao nhất từng tồn tại trong lịch sử
2. Những thứ từng được con người coi là thuốc chữa bách bệnh
3. Những phát minh giải quyết các vấn đề không ai gặp phải
4. Những lần con người kiện những thứ không phải con người
5. Những hiểu lầm khoa học tồn tại suốt hàng trăm năm
6. Những món đồ bình thường từng là biểu tượng của sự giàu có
7. Những cách làm đẹp vô tri nhất trong lịch sử
8. Những thứ được phát minh ra vì con người quá lười
9. Những cuộc thi kỳ quái nhất từng được tổ chức
10. Những fact lmao nhất về giấc ngủ
11. Những lần thiên nhiên khiến các nhà khoa học lú ngang
12. Những thứ con người từng đánh thuế một cách khó hiểu
13. Những trò lừa bịp từng khiến cả thế giới tin sái cổ
14. Những món ăn ra đời từ những pha xử lý đi vào lòng đất
15. Những phát minh thất bại nhưng lại vô tình thay đổi thế giới
