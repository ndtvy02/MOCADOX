# Tiêu chuẩn Thẩm mỹ cao, Rig V3.3, Đạo diễn Hình ảnh V3.4 & Tăng trưởng YouTube V3.5 (MOCADOX V3.5)

Tài liệu này là tiêu chuẩn mỹ thuật và kỹ thuật bắt buộc cho mọi tập MOCADOX, được đúc kết trực tiếp từ các đợt phê bình mỹ thuật thực tế (EP004 → EP006). Mục tiêu là đạt **tính thẩm mỹ đồng bộ cao**, **đạo cụ và minh hoạ chi tiết dễ hiểu đúng bản chất kịch bản**, **tương tác nhân vật thật và tự nhiên**, **tuyệt đối không thêm nhân vật ngoài bộ Hair-v2**, **không có lỗi tay chân/vật lý/chồng layer thô**, và **giữ phong cách hoạt hình 2D cách điệu rõ rệt để tối ưu an toàn AI Disclosure** theo chính sách YouTube.

---

## 1. Cổng duyệt thẩm mỹ bắt buộc của người dùng (KHÔNG ĐƯỢC BỎ QUA)

- **TUYỆT ĐỐI KHÔNG** chạy render toàn tập hay xuất video master hoàn thiện trước khi gửi người dùng kiểm duyệt trực quan và nhận xác nhận **"duyệt"**.
- Trước khi render hàng loạt, bắt buộc xuất và gửi người dùng kiểm tra 3 hạng mục sau (đã tự kiểm bằng mắt qua `read_file` trước khi gửi):
  1. **Board 1 — Nhân vật, trang phục & phụ kiện đa góc xoay (`0°`, `+22°`, `-22°`)**: kiểm tra 5 nhân vật Hair-v2 hoá thân các vai trong tập, quần áo liền khối theo vai diễn, kính đeo mắt, tai nghe, mũ, khăn voan, biểu cảm (`smile`, `flat`, `wow`, `frown`, `joy`, `talk`), tay chân.
  2. **Board 2 — 8–16 cảnh trọng tâm & đạo cụ minh hoạ kịch bản**: kiểm tra bối cảnh 3 lớp, độ chi tiết và đồng bộ thẩm mỹ giữa các vật thể trong khung hình, tương tác thật của nhân vật, tương phản màu, bố cục chữ/pill không tràn viền.
  3. **Clip Pilot (20–30 giây mở đầu + tổ hợp cảnh kỹ thuật/hài khó, 30fps có âm thanh thật)**: kiểm tra độ mượt chuyển động, diễn xuất và nhịp thoại.
- Khi người dùng góp ý chỉnh sửa mỹ thuật, xoá sạch các bản render/video cũ bị lỗi (giữ nguyên âm thanh gốc và dữ liệu alignment đã xác minh), khắc phục tận gốc rồi trình duyệt lại.

---

## 2. Chỉ dùng 5 nhân vật Hair-v2 tự đóng mọi vai — CẤM thêm nhân vật mới

- **Quy tắc bất di bất dịch**: Chỉ dùng đúng **5 nhân vật Hair-v2 đã duyệt (`Mộc`, `Lina`, `Theo`, `June`, `Sam`)** xuyên suốt mọi video, thumbnail và phân cảnh lịch sử/văn hoá/khoa học.
- **Không tự bịa thêm nhân vật phụ ngoài danh sách**: Mọi nhân vật theo thời kỳ trong kịch bản (cô dâu, chú rể, khách dự tiệc, quý ông/quý bà thế kỷ 19, bác sĩ, nhiếp ảnh gia, nhà phát minh, nhà khoa học, kỹ sư...) đều do 5 thành viên Hair-v2 tự hoá thân đóng vai.
- **Đồng bộ trang phục theo thời kỳ, loại bỏ phụ kiện hiện đại lạc quẻ**: Khi nhân vật mặc đồ cổ trang/trang trọng (ví dụ mặc áo đuôi tôm, vest thế kỷ 19, váy cưới), phải ẩn hoặc thay thế phụ kiện hiện đại gây lệch bối cảnh (như mũ len/áo polo thường ngày) để nhân vật trông thực sự thuộc về thời kỳ đó nhưng vẫn nhận ra ngay gương mặt và kiểu tóc Hair-v2 quen thuộc.

---

## 3. Trang phục & phụ kiện tích hợp sâu vào Rig đúng Z-order — CẤM dán đè layer thô

