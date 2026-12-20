Nội dung • thư mục, profile, shot, event, cue, word, reveal, caption, asset. Ví dụ giải thích bên dưới. Dùng schema JSON trong assets/templates và hướng dẫn cli.md khi chạy.

## 10. Data contracts: cấu trúc chính xác, schema version, stable IDs

Project output structure (tái dùng project folders sẵn có, không tạo bộ project thứ hai song song):
```
EPxxx/
  input/            # references/approved originals read-only, or paths in config
  production/       # episode.json, script.lock.json, words.json, shots.json, events.json,
                    # asset-manifest.json, cues.json, captions-plan.json, shot-checks.json
  art/characters/   # Hair-v2 references/rigs/poses manifest
  art/environments/ # layers, set views, color scripts
  art/props/        # state layers + anchors
  art/effects/      # reusable effects
  audio/stems/      # 7 aligned categories
  renders/proxy/    # shot previews
  renders/shots/    # versioned final shot frames/clips
  output/           # animatic, pilots, candidate, final approved if gate pass, SRT
  qa/               # evidence, metrics, contact sheets, frame strips, review notes
  cache/            # content-keyed, no approved originals modified
  state/            # stage progress, locks, artifacts hashes, failed IDs, run logs
```
All JSON UTF-8, `schema_version`, `episode_id`, IDs unique within entity namespace, path project-relative/registry-based, reject traversal outside approved roots, asset checksum and source; no local absolute user path in distributable skill. All cross references resolved. ID not numeric array index. Validate JSON schema + business invariants. Episode 300*30=9000 frames; picture/audio boundaries inclusive start/exclusive end. 300s*48000=14,400,000 samples on program timeline. Distinguish decoded AAC padding/encoder delay from actual program timeline; ffprobe video frame count/time base and decoded audio length with tolerances/codec behavior tested.

### 10.1. Episode config example (values to verify on real project)
```json
{
  "schema_version": 3, "episode_id": "EP002", "profile": "moc-english-5m",
  "format": {"width":1920,"height":1080,"fps_num":30,"fps_den":1,"audio_sample_rate":48000,"frames":9000,"language":"en"},
  "locks": {"script_sha256":"<compute_from_real_file>","voiceover_sha256":"<compute>","intro_asset_id":"INTRO_APPROVED","intro_frames":150,"scene_ids_expected":42,"word_count_expected":673,"character_set":"hair-v2"},
  "targets":{"shots_min":120,"shots_max":160,"environment_duration_ratio":0.7,"explain_duration_ratio":0.2,"brand_duration_ratio":0.1,"integrated_lufs_min":-16,"integrated_lufs_max":-14,"true_peak_dbtp_max":-1,"impact_tolerance_frames":1},
  "release_policy":{"allow_placeholder_final":false,"require_review":true},
  "backend":{"animation_adapter":"<discover_existing>","audio_adapter":"<discover_existing>"}
}
```
These are illustrative placeholders; validator must reject placeholder hashes/backends for requested full render. Use `status: planned` for templates. Do not introduce fixed 673/42 into other episodes. Add `voiceover_start_frame`, chapter range, input file registry, approved version and actual source metadata when preflight succeeds. Schema may define richer objects instead of fields in example.

