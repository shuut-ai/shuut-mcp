# Craft rules for reels edits

Numbers and habits that keep an edit from looking machine-made. They are defaults: the user's request, their brand and a saved style (creator-style skill) come first. The tools named here are `editor_run` plan steps (edit-project skill); look up their full inputs with `editor_tools`. Ideas adapted from HyperFrames (heygen-com/hyperframes, Apache-2.0), rewritten for shuut's editor.

## Pace

- About 15 effects a minute (stickers, graphics, overlays, moving text, punch-ins): more with fast speech and quick cuts, fewer over long sentences, never over 20. The first one lands within 1.5 s; nothing new for more than 5 s reads as dead air.
- The same effect again within 30 s wears out. Effects that cover the whole picture take at most about a third of the video; a card over the person leaves within 6 s.
- Before the payoff (the reveal, the price, the drop) hold still for 0.3–0.75 s: no new motion, text or sound. Then hit.

## Motion

- Entrances 0.8 s or less; an exit takes 50–75% of its entrance. Words in one line start 60–120 ms apart.
- Text that has landed holds still. No float, drift or sway loop on a title or on text people read; loops belong on stickers and decorations. Letters that move in a loop (`text_anim_set_loop` "wave-loop", "jitter", "glitch" …) on a line people read (three words or five syllables) are flagged.
- An item too short for its entrance and exit gets both shortened; never stretch a move to fill time, hold still instead.
- A handheld camera on a clip: `anim_set_loop` with `type` "handheld-mild" (vlog), "handheld-strong" (tension), "handheld-run" (walking), "handheld-tele" (long lens), "handheld-wide" or "handheld-buzz" (in a car). It crops the clip a little so the edges never show. One kind per scene; not on screen recordings, cards or text.
- Several items as one move: `motion_arrange` with `elementIds` (in the order they appear) and a `pattern`. "feed": each new card lands and pushes the earlier ones (`direction` "down" for notifications, "up" for chat; `accelerate` makes them come faster, `maxVisible` drops the oldest). "rail" and "pan": one card at a time, stopping `dwell` s. "ring": around an ellipse. "surround": the first item stays and the rest pop out around it (`closeIn` tightens them after). "unzoom-grid": the first item shrinks from full screen into a grid; "zoom-grid" goes back from the grid to full screen. `ease` "throw-snap" throws and stops dead; `overshoot` about 0.5 gives a small bounce. Land on speech with `cues` (timeline seconds, one per landing) or on the music with `onBeats`; `sound` "pop", "whoosh" or "ding" rotates takes per landing, `soundVolume` about −8.

## Transitions

