# Tiêu chuẩn Thẩm mỹ cao, Rig V3.9, Đạo diễn Hình ảnh V3.4 & Quy chuẩn Tiếng Việt (MOCADOX V3.9)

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

### 3.1. Bộ điều khiển diễn xuất Rig V3.9 (bắt buộc khai thác trong mọi tập mới)
Mở rộng sạch trong bộ nhớ qua `scripts/hair_v2_costumes.cjs` (100% tương thích ngược V3.1–V3.8):
1. **Liếc mắt (`eyeGazeX`, `eyeGazeY` trong `-1..1`)**: tự bật tròng trắng cắt nét + con ngươi xoay hướng để nhân vật liếc ngang (*side-eye*), nhìn thẳng vào đạo cụ hoặc giao tiếp ánh mắt thật với bạn diễn.
2. **Mí mắt châm biếm, 7 Biểu cảm Studio Native & 6 Mắt Biểu Tượng Động (`eyelid`, `eyelidL`, `eyelidR`, `eyelidTilt`, `browL`, `browR`, `animPhase`)**: hỗ trợ trọn bộ biểu cảm cắt bóng gọn dưới mái tóc `shock_pinpoint`, `dread_gloom`, `smug_sly`, `cringe_polite`, `spit_squeeze`, `rage_slam`, `deadpan_done`, `sip` **cùng 6 mắt biểu tượng động theo thời gian (`animPhase`)**: `love_hearts` (2 trái tim đỏ đập thình thịch + tim bay), `dizzy_spiral` (2 xoắn ốc xoay tít + sao quay đỉnh đầu), `money_eyes` (mắt `$` vàng), `starry_awe` (mắt sao 4 cánh lấp lánh), `fire_hype` (mắt lửa bập bùng), `crying_waterfall` (thác nước mắt + vũng nước dưới chân) và các preset nền `deadpan`, `skeptical`, `smug`, `sideeye`, `tired`, `angry`, `confused`, `smile`, `joy`, `wow`, `frown`, `flat`, `talk`.
3. **Nghiêng đầu, ngả thân, biến dạng hài & nhún bật khóa chân (`headTilt`, `torsoLean`, `squash`, `headScaleX`, `headScaleY`, `bodySkew`)**: đầu xoay quanh khớp cổ `(0, 58)` (tóc dài sau lưng và voan cô dâu tự xoay theo với độ trễ mềm `0.85×`), thân xoay quanh eo `(0, 114)`, và `squash`/`bodySkew` khóa chặt quanh mặt đất `y=162` để chân không bao giờ rời sàn.
4. **Cánh tay 2 khúc có khớp khuỷu & tách lớp Z-order chuẩn (`leftBend`, `rightBend`, `leftFront`, `rightFront`, `leftProp`, `rightProp`, `leftArmLen`, `rightArmLen`)**: bắp tay & ống tay áo phẳng luôn giữ đúng Z-order phía sau thân/cằm; cẳng tay & đạo cụ chỉ nâng lên lớp tiền cảnh (`leftFront`/`rightFront: true`) đúng lúc đưa sát môi (`actSpitTake`), kính (`actGlassesToggle`) hoặc bấm màn hình điện thoại (`actSecretPhoneCall`).
5. **Khớp bước chân đi bộ & tư thế ngồi (`walkPhase`, `walkAmp`, `sit`, `leftLeg`, `rightLeg`)**: tạo chu kỳ bước đi thật kèm đánh tay ngược chiều và nhún thân tự nhiên (`walkBob`), hoặc chuyển mượt sang tư thế ngồi ghế (`sit=1`) — chấm dứt hoàn toàn kiểu "trượt rối giấy".
6. **Lip-sync 8 khẩu hình từ âm thanh WAV thực tế (`viseme`: `rest`/`M`/`A`/`E`/`I`/`O`/`U`/`FV`, `mouthOpen`, hàm `extractLipSyncFromWav(wavPath, fps=30)`)**: tự phân tích RMS & zero-crossing từ `voiceover_48k.wav` không cần thư viện ngoài, giữ nhịp `on-twos` (15 pose/giây) cho khẩu hình tự nhiên, không rung giật.
7. **Trang phục hoá thân liền khối tích hợp trong Rig**: `roman_emperor` (+ `laurel` khóa đầu), `roman_citizen`, `roman_architect`, `press_host`, `inspector`, `victorian`, `scientist`, `doctor`, `engineer`, `date`, `bride`, `groom`, `robe`, `wedding_guest` — đồng bộ cả thân áo lẫn ống tay áo phẳng trong `arm(j)`.