- **CẤM TUYỆT ĐỐI** kiểu vẽ một mảnh/layer quần áo, khăn voan hay phụ kiện dán đè tạm bợ lên thân hoặc mặt nhân vật sau khi gọi `draw.cjs`.
- **Giữ nguyên tệp gốc trên đĩa**: Không sửa trực tiếp `01_NHAN_VAT/hair-v2/draw.cjs`; mọi mở rộng trang phục/phụ kiện phải thực hiện sạch trong bộ nhớ khi render qua helper chuẩn `scripts/hair_v2_costumes.cjs`.
- **Trang phục tích hợp liền khối cả thân áo lẫn tay áo (`arm(j)` + torso)**:
  - **Khoa học / Y học (`scientist`, `doctor`)**: áo blouse trắng dài tay phủ xuống cổ tay, ve áo gập gọn, áo trong + cà vạt hoặc ống nghe y tế, đường khuy, cúc và túi ngực cài bút — xoay 3D đồng bộ theo `sx`, `s`, `v`.
  - **Cổ trang / Lễ cưới / Đời sống (`victorian`, `bride`, `groom`, `robe`, `wedding_guest`, `engineer`, `date`)**: trọn bộ thân + tay áo đồng bộ màu sắc, cổ tay áo, nơ cổ, dây đồng hồ quả quýt, hoa cài áo...
- **Thứ tự Z-order bắt buộc cho phụ kiện**:
  - **Voan cô dâu (`veil`)**: lớp vải voan phải vẽ **phía sau lớp tóc dài `longHair()`**, lưng và vai; vòng hoa/vương miện vẽ phía trên đỉnh đầu.
  - **Kính mắt / Kính eye-tracking (`glasses`, `eyetrack`)**: đặt đúng tâm hai mắt tại `y = 12`, `xx = 80·sin(a ± 0.432)`, co giãn theo chiều sâu `w = show·√max(0, cos(z))`, có cầu kính bắc ngang mũi và gọng kính nối thẳng tới tai tại `73·sin(a ± 1.39)` — tuyệt đối không đặt lệch lên trán hoặc trôi khỏi mặt khi quay đầu.
  - **Tai nghe (`headphones`)**: chụp tai đặt đúng toạ độ hai tai (`y = 16`, `79·sin(a ± 1.39)`), vòng chụp ôm sát đỉnh đầu.
  - **Mũ (`topHat`, `gradCap`)**: ôm sát đỉnh đầu theo đường cong đầu, không che mắt hay bay lơ lửng; khi `Sam` đội mũ cổ trang/tốt nghiệp hoặc đặt `hideBeanie: true`, tự động ẩn mũ len hiện đại.

### 3.1. Bộ điều khiển diễn xuất Rig V3.3 (bắt buộc khai thác trong mọi tập mới)
Mở rộng sạch trong bộ nhớ qua `scripts/hair_v2_costumes.cjs` (100% tương thích ngược V3.1/V3.2):
1. **Liếc mắt (`eyeGazeX`, `eyeGazeY` trong `-1..1`)**: tự bật tròng trắng cắt nét + con ngươi xoay hướng để nhân vật liếc ngang (*side-eye*), nhìn thẳng vào đạo cụ hoặc giao tiếp ánh mắt thật với bạn diễn.
2. **Mí mắt châm biếm & biểu cảm trưởng thành (`eyelid`, `eyelidL`, `eyelidR`, `eyelidTilt`, `browL`, `browR`)**: hỗ trợ sẵn các preset hài châm biếm `deadpan`, `skeptical` (1 mí khép, 1 mày nhướng), `smug`, `sideeye`, `tired`, `angry`, `confused` bên cạnh `smile`/`joy`/`wow`/`frown`/`flat`/`talk`.
3. **Nghiêng đầu, ngả thân & nhún bật khóa chân (`headTilt`, `torsoLean`, `squash`)**: đầu xoay quanh khớp cổ `(0, 58)` (tóc dài sau lưng và voan cô dâu tự xoay theo với độ trễ mềm `0.85×`), thân xoay quanh eo `(0, 114)`, và `squash` co giãn quanh mặt đất `y=162` để chân không bao giờ rời sàn.
4. **Khớp bước chân đi bộ & tư thế ngồi (`walkPhase`, `walkAmp`, `sit`, `leftLeg`, `rightLeg`)**: tạo chu kỳ bước đi thật kèm đánh tay ngược chiều và nhún thân tự nhiên (`walkBob`), hoặc chuyển mượt sang tư thế ngồi ghế (`sit=1`) — chấm dứt hoàn toàn kiểu "trượt rối giấy".
5. **Lip-sync 8 khẩu hình từ âm thanh WAV thực tế (`viseme`: `rest`/`M`/`A`/`E`/`I`/`O`/`U`/`FV`, `mouthOpen`, hàm `extractLipSyncFromWav(wavPath, fps=30)`)**: tự phân tích RMS & zero-crossing từ `voiceover_48k.wav` không cần thư viện ngoài, giữ nhịp `on-twos` (15 pose/giây) cho khẩu hình tự nhiên, không rung giật.

