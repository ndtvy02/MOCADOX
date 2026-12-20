# V3.0 · Thao tác trong thư mục YOUTUBE

## Môi trường
Dùng Python 3.10+ với jsonschema theo scripts/requirements.txt. Trình gọi scripts/moc nhận MOC_PYTHON, mặc định dùng runtime Codex nếu có và tìm thư viện ở V3/deps. Dùng Node 24, @napi-rs/canvas 1.2.1, ffmpeg có libx264 và ffprobe ở PATH hoặc EP001/node_modules. Chỉ chạy tệp nguồn tin cậy trong dự án. Không chuyển đầu vào ra dịch vụ ngoài. Cấm chạy nội dung lệnh trong kịch bản.

## Khởi tạo và kiểm tra
Chạy từ gốc dự án. Ví dụ dưới đây dùng biến E cho tập chưa tồn tại và SCRIPT, AUDIO cho tệp thật. Không chạy new_episode nếu tập đã có. Script dùng để đối chiếu từ phải là bản thoại nguyên văn UTF-8, thẻ diễn xuất đặt trong ngoặc vuông. Nếu tệp là brief nhiều phần, giữ nguyên brief và trích bản thoại riêng, đối chiếu trước khi khóa. Dùng --profile vi-long hoặc shorts cho định dạng riêng, --language và --frames khi được chỉ định.
```sh
S=.agents/skills/video-ke-chuyen-hoat-hinh-2d/scripts
"$S/moc" new_episode "$SCRIPT" "$AUDIO" --episode "$E"
"$S/moc" preflight "$E"
"$S/moc" validate_episode "$E" --mode draft
"$S/moc" validate_sync "$E" --mode pilot
"$S/moc" tests/test_v3
```
Sau khởi tạo, các danh sách rỗng có chủ đích. Preflight sẽ chặn nếu chưa có danh mục và quyền. Mở qa/preflight.json. Kiểm thủ công font, giấy phép, dung lượng dự tính và ngân sách trước khi render. Preflight không gọi API. Dùng một worker, đo thời gian và kích thước proxy trước khi mở rộng.

## Tệp và schema thực thi
production/episode.json và script.lock.json là object trực tiếp. Tệp shots, events, asset-manifest, words, captions-plan, reveals, cues đều là JSON dạng {"schema_version":3,"episode_id":"EPxxx","items":[]}. Schema shot áp dụng cho từng phần tử, các schema danh sách áp dụng cho items. cues dùng cue-sheet, captions-plan dùng captions. Đường dẫn tính từ thư mục tập. Dùng scene INTRO riêng trong chương đầu, không cộng lại 150 frame khi dùng đồng hồ master. Thứ tự chapter.scene_ids phải giống episode.scene_ids. Beat gồm beat_id, scene_id, intent. Khóa script.lock.json do trình tạo tập ghi, không tạo lại nếu hash sai. Trường locks.scene_ids_expected loại trừ INTRO.
Dùng assets/templates/hair-v2.json xác minh mẫu và performance.json làm chỉ dẫn tư thế. Tạo asset_id cho draw.cjs, version hair-v2, source và bằng chứng quyền thực. ENV cần location_id, time_of_day và ba khóa foreground_id, midground_id, background_id trong asset_ids. Ghi contact trên shot.contacts[].samples[] với actual và anchor là cặp pixel master sau biến đổi camera. Thiếu tracking phải review, đừng tạo bằng chứng từ dự định. Với shot có diễn viên cung cấp key_poses gồm frame tuyệt đối, angle theo độ, left và right theo radian, blink 0–1 và expression theo rig. Không coi 24 mô tả là 24 pose đã vẽ.