---

## 4. Đạo cụ, vật thể & bối cảnh chỉnh chu, chi tiết, đồng bộ thẩm mỹ — đúng bản chất kịch bản

- **Đồng bộ thẩm mỹ toàn khung hình**: Mọi đạo cụ, kiến trúc, bàn ghế, bản đồ, thẻ UI, máy móc trong cùng cảnh phải dùng chung một ngôn ngữ vẽ tay cel-shading 2D (cùng độ dày viền mực `#291C22`, bảng màu `brand.json`, lớp highlight/shadow 2–3 sắc độ rõ ràng) — **cấm** cảnh nhân vật nét mịn nhưng đồ vật vẽ sơ sài bằng vài hình chữ nhật/đa giác thô chồng lên nhau.
- **Vẽ đúng và chi tiết thứ kịch bản đang nói**:
  - **Bản đồ địa lý**: phải vẽ đường bờ biển/hình dáng địa lý nhận diện được (bán đảo, đảo, vùng biển, mốc định vị, la bàn), cấm vẽ đa giác nhọn sơ sài.
  - **Đồ vật & bối cảnh cụ thể**: bàn tiệc có khăn trải, đĩa thức ăn, bánh ngọt, hoa quả, lọ hoa; máy ảnh cổ có hộp gỗ, ống xếp accordion, ống kính, khăn nhung và chân máy 3 chân; màn hình/ảnh chụp màn hình có bố cục nội dung minh hoạ thật thay vì ô trắng trống; bằng sáng chế/tài liệu có khung kỹ thuật và bản vẽ rõ nét.
  - **Tôn trọng ngữ cảnh & chi tiết thực tế của kịch bản**: ví dụ khi giải thích tin đồn ảnh cổ cứng đơ phải vẽ rõ **giá đỡ đầu thế kỷ 19 phía sau một nhân vật đang sống**; khi nói về tập tục nhạy cảm phải bám sát sắc thái tôn trọng, không giật gân/không đồ hoạ phản cảm.
- **Không biến video thành slideshow tĩnh, sân khấu 2D phẳng hay lỗi "zoom-in rồi giật ngược lặp lại cùng 1 cảnh" (Anti-Zoom-Reset Rule)**:
  - **CẤM TUYỆT ĐỐI** kiểu chia nhỏ một cảnh tĩnh thành nhiều shot giả rồi liên tục zoom-in `1.0x → 1.15x` và giật ngược về `1.0x` trên cùng một bố cục/bối cảnh! Đó là lỗi gây nhàm chán nặng và kéo tụt retention.
  - Mỗi cú cắt shot phải thực sự đổi **bối cảnh, góc máy, cận đạo cụ mới, nhân vật phản ứng hoặc ẩn dụ hình ảnh mới** bám sát đúng từng câu thoại đang nói.
  - Dùng `scripts/cinematic_engine.cjs` để tạo góc máy điện ảnh thật (`CLOSE_UP`/`EXTREME_CLOSE_UP`, `INSERT_PROP`, `OTS`, `DUTCH_SHOCK`, kiểm qua `auditCameraMix`), phủ **ánh sáng định hướng (`drawDirectionalLight`)**, **tách lớp chiều sâu (`drawDepthSeparation`)**, **texture giấy hữu cơ (`applyPaperGrain`)**, và áp dụng nhịp hoạt hình thật gồm **lấy đà–nảy vọt lố (`anticipationOvershoot`/`springOvershoot`)**, **rung máy đúng cú đùa (`punchlineShake`)** và hiệu ứng phản ứng comic tinh tế.