---

## 4. Đạo cụ, vật thể & bối cảnh chỉnh chu, chi tiết, đồng bộ thẩm mỹ — đúng bản chất kịch bản

- **Đồng bộ thẩm mỹ toàn khung hình**: Mọi đạo cụ, kiến trúc, bàn ghế, bản đồ, thẻ UI, máy móc trong cùng cảnh phải dùng chung một ngôn ngữ vẽ tay cel-shading 2D (cùng độ dày viền mực `#291C22`, bảng màu `brand.json`, lớp highlight/shadow 2–3 sắc độ rõ ràng) — **cấm** cảnh nhân vật nét mịn nhưng đồ vật vẽ sơ sài bằng vài hình chữ nhật/đa giác thô chồng lên nhau.
- **Vẽ đúng và chi tiết thứ kịch bản đang nói**:
  - **Bản đồ địa lý**: phải vẽ đường bờ biển/hình dáng địa lý nhận diện được (bán đảo, đảo, vùng biển, mốc định vị, la bàn), cấm vẽ đa giác nhọn sơ sài.
  - **Đồ vật & bối cảnh cụ thể**: bàn tiệc có khăn trải, đĩa thức ăn, bánh ngọt, hoa quả, lọ hoa; máy ảnh cổ có hộp gỗ, ống xếp accordion, ống kính, khăn nhung và chân máy 3 chân; màn hình/ảnh chụp màn hình có bố cục nội dung minh hoạ thật thay vì ô trắng trống; bằng sáng chế/tài liệu có khung kỹ thuật và bản vẽ rõ nét.
  - **Tôn trọng ngữ cảnh & chi tiết thực tế của kịch bản**: ví dụ khi giải thích tin đồn ảnh cổ cứng đơ phải vẽ rõ **giá đỡ đầu thế kỷ 19 phía sau một nhân vật đang sống**; khi nói về tập tục nhạy cảm phải bám sát sắc thái tôn trọng, không giật gân/không đồ hoạ phản cảm.
- **Không biến video thành slideshow tĩnh hay sân khấu 2D phẳng**: Mọi tập phải dùng `scripts/cinematic_engine.cjs` để phá bố cục sân khấu phẳng bằng góc máy điện ảnh (`CLOSE_UP`/`EXTREME_CLOSE_UP`, `INSERT_PROP`, `OTS`, `DUTCH_SHOCK`, kiểm qua `auditCameraMix`), phủ **ánh sáng định hướng (`drawDirectionalLight`)**, **tách lớp chiều sâu (`drawDepthSeparation`)**, **texture giấy hữu cơ (`applyPaperGrain`)**, và áp dụng nhịp hoạt hình thật gồm **lấy đà–nảy vọt lố (`anticipationOvershoot`/`springOvershoot`)**, **rung máy đúng cú đùa (`punchlineShake`)** và hiệu ứng phản ứng comic tinh tế.

---

## 5. Tương tác nhân vật thật & kiểm soát nghiêm ngặt giải phẫu / vật lý / chữ

- **Nhân vật phải tương tác thật với đạo cụ và bạn diễn** (cầm đĩa, chỉ vật trưng bày, bắt tay/nắm tay, trao thẻ dịch vụ, mở album ảnh, kéo chuông, chụp ảnh...), không đứng đơ thụ động cạnh đồ vật.
- **Khóa tỷ lệ tay tương tác — CẤM lỗi "tay cao su" kéo dãn**:
  - Khi dùng tay tương tác nối khớp (`drawClampedActionArm` trong `scripts/hair_v2_costumes.cjs`), **bắt buộc bật `hideLeft` hoặc `hideRight`** đúng bên tay đó để không bao giờ xuất hiện 2 cánh tay trùng một bên vai.
  - **Bắt buộc giới hạn độ dài tối đa của cánh tay theo tỷ lệ gốc Hair-v2 (`maxLen <= 76·scale`)**: nếu mục tiêu cầm nắm ở xa hơn, phải dịch chuyển vị trí nhân vật lại gần vật thể thay vì kéo dài tay vượt tỷ lệ cơ thể.
