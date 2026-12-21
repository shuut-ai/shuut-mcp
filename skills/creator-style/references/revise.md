# Revise a saved edit and patch one moment

**Read this when** the creator compares versions, names a numbered moment, replaces one shot or graphic, wants the final file, or asks for a change at one moment (a new background, a removed or added object, an inserted shot, accents, detail shots). The core loop (manifest, preview, smallest change) is in [SKILL.md](../SKILL.md), “Close the loop on the saved revision”.

## Compare frames

- In a client with an embedded editor, a batch with two or more saved projects offers **Compare frames**: any two, at the first frame, 10%, 50%, 90% or a time in seconds. It compares pictures, not playback or audio; judge sync by the displayed times. Without it, show matching preview frames with names, revisions and links.

## Numbered moments

- Show a short numbered list of the returned moments in their original order (one-based), the revision and open_url, so the creator can say “3번만 덜 튀게, 나머지는 그대로”. For an original number call `editing_reference_get` with project_id and moment, check the current and removed IDs against the latest `editor_project_get` outline, and reconcile a changed or missing item with the current edit, not an old row number. Never remove a whole shot to remove its zoom. If linked is false, use the saved outline; don't pretend numbers were recovered.

## Replace one shot or graphic

- **“3번 화면만 바꿔. 말은 그대로.”** Read that numbered shot and the media keys. Give the replacement a *new* key in media, then set only the selected shot's media, in and out. Reusing the old key can change every shot that shares it. Keep the edit length at the existing speed. If the original voice is embedded, extract its original interval to a separate audio item in this same patch, matching edit start, speed, pitch, gain and ducking; mute the new picture. Do not double an existing voice track. For a short cutaway, add a muted overlay over the original instead. Check both boundaries. See [worked replacements](style-lab.md).
- To change one graphic use a fresh media key and the overlay's ID; preserve its label and sound. For a native effect, read the stack, replace just that effect, and set the whole updated array. Keep unaffected order and parameters. To undo just that change, restore only the old fields, not the whole revision. If the app lacks a required operation, give the editor link with the exact item and time instead of claiming it was done.

Example arguments for `editor_save`:

```json
{"project_id":"<project_id>","base_revision":1,"idempotency_key":"fold-wording-02","spec_patch":{"set":[{"id":"guide__1","text":"두 모서리를 맞춰요"}]}}
```

## The final file

- For final delivery, `editor_export` the reviewed revision (MP4 at project size and fps, quality very_high where supported) and wait with `editor_task_wait`. A long opaque MP4: segmented true with the original mix, repeating the same call for per-project progress. To stop pending work on request, `editor_export_cancel` with the original idempotency_key and project_id or project_ids; a list of project_ids does not pin one base_revision, so submit each reviewed revision separately when pinning matters. Check every status, join and returned file; never call a blocked or partial render complete. Share the editor link and only confirmed output links with their expiry. Never publish as a side effect.

## Patch one moment

For “3-5초 뒤 배경 바꿔줘”, “5초에 화분 지워줘”, “10초 뒤에 원형 거울 추가해줘”, “5초 뒤에 내가 한 바퀴 도는 장면 넣어줘”, “임팩트 있는 자막에 효과음과 반짝이 한두 개만”, “디테일 샷 만들어서 써줘”. The model step is in the edit-video skill (“Change part of a shot”, “Add a shot that was not filmed”) or make-video (“Detail shots for an edit”). Placing the result here is free and works on every host through `editor_save` spec_patch.

