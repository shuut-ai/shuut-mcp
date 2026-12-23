---
name: edit-video
description: Edit an existing video with shuut - swap people, outfits, objects or the background (SWAP), change or erase part of a shot from a prompt (new background, remove or add an object), add a shot the user could not film between two moments, move a video's motion onto new people and places, upscale to 4K, remove the background, reframe to another aspect ratio, boost fps, reduce picture grain or motion blur, dub into another language, add sound or music, re-sync lips, or make it longer. Use when the user wants to change a video they already have; for cuts, captions, color or other timeline changes to a shuut editor project, use edit-project. Covers 배경 바꾸기, 물건 지우기, 장면 끼워 넣기, 4K 업스케일, 화면 노이즈·흐림 줄이기, 사람 누끼, 비율 바꾸기, 더빙.
---

# Edit an existing video

Answer the user in their language.

To learn a creator's editing style or apply a private style to new footage, use the creator-style skill when available. That workflow uses source cuts and native layers; it does not call a media model. When such an edit needs a changed part of a shot or a shot that was not filmed, make it with “Change part of a shot” or “Add a shot that was not filmed” below, then place it back as creator-style describes.

For a model edit of a video file (upscaling, background removal, dubbing or SWAP), follow steps 1–4 below. These paid operations need no editor plan or existing project. For a new cut from files, follow the editor-save skill (`editor_save`); this also needs no plan. For direct timeline changes to an existing project, see “Editing a project” below. Cutting and arranging in Edit Studio is free except for automatic captions (transcription credits).

