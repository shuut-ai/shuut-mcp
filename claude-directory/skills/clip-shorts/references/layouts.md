# Layouts and how to fix framing

Every short is an editor project. Fix it with `editor_save` `{project_id, spec_patch, idempotency_key}`: `spec_patch.set` takes items by `id` and changes only the fields you give. Read the current items first with `editor_project_get` `{project_id, include_spec: true}` (or `detail: "outline"` for one line per item) so you patch what is there now, including the user's own edits.

## Items in a shorts project

| id | What it is |
|---|---|
| `S1`, `S2` … | Shots of the window file (media key `src`), in output order, one after another on the main track; one per scene, per removed pause or filler word, and per bleeped word. `in`/`out` are window seconds. A shot with `muted` true is a bleeped word. With a cold open, the first shots are the teaser and the first shot after it has a flash `transition` |
| `U1`, `U2` … | Top band of a stack or split scene: the same window file, cropped, muted, placed over shot `S<n>` of the same number (a second band is `U<n>-2`) |
| `U1-fill` … | Only when a small facecam is narrowed (it is not stretched past 2.5x, so it does not fill the width): a full-width blurred copy of the same camera under `U<n>` (`z` -1, same `at`, `to`, `in`, `y` and `height`) that fills the band's sides; a second band's is `U<n>-<k>-fill`. Whenever you move, lengthen, shorten or remove a band, do the same to its `-fill`. When you change the camera's crop, give the fill the same camera box (it stays full width); when you only resize or move the camera, leave the fill as it is |
| `HOOK` | Hook title (about the first 2.8 s; with a cold-open teaser of 2 s or more it ends at the teaser's flash, about 2-3.2 s; with hook_hold, the whole short) |
| `HANDLE` | The channel handle (handle), one line all clip; change its text with set {id: "HANDLE", text} |
| `C1`, `C2` … | Spoken captions (a caption with its own `style` color is a second or third speaker) |
| `ST1`, `ST2` | Emoji stickers: `overlays` items with `sticker` (an editor sticker id) instead of `media` |
| `FX1`, `FX2` … | Built-in sound effects (`sfx` list, `sound` by name) |
| `BEEP1`, `BEEP2` … | Bleeps over muted words (`sfx` list, `sound` "bleep" cut to the word with `duration`) |

Fit scenes have no item of their own: the shot is shown whole and the project `background` blur fills the rest. A short with no fit scene (all track, stack, split or full) has a plain black `background` instead, since nothing of it shows: when a fix leaves part of the frame empty (a scene changed to fit, a zoom below filling the height), pass `background` `{"type": "blur", "blur": 30}` in the same `editor_save`, or black bars show. Each shot's `label` is its layout ("track", "stack" …); bands are named "facecam" or "top". The outline (`detail: "outline"`) gives every item's time on the short, which you need for the patches below.

## Coordinates (1080x1920 canvas)

- `pan` `{x, y}` or keys `[{t, x, y}]` (t = seconds inside the shot): canvas px, 0 = centred, y grows downward. Pan moves the picture: to bring something on the **right** of the source into view, make x **smaller** (the picture slides left).
- 16:9 source filling 9:16 height: `zoom` 3.1605. Then `pan.x = (0.5 - cx) * 3413` for a source point at fraction cx of the width (0 left, 1 right). The picture covers the canvas while |x| is at most 1166; beyond that a black edge shows.
- `crop` `{left, top, right, bottom}`: fractions of the source cut away from each side (0-0.98). A facecam at source box x, y, w, h (fractions) is `{left: x, top: y, right: 1 - x - w, bottom: 1 - y - h}`.
- Overlays `x`, `y`, `width`, `height`: canvas px from the top-left.

## The four layouts

### track (one person or one subject, cropped and followed)

Shot `zoom` fills the height, `pan` keys follow the subject. Fixes:
- Head cut at the side: move that shot's `pan` x toward the face (formula above), or set one fixed `{x, y}` for a still speaker.
- Shaky or jumpy: replace the keys with one fixed `pan` for that shot, or fewer keys.
- Two people, one cut off: change that scene to fit (in a short without fit scenes, add the blurred `background` above) or split (start the job again with `layout` "split" or "fit" for that range if many scenes need it).

### stack (facecam on top, gameplay below)

`U<n>` shows the facecam crop across the top band (18-42% of the height; a small facecam is narrower than the canvas, centred, with `U<n>-fill` blurred on its sides); `S<n>` shows the game below. Fixes:
- Facecam cut: widen the `U<n>` `crop` (smaller left/top/right/bottom) and keep its `width`/`height` ratio equal to the crop's ratio, or the face stretches.
- Facecam too big or small: change `U<n>` `height` (and `width` to keep the ratio), then move the `S<n>` `pan` y so the game's action sits in the band below.
- Overlay or HUD hidden under the band: move `S<n>` `pan` y down (larger y).
- Wrong box (the job picked an overlay graphic, not the camera): set `U<n>` `crop` to the real camera box from a preview frame.

### split (two people, top and bottom)

`S<n>` shows one person, `U<n>` the other in the top half. Same fixes as stack for each half. If the two are not in the scene together most of the time, track the speaker or use fit.

### fit (whole frame, blurred fill)

Used for screen recordings, wide shots and scenes with nobody to follow. The whole source frame is visible in the middle with a blurred copy behind it. Fixes:
- Text too small to read: a light zoom on that `S<n>` such as 1.3 with `pan` toward the text; never so much that the edges of the text area are cut.
- Captions over the frame's own text: move them into the blurred area above the frame (captions.md "Where captions go"); the blurred area below the frame is outside the safe area.

### full

The original framing without reframing (used when the aspect is 16:9). Nothing to fix except captions.

## Cold open, sound effects, stickers and bleeps

Times below are seconds on the finished short (`at`, `to`), as the outline shows them.

### Remove the cold open (`cold_open` in the short's warnings)

The teaser is the shots before the one with the flash `transition`, about 2.5 s together (in talk, one whole sentence of 1-3 s; add up their `out` − `in`: that is T). Removing them pulls every later shot T earlier, but captions, bands, stickers and sounds keep their times, so move them in the same patch: remove the teaser shots, their bands (`U<n>`, `U<n>-2` and their `-fill` items, of those shot numbers), every caption that starts before T (the teaser's last caption often runs a little past the flash: remove it too, or its time would go below 0) and any `FX`, `ST` or `BEEP` that starts before T; drop the flash; set `at` and `to` of every later `C`, `U` (every band, `-fill` too) and `ST` item, and `at` of every later `FX` and `BEEP`, T earlier (0 where that would go below 0). `HOOK` stays at 0. With T = 2.5:

```json
{ "remove": ["S1", "U1", "C1"], "set": [{ "id": "S2", "transition": null }, { "id": "U2", "at": 0, "to": 3.1 }, { "id": "C2", "at": 0.1, "to": 1.4 }, { "id": "FX1", "at": 4.2 }] }
```

(every later item, not only these four). For many shorts, or when this is too long, start the job again with `cold_open` "off": a new job, counted toward the daily job limit.

### Sound effects

- Take them all out: `{"remove": ["FX1", "FX2"]}` (every `FX` id the short has; at most three).
- Quieter: `{"set": [{"id": "FX1", "volume_db": -18}]}`. Another sound: `{"set": [{"id": "FX2", "sound": "whoosh"}]}` (built-in names such as `boom`, `impact`, `rimshot`, `swoosh`, `whoosh`, `airhorn`; an unknown name fails with the closest names).
- Add one: `{"add": {"sfx": [{"id": "FX4", "at": 6.4, "sound": "boom", "volume_db": -6}]}}`. Keep it rare: at most one per 15 s, and -12 dB or lower under speech.

### Stickers

- Take one out: `{"remove": ["ST1"]}`. Move it off a face: `{"set": [{"id": "ST1", "x": 80, "y": 290}]}` (top-left corner in canvas px; the whole sticker inside the safe area, captions.md: x from 60 to 875 minus its width, y from 288 to 1248 minus its height in a 9:16 short). The job puts stickers in a safe-area corner clear of the hook title, the captions of that moment and the face bands (the facecam band of a stack, both people of a split, the middle of a track), and leaves a sticker out when no corner is free; after you move captions or bands, keep stickers off them the same way. In a stack short a free spot is below the band and the seam captions, for example `"x": 640, "y": 1000`.
- Another emoji: `{"set": [{"id": "ST2", "sticker": "emoji:fire"}]}`. Add one: `{"add": {"overlays": [{"id": "ST3", "sticker": "emoji:hundred-points", "at": 9.2, "to": 10.4, "x": 640, "y": 290, "width": 200, "height": 200, "z": 1, "animation": {"in": "pop", "out": "fade"}}]}}` (`z` 1 keeps it above the bands, as the job's stickers are). A sticker takes only `at`, `to` or `duration`, place, size, `opacity`, `rotation`, `z`, `animation` and names; an unknown id fails with the closest ids. At most two per short.

### Bleeps

- A bleeped word that was not a swear word: unmute its shot, remove its bleep and put the word back in the caption (captions.md "Masked words"): `{"set": [{"id": "S7", "muted": null}], "remove": ["BEEP2"]}` (the bleep with the shot's time).
- Turn the censor off for the whole short: the same for every muted shot and every `BEEP`.
- A swear word the job did not bleep (or the censor was off): the shot has to be split at that word, which a patch cannot do (added shots go to the end). Read the whole spec (`editor_project_get` with `include_spec` true), replace that shot with three (before the word, the word with `muted` true, after it, with `in`/`out` split at the word's window seconds), add `{"sound": "bleep", "at": <word start on the short>, "duration": <word length>, "volume_db": -8}` to `sfx`, mask the caption word, and save the whole spec with the same `project_id`. For many words, start again with `censor` "beep".

## Many shorts with the same problem

When every short has the same fault (for example the facecam crop is wrong in all of them), starting the job again with the right `layout` is faster than patching each one, but it is a new job and counts toward the daily job limit: offer it, and patch individual shorts for one-off problems.
