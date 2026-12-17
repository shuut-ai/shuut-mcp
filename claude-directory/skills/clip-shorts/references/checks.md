# What to check, and the numbers

You check a sample with frame sheets (no sound) and, with a shell, measure MP4 files. Write down which shorts you looked at; the rest share the same builder and were not looked at.

## 1. From the job result (no preview)

`clips` gives every short's edit score, length, source times and hook; a short's `post`, `speakers` and `warnings` come from `shorts_get` with `clip` (that short's id), for the shorts you check or post.

| Check | Good | Not good |
|---|---|---|
| Edit score | read it as a rank inside this video: the best short is always put at 85-95 and the weakest at 50 or less, however close the moments were, so the spread says nothing about quality | never call a short weak or strong from its number alone |
| Length | inside the asked range (default talk 20-60 s, game 15-40 s) | far outside: mention it |
| Hook title | present on every short, from words in the video | missing or invented |
| Overlap | no two shorts cover the same seconds (source times) | overlapping times: keep the better one |
| Post text | `post` title and caption from what was said, at most 3 hashtags | a line nobody said: rewrite it from the transcript or leave it out |
| Speakers | `speakers` lists two or more ids on a podcast or interview short | one id on a two-person short, or the job warns that speakers could not be told apart: captions have one color and cuts do not follow who talks |
| `warnings` | none, or understood (table below) | a framing warning: preview that short. The job's own `warnings` (outside the clips) say which shorts failed to build or export |

### Each short's `warnings`

| Warning | What it means | What to do |
|---|---|---|
| `cold_open` | the short starts with a teaser of its biggest moment (2.5 s; in talk, one whole sentence of 1-3 s), then a flash into the short | look at the first frames; the user does not want it: `references/layouts.md` |
| `censored_<n>` | n spans were bleeped and their caption letters masked | check the masked captions; you did not hear the bleeps |
| `speech_cut_<n>` | n filler words or false starts were cut out of the talk | preview with `at` "cuts": a jump in the middle of a sentence is a bad cut |
| `short_shots_merged_<n>` | very short pieces were joined to their neighbours | nothing |
| `layout_fallback_fit` | a facecam or two-person scene had no clear bands and is shown whole (blurred fill) | preview; stack or split by hand if it matters (`references/layouts.md`) |
| `face_lost_<s>s` | the face was not found for that long | preview that stretch: the crop may miss the person |
| `no_facecam_found` | `layout` "stack" was asked, but no camera box was found, so those scenes are framed another way | preview; set the facecam crop by hand (`references/layouts.md`) or keep the whole frame |
| `facecam_box_estimated` | a camera box was found but its edges were estimated, not measured | preview the band: the face may be cut or show some game |
| `facecam_in_game_crop` | the facecam also shows inside the game part below the band | preview; move the `S<n>` `pan` so the camera is out of the game crop |
| `track_small_edge_face` | no facecam box was kept, and the crop follows a small face at the edge of the frame — often a game stream cut down to its chat and camera corner | preview; if it shows only the chat and camera corner, change those scenes to fit (keep the whole frame — `references/layouts.md` track) — starting again with `layout` "stack" finds no camera either |
| `prefer_split_unavailable` | `layout` "split" was asked, but no scene had two people to split | say so; the scenes use another layout |
| `layout_unavailable`, `layout_failed` (or `layout_failed:<code>`) | framing could not run for this short, so it is shown whole with the blurred fill | preview; track or stack by hand if it matters, or start again later |
| `facecam_upscale_<x>x`, `picture_upscale_<x>x` | the facecam or picture is enlarged x times and may look soft | preview; a smaller band or less zoom |
| `burned_captions_moved` | our captions were moved off subtitles already in the video | preview that both are readable |
| `burned_captions_off` | there was no room beside subtitles already in the video, so this short has no captions of ours | say so in the notes |
| `burned_captions_native` | the video has its own subtitles of the speech (changing lines matching what is said, not a game HUD or a fixed label) in at least a fifth of this moment's spoken frames (half for a game moment or reaction, where in-game character subtitles leave the streamer uncaptioned), so the short shows the whole frame (blurred fill) with the video's own subtitles and leaves our captions off, instead of showing two sets of captions; it does not override a layout or captions the user chose | say so in the notes; add ours only if the user asks |
| `fps_halved_for_export` | the source is 50-60 fps and this short is longer than the server export takes at that rate (about 19 s at 60 fps) but fits at half the rate, so it was made at 30, 29.97 or 25 fps | nothing, unless the user asked for 60 fps |
| `export_too_long` | even at half the frame rate this short is longer than the server export takes (about 38 s at 1080x1920), so it keeps the source rate | MP4: the user exports it from the editor at the link |
| `export_720p` | the job was started with `export`, and this short is longer than the 1080x1920 server export takes, so its MP4 is made at 720x1280 (up to about 76 s) | say the MP4 is 720p; for 1080p the user exports from the editor at the link |
| `hook_text_long` | the hook title did not fit two lines at the normal size | shorten it (`references/captions.md`) |
| `hook_caption_overlap` | the hook title and a caption share the first seconds with no room apart | move one of them |
| `handle_no_room` | every corner would cover a face, the hook, captions or burned-in subtitles, so the handle was left out | add it in the editor where it fits, or start without `hook_hold` |
| `no_words_for_captions` | nothing was said in this short | fine for a game moment; say so for talk |

## 2. In the preview sheet (`editor_preview`, at "captions", height 480)

Look at each frame for:
- **Head and facecam whole**: forehead to chin inside the frame or band; no face sliced by the edge or by the seam between bands.
- **Captions clear of mouths**: no caption over a mouth, chin or the facecam; never over the game's key action (the car, the target).
- **Safe area**: no letter within 288 px of the top, 672 px of the bottom, 60 px of the left or 205 px of the right of a 9:16 short (at height 480 the sheet is a quarter scale: 72, 168, 15 and 51 px).
- **Size**: spoken captions readable on a phone (cap height at least about 4% of the width); at most two lines and about four words (five when a lone word joins its neighbour).
- **No black bars or empty frames**: every frame filled (blurred fill counts as filled; a short without fit scenes has a black background, so a fix that leaves part of the frame empty needs the blurred `background`, `references/layouts.md`); the first frame shows the moment, not black or a fade-in.
- **Hook title**: readable in the first frames, not over a face, not colliding with the first caption.
- **Stickers**: an emoji sticker sits inside the safe area, not over a face, the facecam, the hook title or a caption (the job picks a free corner, but check it after moving captions or bands; `references/layouts.md` "Stickers").
- **Speaker colors**: on a two-person short the speakers' captions have different colors (light blue, pink or green for all but the job's main speaker), and the same person has the same color in every short of the job; a color that changes mid-sentence or follows the wrong person is worth a fix.
- **Masked words**: with the censor on, a swear word shows its first letter and stars (f*** or 씨**); a clean word masked by mistake is worth a fix.
- **Layout fits the scene**: a stack where there is a facecam, the whole screen for slides or menus that must be read, a crop that follows the person who talks.

