# Bộ công cụ kiểm tra MOCADOX

Từ gốc dự án dùng S=.agents/skills/mocadox/scripts, E là thư mục tập. Dùng Python có NumPy, jsonschema, Node với @napi-rs/canvas, ffmpeg và ffprobe. Với tập đang làm phải gọi qua python3 V3/sync.py resume "$E" theo bản đã khóa. Không dùng bản hiện hành để thay cho tập cũ.

## Hợp đồng biên tập

- Trước chốt lời, chạy sh "$S/moc" story_plan draft.txt draft.json --duration 480 rồi sh "$S/moc" dialogue_audit draft.json. Không đổi tệp gốc. Kịch bản nguồn là thoại UTF-8, không kèm tiêu đề kỹ thuật. Gỡ lỗi tách câu thủ công mà không thay lời và Audio Tags. Đặt thumbnail bằng mô tả trọng tâm. Điền action cho năm đoạn hook, beat cho tám phần arc. Đặt approved=true và evidence khi thật sự hoàn tất từng lượt. Không dùng mốc dự kiến làm mốc audio thật.
- new_episode tự tạo production/story-plan.json cho tập dài. Mang kết quả duyệt sang nếu nguồn khớp. lines có id, text, start, end theo giây VO. Điền shots theo production/shots.json (id trùng shot_id, start và end tính theo giây, end loại trừ). Câu dài trải nhiều shot được phép dùng lại mã. Một shot im tiếng dùng line_ids rỗng. Đặt intent theo references/directing.md. Chạy story_plan --camera plan.json directed.json qua moc để điền camera và move mặc định, đối chiếu trước khi dùng. Máy có chủ đích khác ghi reason. Tệp đầu ra phải mới.
- Mỗi shot ghi action, beats, light, focus, environment, front (boolean), axis, direction, gaze, entry và exit theo tọa độ thế giới. previous là vị trí trước exit một khung để đo quán tính qua cắt. Qua cảnh mới ghi reset_reason. Text overlay trong text là mảng gồm height theo px 1080p, contrast theo tỷ lệ tương phản, bounds [trái,trên,phải,dưới]. Đo cỡ chữ, không tự điền giá trị giả. Trường callback chỉ dùng khi có chủ đích kể chuyện.
- contacts ghi frame, who, kind (foot/grip/support), point và target cùng hệ tọa độ, plant là mã lần đặt chân cho foot. required_contacts là danh sách [khung đầu, khung cuối loại trừ, loại, nhân vật]. Mặc định sai số 2 đơn vị cảnh. Kiểm tra tọa độ do mã dựng cung cấp, không suy ra khớp từ pixel. Kiểm tra riêng che khuất, trượt khi chuyển trọng tâm và bàn tay khi nhả.

## Công cụ

Chạy sh "$S/moc" quality_report plan.json --video shot.mp4 --out qa/studio. Các tên sau có thể thay quality_report để chạy riêng. Đọc báo cáo JSON và Markdown theo HH:MM:SS:FF ở 30 fps. Các ngưỡng dưới đây là ngưỡng rà soát nội bộ.

- storyboard_coverage so nguyên văn nguồn và biên phủ từng câu, phát hiện lỗ hổng và trùng mã. Không biết nội dung hình có đúng ý nghĩa.
- dialogue_audit định vị 5 kiểu câu đệm, lặp đầu câu và so sánh giao hàng. Không sửa lời.
- visual_repetition so bố cục sáng tối giữa khung giữa và tối đa 20 shot trước. motion_audit đo thay đổi vùng ảnh 10 mẫu/giây, gắn cờ gần đứng hình 1,2 giây. Nước chạy hoặc máy pan có thể che diễn xuất thiếu chuyển động.
- contact_audit đo điểm chạm, độ trượt và thiếu mẫu. camera_audit rà zoom, chính diện và lý do. continuity_audit so trục, hướng, ánh mắt và vị trí ở hai phía điểm cắt. Đối chiếu bằng mắt từ MP4.
- audio_audit đo LUFS, true peak, suy hao mono, kiểm nhạc cách thoại dưới 8 dB trong cửa sổ 50 ms và khoảng nghỉ có nhạc hoặc SFX. Cung cấp audio.voice, audio.music, audio.effects (đường dẫn stem từ thư mục làm việc), audio.silence (cặp giây). mobile_preview xuất 480×270 mono và rà vùng chữ khai báo. Nghe kiểm tra trên loa điện thoại thật trước khi duyệt.
- PASS chỉ áp dụng phần đã đo. FAIL dừng và sửa, WARN xem từng điểm, NOT_RUN là thiếu dữ liệu hoặc không áp dụng. Tuyệt đối không tự duyệt thẩm mỹ.

## Thư viện

Tái dùng 00_DUYET/Studio/Library. Khi cài nơi khác chạy sh "$S/moc" sound_library Library một lần. Giữ rights.json và kiểm tra SHA-256. Không thay nhạc đã duyệt, không tự kết luận đã đủ quyền thương mại. Chạy sh "$S/moc" sound_library Library mix-plan.json preview-audio. Score dùng music là [giây đầu,giây cuối,tên cue,gain]. fx là [giây,tên,gain]. Chồng hai cue 0,45 giây để chuyển. silence chỉ tắt nhạc và hiệu ứng. vo là đường dẫn bản thu gốc không đổi tốc độ. Copy bản mẫu từ assets/templates/studio-mix.json. Preview tạo stem, mix và mô phỏng mono 250–5200 Hz. Khi sản xuất dùng stem để định tuyến vào 7 bus gốc, không trộn bản preview lần hai. Quyền nhạc và VO cần kiểm tra riêng.

## Pilot và duyệt

Chạy từ gốc, tạo thư mục thử mới. Dùng Python có NumPy với PYTHONPATH="$S". Chạy studio/pilot_audio.py trên thư mục có Library, rồi zsh "$S/studio/render.zsh" "$S" thư_mục, rồi studio/check_pilots.py thư_mục. Có thể chọn PILOTS="A B". Đây là cảnh thử riêng không dùng thoại, không ghép vào tập thật. Các cảnh thử không thêm intro hay outro.

Trước master, trong qa/review.json giữ các bằng chứng cũ, thêm story_sha256 cho production/story-plan.json và editorial_notes để giải trình cảnh báo. Ba mục approvals.pilotA/B/C lần lượt cần subject là river, office, street, video là đường dẫn MP4 trong tập, sha256, silent_checked=true sau khi xem không tiếng, status PASS, reviewer và evidence cho phê duyệt thực. Không tự ghi kết quả thay người dùng. Mỗi video 900 khung, 1080p30, audio dài 30 giây, tệp khác nhau. Giữ duyệt pilot mỹ thuật bám sát tập thật và nguồn VO đúng tập.
