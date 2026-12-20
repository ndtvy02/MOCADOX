## 9. Âm thanh, alignment và subtitle: frame-accurate source of truth

### 9.1. Khóa voiceover và alignment an toàn
- Dùng file voiceover gốc được phép; lock checksum (SHA-256), sample rate, channel, duration, script checksum, intro. Không tự TTS lại, pitch, thay tốc độ hoặc cắt từ nếu VO đã approved; TTS mới chỉ khi user yêu cầu và có quyền giọng. Giữ raw file bất biến; normalize sample rate sang 48kHz ở bản làm việc nếu cần, ghi rõ derivation.
- Nếu đã có word timestamps kiểm tra coverage và đối chiếu audio/script. Nếu thiếu, dùng aligner/transcription khả dụng để căn **nguyên văn script**; bước ASR chỉ là evidence/offset, không làm nguồn để tự rewrite. Tokenize theo quy tắc ghi rõ (case, punctuation, contractions) để map word IDs về original text, giữ nguyên string chính thức. Xuất confidence + source + start/end samples + absolute timeline offsets, mark `provisional` nếu chưa verify. Cần có chapter/scene/word IDs và lời dẫn chính xác; đo duration trên waveform. Không dùng timestamps ước lượng làm final.
- Xử lý lỗi `audio transcript provider returned an incomplete batch`: chunk theo đoạn có silence (kích thước tùy provider; thử 15–30s), overlap nhỏ ~0.5–1s nếu aligner cần, ghi offset sample chính xác, de-duplicate overlap theo absolute timestamp + token, đối chiếu từng chunk ID và coverage; chỉ retry chunk missing hoặc retryable lỗi, exponential backoff bounded (tối đa 3 attempts/configurable), timeout mỗi call, persist partial success atomic, log chỉ thông tin cần debug, không leak API key. Nếu provider trả bất cứ chunk thiếu → status PARTIAL/BLOCKED; sau bounded retries dùng local forced alignment **nếu khả dụng và đã kiểm thử** hoặc yêu cầu word timing/đánh dấu manual alignment. Không bịa từ/timestamp hoặc loop retry vô hạn. Resume từ checkpoint; báo `completed/total`, missing IDs, next action, ETA chỉ khi đo được. Không ghi DONE trước coverage 100% của script hoặc xác nhận ngoại lệ thủ công.
- Không mặc định VO bắt đầu lúc frame 0: `voiceover_start_frame` theo intro/timeline được duyệt; validate audio mapping. Dùng event marker trên master frame clock, không cộng dồn float tạo drift.

### 9.2. Single Source of Truth cho sync
Timeline dùng integer frames, end exclusive. 30 fps và 48kHz = 1,600 samples/frame. `master_sample = frame*1600` cho profile này; ở profile khác dùng rational arithmetic, quy tắc rounding rõ. Event có ID, frame absolute, shot ID, actor/prop, state change, intended offset, visual marker, impacts, required audio/optional cue IDs, optional anchor to narration word. Animator và mixer đọc cùng event file. Không đặt SFX tỉ lệ % duration hoặc `end - x` riêng khi sync va chạm. SFX có leading silence phải đo sample onset trong nguồn; placed sample = event sample + intended offset - source onset (nếu âm cần bắt đầu từ trước, xử lý handles/pre-roll không âm bị cắt). Kiểm true transient onset sau mix nếu có thể isolate stem; offset ±1 frame (33.33ms) cho impact rõ; ambience, build-up, J/L cut có offset có chủ đích, không áp tolerance impact. Mức này là đề xuất release gate cứng cho event sync đã khai báo, không phải tuyên bố đo đúng chỉ từ metadata; report `planned` vs `measured`.

EP002 S17 theo user: dây đứt ~02:00.87 (frame gần 3626), âm cũ ~02:04.60 (frame 3738), sai khoảng 112 frame ~3.73s. **Đây là fixture regression**, không hardcode vào timeline thật. Code phải tạo event mới từ frame action đã review; mixer đọc `rope_snap` và anchor tiếng đứt; test deliberately stale audio at 3738 must FAIL. Tiếng dây căng có thể xuất hiện trước; vải rơi/tiếp đất có event riêng. Event sample at frame 3626 = 5,801,600; placement dựa onset thật, không chỉ file start.