1. **Map the clock.** `editor_project_get` with detail outline, then items for the shot under the time. Edit time T on that shot is source second in + (T − shot start) × speed. Keep both clocks, and note the shot's speed, zoom, pan, crop and keyframes.
2. **A changed span** (background, removal, added object) comes back as a clip. Lay it over the edit as a muted overlay; the shot under it keeps the voice. For a removed or added object give the overlay a `mask` over that area only (edit-video “Change part of a shot”, step 5: centers are shares of the overlay from its middle, +y down), so the face and mouth stay the original footage; a full-frame overlay is for a new background. Overlays play at 1× without zoom or pan, so if the shot has speed other than 1, zoom, pan or keyframes, a clip of the raw source drifts or jumps: cut the span from the edit instead (`editor_export` with `range` including the margin, `burn_captions` false, on a revision with no stickers or overlays in that span) and set in = the margin. From a raw source clip, in = source second at the edit start − clip start, and copy the shot's crop. Width and height are the canvas. A 0.15 s fade in and out hides a small color step, never a face that jumps.

```json
{"project_id":"<project_id>","base_revision":3,"idempotency_key":"bg-3to5","media":{"fix1":"<edited_clip_file_id>"},"spec_patch":{"add":{"overlays":[{"id":"FIX1","media":"fix1","at":3,"to":5,"in":1,"x":0,"y":0,"width":1080,"height":1920,"muted":true,"name":"background 3-5s","animation":{"in":"fade","out":"fade-out","duration":0.15}}]}}}
```

3. **A new shot** (“5초 뒤에 회전”) goes in a pause with insert. The shot lands at at, on the frame grid; everything after at (captions, overlays, sound effects, voice, and music that starts at at or later) moves later by its length. Across at, a shot, voice or video overlay (not loop) is split around the new shot, music keeps its start and gets longer, and a sound whose end is not written stays in place. A caption, text, picture, sticker or looping overlay across at is shown longer, and the save notes name it (“shown … longer across the new shot”): move or end it there if it should not cover the new shot.

```json
{"project_id":"<project_id>","base_revision":4,"idempotency_key":"spin-at-5","media":{"spin":"<new_shot_file_id>"},"spec_patch":{"insert":[{"at":5,"shot":{"id":"SPIN","media":"spin","in":0,"out":2.4,"muted":true},"ripple":true}]}}
```

   Put at on a cut or a pause, never inside a word (check captions and word times). If the moment is inside speech, add the shot as a muted overlay over the speech instead, or ask whether to pause the speech.
4. **Accents.** Read the captions in the outline and pick the one or two strongest lines (the reveal, the payoff, a word already emphasized); never more than asked. Put a sound at the word's start (a caption without word times: at its `at`) and a short sticker beside the word, off faces and app buttons:

```json
{"project_id":"<project_id>","base_revision":5,"idempotency_key":"sparkle-2","spec_patch":{"add":{"sfx":[{"id":"FX1","sound":"sparkle","at":6.42,"volume_db":-8}],"overlays":[{"id":"ST1","sticker":"deco:sparkles","at":6.4,"to":7.3,"x":780,"y":610,"width":220,"anchor":"center","animation":{"in":"pop","out":"fade-out"}}]}}}
```

   Other fits: sounds chime, magic, glass-ding; stickers kit:sparkle-gold, kit:twinkle-cross; shot effects sparkle, star-glints, shine-sweep (`editing_style_catalog` with query “sparkle” and category sound, sticker or effect finds more). Keep the sound under the voice (−10 to −6 dB) and off a consonant. A shot effect covers its whole shot: for one word prefer a sticker, or with `editor_run` add `effect_add_clip {effectType, start, duration}` for just that span (edit-project skill).
5. **Detail shots.** Pick moments that need a close look (texture, hands, before and after) from the sheet; make them with the make-video skill (“Detail shots for an edit”) matched to the reel's ratio, palette, light and fps. Tag each with `files_note` “broll:<style name> <what> <mood>”; `files_list` with query “broll:<style name>” finds them next time. Use one as a 0.6–1.5 s muted overlay cutaway over speech, or insert it in a pause; copy the shot's adjust or filter onto the overlay when colors differ.
6. **Check both seams.** `editor_preview` times: the frame before, at and after each start and end of the patch. Redo when the face, hair or outfit changes, a hand or object jumps, color or framing steps, text warps or the motion stops short: first a wider margin or another engine (edit-video skill), asking before each charged retry; after two failed tries show the best take and its defect.
