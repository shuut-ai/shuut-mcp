---
name: editor-save
description: Save a finished or edited video as a shuut editor project the user can open and keep editing, with every source, caption, font and background kept separate, in the user's personal space or a team folder, and update the same project when the video changes. Auto-save is a setting of the user's shuut account (on by default, changed at https://shuut.ai/account#apps); while it is on, final videos you hand over are saved. Saving stores the video only in the user's own shuut account (or the team folder they choose), the one they connected here, and the user can say "don't save" at any time. Use when you produced or edited a video for the user (including with ffmpeg or other local tools), and when asked for an editable project, a team or brand folder, an MP4 export or changes to a saved edit.
---

# Save edits as editable shuut projects

Answer the user in their language.

`editor_save` turns your edit into a project in the shuut video editor (https://shuut.ai/editor): shots, captions, fonts, voice, music, sound effects, overlays, transitions, color and keyframes become separate editor items the user can change by hand. It is free: no credits, not counted in the user's project limit; fair use is 300 new projects a day (updating a project does not count). It is saved instantly and nothing is rendered. Only `editor_export` renders on the server (slow, see 6).

In ChatGPT, if `editor_save` is not among your shuut tools even after a tool search (that app can still have an older shuut tool list), say in one line that saving to the shuut editor is not available in this app yet, give the user the result link, and stop here.

1. Upload this video's source and font files to the user's own shuut account (`media_upload`); use the `upload_id`s right away, while the bytes are still arriving.
2. Call `editor_save` with `name`, `key` (the final output path), `media`, `fonts`, `spec` (or `ffmpeg` with the commands you ran — see "Made with ffmpeg"), the final render as `reference` and an `idempotency_key`.
3. Give the user `open_url` in one line, with where it was saved.
4. Next time the same video changes, save again with the same `project_id` (or the same `key`): the project is updated, not duplicated.

## 1. When to save: the user's auto-save setting

Auto-save is a setting of the user's shuut account. It is on by default, and the user turns it off or on in the shuut settings at https://shuut.ai/account#apps; `editor_save` checks it on every save. The project is private to the user's account (or the team folder they chose); saving never posts, shares or sends the video to anyone else.

- **Auto-save on**: after you give the user a finished or edited video (also cut with ffmpeg or another local tool), save it with `editor_save`.
- **Auto-save off**: `editor_save` refuses with autosave_off and saves nothing. Ask the user once whether to save this video to the Edit Studio; if they say yes, call `editor_save` again with `user_requested: true`. Do not ask again for the same video.
- The user said not to save to shuut (in this conversation or for this video), or their own instructions say not to auto-save to shuut: don't save, whatever the setting. Their word in this conversation comes first.
- The user asked to save a video: save it and its later versions with `user_requested: true`.
- Save only the final video you hand over: not intermediates, previews, test frames, rejected candidates or a draft made only to check something.
- Report the saving in one line at the end, not step by step. End your answer with one line, once per project in the conversation: where it was saved (the user's personal editor projects, or the team folder), the `open_url`, and that auto-save can be turned off at https://shuut.ai/account#apps.
- An upload fails with media_consent_required (the account withdrew shuut's one-time media upload notice; otherwise the first use through MCP records it as accepted): you cannot accept it for them. Tell the user in one line to accept it again at https://shuut.ai, and save after they have.
- If the app asks for approval before `editor_save` runs, that choice is the user's. You may mention once that allowing it for good (for example "Allow and don't ask me again" in Codex) skips that prompt.
- Send the edit, not just the result: the sources as `media` and your edit as `spec` (section 4) or, if you made it with ffmpeg, the commands you ran as `ffmpeg` ("Made with ffmpeg"), the final render as `reference`. `video` alone is only for a video that is not your own edit; if you saved one that way, save again with its `project_id`, the sources and the `spec` or `ffmpeg`.

### Where it goes

- A new project goes to the user's personal space: leave out `space` and `folder`.
- Work for a team, a brand or a client (an ad, reel or video for a brand the user works on): first call `editor_projects_list` with `folders: true` and no `space` (a read; no approval needed). It lists the personal and the team folders (a team folder has `space` "team"); with no team folders listed, save to the personal space. If a team folder is for that brand or client, pass its name exactly as listed, in the language it is written in (for example `["누오라"]` for a Nuora reel when the list has "누오라"), with `space` "team"; never translate it, respell it or make a second folder for the same brand. Only when no listed folder fits, use the brand or client name as the user wrote it; a missing folder is created. Without a team a team save is refused with no_team: save to the personal space.
- A folder the user named: pass it as `folder` (with `space` "team" if it is a team folder).
- Saving a project again keeps it where it is: `space` and `folder` count only for a new project, and `location` in the result says where it is. To move it, call `editor_project_update` with its `project_id`, `action` "move", `space` and `folder`.

Example arguments for `editor_projects_list`:

```json
{ "folders": true }
```

Example arguments for `editor_save`:

```json
{ "name": "Nuora knit reel", "key": "out/nuora_knit_reel.mp4", "space": "team", "folder": ["누오라"], "media": { "src1": "<clip_file_id>" }, "spec": { "shots": [{ "id": "S1", "media": "src1" }] }, "reference": "<final_video_file_id>", "idempotency_key": "nuora-knit-reel-1" }
```

## 2. One video = one project (update, don't duplicate)

- Changing a video you already saved: pass the `project_id` you got before.
- No `project_id` at hand (a new conversation): pass `key` = the final output path (for example `out/cardigan_reel.mp4`). Name output files after this video (`cardigan_reel.mp4`, not `output.mp4`). The server matches the file name without version tails (`_v2`, `-v3`, `_final`, `_fixed`, `(2)`, ` copy`; a trailing number like `_2` is another video) and updates the project of that name whose source clips are shared with this save.
- Same name with at least 80% of the source bytes shared (or the same final video) updates that project. Between 50% and 80% the save is refused with possible_same_video and the candidate project ids: if this edits that video, save again with its `project_id`; if not, save again with `new` set to true.
- Same name but less than half the source bytes shared (measured in bytes, so a short common intro or outro alone does not make it the same video) means a different video: it is saved as a new project and `warnings` starts with key_reused_for_different_video. To update that other project anyway, pass its `project_id`. If several projects match (language cuts of the same footage), the save is refused with ambiguous_project listing the candidate project ids: pass the right `project_id`.
- Always send `key`, even with `project_id`.
- A genuinely separate video the user wants kept apart (another product, another language cut): `new: true`.

## 3. Send everything, kept separate

The server cannot read local paths. Upload every file the edit used: clips, images, voice, music, sound-effect files, logos, overlays and font files.

- Uploads go only to the user's own shuut account: `media_upload` gives an `upload_id` at once; pass it in `media`/`fonts`/`reference` immediately and keep sending the bytes. The link works at once; files fill in as they arrive. `file_id`s from earlier results also work.
- Upload the clean sources, not intermediates with burned-in text, color, crops or mixed sound. Those become spec fields (section 4).
- **Text**: never bake it into pictures or overlays. Every caption, title and label is a `captions` item. A reels label look (price, rank, review, hook, cta): `editing_style_catalog` with that word as `query` lists those text presets first; the key goes in the caption's `style` (section 4, Text).
- **Lanes**: give every `captions` item a `lane`: "speech" for transcribed or narrated words, "title" for a hook or title, "text" for other screen text, "card" for a product card (each lane keeps its own track). The checks read it. A caption without a `lane` might be speech, so its caption_unread check is only info and says to set `lane` "speech" if the line is spoken, otherwise to hold it the `fix` seconds: for a spoken line set only its `lane` and keep its length (a longer one overlaps the next line and drifts from the voice). A moving caption counts as an effect in the rhythm check (`qa_edit_rhythm`) only on a screen lane ("title", "text" or "card"); a speech caption and one without a `lane` do not.
- **Fonts**: a font you used from a file (`.ttf`, `.otf`, `.woff2`) goes in `fonts: [{family, file_id, weight?, style?}]` and captions use that `family` as `fontFamily`. A Google Fonts family needs no file: `spec.fonts [{family, weight, source: "google"}]`. A caption whose font is none of these is refused. Brand look: `brand_kits_list` gives `colors` (caption color, stroke or box) and `logo_file_id` (an `overlays` item); it holds no font (upload the font file or use a Google Fonts family).
- **Background**: `background` is `{"type":"color","color":"#000000"}` or `{"type":"blur","blur":30}`. A background picture or gradient is a shot or overlay on the timeline.
- **Audio**: one item per stem (voice, music, each sound effect), never a premixed track. A sound effect on a cut takes `align` "hit" and `vary` true when its `sound` is a built-in name; an uploaded file (`media`) or an https `sound` takes neither (the save refuses them). Those keys and the newer caption `karaoke` keys: the edit-project skill's references/craft.md.
- **reference**: the final render you handed over. It is kept with the project (not on the timeline) so the user can compare.
- `video: <file_id>` alone saves one clip that is not editable; use it only when there is truly no recipe.

After saving, read `sources` in the result: it lists what became separate (captions, fonts, background, audio stems, media). If text, a font or the background is missing there, fix the spec or upload the file and save again with the same `project_id`.

## 4. The spec

`media`: `{ "key": "<file_id or upload_id>" }` or `{ "key": { "file_id": "…", "role": "voice" } }`. Roles: `source`, `voice`, `music`, `sfx`, `overlay`, `reference` (labels only — the spec decides placement). `canvas` `{width, height}` (480-3840) and `fps` (23.976, 24, 25, 29.97, 30, 50, 59.94, 60) are project settings; without `canvas` a new project follows the first shot. Saving the same project again (`spec_patch`, or a whole spec with `project_id` or the same `key`) keeps its `canvas`, `fps` and `background` unless you send new ones.

The server checks the spec the way the editor builds it (names, values, colors, LUT text, fonts, and timing: overlapping shots, ends before starts, `out` past a source's length) before saving; mistakes return an invalid-input error with `path`, `errors` (up to 8) and, when exactly one close name fits, `fix`, and nothing is saved. Fix those fields and call again with a new `idempotency_key`. Results say `checked: "timeline"` when timing was fully checked, or `checked: "fields"` when part waits until the project opens (a file still uploading, a GIF or WebP, or no `fps` given and the timing fits only another frame rate).

Small timing slips are fitted instead of refused (the `fix` input, on by default), without changing what the edit means:

- A main-track shot that overlaps the shot before it by up to 2 frames loses its `at` and follows that shot.
- A shot that runs past its source's end by up to 2 frames of timeline keeps its length: its `in` (and `out`) move earlier when the source has room. Otherwise it ends at the source's end, only when that pulls the later shots by up to 2 frames, or when it is the last main-track shot and the timeline gets at most 0.5 s shorter.
- A voice, sound or music `out` up to 0.5 s past the file's end is dropped (it plays to the end).
- On the save that creates a project, with `fps` given, a time between frames moves to that frame (shot times only when every shot keeps its length in frames). Saves that update a project, or leave out `fps`, keep times as written.

Not fitted: a caption, sound or overlay whose end is less than one frame after its start is refused. The result lists the fitted values in `times_adjusted` (`path`, `from`, `to`, `why`; at most 20, fitted slips before frame rewrites) with a warning, and the totals in `times_adjusted_count` and `times_adjusted_grid`. Copy them into your spec for the next save; when the count is larger than the list, read the saved spec instead (`editor_project_get` with `include_spec: true`). A slip past these limits is still refused, with `hint` saying what to set that time to. `fix: false` fits nothing: slips are refused and times between frames stay as written.

Example arguments for `editor_save`:

```json
{
  "name": "Knit cardigan reel",
  "key": "out/cardigan_reel.mp4",
  "idempotency_key": "cardigan-reel-3",
  "media": { "src1": "<first_clip>", "src2": "<second_clip>", "vo": { "file_id": "<voice_file>", "role": "voice" }, "bgm": "<music_file>", "logo": "<logo_upload_id>" },
  "fonts": [{ "family": "Brand Sans", "file_id": "<font_upload_id>", "weight": 800 }],
  "reference": "<final_video>",
  "canvas": { "width": 1080, "height": 1920 },
  "background": { "type": "blur", "blur": 30 },
  "spec": {
    "shots": [
      { "id": "S1", "media": "src1", "in": "1.2s", "out": "2.4s", "zoom": [1, 1.06], "adjust": { "contrast": 12, "saturation": 8 } },
      { "id": "S2", "media": "src2", "in": 0, "out": "3s", "speed": 0.8, "transition": "dissolve", "muted": true }
    ],
    "style": { "fontFamily": "Brand Sans", "fontWeight": 800, "fontSize": 5.5, "color": "#FFFFFF", "stroke": { "color": "#000000", "width": 8 } },
    "captions": [{ "id": "C1", "at": 0, "to": "2s", "text": "What to wear\n*every* morning?", "position": "upper", "animation": { "in": "pop", "out": "fade" } }],
    "audio": [{ "id": "VO1", "media": "vo", "at": 0.15, "eq": "voice" }],
    "bgm": { "media": "bgm", "volume_db": -9, "duck_under_vo_db": -7, "fade_out": 1 },
    "overlays": [{ "id": "O1", "media": "logo", "at": 0, "to": "4.2s", "x": 60, "y": 60, "width": 220, "name": "logo" }],
    "master": { "normalize": -14 }
  }
}
```

Give every item a stable `id` (`S1`, `C1`, `VO1`, `O1`): the editor names its elements `[S1] …`, and later saves match by id.

### Made with ffmpeg: send the commands, not a spec

If you made or edited the video with ffmpeg, don't translate it into a spec by hand: put the commands you actually ran, in order, in `ffmpeg.commands` (every step, including the ones that made intermediate files) and leave `spec` out. Upload the source files, font files (`.ttf`/`.otf`) and the final output first, and map each path exactly as written in the commands to its `media` key in `ffmpeg.inputs` (`{"in.mp4": "src", "fonts/NotoSansKR-Bold.ttf": "font1", "out.mp4": "final"}`). Concat lists, `textfile=` and `.srt`/`.ass` files you did not write in the commands themselves go in `ffmpeg.texts` (`{path: content}`). shuut turns the commands into separate editable captions (with their font files), clips, logos, the blurred or colored background, transitions and ducked music; the final output becomes the reference and `key`. Filters it cannot convert come back in `unconverted` (they stay only in the reference video); mention them if the user will edit there. Image sequences (`frames/%04d.png`, `-pattern_type glob`) are refused: render them to a video file, upload it and use that in the commands.

### From ffmpeg to the spec (by hand)

Times are seconds or `"1.2s"`, `"36f"`, `"00:00:01:06"`, snapped to frames.

**Cuts** (`trim`, `concat`, `setpts`) → one `shots` item per cut: `in`/`out` = source range, `speed` = 1/setpts factor (pitch is kept; `keep_pitch: false` lets it shift), `muted: true` or `volume` (dB) for the clip's own sound. Shots follow each other on the main track without gaps (`at` to place one later; never overlapping).

**Transitions** (`xfade`) → the later shot's `transition`: a name or `{ "type": "…", "duration": 0.5 }` (0.1-3 s). Common names: `dissolve` (xfade fade), `fade-black`, `fade-white`, `wipe-left`/`wipe-up`/`wipe-down`, `slide-left`/`slide-right`/`slide-up`/`slide-down`, `swipe-left`…, `zoom-in`, `zoom-out`, `circle-close`, `clock-wipe`, `mosaic`, `blur`, `push`, `whip-pan`.

**Fit** (`scale`, `pad`, `crop`, `transpose`):

| ffmpeg | spec |
|---|---|
| scale + pad letterbox | nothing (default fit) |
| pad color | `background {"type":"color","color":"#ffffff"}` |
| blurred 9:16 background (split + boxblur + overlay) | `background {"type":"blur","blur":30}` — don't add a blurred copy as a shot or overlay |
| blurred fill on some scenes only | that `background` blur, and no `zoom` only on the shots that should fit (each gets its own blurred copy under it; a shot covering the canvas hides it) |
| cover (scale increase + crop) | `zoom = max(cw/sw, ch/sh) / min(cw/sw, ch/sh)` (16:9 source in 9:16 = 3.1605) |
| off-center crop after cover | that `zoom` + `pan {x, y}` (canvas px, center 0) |
| `crop=w:h:x:y` | `crop {left: x/W, top: y/H, right: 1-(x+w)/W, bottom: 1-(y+h)/H}` or `{aspect: w/h}` |
| `transpose=1` / `transpose=2` | `rotation: 90` / `-90` |

**Look** — keep the source and pass the values: `adjust` (`exposure`, `brightness`, `contrast`, `saturation`, `vibrance`, `temperature`, `tint`, `highlights`, `shadows`, `sharpen`, `fade`, `vignette`, `grain` …; `eq=contrast=1.3:saturation=1.5` → 30, 50; eq brightness: section 8), `filter` (preset id) or `lut {cube: "<.cube text>"}`, `effects [{type, params}]`, `mask`, `blend`, `flip`, `reverse`, `freeze`, `keyframes {"opacity": [{"t":0,"v":0},{"t":"0.5s","v":1}]}`.

**Text** (`drawtext`, ASS/SRT) → `captions` `{at, to, text, style, position}`.
- `fontSize` is in editor units: `px × 90 ÷ canvas height` (1080×1920: px ÷ 21.3). Captions are usually 2.5-6.5, titles up to ~15.
- `position`: `top`, `upper`, `middle`, `lower`, `bottom` or `{x, y}` in canvas px with **the center at 0**.
- Style keys: `fontFamily`, `fontSize`, `color`, `fontWeight` (1-1000), `fontStyle`, `textAlign`, `letterSpacing`, `lineHeight`, `wrapWidth` (0-60 font sizes; `false` none), `stroke {color, width}`, `background {color, cornerRadius, paddingX, paddingY, …}` (the box, pill or button behind text), `shadow {color, blur, offsetX, offsetY}`. Put shared style in `spec.style` once. Turning text: section 8.
- `drawtext fontfile=` → upload that file and pass it in `fonts` (section 3).
- `*word*` in `text` highlights that word; `emphasis {color, scale}` sets its look (`scale` 100-150 %). With `emphasis {words}`, `{marks}` or `false` the stars stay as text. `animation {in, out}` moves the whole caption; `text_animation {in: "typewriter"}` moves it letter by letter (`count-up` for numbers).
- Short-form looks: `style: "hormozi"` (or `bold-pop`, `pill`, `one-word`, `clean`, `mrbeast`) with `karaoke {words}` from the transcript; the style fills in the highlight mode, color and pop `karaoke` leaves out. Karaoke mode `reveal` hides the words not said yet and colors the one being said. More looks: section 3, Text.
- An SRT/ASS file is not accepted as a file: turn each cue into a caption item (text and times; style in `spec.style`).

**Sound** (`amix`, `adelay`, `sidechaincompress`, `loudnorm`):
- Voice → `audio` (`at`, `in`, `out`, `volume_db: -3`, `fade_in: 0.2`, `fade_out: 0.5`, `eq`, `duck_trigger: true`). Music → `bgm` with `duck_under_vo_db: -12` (sidechain ducking, usually −10…−14). Sound effects → `sfx` (`sound`: a built-in name or a public https URL, or `media`: an uploaded file's key).
- `sfx[].duration` cuts a sound to that length (from its start; it never stretches, longer than the sound fails). A profanity bleep: mute that word's span in the shot and add `{"sound": "bleep", "at": 12.34, "duration": 0.42}` (`bleep` is a 2 s 1 kHz tone).
- `amix` without `normalize=0` divides by N: add `−20·log10(N)` dB to each, or use `master {normalize: -14}` (one fixed gain, not loudnorm).
- `atempo` → the audio item's `speed`. There is no reverse: bake `areverse` into that stem file.
- To use a video's sound only, put the video's key in `audio[].media`.

**Overlays** (`overlay`, PNG, alpha WebM) → `overlays` `{media, at, to, x, y, width, height, anchor, opacity, rotation, z, loop, muted, animation}`. `x`/`y` are canvas px from **the top-left** (`anchor: "center"` to place by the middle). An overlay video shown with `enable='between(t,A,B)'` and no setpts starts at its own second A: pass `in: A`. Overlay video sound is off unless `muted: false`.
- `crop` takes the same keys as a shot's `crop`; then `x`, `y`, `width`, `height` place the cropped part, stretched to that box: keep `width`/`height` equal to the cropped part's own ratio or faces stretch. A facecam strip from the same 1920x1080 video on top (the crop keeps 576x389 px, the box 1080x730, both about 1.48:1): `{"media": "src1", "in": 2, "at": 0, "to": 6, "crop": {"left": 0.02, "top": 0.62, "right": 0.68, "bottom": 0.02}, "x": 0, "y": 0, "width": 1080, "height": 730}`.
- A built-in sticker instead of a file: `sticker` (an editor sticker id, e.g. `"emoji:face-with-tears-of-joy"`, `"emoji:fire"`) in place of `media`, with only `at`, `to`/`duration`, `x`, `y`, `width`, `height`, `anchor`, `opacity`, `rotation`, `z`, `animation`, `name`, `group`: `{"sticker": "emoji:face-with-tears-of-joy", "at": 3.1, "to": 4.3, "x": 760, "y": 300, "width": 220, "animation": {"in": "pop", "out": "fade-out"}}`. An unknown id fails with the closest ids.

**Text already burned into a source** (a watermark, an old caption): crop it out (`crop`), cover it with a blurred copy (`overlays` item of the same clip with `effects [{"type":"blur"}]` and a `mask` over the text), or put a new caption with a `background` box over it. Erase (edit-video skill, paid) only short spans of the user's own footage, never another's watermark.

## 5. Change a saved project

**Every time you save the same video again, start from your own previous spec, change only what changed and send the whole spec.** An item you leave out is deleted. For a small change send only that with `spec_patch` (step 2).

For direct timeline edits (shorten one shot, restyle captions, cut silences, change color, speed or transitions), check tool availability as in edit-project first. Without the plan tools (ChatGPT, for example), a change `spec_patch` can express (fields of an item by id; adding or removing captions, overlays, stickers, sound effects or voice; inserting a shot) is still made with `editor_save` `spec_patch` on that project: it is not a rebuild. For anything else give the project's `open_url` for web editing; never resave the whole spec as a workaround. With the plan tools use `editor_state` once, then one `editor_run` plan, applied live in the user's open editor tab when there is one. After such plans, start your next `editor_save` from the current spec (`editor_project_get` with `include_spec: true`), not from your older copy: an older spec would replace what the plans changed.

1. Keep the `spec` you sent last time. If you no longer have it, `editor_project_get {project_id, include_spec: true}` returns `revision`, `spec` (with the user's editor changes), `media_keys` and `fonts`. Long caption lists come in pages (`spec.captions_page`): while `next_offset` is set, call again with `captions_offset: next_offset` and append each page's `spec.captions`, then remove `captions_page` (a spec with it is refused: one page alone would delete the other captions). `spec_too_large`: rebuild from your own copy, or have the user edit at `open_url`. `detail: "outline"` gives one line per item (id, kind, times, text start), `items: [ids]` whole items, `range {start, end}` the items in that window — parts only: never save a spec rebuilt from them.
2. Call `editor_save {project_id, key, spec, media?, idempotency_key}` with that full spec, changed where needed, or `editor_save {project_id, spec_patch, idempotency_key}` with `spec_patch` = `set` (items `{id, text: "…"}`), `remove` (ids like "C3"), `add` (new items by list, like captions) and `insert` (`[{at, shot, ripple: true}]`: one shot into the main track at `at` seconds, on the frame grid; every later shot, caption, overlay, sound effect and voice, and music that starts at `at` or later, moves later by its length. Across `at`: a shot, a voice and a video overlay (not `loop`) are split around the new shot; a caption, text, picture, sticker or looping overlay is shown longer; music keeps its start and runs longer; a sound effect, and a sound whose end is not written, stay in place (the result notes name what changed: move or end an item if it should not cover the new shot); every `at` in one patch is a time before the inserts and all inserts share one `ripple`; the new shot is muted unless you give it `muted: false`), applied by id to the current spec (with the user's edits; `set` changes only the fields given, a partial `style` too). An unknown id error means that item is gone (the user deleted it; `ids` lists the current ones); items the user added in the editor cannot be removed (ask the user). `spec_stale`: the user's last editor save has not reached the server yet. Keys from `media_keys` and saved `fonts` still work; pass only new files. `base_revision` is optional.
3. The user's hand edits are kept: the editor applies only the fields you changed, so fields the user changed stay. An item the user deleted stays deleted unless you changed it. An item you removed from your spec is deleted even if the user edited it (`changes.removed_user_edited` names those); an item the user added stays even if you leave it out (`changes.kept_user_added`). `user_changes` (save result and `include_spec`) lists what the user changed in the editor since your last opened save; `null` means not known yet. How the editor writes your spec back when it builds or server-renders it is not a user change: values rounded to its steps, defaults it leaves out, `wrapWidth: false` read as `0`, `700` read as `"bold"`, a shared caption style moved up to `spec.style`.
4. `stale` (409) only comes with `base_revision`: the project changed after it. Nothing was overwritten. Read it again and resend.
5. Without `project_id`, send every file the spec uses again (keys from earlier saves are only kept with `project_id`).

## 6. Export (MP4, WebM, GIF, M4A, WAV)

- `editor_export {project_id, idempotency_key}` renders the project's current revision on the server into a user file (`export.file_id`, signed `export.url`). If `done` is false, call `editor_task_wait {task_id}`. Each call waits at most 35-40 s; if a call is cut off before it answers, call `editor_export` again with the same `idempotency_key`: it returns the same task (a new key starts a second export, refused as busy).
- `format`: mp4 (default; H.264 + AAC, captions burned in), webm (VP9 + Opus; `transparent: true` drops the background), gif (silent loop; 480 px long side and 10 fps by default) or m4a / wav (sound only). Also srt / vtt (a caption file) and fcpxml / otio / edl (the cut for another editing app: Final Cut Pro, OpenTimelineIO, CMX3600): built at once from the edit, no render, free; small files come back as `export.content`.
- `range {start, end}`: seconds on the timeline, to export only that part.
- `fps`: omit for the project fps (gif 10, at most 30).
- A lower `height` or `quality` does not make it faster, but keeps a long export under the file limit (100 MB video, 20 MB GIF or sound); to fit the time limit use `range` or a lower `fps`. `height` is the output's vertical size in px, not the '1080p' short side: 480, 720, 1080, 1280, 1440, 1920, 2160, 2560 or 3840; a height at or above the project's gives the project size (no upscaling). On a 9:16 project 720p is `height: 1280` (720×1280) and 1080p is 1920 or no `height`; `height: 1080` gives 608×1080 and a warning.
- Without `loudness` the mix keeps its level: true peaks over -1.6 dBTP are held by a limiter around those peaks, not by turning the whole mix down (`true_peak_dbtp` then reads about -1.7); past 6 dB of limiting, only the rest lowers the whole mix. Set `loudness` (-14, -16 or -23 LUFS) only to bring the mix to a platform level.
- A source with little speech or music (room tone): leave out `loudness` and `master.normalize`, which raise its background noise too; lower the shot's `volume` or put a `bgm` under it.
- The server renders every frame at the project size without a GPU: one export is at most about 38 s of 1080×1920 at 30 fps, and about 115 s at 10 fps with `height` 720 (at full size and high quality the file limit comes first, near 84 s). A longer one is refused with the length that fits. For a longer MP4, call `editor_export` with `segmented: true` and call it again with the same arguments until it is done (it renders in parts and joins them; `editor_export_cancel` with the same `idempotency_key` and `project_id` stops it). Otherwise shorten the `range` or lower the `fps` (for the file limit also the height or quality), or tell the user to export in the editor (it uses their device).
- Exports are free but limited per day, one at a time per user (a second export while one runs is refused as busy: wait for the first). Rendering takes about a minute for a 5 s 1080×1920 video and several minutes for 30 s (`eta_seconds`): tell the user before you start and keep calling `editor_task_wait`. Saving never needs an export.

## 7. Results

- `project_id` (keep it for the next save of this video), `revision`, `open_url`, `sources` (what became separate; `fonts.default` 1 = captions use the editor's default font), `times_adjusted` (times the server fitted, section 4: copy them into your spec), `warnings` (things the spec could not carry — tell the user only if it matters).
- The same `idempotency_key` returns the same answer (with only a new `name`, it renames); different input with the same key is refused: use a new key for a new save.
- Check: `dry_run: true` saves nothing and returns `would` (create, update, rename or unchanged) and `changes` (added, changed with fields, removed, and removed items the user had edited; long lists are cut to the first ids with counts). Results list `checks` when something may be off without blocking (gaps, captions past the end, overlaps…): fix the ones you did not mean. safe_zone_9x16 (a caption centered in the bottom 20 % of a 9:16 frame, where app buttons sit) is one of them: keep a place the user or a measured final chose and say so in one line. To look at frames, call `editor_preview`.
- `build_error` in `editor_project_get`: the user opened the project and the editor could not build it; fix that `path` (no path: check the spec against these rules; missing files: upload them again) and save again.

## 8. Copying a measured look

- **Brightness** bends the midtones (`c^exp(−0.6·b/100)` on 0–1 values); black and white never move, unlike eq `brightness`, which adds one amount everywhere. Clean 64 / 128 / 192 become:

| `brightness` | −100 | −50 | −25 | −10 | 10 | 25 | 50 | 100 |
|---|---|---|---|---|---|---|---|---|
| 64 / 128 / 192 → | 21 / 73 / 152 | 39 / 101 / 174 | 51 / 114 / 183 | 59 / 123 / 189 | 69 / 133 / 195 | 78 / 141 / 200 | 92 / 153 / 207 | 119 / 175 / 218 |

- **A tone known as numbers** (eq brightness, a measured grade): put the outputs o64, o128 and o192 at 64, 128 and 192 as 0–1 points in the `adjust` key `curve.luma`, or `curve.red`, `curve.green` and `curve.blue` for a tint (a grade's channels within a few levels: their mean as `curve.luma`), never both: the luma curve runs first and the channel curves on its result. Leave `brightness` and `contrast` at 0 (the points hold them). eq `brightness=0.05` (+12.75 everywhere): `{"curve.luma": [[0.251, 0.301], [0.502, 0.552], [0.753, 0.803]]}`. The editor draws a smooth curve exactly through the points, on display values after the sliders, and pins 0 → 0 and 1 → 1, so above 192 it bends toward 1 (a rebuild came out 3–8 levels dark there): add a fourth point that keeps the 128→192 slope, [0.878, min(1, (o192 + (o192 − o128) ÷ 2) ÷ 255)].
- **Saturation** scales each color's distance from its gray by 1 + `saturation` ÷ 100, before the curves. A pair's grade saturation_after_curves (newer measurements) is that factor, fitted together with the channel curves: keep the grade's curves and set `saturation` to 100 × (saturation_after_curves − 1) (0.841 → −16); null means a nearly gray clean, so leave 0. grade saturation is the final's mean Lab chroma over the clean's, and a curve moves that chroma too: a darker level reads more chroma for the same spread, and a steeper curve widens the spread by its slope. An older measurement has only that ratio: set `saturation` to (ratio ÷ k − 1) × 100, k the curves' own chroma, on real clips about the mean at 64, 128 and 192 of slope × (in ÷ out)^0.27, slope = (next out − previous out) ÷ (next in − previous in) through [0, 0] and the fourth point (in 224). Curves 47 / 111 / 188 give k 1.10, so ratio 0.917 is −17, not −8 (a rebuild at −8 measured 0.918 again; that pair's saturation_after_curves reads 0.841). k is a first guess, about 2 % off and up to 10 %: measure your export as a pair with the final and correct it.
- **White flash over a span**: brightness never reaches white. Set `background {"type":"color","color":"#ffffff"}` and fade the shot out: `keyframes {"opacity": [{"t": 0, "v": 1, "interp": "hold"}, {"t": 2.3, "v": 0, "interp": "hold"}, {"t": 3.1, "v": 1}]}` (shot seconds) shows white from 2.3 to 3.1 s, only where every shot fills the canvas (bars would turn white too). On a cut, the later shot's `transition` "fade-white" passes through white. With `editor_run`: `element_add_shape {shape, start, duration, width, height, fill, opacity}` (a white canvas-size rectangle), faded with `keyframe_add`. Key a measured flash's pair_flash keys each as given; never add ramps or smooth them. keys_from says where a flash's keys and peak came from: "frames" = re-measured at the final's own frames (the light's opacity that keeps each frame's brightness; a frame read more than 0.05 off the straight line between keys becomes a key, 8 keys at most, so where the cap ran out it can stray further), "grid" = the pair grid's median light share, left as is when the re-measure ran out of time or could not measure — coarser, so a steep step between two of its keys can read as a cut: keep the keys but never steepen them. No keys_from (measurements before reverseproc-2026.12.18.11) = unknown: in .10 most flashes are "frames", some may be "grid" (a flash past the measurement's time budget or with no frame read); before .10 all are "grid".
- **Still frame**: a shot with `freeze: true`, `in` (the frame) and `duration` (the hold), no `out`, `speed` or `reverse`; video shots only, silent. In an `editor_style_apply` plan, a cut's `hold`.
- **Stepped punch-in inside one shot**: keep one shot and key its `zoom` (1 = fit) with `ease` "linear": `"zoom": [{"t": 0, "v": 1}, {"t": 1.1, "v": 1}, {"t": 1.3, "v": 1.15}, {"t": 2.0, "v": 1.15}, {"t": 2.2, "v": 1.3}]` steps up over 0.2 s (6 frames at 30 fps) and holds between steps. "ease-out" puts most of the step in its first frame, and a shot split at each step or keys one frame apart jump in one frame: all three read as a cut (a measured rebuild got 12 extra cuts from ease-out steps). Jump only where the final cuts.
- **Measured zoom keys** (a pair_time row's zoom_keys, a new key each time the zoom moves about 2 %): [t, zoom, cx, cy], from final second t the clean shows that many times larger with its point (cx, cy) (shares of the clean's width and height) at the frame's center, until the next key. Key the shot's `zoom` at each time and `pan` {x: (0.5 − cx) × W × zoom, y: (0.5 − cy) × H × zoom}, W × H the clean's fitted size at zoom 1: the canvas when the clean has its aspect, else smaller on one side (the pair measurement stretched it over the final: check the frames). The editor moves straight from key to key (`ease` "linear"), so close keys are a push. A step of 8 % or more needs about 0.2 s: key the held value at the jump and the new one 0.2 s later when the next key is at least 0.2 s away (one exactly 0.2 s away ends that ramp), else the held value 0.2 s before the key, or at the key before if nearer. A ramp cut short by the next key jumps in a frame or two (a rebuild got 4 extra cuts from keys 0.07 s apart, and one from a next key exactly 0.2 s away). Split the shot, and jump, only at a cut the final has, at the cut's time in cuts, not at the key beside it (keys sit on the pair's grid, a frame or two off; a rebuild split at the key and got an extra cut).
- **Selection box**: text animations ("select-sweep", "typewriter" …) go in a caption's `text_animation`, never `animation` (that moves the whole caption with its box). A box that clears after its sweep while the words stay is `text_animation {in: "select-sweep-release"}` with `in_duration` the sweep time (about 0.8 s).
- **Turned text**: a caption has no `rotation` (and no `style.rotation`); `keyframes {"transform.rotate": [{"t": 0, "v": 90}]}` turns it 90° clockwise for its whole time (one key holds). Letters stacked one per line are the text preset "vertical-stack", for wide letters (Hangul, Hanzi): its line is one unit wide, so narrow Latin letters and digits can share a line. Latin text reads downward as one line turned with that key.
- **Measured text motion** (a text row): growing true was typed in: the caption's `text_animation {"in": "typewriter"}` with `in_duration` until the line is whole (in a recipe, type entry "typewriter"). spread true (entry "spread") appeared with its letters spreading apart, at its at: `text_animation {"in": "spread-in"}`. A box spreading behind the words (pair_overlay entry wipe, its plate `to` when the box clears): Selection box above. style.rotation (degrees clockwise: 90 or −90 a line turned sideways, a few degrees tilted text): Turned text above with that value; its cap_px and font were measured on the upright letters. style.stacked true (upright letters one per line): "vertical-stack", not turned.
- **Measured text ink** (a pair's text rows): a see-through fill is `style.color` as rgba with the alpha from the pair_overlay row's ink.opacity over the same box (opaque captions read 0.96–1.0), else the text row's style.opacity (the final alone; newer measurements read giant faint titles too), the measured color being the unblended one; on outlined letters ink.color can be the outline's. A row's style is its key frame's (most sampled frames agree; the first frame or a transition can read the outline's color as the fill), so an outline with a pale core and a glow is right as measured. An older measurement can give a see-through fill a false outline 11–68 px wide: add a stroke only where the frame shows one. ink null is not measured (thin letters, two layers mixed, a plain background behind, outline-only letters; a plated layer uses plate.color and plate.opacity): look at the final's frame, and for letters showing the picture through them use "hook-hollow-outline".
- **Measured text rows**: newer measurements join a sideways line read in upper and lower pieces into one row with style.rotation 90 or −90 as measured (−90 reads upward), fold fragments at a title's time and place into its row, and box each line's band of letters in `lines`. An older one can leave a tall narrow box without rotation (a turned line), fragment rows at one time and place (one title), and a `lines` box that takes in a touching plate of the letters' color or a neighbor line's letters (103 high where the band reads 83 and the letters about 70). Text faint against a plain background (opacity about 0.3) gets no row, or one giant letter in an older measurement: read it from the final's frames and copy it as see-through text. A title row can miss a line set as one very large syllable or word (a giant first word above a two-line title): look at the frame around the row's box and add a missing line from the frame. cap_px by face and by pieces are not one height, so equal numbers can be unequal letters: compare `lines` heights (a rebuild's 34.3 by face matched the final's 34.3 by pieces, letters 33 and 46 high; lines 35 and 48 were right).
- **Measured text after a face change** (creator-style Text size): measure it again on `editor_preview`, not a render. A preview draws each frame with the export's renderer and fonts at the project size and only scales it down (a font that does not load stops both, never a fallback), so letter heights, line widths and the frame's sides read as in the export, to a tile pixel. Ask `height` 720, `base_revision` the revision you saved (an open editor tab draws its own tiles, 0.75 × that height wide: 304 px high on 16:9) and the changed rows' times, and set a line's band of letters ÷ the tile's height against its `lines` box height ÷ the final's height. The tile's height is `sheet.height` ÷ `sheet.rows`, smaller when the sheet passes 2576 px on its long side or still passes 1 MB at JPEG quality 0.42 (past 1 MB it first lowers quality at the same size), and 1 px is 1 ÷ (band × tile height): at 720 a band of 0.037 is 27 px, so 1 px is about 4 %, half the 8 % rule. Change a size only when 1 px is at most that half (a band of 0.037 needs a tile 676 px high), else ask fewer times (one comes back about 720 high). Color, cuts, flashes and sound still need the export measured as a pair (a preview is a JPEG still, not the video's encoding): fix text and color in one revision, then export once. A line past the frame's sides (the preview warns “off right edge”, “off left edge” or “wider than the frame”) is fixed before size: first a narrower face from the candidates; then `letterSpacing` (canvas px after each character, spaces too: the line narrows by (characters − 1) × it) down to −0.03 × the font's px (fontSize × canvas height ÷ 90), since catalog Hangul faces leave about 0.085 em between letters and 0.04 em at their closest pairs, so tighter ones touch, and never below −100 (`editor_save`'s limit); last the largest fontSize that fits (a rebuild scaled to the final's line height ran a line 2 % past the frame in its narrowest face).