1. Get a `file_id` for the video (see the upload skill), or use the `file_id` of a video you generated.
2. Pick the tool:
   - SWAP (4 s or longer; the first 30 s is used): first `swap_find_people` with the video — it returns the people (ids p1, p2 … and face pictures) and the main animals (ids a1, a2 …, a label such as dog or cat, and pictures). Then `swap_video_create`:
     mode `object` changes only the chosen people (whole look, face and hair, or outfit — each person needs a photo), animals (`{ "animal": "a1", "photo": 0 }` — the photo may show another animal, a person or a character; it takes the animal's place and movements), objects or the background and keeps everything else as filmed;
     mode `motion` keeps only the movement, camera and cuts and redraws the people and the place (`location` photo or text, optional `style`).
   - `video_upscale_create`: choose `resolution` (default 4K). If the video is the playback copy of a shuut result, its `outputs[].original` may already be full resolution: use that instead (its `file_id` for the next tool, its URL only when the user wants to save the file).
   - `video_tools_create` `operation`: remove_background (transparent WebM by default, or a solid `background` color MP4; the person cut-out for text behind them or an outline around them: edit-project “Depth, frames and cards”), reframe (a new ratio; needs `ratio`; `engine` veed follows the speaker to 9:16), fps_boost, depth_map, denoise (less **picture** grain from low light; not sound: a noisy voice is edit-project “Clean a voice” or the voice-music skill) or deblur (less motion blur). To change, erase or add something in part of a shot (the text_edit operations and erase_prompt), see “Change part of a shot”.
   - `dub_video`: translate the speech into another language in the speakers' own voices.
   - `generate_audio` with `video`: add sound effects (mode sfx) or music (mode music) made for that video.
   - `avatar_video_create` mode lipsync: re-sync the mouth to a new audio file.
   - `generate_video` with `extend_video`: make it longer.
3. Only when the user asks for the price first or sets a budget: call it with `dry_run: true` (see the price-check skill). Edit tools that quote started seconds show an upper bound and refund the difference after the job.
4. Call it for real (it charges at once; inputs over a limit such as length, size or resolution are refused before anything is charged), then `jobs_wait` until done.

## Editing a project

For a new edit from files: to cut, join, add captions, a logo, transitions or a blurred background, or cover burned-in text, use `editor_save` instead (free, saved at once; `dry_run: true` shows what would change without saving): it makes a project the user can keep editing, and saving the same video again (same `key` = output path, and its `project_id`) updates that project instead of adding one. `editor_export` renders the MP4 (or WebM, GIF, M4A, WAV) and returns a `task_id` to wait on with `editor_task_wait` (not `jobs_wait`) (see the editor-save skill); render once `editor_preview` shows the last change is right.

Only for a direct timeline change to an existing project: check the plan tools as in edit-project. If unavailable, a change `editor_save` `spec_patch` can express (an item's fields, added or removed captions, overlays, sound effects or voice, an inserted shot) is still made that way on the same project; for anything else say the change was not applied, give that project's `open_url` for web editing (or https://shuut.ai/editor if unavailable) and do not recreate or overwrite it. Otherwise read `editor_state` once and send one `editor_run` plan. It runs live in the user's open editor tab when there is one and is undone there with its `undo_token`.

## Change part of a shot (background, remove, add an object)

For “3-5초 뒤 배경 xx로 바꿔줘”, “5초에 뒤에 화분 지워줘”, “10초 부분 뒤에 원형거울 추가해줘” inside an edit. Every engine below redraws the whole clip it gets, so give it only the span that changes, then lay the result back over the edit. To look at the footage, use `editor_preview` with `times`: its sheet shows inline. `video_frame` returns a file with a signed URL your host has to download; use it for an input such as `first_frame`.

1. **Find the source span.** `editor_project_get` with `detail` "outline", then `items` for the shot under that time: source second = the shot's `in` + (edit time − shot start) × `speed`. A removed or added object stays until the shot ends (the next cut) unless the user said when it goes, or it pops back in mid-shot. Add 0.5–1 s of margin on each side (more to reach the engine's minimum length), staying inside the same take. A span longer than the engine's maximum is cut into pieces that overlap by about 1 s, each laid back in turn.
2. **Cut that span.** The user's own file: `editing_evidence_start` with `sources` holding one item (the `file_id`, `range` {start, end} in source seconds, `make_clip` true and `rights_confirmed` true after the user confirms) starts a measurement; read it with `editing_evidence_get` (`job_id`, `wait_seconds` 25) until done, and its `clip.file_id` is a clean MP4 (no captions). It uses the daily video measurement count. Otherwise, or when that count is used up (a quota error), save a temporary project holding only that source as one shot and `editor_export` it with `range`; then delete that project (`editor_project_update` action "delete") so only the final edit stays.
3. **Pick the engine** (`video_tools_create`; photo counts and sizes are in its description):
   | operation | span | use for |
   | --- | --- | --- |
   | text_edit | 3–15 s, 9:16 or 16:9, ≤ 8 MB | a small change that keeps the people exactly |
   | text_edit_long | 4–30 s | a longer span, a new background or object from reference photos |
   | text_edit_short | 3–30 s | the same jobs when the others refuse the clip |
   | text_edit_fast | 1–15 s, no photos | a quick draft to show the idea |
   | erase_prompt | 1 to under 5 s (from 2026-12-24) | remove one named object; keeps everything else and the sound |
   | `swap_video_create` mode object | 4 s or more, first 30 s used | replace the background or one object from a photo (steps above) |
   Prompt: only the change and what must stay. “Replace the wall behind her with a sunlit Paris balcony. Keep her face, hair, outfit, hands, motion, camera and lighting unchanged.” For an added object give place, size and look (“a round mirror about 60 cm wide on the wall right of her head, reflecting the room”) and pass a photo in `images` when the user has one. erase_prompt names the object only (“the potted plant behind her”). erase_prompt on a clip showing a real person needs `consent` as in “When it fails”; the text_edit operations take none. Before 2026-12-24 erase_prompt returns model_unavailable: use text_edit with the prompt “Remove the potted plant behind her. Keep everything else unchanged.”
   A new background that must keep the person exactly as filmed: `video_tools_create` with `operation` remove_background and the span's clip as `video` (a transparent WebM, up to 60 s); then lay the new background (a photo or clip) as a full-frame muted overlay and the cut-out as a muted overlay above it (higher `z`), and check hair and hand edges.
4. Call it, `jobs_wait`, and compare the result's length with the clip (an engine can return a little shorter: end the overlay at the shorter length).
5. **Put it back** with `editor_save` `spec_patch` on the same project: add a muted overlay at the edit times with `in` = the margin you cut, full canvas size, and the original shot underneath keeps the voice (the creator-style skill, “Patch one moment”, has the JSON). For a removed or added object, give that overlay a `mask` over the object's area only, so the person stays the original footage (sharp face, mouth in sync): `{"type": "ellipse", "centerX": 0.25, "centerY": -0.1, "width": 0.4, "height": 0.35, "feather": 40}` (type rectangle or ellipse; centerX and centerY move the middle by a share of the overlay, +y down; width and height are shares, feather 0–100). Cover the whole frame only for a new background. Overlays play at 1× without zoom or pan: if the shot has `speed` other than 1, `zoom`, `pan` or `keyframes`, a clip of the raw source drifts or jumps. Then cut the span in step 2 from the edit itself: `editor_export` with `range` (margin included), `burn_captions` false and no `height` (a clip for another tool keeps the project size; a lower height is refused), on a revision with no stickers or overlays in that span; lay the result back with `in` = the margin.
6. **Review the seams**: `editor_preview` with `times` just before, at and after the overlay's start and end. A redo (a wider margin or another engine) is needed when the face, hair or outfit changes, the color or framing steps, or text in the frame warps. Each redo is charged again: show the take, name its defect and ask before the next one; after two failed tries show the best take.

## Add a shot that was not filmed (a spin, a turn, a jump)

For “내가 한 바퀴 회전하는 연출을 못 찍었다, 5초 뒤에 추가해줘”. The new shot has to start and end where the footage around it does.

1. **Find the seam** in the edit (map edit time to source second as above). If the moment is inside a sentence, propose the nearest pause or cut.
2. **Take the seam frames** with `video_frame` (free) from the source: the frame just before the seam as the first frame and the frame just after as the last frame; for a move that returns to the pose (a full spin) use the same frame for both. Pass the shot's `ratio`. If the shot has `crop`, `zoom` or `pan`, or the source is over 10 minutes or 100 MB (`video_frame` refuses it), take the frames from the edit instead: `editor_export` a short `range` around the seam with `burn_captions` false and no `height`, then `video_frame` on that file.
3. **Pick a model** that takes `first_frame` and `last_frame` together (check lengths and fps with `models_explore` and that model id):
   | model | real person in the frames | length | note |
   | --- | --- | --- | --- |
   | bytedance/seedance-2.5 | the user's own face with `consent`; well-known or unconsented faces are refused (real_person_blocked) | 4–30 s | 24 fps; try first |
   | klingai/kling-v4.5-preview | may refuse a real person | 3–45 s | make takes with `resolution` 480p to compare (each take is charged), then finalize the chosen job once with `draft_job_id` alone before the job's `finalize_until` (often about an hour after the take) |
   | google/veo-3.1 | may refuse a real person | 4, 6 or 8 s | |
   Only the user's own face, confirmed by them, goes in with `consent`. real_person_blocked on a well-known person's face or anyone else's: never send that face to another model. On the user's own face sent with `consent`: say the model refused it, and try another model only if the user wants (it may refuse too).
4. **Prompt** for continuity, one action: “The same woman in the same outfit in the same room turns in place, one full 360-degree spin, arms relaxed, and ends facing the camera in the pose of the first frame. Camera locked off at the same height and distance, same light, natural speed, no cuts, no text.” Set `audio` false (Kling 4.5 adds sound anyway; the inserted shot is muted) and the shortest `seconds` the model takes. The user's own face: `consent` true only after they confirm in this conversation that it is them.
5. `jobs_wait`, then judge the take before placing it: face, hair and outfit match from every side (the back is invented: show it to the user), feet stay on the spot, the last frame lands on the pose, hands and limbs stay whole, speed looks natural. When it fails, a redo or another model is charged again: show the take, name its defect and ask first; after two retries show the best take.
6. **Insert it** with `editor_save` `spec_patch` insert at the seam: the shot muted, ripple true, trimmed with `in`/`out` to the action; it lands exactly at `at`, and a video overlay across that time is split around it. If a 24 fps take judders in a 30 or 60 fps reel, run `video_tools_create` operation fps_boost on it first (changing `speed` does not fix the cadence). Inside speech, lay it as a muted overlay over the speech instead (the creator-style skill, “Patch one moment”).
7. **Review** the frames before, at and after both seams with `editor_preview` `times`; redo when pose, light or framing jumps.

## SWAP example (model edit)

Call `swap_find_people` first; once it returned the person p1:

Example arguments for `swap_video_create`:

```json
{ "mode": "object", "video": "<video_file_id>", "photos": ["<person_photo_file_id>"], "targets": [{ "person": "p1", "photo": 0, "change": "person" }], "idempotency_key": "swap-1" }
```

## When it fails

- invalid_input before charging usually names the limit (length, size, frame size, HDR): tell the user the limit instead of guessing.
- swap_analysis_missing: call `swap_find_people` with the video again. swap_invalid: read `problem` (a target without a photo, an unused photo, an unknown person or animal id …).
- A video or photo showing a real person needs the person's permission; pass `consent: true` only after the user confirms (see the upload skill). Asked for a celebrity's or someone else's face without permission: say it cannot be done, and offer a photo of the user or of someone who agreed.
- Text burned into the footage (an old caption, a logo): covering it in the edit is the dependable way (editor-save skill, “Text already burned into a source”); erase_prompt is made for a named object, so check its result on text. Only on footage the user has rights to: never remove someone else's watermark; ask for the owner's original file instead.
- A failed job is refunded in full, except error.code outcome_unknown (see the price-check skill).
