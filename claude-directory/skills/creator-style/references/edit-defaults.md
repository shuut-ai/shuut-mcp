# Edit defaults from the pair study

**Read this when** the creator has no saved style, or the style is silent on a trait (edit kind, captions, hook, color, sound, cuts, product).

What finished creator edits did where a creator's style says nothing. shuut measured nine fashion creator reels in an internal pair study: for six, the raw takes against the final (which pieces were kept, in what order and at what speed); for seven, the clean version against the final (what text, graphics, sound and color the edit added). Frames were aligned one by one, added layers found from the difference, text read with OCR, sound split into speech and music, loudness and true peak metered. Ranges run across pairs and “4 of 7” counts pairs. **Strong**: held in every pair it applies to, by a wide margin. **Medium**: two or three pairs, or a smaller margin. Rules seen in one pair only, and weak ones, are left out.

These are defaults, not targets. The creator's request and saved style come first, a measured reference beats every value here, and none of them shows what performs better. Never write them into a ledger or a saved style as if measured. The section “Where the style is silent” below is the short form; the numbered sections add the values per pair kind, the ledger IDs and the editor parts.

## Where the style is silent

The creator's request and their saved style come first, and a measured reference beats every line here. Where neither says how (no style yet, or a style without that trait), edit with these defaults from shuut's internal pair study: nine fashion creator reels whose raw takes or clean version were measured against the final. They describe what finished creator edits did, not what performs better. Use them to edit, never to fill a ledger or a saved style. Rule by rule, with editor parts: the numbered sections below; editor tool settings: the edit-project skill's craft rules.

- **No saved style.** `editor_style_apply` needs one: take the public pack closest to the edit kind below (`editing_styles_list` with `packs` true), or build the project with `editor_save`, which needs no style.
- **Edit kind**, from the source and the take (“Choose the take” in [SKILL.md](../SKILL.md)); when unsure, kind 1:
  1. Minimal spoken captions (3 of 7 pairs): the creator's speech or a narration carries it. One caption look, centered; picture and color untouched; accents on one to three lines.
  2. Cards and chips (2 of 7): claims, comparison and proof. Key-point lines instead of every word, color chips, a two-tier chip (small label over a big conclusion), a proof screen sliding in, text in the top band or upper third, music up to the voice's level.
  3. Magazine type (1 of 7): a giant translucent title, outline-only and vertical text, white plate labels, stepped punch-ins, stills, white flashes (built as in the editor-save skill, section 8), up to six texts at once. Only when the style or the request asks for bold.
  4. Music only (1 of 7): the picture is the content and nobody talks. No text; pieces reordered and cut on the beat.