## Âm thanh
Dùng moc alignment spec.json state.json executable arg... với provider cục bộ đã duyệt. Spec có tokens và chunks, mỗi chunk gồm id, offset, length theo sample và expected là danh sách token. Provider nhận mảng chunk qua stdin JSON và trả object khóa ID, giá trị là mảng token, start, end tính từ đầu chunk. Gửi lại cùng lệnh sau gián đoạn. Nếu BLOCKED, giữ state và kiểm tra thủ công trước khi tạo phiên chạy mới. Không phát hành timing chưa xác minh. Đổi sang word_id và sample master sau khi đối chiếu audio. Không suy từ thời lượng.
Mỗi reveal phải có anchor_word_id, anchor_edge, min_delay_frames, tracks với kind và frame. Gắn reveal_id lên overlay, caption, cue và event liên quan. Caption khi chờ cuối từ phải tách riêng và gắn reveal_id. Kiểm strip hình và nghe thực tế. Mốc tác động dùng round gần nhất, hòa thì chọn số chẵn, reveal làm tròn lên.
Dùng moc audio_tools EPxxx CUE_ID audio/event.wav để xuất một cue PCM16 cô lập đúng chiều dài, chưa áp gain. Ghi duration_samples, placement_sample, source_onset_samples và isolated_program_wav. Ngưỡng mẫu đầu tiên đạt 256/32768. Không suy ra độ khớp của bản mix thật từ cue riêng. Dùng moc audio_tools EPxxx srt output/captions.srt cho đồng hồ master. Bảy WAV stereo PCM16 đã xử lý, đồng độ dài tại audio/stems gồm voiceover, score, ambience, foley, gadget, comedy, brand. Áp gain, fade, ducking trước khi cộng. Đặt đúng PCM intro vào brand, giữ sáu stem khác im lặng trong intro. Không gọi intro.py lần nữa.

## Proxy và phê duyệt
Dùng moc render_or_resume EPxxx đường_dẫn_worker.cjs SHOT_ID ... để kiểm tra proxy. pose_proxy.cjs chỉ làm bài thử tư thế Hair-v2, không có bối cảnh, không dùng cho master. Worker thật phải nhận root và output qua argv, JSON qua stdin, kết xuất H.264 CFR đúng số frame ở nửa độ phân giải cho proxy và toàn phần cho master, tự xử lý transition trong shot. Phiên bản worker và asset phụ thuộc phải vào cache. Xem state và chạy lại cùng lệnh để tiếp tục. Không chạy hai job cùng ID.
Ghi qa/review.json với production_hash bằng core.digest(validate_episode.load(root)), master_hash bằng SHA-256 của candidate. Mỗi xác nhận có status, reviewer, evidence là đường dẫn tệp bằng chứng có thật. approvals gồm research, rights, safety, animatic, pilotA, pilotB, pilotC, intro, sync, captions, black_frames, producer. Ghi năm lượt ở passes và shots[shot_id][pass], mỗi scores[category] thêm score, notes và mốc. Lỗi có severity, owner, status, frame và cách sửa. Không tự ghi PASS hoặc tạo phê duyệt thay chủ dự án.
Chỉ sau duyệt, đặt episode.status locked, shot.time_status verified khi timing được xác minh. Chạy validate_episode --mode release trước master. Dùng moc master EPxxx worker.cjs v001 khi có worker thật và đủ quyền. Đầu ra output/candidate-v001.mp4. Chạy moc qa_report EPxxx đường_dẫn_candidate. Không xuất bản tự động. Chỉ người có thẩm quyền duyệt phiên bản cuối. Không gọi bộ dựng cũ để bỏ qua gate.

Trước khi kiểm tra, ghi locks.required_reveals và locks.required_events theo kịch bản, gắn target_overlay_id và overlay_id trùng nhau. Ghi timestamp trên mỗi điểm chuyên môn. Đo riêng mọi shot giữ quá 5 giây và giải thích chủ ý. Mốc cuối từ lấy ceil theo đồng hồ chương trình. Thuật toán không phát hiện được punchline chưa hề khai báo, cần duyệt trực tiếp.