---

## 5. Tương tác nhân vật thật & kiểm soát nghiêm ngặt giải phẫu / vật lý / chữ

- **Nhân vật phải hoá thân đầy đủ & tương tác thật với đạo cụ và bạn diễn** (mặc đúng trang phục liền khối trong Rig `roman_emperor`/`roman_citizen`/`roman_architect`/`press_host`/`inspector`/`victorian`/`scientist`..., trao hóa đơn, phỏng vấn, phản ứng qua lại giữa 2–3 nhân vật, không đứng đơ thụ động một mình).
- **Luật Cứng Vật Lý Cánh Tay Khớp Khuỷu V3.9 & Z-Order Chính Xác Tuyệt Đối (CẤM tay đè ngực, CẤM cử động giả, CẤM đạo cụ bay):**
  - Mọi hành động cầm nắm và tương tác tay (`ly`, `micro`, `trà sữa`, `thẻ VIP`, `điện thoại`, `bảng điểm`, `nĩa`, `kính`...) **BẮT BUỘC** dùng **cánh tay gốc `arm(j)` có khớp khuỷu (`leftBend`/`rightBend`) + tách lớp tiền cảnh (`leftFront`/`rightFront`) + `leftProp`/`rightProp` + `leftArmLen`/`rightArmLen`** ngay trong `character()` của `scripts/hair_v2_costumes.cjs`. Bắp tay & tay áo phẳng luôn giữ đúng Z-order gốc (tay phía xa nằm **PHÍA SAU thân & cằm**, không bao giờ biến thành tay tròn như xúc xích đè lên ngực); chỉ khi cẳng tay đưa đạo cụ sát miệng/mắt/màn hình mới bật `leftFront`/`rightFront: true` để cẳng tay & đạo cụ hiện chính xác **TRƯỚC môi/mặt kính** — đảm bảo **0% lỗi layer**! **TUYỆT ĐỐI CẤM** dán `drawClampedActionArm` đè lên mặt trước thân/cằm và cấm vẽ đạo cụ lơ lửng ở tọa độ tự do!
  - **Vật lý cử động giống thật 100%:**
    - *Uống nước (`actSpitTake`):* Gập khuỷu đưa miệng cốc **chạm sát môi**, đầu ngửa nhẹ + biểu cảm `sip` uống ực thật rồi mới giật lùi hạ cốc & phun nước khi sốc.
    - *Bấm điện thoại gầm bàn (`actSecretPhoneCall`):* Vẽ **nhân vật + cả 2 tay gốc TRƯỚC**, sau đó mới vẽ **mặt bàn đặc chắn lên TRÊN** (`Behind-Table Occlusion`); tay trái giữ máy hiện bàn phím số sống động, **ngón tay phải (`leftFront: true` nằm trên màn hình) di chuyển thật qua từng phím (`1 → 1 → 3 → GỌI`)** kèm phím sáng & sóng chạm!
  - Đạo cụ không cầm trên tay (bảng vẽ, cốc bàn, tài liệu...) bắt buộc đặt lên bàn, giá vẽ 3 chân hoặc sàn kèm bóng tiếp đất — cấm lơ lửng giữa không trung.
- **Tiếp xúc, trọng lực & bố cục chữ**:
  - Chân nhân vật luôn chạm mặt sàn kèm bóng tiếp đất; vật đặt trên bàn/bệ khớp đúng mặt phẳng tiếp xúc; không xuyên vật thể, không che mặt nhân vật.
  - **Chống tràn chữ & cắt chữ trong pill/banner/thumbnail**: mọi nhãn chữ, tiêu đề thumbnail, thanh header (`BẰNG SÁNG CHẾ`, `TƯỞNG TƯỢNG`, tiêu đề VI/EN...) phải đo chiều rộng thực tế bằng `ctx.measureText(text).width` và tự động co giãn `fontSize` hoặc mở rộng khung pill để luôn có lề thoáng hai bên, không tràn viền hay đè lên logo `MOCADOX`.