`at` "cuts" (frames at each shot start) shows jumps between scenes; use it when a short has many shots.

## 3. MP4 files (with a shell)

If this skill folder has `scripts/shorts.mjs` (some installs do not), `node <this skill folder>/scripts/shorts.mjs check-render <file.mp4>` prints `ok`, `failed` and each check:

| Check | Target |
|---|---|
| size | 1080x1920 (`--size` for 1:1 1080x1080, 4:5 1080x1350, 16:9 1920x1080) |
| codec, pixel format | H.264, yuv420p |
| fps | the source's frame rate, 60 at most (`--fps` to require one) |
| audio | AAC (48 kHz is usual; another rate is a warning) |
| faststart | the index (`moov`) before the media data, so it plays while loading |
| loudness | -14 LUFS ±1.5 integrated |
| true peak | -1 dBTP or lower |
| first frame | not black |
| warnings only | video bitrate under 8 Mb/s at 30 fps or 12 Mb/s at 60; longer than 3 minutes |

Without the script (stream facts; loudness `I:` and `True peak`; faststart = `moov` listed before `mdat`; a `black_start:0` line = black first frame):

```sh
ffprobe -v error -show_entries stream=codec_name,width,height,pix_fmt,avg_frame_rate,sample_rate -of compact file.mp4
ffmpeg -nostats -i file.mp4 -map 0:a:0 -af ebur128=peak=true -f null - 2>&1 | grep -E "^ +(I|Peak):" | tail -2
ffprobe -v trace file.mp4 2>&1 | grep -o "type:'\(moov\|mdat\)'" | head -2
ffmpeg -nostats -t 1 -i file.mp4 -an -vf blackdetect=d=0.04:pix_th=0.10 -f null - 2>&1 | grep black_start
```

## 4. Saying what you checked

- "I looked at frames of shorts 1-3 and one stack short; the other 8 I did not look at."
- "Loudness measured at -14.2 LUFS" only when check-render ran; otherwise say the editor normalizes to -14 LUFS when it exports.
- Never say a short will get views or go viral.
