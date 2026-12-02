# Captions, hook title and safe area

Spoken captions are items `C1`, `C2` … (one to four words each, five when a lone word joins its neighbour, broken between phrases rather than after "a"/"the"/"of" or before 수·것·때; word-timed with `karaoke`), the hook title is `HOOK` (near the top, for about the first 2.8 s; when the short opens with a cold-open teaser of 2 s or more it ends at the teaser's flash into the main part instead, about 2-3.2 s). The shared look is in `spec.style` (a preset id plus size and wrap width). Patch single captions with `editor_save` `{project_id, spec_patch, idempotency_key}`; change the shared look by saving the whole spec (read it with `editor_project_get` `{project_id, include_spec: true}`, change `spec.style`, save it with the same `project_id` and `key`). Switching to the boxed `pill` look: also change speaker-colored captions' `style` color from `#7FE3FF`, `#FFB4E1`, `#B8FF8A` to the darker `#0B5FC4`, `#B0124F`, `#246B29` (light colors are unreadable on its white box), and back when you leave `pill`.

## The six presets

| id | Look | Good for |
|---|---|---|
| `bold-pop` (default) | heavy white text, black outline, the spoken word turns yellow (#FFE500) and pops | most talk and game shorts |
| `hormozi` | extra-bold, words appear as they are said, the spoken word yellow, soft shadow | punchy talking-head advice |
| `pill` | black text on a white rounded box | calm interviews, bright footage |
| `one-word` | one big word at a time | fast hype moments, very short lines |
| `clean` | white text with a soft shadow, no outline | lectures, brand-safe content |
| `mrbeast` | white text, thick black outline, yellow highlights | loud game and challenge content |

Each works for Korean too (it breaks on word groups of 2-3 어절). The user picks a preset by name in the editor's caption style tab as well. `"none"` (at start) makes shorts without spoken captions; the hook title stays unless `hook` is false.

## Safe area (1080x1920)

Phone apps cover the edges with buttons, the caption and the account line. Keep every letter inside:
- 288 px from the top, 672 px from the bottom, 60 px from the left, 205 px from the right (the right side holds the like and share buttons, the bottom the post text). So everything sits between y 288 and 1248 from the top. 1:1 and 4:5 shorts keep 250 px from the top and 420 from the bottom, scaled to their height.
- In caption `position` `{x, y}` (canvas px, 0 = centre, y grows downward) that is a centre y between about -600 and +230 for one or two lines, and x near 0 with a wrap width of at most 670 px.

## Where captions go

| Layout | Default spot | Move it when |
|---|---|---|
| stack (facecam on top) | on the seam between facecam and game | it covers the facecam's mouth: move it a little down into the game |
| track (speaker) | as low as the safe area allows (about 60% down the canvas, centre y about +200; the platform's own text sits below it) | it covers the mouth or chin: move it above the head |
| split (two people) | on the seam | it covers a face: nudge it toward the seam |
| fit (blurred fill) | over the lower part of the frame, as low as the safe area allows (a 16:9 frame fills y 656-1264; the blurred area below it is outside the safe area, so captions never go there) | they cover the frame's own text or subtitles: move them into the blurred area above the frame (centre y about -480) or hide ours for that part |

To move every spoken caption, set `position` on each `C` item in one patch:

```json
{ "set": [{ "id": "C1", "position": { "x": 0, "y": 160 } }, { "id": "C2", "position": { "x": 0, "y": 160 } }] }
```

## Fixing words

- A misheard word: set the caption's `text`, and its `karaoke` `words` with the same word timings and the corrected word (the joined words must equal the text without spaces). In `bold-pop` and `mrbeast` captions the words are separated by an en space (U+2002, wider for the thick outline), not a normal space: keep that character between words when you rewrite `text`, or that caption's words sit closer together than the others'.
- A word to stress: set that caption's `emphasis` `{words: ["word"]}` (it replaces the caption's current highlight; the job picks a stress color that differs from the spoken-word highlight and the text color and stays readable on the caption box, so leave the color unless the user asks). Do not wrap words in `*` in a shorts caption: the job's captions carry `emphasis`, so the stars stay as letters and no longer match the karaoke words, and the save is refused or the short cannot be built when it is opened. Stress one or two words per caption at most.
- Too long a caption (over two lines or about 4 words): split it into two items at a pause, each with its share of the karaoke words.
- Burned-in subtitles already in the video: the job already leaves out our captions where the video's own subtitles stay fully on screen (if the crop cuts them off, ours stay). Where both still show, remove ours over that stretch (`remove` with their ids) so the same words are not shown twice.
- Foreign-language voices in a Korean, Japanese or Chinese clip (game radio chatter or NPC lines from someone not on screen) get no captions from the job; their sound stays. Add them only if the user asks.

## Speaker colors

When the job tells speakers apart (the short's `speakers` has two or more ids), the person who talks most in the whole video keeps the preset's color and the next ones (by how much they talk) get light blue `#7FE3FF`, pink `#FFB4E1` and green `#B8FF8A` (on `pill`'s white box the darker `#0B5FC4`, `#B0124F` and `#246B29`), set as that caption's `style` color; so the same person has the same color in every short of the job. A caption starts a new item when the speaker changes.
- Wrong person's color: `{"set": [{"id": "C7", "style": {"color": "#7FE3FF"}}]}` (a partial `style` changes only the color).
- Back to the preset color, or one color for everyone: set `style` `{"color": null}` on each colored caption.
- No colors at all (the job warned that speakers could not be told apart, or `transcriber` was "fast"): give the second speaker's captions a color by hand, as above.

## Masked words (censor)

With `censor` "beep" a swear word shows its first letter and stars in `text` and in its `karaoke` word ("f***", "씨**"), is never the stressed word, and its sound is bleeped (`references/layouts.md` "Bleeps").
- Put a word back (it was not a swear word, or the user wants it shown): set the caption's `text` and that `karaoke` word to the real word, keeping the word timings, and unmute the sound (layouts.md).
- Mask a word by hand: keep its first letter and put stars after it, one per remaining letter but never fewer than two ("f***", "씨**", "엿**"; a single star can be read as a highlight mark), in `text` and in the karaoke word; bleep its sound as in layouts.md.

## Captions in a cold open

A cold open (`cold_open` in the short's warnings) has its own captions at the start, for the words said in the teaser; the short's own captions start again after the flash. When you remove the cold open, remove those captions too (layouts.md).

## The hook title

- Shown for about the first 2.8 s (with a cold-open teaser of 2 s or more, until the teaser's flash: about 2-3.2 s), boxed, placed by the job clear of faces: near the top in track, split and fit shorts, and below the facecam band in a stack short (the band fills the top of the frame there). It comes from what was said; never write a line nobody said. When nothing was said, a 2-4 word description of what happens ("Police chase ends in a lake").
- Keep it under 10 words, in the video's language. Change it with `set` `{id: "HOOK", text: "…"}`. `hook_text_long` in the short's warnings means it did not fit two lines at the normal size: shorten it.
- It must not sit over the facecam or a face. If it does, move it with `position` (its centre; y grows downward from 0 at the middle, so the top of the canvas is -960): in a stack or split short keep it below the top band (that `U` item covers canvas px `y` to `y` + `height` from the top), elsewhere inside the safe area near the top. Keep it apart from the first spoken caption.