### 5.1. Quy chuẩn Đồng bộ Lời thoại 100%, Mô tả Hoạt hình Cực kỳ Chi tiết & 5 Nguyên tắc Khắc phục Cứng (Đúc kết từ EP008)
1. **Đồng bộ chất lượng 100% từ giây đầu tới giây cuối (CẤM "đầu voi đuôi chuột"):**
   - Tuyệt đối không được chỉ làm kỹ đoạn Pilot mở đầu rồi làm ẩu nửa sau thành slide tĩnh hoặc lặp zoom. Mọi phút trong tập 8–12 phút phải giữ cùng một tiêu chuẩn chuyển động, ánh sáng và sáng tạo. Với tập dài, khuyến nghị dựng và tự kiểm duyệt cuốn chiếu theo từng đợt 2–3 phút rồi mới ghép Master liền mạch.
2. **Storyboard cực kỳ chi tiết phủ 100% lời thoại & khớp khung hình 100% với audio (0% bỏ trống, 0% lệch nhịp):**
   - Ngay sau khi chốt ý tưởng và lời thoại, **bắt buộc lập Bảng Storyboard cực kỳ chi tiết đi kèm nguyên văn từng câu thoại** — tuyệt đối không bỏ trống bất kỳ câu thoại nào và không gộp nhiều câu vào một mô tả chung chung.
   - Khi có audio thực tế, khóa mốc giây chính xác cho **từng câu thoại** (tuyệt đối không ước lượng chừng làm lệch 3–6 giây).
   - Mỗi câu thoại bắt buộc mô tả cực kỳ chi tiết: bối cảnh 3 lớp, nhân vật Hair-v2 đóng vai gì + trang phục/phụ kiện tương ứng, hành động/cử chỉ/dáng đi, biểu cảm Rig V3.3 (`eyeGaze`, `eyelid`, `headTilt`, `viseme`), đạo cụ cel-shading chi tiết, chuyển động máy quay V3.4 và điểm nhấn hài/SFX khớp đúng từng nhịp thoại.
3. **5 nhân vật Hair-v2 tự đóng mọi vai với đầy đủ trang phục & phụ kiện tương ứng:**
   - Giữ bất di bất dịch 5 nhân vật (`Mộc`, `Lina`, `Theo`, `June`, `Sam`), nhưng mỗi vai diễn trong kịch bản (điệp viên, sếp tổng, kỹ sư, nhà khoa học, nhân viên siêu thị, chủ nhà, nhân vật lịch sử...) phải mặc đúng trang phục & phụ kiện đặc trưng tích hợp liền khối đúng Z-order (ẩn phụ kiện hiện đại lạc quẻ như mũ len khi mặc vest/cổ trang).
4. **Kỷ luật dáng đi, cắt lớp vật lý & đo chữ tự động — CẤM emoji Unicode lỗi font:**
   - Nhân vật đi ngang bắt buộc xoay thân đúng góc nghiêng bước đi (`deg: 68°–72°`), chấm dứt hoàn toàn kiểu "đi cua trượt ngang" ở góc `+26°`.
   - Mọi hành động (chạy bộ, ngồi thuyền, nằm giường, đẩy xe hàng...) phải có đạo cụ nâng đỡ thực tế (máy chạy bộ có băng chuyền, cắt lớp gọn trong lòng thuyền/sau chăn gấp, bánh xe tiếp đất) — không hở chân hay lơ lửng.
   - 100% tờ lịch, dấu đóng đỏ, biểu đồ cột, thẻ UI phải đo `measureText` tự co giãn và chừa khoảng thở an toàn chống đè chữ; **tuyệt đối cấm chèn emoji Unicode (`⚠`, `⚡`...)** vào font `Be Vietnam Pro` — mọi biểu tượng phải vẽ vector cel-shading sạch.