- **Spoken captions**: centered (y 0.42–0.58), under the face, never over it; white with a dark outline (1.5–3 px on a 1920-high frame: stroke width about 3–4, a percent of the letter size) or a soft dark shadow; a Hangul glyph 48–78 px tall at 1920 (2.5–4 % of the height, about fontSize 2.5–4: check the ink in a preview). One line, two when long; 8–13 characters a line, 17 at most. They cut in, or pop or rise over 2–3 frames. No word-by-word karaoke (0 of 6 captioned pairs): emphasis is a phrase in color, glow or with a sticker, on one to three key lines. Timing: with the words or 0.03–0.15 s after them; only the opening line comes earlier (up to about 1 s); a caption stays 0.1–0.4 s after its words and the next replaces it with no gap; each shows 0.8–2.0 s. One spoken caption at a time, three texts at most with a title or accent; text is on screen for about 90 % of the video. A plate only behind text on a bright, busy picture or a product name (dark translucent about 70 %, grey about 76 %, white about 97 %). Captions stay pinned to the screen. They follow the speech word for word unless the style rewrites them; a rewrite never changes the meaning.
- **Hook**: text from the first frame; within 0.5 s name who it is for, a comparison or a question. The first spoken line doubles as the title (same size or a little larger), or a separate title 1.3–3.6 times the caption size sits in the upper third. A 0.4–0.5 s title card may open it: a still of the first shot (hold) or that shot shrunk to about 0.86 behind the title, then full frame. A montage opens on 0.37–0.73 s shots (2–3 cuts in 3 s); a talking opening holds 2.5–4.2 s with one cut or none.
- **Color**: leave it (6 of 7 finals within 1 % of the clean version's brightness, contrast and saturation); no per-scene grading.
- **Sound**: music under almost every edit (6 of 7; the other kept only the creator's speech), from the first frame (about 0.2 s), 6–12 LU under the voice, ducked little (0–3.5 dB); it fades over about the last 1.5 s or stops dead at the end. Keep the creator's own speech at its level (raise a quiet one); B-roll and montage takes lose their camera sound. Sound effects stay rare: in the pairs they landed on cuts and text no more often than chance; one on the title or a single impact at most. Deliver at about −14 LUFS with true peak at or below −1 dBTP: four of seven finals peaked over 0 dBTP and the platform turned them down.
- **Cuts** come between the takes and the clean version; a clean version keeps its cuts. A short clip gives its first 0.7–1.6 s and loses the tail. Drop the settling start, shaky stretches, repeated poses and the pauses between them (jump cuts in a long fixed take), and whole scenes the story needs once (keep one piece); keep the moment an action completes. A montage of several files ignores shooting order; one long source keeps its order; a later piece of a take may come first. Picture-led montages run a median shot of 0.55–1.07 s, speech-led edits 1.9–2.3 s; a long take is sped 2–3× to that length (one speed for a whole fixed-camera pose video), B-roll inserts about 2×, detail passages a little faster (about 1.4×). Flip mirror selfies so the logo reads (and push in 3–11 %), but leave a talking head as filmed; punch in 1.3–1.85× toward the subject; a 0.17–0.37 s still carries a title. Cuts are hard; a soft one lasts 1–5 frames. With own speech or line-by-line narration cut at line ends (±0.2 s); with narration laid over a montage cut for the picture; on a talking head the speech runs across the cut.
- **Product**: in a montage of about 30 s, 37–57 % of shots fill the frame with the product and no face (details, fit, hands); a talking-head edit 10 % or less. It shows from 0 s, or right after the first cut when a talking face opens.

## 1. Where the editing happens

- Shot choice, order and speed were settled in the clean version: three of five clean versions matched the final frame for frame, one differed in a single shot (replaced by a proof screen and a close-up) and one by a 0.37 s opening still. Clean → final added text, sound, title cards and proof screens.
- From a clean version: keep its cuts and add text, sound and accents. From raw takes: cut first (section 8), then dress.
- Finals often used takes the creator did not hand over (49–96 % of the final in four pairs). Before concluding that a shot was invented or a take is missing, ask for every take.

## 2. Edit kinds

| Kind | Pairs | Text | Layers | Sound | Picture |
|---|---|---|---|---|---|
| Minimal spoken captions | 3 of 7 | one look: white with a dark outline or soft shadow, centered, with the speech | accents on 1–3 lines (glow, color, a sparkle sticker), a plate on a busy background | music 6–8 LU under the voice, or none | untouched |
| Cards and chips | 2 of 7 | key points instead of every word, top band or upper third | color chips, two-tier chips, a proof screen sliding in, a cursor selecting text, a brand end card | music close to the voice: 6 LU under it, or level | one darkened midtones and lowered saturation |
| Magazine type | 1 of 7 | giant translucent title, outline-only text, vertical text, white plate labels; up to six texts at once | stepped punch-ins (+5–30 % every 2–10 frames, up to 1.85×), stills, round vignette, white flashes, the background blurred under the opening title | music 12.5 LU under the voice | |
| Music only | 1 of 7 | none | none | music only, in at about 1.3 s, stops dead | a later piece moved forward; 4 of 7 cuts on the beat (chance 0.23) |

Choose from the take (“Choose the take” in [SKILL.md](../SKILL.md)): own speech or a narration carrying the content → minimal; claims, comparison, a ranking or proof → cards and chips; a mood piece the creator wants bold → magazine; the picture alone → music only. When unsure, minimal.

## 3. Spoken captions

| ID | Value in the pairs | Default |
|---|---|---|
| CAP03 band | middle in 5 of 6 (y 0.49–0.58); top band (y 0.18) once, in the cards kind | center, y 0.42–0.58 |
| CAP32 faces | 0 in 5 of 6 (0.09 in the magazine kind) | under the face, 0–0.24 of the height below it |
| CAP20 size | Hangul glyph 48–78 px on a 1920-high frame (median per pair) | 2.5–4 % of the height; fontSize about 2.5–4, checked against the ink in a preview |
| CAP05, CAP06 | one line mostly, two when long; 8–13 characters a line in the minimal kind (5–11 in the others), 90th percentile 11–17 | one line, 8–13, 17 at most |
| CAP21–CAP23 | white fill; dark outline about 2.2–2.7 px where it was thick enough to measure, or a soft grey shadow | white, dark outline 1.5–3 px (stroke width about 3–4: a percent of the letter size) |
| CAP24 plate | only on a bright, busy picture or a product name: dark translucent rounded (0.71), grey (0.76); white square labels (0.96–0.99) in the magazine kind | none |
| CAP16 entry | a cut for 14 of 22, 24 of 33 and 8 of 11 captions; otherwise pop, rise or slide over 2–3 frames | a cut |
| CAP09 lag (caption start minus word start) | captions start 0.03, 0.06 and 0.15 s after their words, once 0.02 s before (CAP09 +0.03, +0.06, +0.15, −0.02); 0.41 and 0.89 s after in the cards kind (few matches) | with the words or up to 0.15 s after (lead 0 to −0.15) |
| Opening line | the only line ahead of its speech, by 0.9–1.1 s | may lead by up to about 1 s |
| Tail after the words | 0.03–0.37 s (0.85 in the cards kind) | 0.1–0.4 s |
| Gap to the next caption | 0.02–0.17 s (1.13 in the cards kind) | none |
| CAP07 dwell | 0.8–2.0 s; 2.4–10 captions per 10 s | 0.8–2.0 s |
| TXT10 most text at once | one spoken caption; 3 with a title or accent (6 in the magazine kind) | one caption, 3 texts |
| Text coverage | 0.90–1.00 of the video in five of six (0.72 once) | about 90 % |
| CAP11 word highlight | none in 6 of 6 | off |
| Emphasis | the end of a sentence in color, a whole line in a glow (pink, purple, yellow), or size | a phrase on 1–3 key lines |
| CPN13 pinned | every caption pinned to the screen | pinned |
| CAP10 wording | two pairs copied the speech; one rewrote it in a casual online tone; the cards kind wrote key points; one dropped most word spaces | the speech, unless the style rewrites it; never change a meaning |

Words stacked in place one by one happened once, in a creator's own finished reel: a style trait, not a default.

Editor parts (names from the editor catalog; find more with `editing_style_catalog` category text_preset and a purpose word such as 말 자막, 반투명 판, 제품명, 라벨):

- Text preset "talk-center-outline": white with a black outline, about 68 px, no entry; an `editor_save` caption's style, or `text_apply_preset` in an `editor_run` plan. Keep it centered with the caption's position.
- The spec caption style "clean" for a soft shadow instead of an outline.
- Plates: "plate-dark-round" (white text on a dark translucent rounded plate, busy background), "plate-gray-name" (black text on a light grey translucent square plate, a product name), "label-white-plate" (black text on a white square label).
- Glow emphasis: "review-pink-glow" (change its color for yellow).
- Captions made in the editor: `captions_apply_style` with style "talk-middle-outline" (the same look: centered, three words at a time, a 0.1 s pop-in, no word highlight).

## 4. Headline and hook

- HOK06, TXT03: text from 0.00–0.13 s in all six captioned pairs.
- HOK09: within 0.5 s the text names who it is for, a comparison or a question (5 of 5 with a hook line).
- Two forms. The first spoken question doubles as the title, the same size as the captions or up to 1.8 times it (three pairs). Or a separate title, 1.3–3.6 times the caption size: in the upper third (y about 0.26), top-left with a subtitle under it, or over the person at about 60 % opacity with the background blurred for its first 0.7 s (three pairs).
- H1 (strong): the opening shot comes from the start of its take, after the setup is trimmed.
- H2 (medium): the opening shot is the one showing whom the hook names, not the earliest file.
- H3 (medium): a 0.37–0.5 s title card: a still with the title, or the shot shrunk to about 0.86 (tilted about 1°) behind the title, then the same shot full frame.
- H5 (strong): montage openings use 0.37–0.73 s first shots and 2–3 cuts in the first 3 s; talking openings hold 2.5–4.2 s with one cut or none.
- Parts: text presets "hook-giant-ghost" (giant translucent title; blur the background with an effect) and "hook-hollow-outline" (outline only).

## 5. Components

| Component | Pairs | How it was used | Editor part |
|---|---|---|---|
| Translucent plate | 2 | white text on a dark rounded plate over a busy bright picture; black text on a light grey square plate for a product name | "plate-dark-round", "plate-gray-name" |
| White plate label | 1 (6+ times) | square, opacity 0.96–0.99 | "label-white-plate" |
| Color chip, two-tier chip | 2 | a small label over a big conclusion | presets "chip-lime", "chip-black-lime"; `card_add` kind "chip" (name the label, body the conclusion, accent its color) |
| Proof screen | 1 | a screenshot slides in from the right over 9 frames (0.3 s) | `card_add` kind "evidence" with imageMediaId |
| Vertical text | 2 | one letter per line | "vertical-stack" for wide letters (Hangul); narrow Latin letters and digits can share a line there, so turn Latin text as one line (keyframes transform.rotate, editor-save section 9) |
| Giant translucent title | 1 (5 times) | glyph 200–330 px, about 60 % opacity | "hook-giant-ghost" |
| Outline-only text | 1 | | "hook-hollow-outline" |
| Glow and sparkle | 2 | key lines only | "review-pink-glow", stickers "deco:sparkles" |
| Seasonal sticker | 1 | in the frames of the line that names it | `card_add` kind "scatter" with sticker "emoji:maple-leaf" (count 1–24, default 10; width = the spread) |
| Cursor selecting text | 1 | a blue highlight spreads left to right | `card_add` kind "select" with body (the selected words); the card carries its own blue sweep ("select-sweep") and cursor sticker, so pass neither (sticker is for scatter cards only); `release` true when the box clears once the sweep ends and the words stay. The sweep is the card's entrance, 0.1 s a letter within 0.4–1.5 s (about 0.8 s in the pairs), so `to` leaves room for it |
| Emoji | 3 | at a sentence's end | emoji stickers |
| End card | 2 | the last 2–3 s | `text_add_end_card` layout "logo" |
| CTA line | 3 | the last 2–4 s, the same words as the speech | caption role cta |

No component carried its own sound (CPN17).

## 6. Color

- COL01–COL05: unchanged in 6 of 7 finals (ΔL within 0.27, contrast 1.00, saturation 0.99–1.01, curves straight). One darkened the midtones (ΔL −5.4; 64/128/192 → 49/113/189) and lowered saturation to 0.89, measured against a low-resolution clean copy, so uncertain.
- No per-scene grading (spread under 0.06). Punch-ins, stills, vignette, flashes and blur appeared only in the magazine kind.

## 7. Sound

| ID | Value in the pairs |
|---|---|
| BGM01 music | 6 of 7; the exception kept only the creator's speech |
| BGM05 start | about 0.2 s in five; 1.3 s in the music-only edit; one started loud for its first second, one quiet for two |
| BGM06 end | a fade over about the last 1.5 s (3–8 dB/s) in three, a dead stop in two, a lift in the last 0.6 s once |
| BGM08 speech − music | 6.0–12.5 LU; about 0 in one cards-kind edit |
| BGM07 ducking | 0–3.5 dB; 13.4 dB in a creator's own finished reel |
| BGM03 tempo | 83–130 BPM |
| VOX kept speech | kept at its level in two (−0.1 to 0.0 dB, correlation 0.97); raised 6.4 dB once (its clean was −23 LUFS); narration added over two silent clean versions |
| Final loudness | −9.0 to −17.9 LUFS; true peak −2.4 to +4.3 dBTP, over 0 in 4 of 7; posted copies normalized to −14.2 LUFS and −0.7 dBTP |
| SFX02, SFX03 | onsets near a text entry or a cut (−80 to +120 ms) 0.07–0.36 against chance about 0.20: no habit; single candidates were a short click with the first caption and cut, a bright sound under an opening title, one low thump |
| BGM10, CUT14 | cuts and text entries off the beat (chance level), except the music-only edit |
| A-5 (strong) | the raw takes' own sound was not used (correlation 0.03–0.16) |

Defaults: music from the first frame 6–12 LU under the voice, little ducking, a fade or a dead stop at the end; the creator's speech at its level; sound effects one at most where nothing in the style asks for them; deliver at about −14 LUFS, true peak at or below −1 dBTP. In the editor: `audio_fit_song` for where the song enters, `audio_set_fade` with fadeOut about 1.5, `audio_normalize` with scope "mix"; in a spec, `master` normalize −14 (edit-project craft rules, editor-save skill).

## 8. Cuts: from takes to the clean version

| ID | Rule | Evidence | Strength |
|---|---|---|---|
| S1 | A short clip gives its first 0.7–1.6 s; the tail goes | all seven clips of one pair started within 0.8 s and used 0.67–1.57 s; 89 % of what was dropped was tails | strong in one pair, medium in another |
| S2 | Drop the setup at the start: the camera settling, standing before the pose | 0.77–5.23 s dropped across four pairs | strong |
| S3 | Drop shaky or moving-camera stretches | kept vs dropped motion 0.26–0.33 vs 0.39–0.52 px a frame | medium (no difference on a tripod) |
| S4 | In a long fixed take cut out repeated poses and the pauses between them, one of each pose (jump cuts) | six cuts 3.1–7.5 s long in one take; one pose kept of 19.7 s of walking | strong |
| S5 | Drop whole scene blocks; keep one piece of a scene the story needs once | blocks of 12.4–19.7 s dropped; two whole takes unused | strong |
| S6 | Keep the moment an action completes (a hand reaches the zipper, a pose stops) | seen on frames | medium |
| O1 | A montage of several files ignores shooting order | two pairs | strong |
| O2 | One long source keeps its order | no backtracking in 11 shots | medium |
| O3 | A later part of a take may come first | −10.9 s jump; one take used back, front, middle | medium |
| P1 | A clip gives 0.6–1.6 s; a long take is sped 2–3× to the same length | three pairs; 2.0–10.2 s takes became 0.73–4.23 s | strong |
| P2 | Speech-led edits hold longer shots (median 1.9–2.3 s) than picture-led ones (0.55–1.07 s) | six pairs | medium |
| P3 | Detail passages run a little faster | close-ups 1.39–1.42× against 1.0–1.31× | medium |
| V1 | A fixed-camera pose video uses one speed | 11 of 13 shots at 2.9–3.0× | strong |
| V2 | B-roll inserts about 2× | 1.9–2.1× | medium |
| V3 | Mirror selfies flipped horizontally so the logo reads, pushed in 3–11 %; a talking head stays as filmed | five shots, one pair | medium |
| V4 | Punch in 1.3–1.85× toward the subject (belly, upper body) | three pairs | medium |
| V5 | A 0.17–0.37 s still carries a title or an accent | three pairs | medium |
| V7 | Hard cuts; a soft transition lasts 1–5 frames | | strong |
| A-1 | With own speech or line-by-line narration, cuts land on line boundaries (±0.2 s) | 53–70 % against 24–33 % by chance | strong |
| A-2 | Narration laid over a montage: cuts follow the picture, not the lines | 20–32 % against 20–24 % | strong |
| A-3 | On a talking head the speech runs across the cut (L-cuts) | 97.6 % of cuts | strong (one pair) |

## 9. Product exposure

- PR1 (medium): in montage-style reels of about 20–40 s, 37–57 % of shots fill the frame with the garment and no face (a close-up of the part that matters, a neck-down mirror selfie, the zipper, looking down at it); talking-head reels 6–10 %; a fixed-camera pose video 0 % (all full body).
- First seen at 0 s in five of six; after a talking opening, at the first cut (2.55 s, the start of the second line).

## 10. Into a plan

| Need | `editor_style_apply` plan | `editor_save` spec | `editor_run` step |
|---|---|---|---|
| Several takes in one edit | a cut's media (a slot in the edit's media) | shots with their own media | `media_import_file`, then place |
| Mirror selfie | cut flip "horizontal" | shot flip "horizontal" | `transform_flip` with axis |
| Still or title card | cut hold (seconds; no to, no speed) | shot freeze true with in and duration | `speed_freeze_frame` with time and holdSeconds |
| Stepped punch-in | a cue with component kind punch (a hard step: it reads as a cut) | one shot whose zoom is keys with ease (editor-save section 8) | `keyframe_add` on transform.scaleX and scaleY, then `keyframe_set_easing` |
| White flash over a span | | white background, the shot's opacity keyed to 0; on a cut, transition "fade-white" | `element_add_shape` (white, canvas size) faded with `keyframe_add` |
| Text turned sideways | | caption keyframes transform.rotate (90 = clockwise) | `transform_rotate` with angle |
| Typed-in text | type entry "typewriter" | caption text_animation in "typewriter" | `text_anim_set_in` |
| Tilt | cut rotation (degrees, −45 to 45; raise zoom a little to hide the corners) | shot rotation | `transform_rotate` with angle |
| Shrunk frame | zoom below 1 (warns of the uncovered frame; give it a background) | zoom below 1 with a background | `transform_scale` with scale below 1, and a background (`canvas_set_background`) |
| Speed ramp | split into cuts, each with its speed (hard boundary) | split shots | `element_split` at each boundary, then `speed_set_speed` with rate per piece |
| Caption timing | the style's type lead and hold_after (measured only) | caption at and to | `element_move` with start |
| Proof screen sliding in | a cue with component kind inset and its media slot | an overlay with animation | `card_add` kind "evidence" |

Things the study could not settle: pauses removed inside speech (word gaps were too short to measure), font names (impressions only), whether a narration was the creator's own voice, and the exact colors of thin text (judged by eye).