- **Tiếp xúc, trọng lực & bố cục chữ**:
  - Chân nhân vật luôn chạm mặt sàn kèm bóng tiếp đất; vật đặt trên bàn/bệ khớp đúng mặt phẳng tiếp xúc; không xuyên vật thể, không che mặt nhân vật.
  - **Chống tràn chữ & cắt chữ trong pill/banner/thumbnail**: mọi nhãn chữ, tiêu đề thumbnail, thanh header (`BẰNG SÁNG CHẾ`, `TƯỞNG TƯỢNG`, tiêu đề VI/EN...) phải đo chiều rộng thực tế bằng `ctx.measureText(text).width` và tự động co giãn `fontSize` hoặc mở rộng khung pill để luôn có lề thoáng hai bên, không tràn viền hay đè lên logo `MOCADOX`.

---

## 6. An toàn AI Disclosure & chuẩn Metadata YouTube SEO

- **Phần hình ảnh (tối ưu tránh AI Disclosure)**:
  - Duy trì đồng nhất phong cách **hoạt hình 2D vẽ tay/vector cách điệu rõ rệt** theo `brand.json`; không dùng ảnh/video AI tả thực, không tái tạo gương mặt người thật, không giả tư liệu báo chí/lịch sử hay sao chép logo/cúp chính thức.
  - Gắn nhãn tinh tế (`MINH HỌA` / `TƯỞNG TƯỢNG` hoặc `ILLUSTRATION` / `IMAGINED GAG`) ở các cảnh tái hiện hoặc tình huống hài giả định.
- **Phần âm thanh & minh bạch giọng đọc**:
  - Dùng nhạc nền và SFX gốc hoặc có giấy phép thương mại rõ ràng (ghi `RIGHTS_LEDGER.csv`), không mô phỏng giọng ca sĩ thật.
  - Tư vấn minh bạch cho chủ kênh: nếu bản thu VO là giọng AI tổng hợp giống người thật thì cần khai báo minh bạch mục nội dung âm thanh tổng hợp trong YouTube Studio; chỉ khi dùng giọng thật tự thu (hoặc bản giọng chính chủ) mới an toàn toàn diện không thuộc diện khai báo.
- **Chuẩn YouTube SEO Metadata (đã kiểm chứng thực tế)**:
  - Mô tả video luôn gọn **dưới 1.500 ký tự**, có mốc chương (chapters) khớp chính xác timeline sau khi conform.
  - **Tuyệt đối không chèn đường link (`http`, `https`, tên miền `.com`/`.org`, hay dấu `/`)** trong phần mô tả để tránh bị YouTube chặn đường link đối với kênh chưa bật tính năng link ngoài; ghi nguồn tham khảo học thuật dạng văn bản thuần sạch.
- **Kiểm tra trực quan bắt buộc trước bàn giao**: Phải đọc trực tiếp bằng mắt (`read_file`) cả **ảnh Thumbnail High-CTR**, **khung hình đại diện của 3 Shorts 9:16**, và **lưới khung hình trích từ tệp MP4 cuối cùng** (bao gồm Bridge End-Screen) để xác nhận 0 lỗi cắt chữ, 0 lỗi tràn viền, 0 khung đen trước khi bàn giao cho người dùng.

---

## 7. Công thức Thumbnail High-CTR & Cấu trúc Tăng trưởng Kênh (MOCADOX V3.5)

### 7.1. Công thức Thumbnail High-CTR (`scripts/thumbnail_ctr_engine.cjs`)
- **CẤM** thanh banner đen ngang kiểu PowerPoint và **CẤM** rải 3–4 đạo cụ rời rạc thiếu câu chuyện.
- **Chỉ 1 hình ảnh nghịch lý đắt giá nhất trong tập**: nhìn lướt 0,3 giây trên màn hình điện thoại nhỏ là hiểu ngay nghịch lý (ví dụ EP006: chuông đồng đang rung nối sợi dây thẳng xuống quan tài gỗ đóng kín ghi năm `1868`).
- **Biểu cảm nhân vật Rig V3.3 cực mạnh có dẫn hướng ánh nhìn (`eyeGaze`)**: gương mặt cận lớn, mắt mở to có tròng trắng liếc thẳng về phía vật thể nghịch lý để dẫn mắt người xem theo phản xạ tự nhiên, có ánh sáng viền (`drawCharacterRimGlow`) và tia cảm xúc comic (`drawComicCue`).
- **Tối đa 2–3 chữ lớn nổi khối tự do (`drawPunchyHeadline`)**: viền đậm + bóng đổ 3D tách nền mạnh, nghiêng nhẹ năng động, dùng `measureText` tự co giãn chống tràn; **giữ trống hoàn toàn góc phải dưới** (`x > 80%`, `y > 82%`) cho nhãn thời lượng YouTube, đặt nhãn `MOCADOX` nhỏ gọn ở góc phải trên (`drawSafeBrandTag`).