5. **Soi mắt trực quan từng đợt — không tin mù quáng vào chỉ số `PASS` tự động:**
   - Không coi kết quả `auditCameraMix PASS` là đủ; bắt buộc soi trực tiếp khung hình từng đợt dựng bằng `read_file` để phát hiện lỗi lặp cảnh, lệch nhịp thoại, lỗi chữ hay dáng đi trước khi bàn giao.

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

## 7. Công thức Thumbnail, Biên tập & Cấu trúc Tăng trưởng Kênh (MOCADOX V3.6 — Đồng bộ `editorial.md` & `quality.md`)

### 7.1. Công thức Thumbnail (`references/editorial.md` + `scripts/thumbnail_ctr_engine.cjs`)
- **Thiết kế 16:9 ở độ phân giải `1920×1080` (tương thích xuất `1280×720` hoặc `1920×1080`) và thử 3 concept khác nhau** trước khi chốt.
- **CẤM** thanh banner đen ngang kiểu PowerPoint, **CẤM** sao chép thumbnail tham chiếu, **CẤM** hình gây hiểu lầm.
- **Điểm nhìn rõ trên điện thoại, ít chữ (`0–5` từ), tương phản cao, biểu cảm Rig V3.3 mạnh**: có thể dùng 1 hình ảnh nghịch lý trung tâm hoặc nhiều vật thể đại diện miễn vẫn đọc rõ ngay khi thu nhỏ; **không bắt buộc nền vàng/xanh hay một bố cục cố định**; giữ tạo hình `Mộc` Hair-v2 nhưng thay đổi pose, góc máy, hướng nhìn (`eyeGaze`) và tương tác linh hoạt giữa các tập.
- **Giữ trống góc phải dưới** (`x > 80%`, `y > 82%`) cho nhãn thời lượng YouTube; mọi nhãn chữ phải đo `measureText` chống tràn.