- Two or three kinds for one video, repeated. Most boundaries are straight cuts. A scene change gets one speed cut on that cut only: `transition_apply_at_time` with `times` (the scene changes, seconds), `type` "curve-left" and `duration` about 0.75, or "zoom-through" (pushes into the next scene) and "zoom-arrive" (pulls back onto it). `transition_apply_all` puts its kind on every cut of the track: only when every cut should be a transition.
- Keep the direction of travel: left after left. Reverse it only when the picture goes back (a return, an undo). After a pulling zoom (zoom-out, zoom-arrive) the next clip does not grow or pop in. Dissolves on at most half of the cuts.
- Brand-color edges: "warp-dissolve", "ember-burn" and "iris-glow" take `color` (#rrggbb; empty: purple, orange, white). For one strong moment only: "gravity-lens", "chroma-zoom", "heat-shimmer", "warp-morph", "paper-rip", "paper-rip-h".
- `sound: true` on `transition_apply`, `transition_apply_at_time` or `transition_apply_all` puts a fitting built-in whoosh, glitch, shutter or impact where the picture changes or moves fastest; neighboring cuts get different takes, a dissolve or wipe gets none, and a cut that already has a sound there gets no second one. The sounds undo with the transitions.

## Captions and text

- Reading time: a line stays at least 0.5 s + 0.3 s per word in English (one or two words: 0.4 s), or 0.3 s + one second per 12 syllables in Korean (a word in other letters counts as 2 syllables). The last line of the video stays 2 s. `qa_edit_rhythm` flags a line under three quarters of the English time, or under the Korean time (spoken captions, and spec captions without a `lane`, only as information).
- Chunks: 2–3 words for high energy, 3–5 for talk, 4–6 for calm. Break at a sentence end, a pause of 0.15 s or more, or the word limit. One chunk on screen at a time. The first caption starts 0.1–0.3 s in, not at 0.
- Fade the chunk or the word, never both (the two multiply into a jump).
- Words three ways: drop fillers, restarts and "um" from the captions; show the rest as spoken captions; at most one word per beat goes big behind the person (`depth_add`), never two together. A short clip usually has one.
- Emphasis: one word per chunk (two at most), never a particle, conjunction or verbal tic (그리고, 근데, 진짜). Two or three key lines in the whole video go big. Emphasized words stay under 30% of all words and under four in a row. An accent color marks one item on screen.
- Karaoke lights words 50 ms before they are said (big or 3D words 0.2 s). `captions_set_karaoke` with `elementIds` (empty: all spoken captions), `mode` ("sweep" fills each word letter by letter as it is said), `upcomingColor` and `upcomingAlpha` (words not said yet: a grey, or 15–45% for a dim start), `color` (the word being said), `spokenColor`, `entry` ("rise", "pop", "drop", "slam", "squeeze": unsaid words stay hidden), `boxMotion` for mode "box", `lead` and `fade` in ms. Whole looks: `captions_apply_style` with `style` "pill-karaoke", "noraebang" or "word-pop-in".
- In an `editor_save` spec the caption's `karaoke` takes the same keys in snake case: `upcoming_color`, `upcoming_alpha`, `spoken_color`, `lead`, `fade`, `entry`, `entry_duration`, `box_motion`, mode "sweep". `text_animation` `from` sets the start number of "count-up" and "digit-roll". Give every spec caption a `lane` (editor-save skill, section 3).
- Text entrances (`text_anim_set_in`): "decode" (scramble), "char-slam", "tracking-in", "settle-pop", "stream" (an AI answer), "type-human", "digit-roll" (numbers), "pop-in", "flicker-in". One kind per role.
- Place: never over a face; inside the middle 80%; never leave the bottom empty just for captions. A title or moving text that shows the words being said (±0.25 s) hides the caption for that span: the same words never show twice.
- Contrast: on a bright background a box behind the text (30–40% opacity), and a dark halo where text crosses skin. Measure with `qa_caption_contrast` (fail below 4.5:1; `overFace` is the share of a face its box covers).
- No final period on screen text. Emoji only on a key word, one per chunk, above it.

## Sound

- A sound effect only when something on screen causes it: a cut, a hit, a card landing. Never the same sound three times in a row: `sound_add` `vary: true` rotates takes of the same family (whoosh, glitch, shutter, impact, pop, riser, ding). `align` "hit" puts the sound's first strong hit (the peak of a riser or drumroll) one frame after `start`. Built-in sounds only; an `editor_save` spec's `sfx` items take the same `align` and `vary`.
- Hits sit 3–6 dB above the bed under them.
- Music enters on its strongest bar and ends on a bar: `audio_fit_song` with `musicElementId`, `start` "strongest" (or a section letter from `audio_detect_beats`; `startAt` for a source second), `end` (empty: the video's end). It picks where in the song to enter, the length and its own fades (out from the last bar; change their length afterwards with `audio_set_fade`). The clip keeps its start on the timeline: put it where the music should begin first (`element_move {elementIds, start}`).
- `audio_detect_beats` returns `confidence`, `steady` and `sections` (label; start, a second of the song; `at`, the timeline second where the clip plays it, missing when the clip does not play that part; db; the loudest is usually the chorus or drop). With `steady` false (calm music) the beats are not the music's pulse: `audio_cut_on_beats`, `audio_align_to_beats`, `qa_beat_cut_plan` and `beat_accent` refuse without `force`; cut at sentences, scenes or section changes instead, and leave out beat hits.
- Hits on the music, once `audio_detect_beats` said `steady` true: `beat_accent` with `musicElementId`, `every` (4 = once a bar), `maxCount`, `minGap` (seconds) and `style` ("hit", "punch", "flash" or "shake"); `from` and `to` (timeline seconds) keep it to the chorus: that section's `at` and the next section's `at` (empty `to`: the clip's end). A section without `at` is not in the clip: pick another. Not under speech that carries the story.
- Voice about 10 LU over music. One step for a voice: `audio_apply_voice_preset` with `elementIds` and `preset` "clear", "broadcast" or "warm" (the whole chain: low cut, EQ, leveling), or "rumble", "boom", "harsh" (one fix on top); "off" removes them.

## Checks, in this order

1. `qa_edit_rhythm` (no input, reads only): effects per minute against `stats.target`, gaps, the same effect again, cover and card time, emphasis share, transition kinds and back-and-forth directions, repeated sounds, lines too short to read, moving letter loops. Each finding has `code`, `message` and `at`. An `editor_save` result's `checks` warn on the same rules.
2. `qa_caption_contrast` with the caption `elementIds`: apply its `suggestions`, and move any caption with `overFace`.
3. `audio_mix_report` (`from`, `to` optional): voice minus music under 10 LU, `maskedSpans` (music within 6 LU of the voice), `musicLowShare` over half (thin on a phone speaker), sound effects buried or jumping out. The seconds in `maskedSpans` and `sfx` count from the measured range's start (`from` in the result): add it before keying the volume on the timeline. Measured, not heard.
4. `editor_preview` at the cuts, the captions and every accent. Face checks need a person cut-out (as in "Text behind the person"): then `warnings` name text over a face and how far to move it.