### 10.2. Shot contract example, illustrative 2-second cut
```json
{
  "shot_id":"S017-B02-SH03", "scene_id":"S017", "beat_id":"S017-B02",
  "start_frame":3600,"end_frame":3660,"visual_type":"ENV",
  "narration_word_ids":[],"time_status":"provisional",
  "story":{"objective":"hang laundry","obstacle":"line under tension","action":"line snaps","reaction":"startled recoil","change":"laundry falls","focal_subject":"rope and hand"},
  "camera":{"size":"insert","angle":"eye_level","primary_camera_tag":"insert","start_transform":{"x":0,"y":0,"zoom":1},"end_transform":{"x":0,"y":0,"zoom":1},"easing":"hold","cut_reason":"show physical cause"},
  "environment":{"location_id":"BACKYARD_01","time_of_day":"day","foreground_id":"BG_FG","midground_id":"BG_MG","background_id":"BG_BG"},
  "cast":[{"character_id":"THEO","rig_ref":"THEO_HAIR_V2","emotion_from":"focused","emotion_to":"shocked","gaze_target":"ROPE_01","phases":[{"name":"anticipation","frame":3606},{"name":"impact","frame":3626},{"name":"reaction","frame":3632},{"name":"settle","frame":3655}],"contacts":[{"actor_anchor":"THEO_HAND_R","prop_anchor":"ROPE_GRIP_A","start_frame":3600,"end_frame":3626}]}],
  "asset_ids":["ROPE_01","BACKYARD_01","THEO_HAIR_V2"],"event_ids":["EV_ROPE_SNAP"],
  "state_in":{"rope":"taut","laundry":"on_line"},"state_out":{"rope":"broken","laundry":"falling"},
  "text_overlays":[],"reveal_constraints":[],"transition_out":{"kind":"cut","duration_frames":0},
  "render_status":"planned"
}
```
Frame 3600–3660 is example, not actual scene start/end. Production stage must use measured voiceover, full assets, camera and continuity; every shot field relevant to type filled; no fabricated word IDs for non-VO shot. When shot has no dialogue anchor, use reason (`silent_reaction`, etc.). `narration_word_ids` can reference adjacent shots for continuous VO; validator evaluates global word coverage without requiring one word exclusively in one shot if it spans boundary. `event_ids` can represent multiple actions. Requirement: `start_frame <= event_frame < end_frame` for event owning shot; overlay start/end valid; transitions cannot break picture coverage. `allowed_overlap_tracks` explicit.

### 10.3. Event and SFX example (fixture)
```json
{
  "event_id":"EV_ROPE_SNAP","shot_id":"S017-B02-SH03","event_type":"impact",
  "absolute_frame":3626,"visual_marker":"rope_state_broken","target":"ROPE_01",
  "state_before":"taut","state_after":"broken","required_sfx":["CUE_ROPE_SNAP"]
}
```
```json
{
  "cue_id":"CUE_ROPE_SNAP","event_id":"EV_ROPE_SNAP","stem":"foley",
  "asset_id":"SFX_ROPE_SNAP","source_onset_samples":240,"intended_offset_samples":0,
  "placement_sample":5801360,"gain_db":-8,"sync_requirement":"impact","status":"example_only"
}
```
`placement_sample=3626*1600-240=5801360`. Output expected onset=5801600. Test deliberately place source at frame 3738 (plus onset) -> fail. Gain/onset here synthetic, must measure actual asset. Cues for tension/reverb/ambience can have negative effect offsets documented and must not count as the impact cue. No float wall-clock rounding drift. Use actual measured timestamps if backend supports; report actual onset detection threshold/method. Avoid double onset when event contains both foley and music sting.

### 10.4. Word, reveal & caption contract
`word_id, token_original, start_sample, end_sample, confidence, source, verified, timeline_offset`. For EOF gag: `reveal_id=EARTH_STILL_ALIVE`, `anchor_word_id=<verified exist word ID>`, `anchor_edge=end` (or start if director approves), `min_delay_frames=0`, `target_overlay_id=EARTH_STATUS`, `related_event_ids` and shot. Validate overlay / revealing image / caption / sting start >= resolved anchor; actual frame strip before/at/after proof. Missing anchor is hard block for final. Caption plan stores `cue_id`, `word_ids`, `start_frame`, `end_frame` and exact display text. Avoid prematurely showing whole reveal phrase, split if needed.

### 10.5. Asset manifest and review state
Minimum asset fields: `asset_id, kind, version, relative_path, sha256, origin, source_or_author, license_status, license_evidence, approved_reference, dependencies[], layer_role, variants/states, anchors/metadata, usage_shot_ids[], lifecycle_status`. Allowed states `planned|generated|imported|review_required|approved|rejected|missing`; roles `character_rig|pose|environment_layer|prop_state|fx|text|music|sfx|vo`. Any unknown right status for final: block or substitute lawful approved asset; no fake approved. Video file size >0 and decodable; PNG/SVG render assets validated bounds/alpha/path; body references checked. Captions/fonts licensed. Store approvals as provenance; no automatic claim user approved.