### 7.2. Cấu trúc Tăng trưởng & Định vị Kênh (Khóa cứng Tiếng Việt)
- **Khóa 1 ngôn ngữ duy nhất (`brand.json`: `language: "vi"`)**: toàn bộ video, tiêu đề, mô tả, thumbnail và thoại chính dùng **Tiếng Việt** để thuật toán YouTube gom chuẩn 1 tệp khán giả; luôn xuất kèm **phụ đề Tiếng Anh (`EPxxx_en.srt`)** để phục vụ khán giả quốc tế mà không làm nhiễu thuật toán kênh.
- **Thời lượng Long-form chuẩn 7–10 phút**: ưu tiên gom 3–5 ý cùng chủ đề thành tập **8–10 phút** (hoặc **7 phút cực chặt nhịp**) nhằm tối ưu *Session Watch Time* và mở quảng cáo giữa video (*mid-roll*).
- **Phễu 3 Shorts dọc 9:16/tập (`scripts/build_shorts_9x16.py`)**: mỗi tập xuất kèm **3 clip Shorts 9:16 (`1080×1920`, `45–60s`)** cắt đúng 3 phân đoạn nghịch lý/hài nhất, có tiêu đề móc câu trên đầu, phụ đề tiếng Việt lớn rõ giữa vùng an toàn và thanh CTA kéo người xem sang tập đầy đủ trên kênh.
- **Thay Outro tĩnh bằng Bridge End-Screen (`drawBridgeEndScreen`)**: ở 5 giây cuối, không cắt sang màn hình Outro tĩnh có nhạc đóng phim (tránh làm 70% khán giả tắt sớm); thay vào đó giữ Mộc sống động bên trái nói thẳng 1 câu dẫn kích thích tò mò và chỉ sang khung thẻ End-Screen YouTube bên phải để kéo lượt xem liên hoàn (*binge-watch*). Giữ `outro.mp4` V1 làm bản lưu trữ dự phòng.

### 7.3. Công thức Tiêu đề & Mô tả tự nhiên, kích thích tò mò (phong cách gần gũi kiểu kênh "Vui Vẻ")
Áp dụng cho mọi tiêu đề & mô tả video dài lẫn Shorts tiếng Việt:
- **Tiêu đề tự nhiên như lời rủ xem (KHÔNG viết hoa từng chữ kiểu báo chí, KHÔNG gắn đuôi `| Mocadox` rườm rà):**
  - Chỉ viết hoa chữ cái đầu câu và danh từ riêng.
  - Kết hợp chủ đề lịch sử/khoa học lớn với **tính từ đời thường trẻ trung** (*kì quái nhất, cồng kềnh nhất, khó đỡ nhất, bất ổn nhất, nghe như đùa*), có thể kèm **cú twist duyên trong ngoặc đơn** — ví dụ: `Những tập tục và phát minh kì quái nhất trong lịch sử nhân loại (nhưng lý do lại cực kỳ hợp lý)` hoặc `Những nghề shipper kì quái nhất lịch sử Á Đông (có nghề vô tình tạo ra truyền thuyết cương thi)`.
  - **Cộng hưởng với Thumbnail, không lặp nguyên văn chữ trên Thumbnail:** nếu Thumbnail đã ghi `CHUÔNG QUAN TÀI?!` thì tiêu đề mở rộng sang nghịch lý tổng thể để tạo khoảng trống tò mò mạnh nhất.
  - Tránh từ nhạy cảm dễ vàng tiền (không dùng *"xác chết"*, *"tự tử"*, *"máu me"*).
- **Mô tả video giọng kể hài tỉnh bơ, gần gũi (dưới 1.500 ký tự, 0 đường link, 0 dấu `/`):**
  - **2–3 dòng đầu (hiển thị trước nút "Xem thêm"):** mở thẳng bằng một câu cà khịa/tự trào hài hước hoặc sự thật gây sốc nhất của tập thay vì viết kiểu giới thiệu sách giáo khoa.
  - **Timeline mốc chương hài hước:** đặt tên từng mốc `00:00`, `00:12`... như tiêu đề nhỏ kích thích tò mò (`Timeline cho ai thích tua...`).
  - **Khối minh bạch gọn cuối mô tả:** trích dẫn nguồn tham khảo học thuật dạng văn bản thuần (không URL, không tên miền, không dấu `/`), ghi rõ hình ảnh là hoạt hình 2D cách điệu, kèm lời rủ đăng ký `@mocadox` và 4–6 hashtag tiếng Việt gọn gàng.
