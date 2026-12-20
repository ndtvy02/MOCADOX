## 13. Automated validation vs human review

Automation checks **measurable contracts**, not artistry; do not fake visual score from number of shots or presence of fields. Human review (or explicitly documented available visual/audio review) is necessary for storytelling and polish. Every check returns `PASS|FAIL|WARN|NOT_RUN`, evidence path/test case and explanation. Gate categories:

**Hard fail** (blocks release): missing/changed locked inputs without approval; incorrect length/streams, frame gap/overlap or invalid refs; missing/placeholder/corrupt asset, unapproved third-party rights, absent Hair-v2 identity for specified character; unsupported renderer with fake output; incomplete/unknown transcript and caption mismatches; invalid/missing event/word anchors; impact mismatch >1 frame where measurable; reveal early; missing required stems, clipping/true peak above proposed release policy, measured loudness out of locked accepted target (if review approve new target explicitly); serious visual defects (extra limbs, warping, wrong asset/identity, contact/physics obvious issue, unreadable subtitle, shot blank, wrong content); incomplete required editorial checks. No warning downgrade of hard blockers without actual approved spec change.

**Review warnings**: camera and environment distribution outside target; too many repetitive shots/titles; low pose diversity; long hold; 120–160 outside target with rationale; too fast cuts or text; music repetitive or unclear mix; shot emotional contrast weak. Metrics are helpful signals, not automatic grade. If not measured, report NOT_RUN—not 0 or PASS.

### 13.1. Validator implementation minimum
- CLI takes episode folder/config, outputs structured JSON and concise console; exit 0 only no hard fails in requested mode, non-zero on error; separate draft/pilot/release mode; release checks approval/provenance and concrete assets. Unit tests use synthetic fixture, no real paid calls. Validate schema/types, unique IDs, path root, checksums, profile, chapter/scene mapping.
- Sort primary shots by start frame; require exact coverage [0,total_frames) with strict positive duration and no overlap; check scenes/chapter bounds, expected IDs if locked. Transition handles separate. Validate each event belongs owning shot; related shot/state/asset references exist; `cue placement` based on measured source onset; verify expected vs intended offset and independent render/mix markers; compare picture markers with cue onset if possible (sample-accurate); never use two independent schedules. Validate caption/anchor mapping. Verify before/after continuity when contract appropriate. A `continuity_break_reason` can allow time jump where directed.
- Validate asset statuses, rights and checksums. Required env layers and approved character set from registry. Tag distribution measured from frames/shot counts. Check repeat signature (same environment+same camera+cast+composition/action tag over multiple shots) only warning. Validate audio timing bounds incl pre-roll/tail, no accidental truncate; audio stem drift, codec output, loudness, decoded duration and frame count. Use ffprobe result, not assume file extension means right format. Render sample strips around motion/contact/reveal; detect obvious frames, record manual review.

### 13.2. Regression matrix (minimum, both pass and fail fixtures)
| Test | Input | Expected |
|---|---|---|
| T01 | default series english 5m + explicit Vietnamese 18m override | profiles correct; no fixed 673 words other episodes |
| T02 | exact 9000 frame coverage vs gap 1 / overlap 1 | pass vs hard fail |
| T03 | duplicate/dangling IDs and outside-root path | fail |
| T04 | locked voiceover/script/intro modified | fail vs unchanged pass |
| T05 | missing/invalid Hair-v2 or unauthorized asset | final blocked |
| T06 | scene count mapping 42, then missing ID | pass then fail |
| T07 | rope frame 3626/onset 5801600 vs stale 3738 | pass then fail |
| T08 | cue with leading silence; placement corrected vs uncorrected | pass vs fail if over tolerance |
| T09 | reveal text/visual/caption appears before exist word anchor | fail; valid at/after passes |
| T10 | ASR partial chunks, provider error/timeout, later succeeds | retry missed IDs bounded, correct global offsets & resume |
| T11 | retries exhausted | BLOCKED, no fake alignment or looping |
| T12 | cache hit, one asset changed, interruption mid-render | unaffected shots reuse, dependents rebuilt, partial invalid |
| T13 | environment 70/20/10 vs high repeated neutral layout | report correct duration ratios; warning, not fake artistry |
| T14 | contact anchor available and within/over tolerance | pass/fail; metadata absent -> NOT_RUN + review |
| T15 | 1080p/30 fps full duration vs wrong output/missing audio | pass vs fail |
| T16 | -15 LUFS/<=-1 dBTP vs out-of-target audio | pass/fail as profile policy, report measurements |
| T17 | text font overflow / too-large caption | QA flag; human view verified |
| T18 | asset source unknown or placeholder in pilot vs final | pilot labeled temp; release blocked |
| T19 | silent sample gag: actor goal→action→result, no spoiler | human reviewer can describe; not automatic pass |
| T20 | issue severity unresolved; QA marked NOT_RUN | no release approval |
| T21 | different topic e.g. strange historical currencies, separate Vietnamese long-form | pipeline generalizes; not EP002 hardcoding; appropriate tone/facts |

### 13.3. Five-pass QC, per shot + full episode
1. **Silent pass**: without VO or captions if feasible, note who/where/objective/action/consequence/feeling; pure data explanations may need labels, don't penalize clear diagram. Try reconstruct causal chain. Record actual review results, not intended behavior.
2. **Audio-only pass**: clarity/script coverage, chapter moods, ambience, sync cues audibly recognizable, music/repetition/pumping/clipping, no dead audio except intentional. If not able to hear full audio, state exactly limitation.
3. **Frame pass**: slow-motion shot checks, keyframes, contact, feet, look direction, occlusion, object physics, crops, transitions, animation hold consistency, reveal before/at/after strips; no unwanted placeholders.
4. **Small-screen pass**: downscale to phone-size preview, inspect readable text contrast/spacing, subtitles not covering faces, action focus obvious; if physical devices unavailable mark not tested. No AI-generated text garbage.
5. **Normal-speed pass**: watch full episode in order, note engagement, comedy pause/closure, confusion, changes in visual and sound rhythm; exact timestamps/shot IDs for defects, severity/repair/owner, re-review changed dependencies.

Scorecard 15 categories mirrors user review: idea, script/humor, identity, character design, acting, props, environments, animation, camera, edit, transition, sound design, music, emotion, retention potential. Ratings 0–10 by reviewer with evidence timestamp and notes (not audience metric). Target 9/10 aspirational, release threshold proposal >=8 average and >=7 each artistic category, plus no hard fail; user/producer can choose stricter. Do not self-award numeric ratings if no direct review; mark unassessed, require evidence. Real channel retention data only after publication. Final report includes `release_status` (`BLOCKED|REVIEW_REQUIRED|CANDIDATE_READY|APPROVED`), each gate/result evidence, pending human signoff, met/failed targets, known limits, baseline comparisons, exact output paths. Never publish/upload automatically.