### 9.3. Sound design
7 stem categories: voiceover; score; ambience/room tone; foley/action; gadget/magic FX; comedic impacts/stings; brand theme. Mỗi stem WAV 48kHz aligned cùng start/end timeline; không normalize riêng tất cả stem lên full, kiểm headroom trước sum. SFX bank có distinct signature (không reuse cùng formula cho mưa, gió, crowd, đồ ăn, thở dài), nguồn/rights, dry/wet variants, gain/envelope, onset, tail, context. Foley layers brief: hand touch/click/response, latch/hinge/door, object whoosh/impact/bounce/settle, cloth stretch/snap/fabric drop, weather wind/rain/thunder/drain, mirror glass/energy/emergence. Âm môi trường phù hợp location, không một phòng tone xuyên video. Khi chuyển cảnh giữ room tone/crossfade ngắn có lý do. Âm thanh có không gian hợp perspective (gần/xa, occlusion/pan/reverb tiết chế), không phụ thuộc stereo mới hiểu.

| Chương EP002 | Music cue direction (original/licensed) |
|---|---|
| intro/hook | approved theme then quirky sci-fi mystery |
| phone | magical pizzicato/celesta |
| cloth | whimsical strings/ticking percussion |
| mirror | playful heist jazz → comedy horror → purposeful silence → sting |
| weather | playful action/arcade-like rhythm original |
| gravity | cartoon chase, brass and percussion |
| ending | reflective piano/strings, silence, punchline sting/brand |

Music cue có start/end, mood, intensity, transition (fade/beat/stinger), licensed file ID, loop metadata, ducking envelope, sidechain target VO. Không dùng một loop 8 nốt liên tục chỉ đổi gain; track hoặc cue arrangement khác nhau trong chapter. Không bắt dùng nhạc có bản quyền từ bất kỳ anime/source creator; dùng tự sáng tác/được cấp phép và log license. Nếu asset chưa có phép, chỉ temp proxy rõ ràng ở animatic. Tạo deliberate silence chứ không vô tình mute toàn track. Voiceover ưu tiên; gain staging/EQ/compression nhẹ nếu cần, tránh pumping; duck music theo VO with attack/release có nghe thử, không cắt từng syllable. SFX phải rõ với thoại nhưng không lấn. Mức -16 đến -14 LUFS integrated là **target mix proposal của dự án**, true peak <= -1 dBTP final encoded, không khẳng định tiêu chuẩn bắt buộc của YouTube. LRA 7.8 LU trong đánh giá cũ không tự nó là lỗi; không ép LRA chỉ để đạt một số; ưu tiên nghe rõ.

### 9.4. Mix measurement & audio QC
- Render stem mix WAV, đo integrated LUFS/LRA/true peak bằng tool hiện có (FFmpeg ebur128/loudnorm measurement pass). Nếu dùng loudnorm 2-pass, truyền measured stats và kiểm output; không normalize từng shot dẫn tới volume jumps. Lấy lại thông số sau AAC encode vì peak có thể đổi. Cân an toàn headroom trước limiter, tránh clipping, audible distortion/pumping. Giữ original VO hash; compare source/captions/word coverage, nghe stems/mix có VO.
- Ví dụ lệnh **để Codex xác nhận phiên bản FFmpeg và chỉnh path thật** (không phải code bắt buộc nếu project toolchain khác):
```bash
ffprobe -v error -show_streams -show_format -of json output/master.mp4
ffmpeg -hide_banner -i output/master.mp4 -vn -af 'loudnorm=I=-15:TP=-1:LRA=11:print_format=json' -f null -
# measurement pass đọc input_i/input_tp/input_lra; không coi output của filter là phép đo file gốc
ffmpeg -hide_banner -i output/master.mp4 -af 'ebur128=peak=true' -vn -f null -
```
- Listen review trên headphone, phone speaker, laptop hoặc ghi rõ device unavailable; stereo+mono check, music/silence fit; ưu tiên VO intelligibility; ghi rõ review đã nghe/trực tiếp hay chỉ đo. Score metrics không thay được nghe.