### 7.2. Cấu trúc Tăng trưởng & Định vị Kênh (Khóa mặc định Tiếng Việt)
- **Khóa mặc định Tiếng Việt (`brand.json`: `language: "vi"`, `profile: moc-vi-8m`)**: hướng tới khán giả Việt Nam (16–35 tuổi), luôn xuất kèm **phụ đề Tiếng Anh (`EPxxx_en.srt`)** để phục vụ khán giả quốc tế mà không làm nhiễu thuật toán. Không tự ý xóa, ẩn hay đổi chế độ hiển thị video cũ (việc chuyển video tiếng Anh cũ sang Không công khai do chủ kênh tự quyết định; lưu ý video Không công khai không tính giờ xem công khai cho ngưỡng YPP).
- **Thời lượng mục tiêu 8 phút (8–12 phút chỉ khi đủ chất liệu và được duyệt — không kéo dài giả tạo)**: theo cấu trúc giữ chân tại `references/editorial.md` (`0–3s khớp thumbnail → 3–8s nghịch lý → 8–15s hé đáp án → 15–25s câu hỏi mới → 25–30s vào chuyện chính → câu 2–4 → cao trào → callback/kết mạnh) và nhịp `~180–240` shot nếu phù hợp.
- **Phễu 3–5 Shorts dọc 9:16/tập (`scripts/build_shorts_9x16.py`)**: chỉ xuất khi đủ chất lượng, cắt đúng phân đoạn nghịch lý/hài nhất (`1080×1920`, `45–60s`), có tiêu đề móc câu trên đầu, phụ đề tiếng Việt lớn rõ giữa vùng an toàn và thanh CTA kéo về tập đầy đủ.
- **Bridge End-Screen (`drawBridgeEndScreen`)**: ở 5 giây cuối dẫn trực tiếp sang video liên quan trên End-Screen YouTube để tối ưu xem liên hoàn (*binge-watch*); giữ `outro.mp4` V1 làm bản lưu trữ dự phòng.
- **KPI thử nghiệm & Kiểm duyệt QA `/100`**: chấm và theo dõi đầy đủ theo `references/quality.md` (không coi KPI thử nghiệm là ngưỡng cứng của thuật toán, không hứa viral hay đảm bảo YPP).

---

## 8. Phong Cách Riêng MOCADOX V3.8 — 10 Nguyên Tắc Bản Sắc & Hệ Diễn Xuất Hài Thẩm Mỹ

1. **Giữ 100% nhận diện cơ bản của Mộc** (tóc, hình đầu, màu áo & nét `#291C22`) và **giữ sự chỉn chu về màu sắc hiện tại** — tuyệt đối không dán mặt nạ đè hay bẻ mặt thô kiểu Roblox.
2. **Cho phép biến dạng nhân vật có kiểm soát khi diễn hài (`headScaleX`, `headScaleY`, `bodySkew`, `squash`)** kết hợp **7 biểu cảm Studio Native** tích hợp thẳng vào `scripts/hair_v2_costumes.cjs` (cắt bóng gọn bên dưới mái tóc): `shock_pinpoint`, `dread_gloom`, `smug_sly`, `cringe_polite`, `spit_squeeze`, `rage_slam`, `deadpan_done`.
3. **Giảm cảnh đứng giới thiệu kiến thức (Anti-Lecture):** Không dựng kiểu nhân vật đứng đối xứng hai bên bảng/đạo cụ chỉ để đọc lời thoại; kiến thức phải được kể qua tình huống, xung đột và phản ứng.
4. **Tăng tương tác thật giữa 5 nhân vật (`CAST_PERSONALITY_BIBLE`):**
   - **Mộc:** Host nghiêm túc giải thích thế giới → dần bất lực trước quyết định khó hiểu của con người.
   - **Theo:** Tự tin thái quá / hay làm quá / nguồn cơn của những quyết định "đi vào lòng đất".
   - **Lina:** Sắc sảo, thực tế, chuyên khịa gắt hoặc ném bảng điểm âm bóc mẽ.
   - **June:** Mọt sách, tận tâm quá mức với chuyên môn (làm chuyện kỳ quặc với mặt cực nghiêm túc).
   - **Sam:** Người thường đại diện khán giả, hay hỏi đúng câu người xem nghĩ hoặc gánh hậu quả quê độ.
5. **Cho phép đồ vật hiện đại trong tình huống lịch sử hài giả tưởng (`drawAnachronisticProp`):** Micro phóng viên `MOC`, điện thoại, trà sữa, thẻ VIP, cọc cảnh báo xuất hiện có chủ đích để tạo tiếng cười lệch thời đại — luôn tách bạch rõ với sự thật lịch sử.
6. **Nhịp Visual Gag mỗi `15–25` giây:** Storyboard bắt buộc cài ít nhất 1 trò đùa thị giác / phản ứng hình ảnh ngoài lời kể sau mỗi `15–25` giây khi phù hợp (khai thác 13 động tác 3 pha trong `scripts/comedy_acting_v37.cjs`).
7. **Background đơn giản có chủ đích (`drawCleanCreamPunchlineStage`):** Ở khoảnh khắc đánh hài/biểu cảm mạnh, chủ động chuyển sang nền kem sạch ít chi tiết để dồn 100% sự tập trung vào gương mặt và hành động.
8. **Mọi cảnh phải có mục đích rõ ràng (4-Purpose Gate):** Mỗi shot trong Storyboard phải đạt ít nhất 1 trong 4 mục đích: `[KIẾN THỨC]`, `[CẢM XÚC]`, `[GÂY CƯỜI]`, hoặc `[THÚC ĐẨY CÂU CHUYỆN]`. Cảnh không có mục đích rõ phải cắt bỏ hoặc viết lại.
9. **Checklist 5 câu duyệt cảnh bắt buộc:** (1) Tắt tiếng vẫn thấy Mộc muốn gì & đổi thái độ vì gì; (2) Ánh mắt hướng đúng vật & tay chạm giữ thật đạo cụ; (3) Có câu đùa hình ảnh ngoài lời kể; (4) Tách bạch lịch sử & hài hư cấu; (5) Đủ nhịp dừng (beat) ở tốc độ thật để khán giả kịp cười.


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
