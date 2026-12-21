# Analysis ledger

One ledger per reference reel: 372 items in 23 axes plus one shot ledger row per shot. It goes deeper than shuut's UGC research screen (hook type, levers, scenes, A/B roll, beat and word cuts, product exposure, caption look) and adds the creator's own axes: USP, hook, nudge, mood, composition, staging, captions, component style, music, sound effects, narration and the small touches. `editing_style_catalog` with `schema` "ledger" returns the same items as compact rows (`page` 1 onward, follow next_page) for hosts that cannot open this file. Item rows there read `id|name|basis|value|source|recipe|U`.

**Read this when** you fill the ledger for a reference (“Reconstruct editing decisions” in [SKILL.md](../SKILL.md)). Read only the parts you need. With file access, by line range:

| Part | Lines |
|---|---|
| How to fill it; reading the measurements (the `derived` row, text and overlay rows); reading chance | 40–86 |
| Items: how to read an item line | 87–90 |
| FMT Format and metadata | 91–109 |
| STO Scene structure | 110–132 |
| HOK Hook (0–3 s) | 133–165 |
| USP Message and persuasion | 166–188 |
| CTA Nudge and call to action | 189–207 |
| MOD Mood and tone | 208–226 |
| CMP Composition | 227–245 |
| CAM Camera and staging | 246–265 |
| CUT Cut grammar | 266–298 |
| PAC Pacing | 299–312 |
| CAP Spoken captions | 313–348 |
| TXT On-screen text (headline, label, keyword, proof, CTA) | 349–366 |
| CPN Components (layers on top) | 367–388 |
| COL Color and grading | 389–407 |
| BGM Background music | 408–424 |
| SFX Sound effects | 425–436 |
| VOX Speech and narration | 437–458 |
| PRD Product exposure | 459–477 |
| PPL People on camera | 478–488 |
| END Ending | 489–501 |
| SAF Platform, safety and accessibility | 502–511 |
| XRF Across references | 512–520 |
| PAR Clean to final pair | 521–533 |
| Shot ledger | 534–548 |
| From ledger to recipe | 549–563 |
| UGC vocabulary | 564–582 |

Without file access, `get_workflow_instructions` returns each part as its own section: references/analysis-ledger.md, then this file's headings in order (an axis: its three letters and name, for example “FMT Format and metadata”).

## How to fill it

1. Measure first (“Gather timed evidence” in [SKILL.md](../SKILL.md)). On page 1 read the `derived` row before the raw rows. Read the shot sheet (sheet "shots") for one tile per shot and the hook sheet (sheet "hook") for 0–3 s in quarter seconds. If the derived row has `trimmed` (warning derived_trimmed), those keys did not fit one page: read the same facts from the rows (kind shot, onset_info, pair_*) or judge the item as seen. A dotted key (pair.units, look.palette) is only that part, the rest of its piece is still there, and a group read together (grade curves, zoom share and max) goes whole. pair.units is only the derived row's own glossary: the pair fields' meanings are in the creator-style skill (“Learn from a clean→final pair” in [clean→final pairs](clean-final.md)) and editor-save.
2. Fill the shot ledger for every shot, then the axes in order. Each item gets a value and the basis you actually used:
   - **m measured**: a value in the measurement (summary, rows, derived, text and overlay row keys). Copy it; never round it into a rule.
   - **s seen**: you judged it from sheet tiles at known times. Name the tile times. One frame cannot show motion, a sound or a transition's length.
   - **t transcript**: needs words. Transcription is a paid step: say so in one line and run `captions_transcribe` only after the user agrees; then read the evidence again with its job id as words_job_id. Without it leave the item blank.
   - **a ask**: only the creator knows (song, filter app, trending sound, category, approved font substitute). Ask once, record the answer as stated.
3. Blank means unknown. Never fill a default, a population average or a guess shaped like a measurement. An item that does not apply is “none” (no CTA, no captions), which is a finding.
4. A source token ending in ? comes only when present: the newer derived keys and rows below. When it is absent, judge the item as seen or leave it blank.
5. With several references compare item by item (XRF axis). A rule needs the same value in most references; one reel's choice is a one-off.
6. Never record identities, physical traits, gender or age, quotes, handles, source IDs or URLs in a saved style. Use local reference numbers (1, 2, 3) and seconds.

## Reading the measurements

Page 1 starts with a `derived` row: shot lengths and pace, cuts against onsets with their `chance`, the first three seconds, accent cadence, caption profile, speech proxy, density, text signals (price, CTA, ad disclosure), energy and ending. Read it before the raw rows; text and overlay rows also carry band, lines, dwell, reading speed, entry, exit and how far an overlay travels. For more pictures call `editing_evidence_get` with `job_id` and `sheet` "shots" (one tile per shot, to label every shot) or "hook" (0–3 s in quarter seconds); one picture per call.

Derived row keys (`kind` "derived", page 1; every value has a basis, a rate reads hit, of, ratio and chance):

- **shots**: shot count, median, p10, p90, shortest, longest, mean (length ÷ shots, the UGC screen's formula), mean after the 3 s hook, cuts per minute and pace (slow under 6, medium under 15, fast), bursts (three or more shots under 0.5 s in a row).
- **beat_sync**: share of cuts within 0.08 s of the nearest onset (the UGC screen's “cuts on the beat”), the same against the beat grid when bpm exists, the same with onsets outside speech only, and the cut-to-onset offsets.
- **hook3**: what starts in 0–3 s (cuts, text tracks, overlays, onsets, flashes), the first of each, first speech, motion and loudness against the whole video, first black frame.
- **cadence**: accents (flash and dissolve cuts, title and label starts, overlay starts), the first accent, the most in any 10 s, spacing, and candidate pace values.
- **caption_profile**: per text role the track count, main band, lines, characters per line, dwell, number of distinct looks, a word-highlight candidate, one-word share, Latin capitals, and how many tracks carry emphasized words (accent_tracks). The words themselves are never returned: a text row gives only accent_word_count; read them on the frames.
- **sync**: distance from text and overlay starts to the nearest cut and onset, shares within 0.08 s, cuts with an onset within 0.05 s (a sound on the cut).
- **speech_proxy**: voice-activity spans from the energy rows (a proxy, not words): first speech, longest gap, cuts inside speech, cuts in quiet.
- **density**: most text at once, text and overlay area, safe-area intrusions, flashes and black frames per second.
- **lexicon**: first time and band of a price, discount, free or gift, CTA wording, ad disclosure, question, number in the on-screen text (signals only, never the text).
- **energy**: five spans (0–3 s, to 25 %, 50 %, 75 %, end) of motion, loudness and onset density, the climax, the longest unchanged stretch, mid-video accent ratio, tempo change points.
- **ending**: last shot length, last text and whether it stays, black tail, last onset to end, loudness slope at the end (fade or hard stop).

Keys added to text rows: band (top, upper, middle, lower, bottom by ink center), x (center, 0–1), lines_n, chars_per_line, dwell (s), cps (characters per second), font_size_est (canvas height / 90, an estimate from cap height), area (% of frame), entry and exit (none, fade, pop, rise, slide, type), unsafe (intrusions into the Reels interface zones). Overlay rows add band, x, area, entry, exit, unsafe and travel (path length ÷ frame diagonal; 0 = pinned to the screen). Font candidates stay candidates.

Newer measurements, when present (a ? in the ledger): derived keys **look** (per-shot color summary plus vignette, grain and sharpness), **camera** (global camera motion, a proxy), **retime** (freeze and repeated frames, a proxy; its dup_share is null when no window was measured, not 0), **cut_marks** (jump cuts and punch-ins), **frame** (letterbox, loop, recurring shots) and **sound** (loudness range, true peak; its music, duck_db and sfx parts are estimates). Rows of `kind` "shot" give per shot look [luma, p5, p95, sat, warmth, tint], palette, camera [kind, zoom, move_x, move_y, shake %] or null, punch, freeze and slow. Rows of `kind` "onset_info" give [time, strength, centroid_hz, seconds, candidate]; the candidate (click, pop, hit, riser, whoosh) is a guess from the spectrum, not a heard sound. Camera kinds use the camera vocabulary. A source measured in several windows lists frame letterbox per window [start, end, band or null], has no loop value (null) and gives sound per window [start, end, lra, true_peak] instead of one loudness range.

Pair measurements, when the final was measured with its clean (`pairs` on editing_evidence_start): derived key **pair** (align: matched_ratio, reorder, skips, speed_changes, freezes, zoom, flashes (at, to, color, peak, peak_at, keys_from from reverseproc-2026.12.18.11; entry and exit cut, fade or null from reverseproc-2026.12.18.8; null (a frame beside it unmeasured, or the video's start or end) or absent = unknown, not fade); grade: dL, contrast, saturation, curves at 64/128/192; overlay: tracks, text, graphic, plates, coverage, max_simultaneous, center_y, entry cut or animated, full_frame; audio: clean_lufs, keep_gain_db, added_lufs, added_share, final_lufs, final_true_peak, music start, end, end_shape and bpm, speech_minus_music_lu, duck_db). Rows of `kind` **pair_time** map each final span to its clean span (src null = not in the clean: a card or outside footage), with speed, reorder, skip, freeze and zoom. Rows of `kind` **pair_overlay** are layers the edit added (box, band, area, fill, type text or graphic, plate color, opacity and `to` (the plate leaves before its text), entry and exit cut, fade, pop, slide or wipe; ocr_sample when a measured text row overlaps). Rows of `kind` **pair_flash** (from reverseproc-2026.12.18.8, only for a flash with a light curve) give at, to, color, peak, peak_at, entry, exit and keys [final second, light opacity 0–1] (from reverseproc-2026.12.18.10 at the final's own frames, keeping each frame's brightness, except a flash past the time budget or with no frame read: still on the pair's grid) with keys_from (from reverseproc-2026.12.18.11: "frames" re-measured at the final's frames or "grid" left on the pair's grid; absent = unknown); at or to on a cut is that cut's time from cuts, else as given; entry or exit null = unknown, not fade. One row of `kind` **pair_audio** gives per-second gains of the kept clean sound and the added layer's level curve. Time map, grade, gains and loudness are measured; layer type, plate, entry, music shape, speech−music and ducking are estimates. Warnings pair_skipped (over 180 s) or pair_missing mean that pair was not measured.

## Reading chance

A rate is meaningful only against what random timing would give. A rate gives hit and of (9 of 12), ratio and chance; beat_sync's chance is 1 − exp(−2 × 0.08 × onsets per second): with dense onsets almost every cut lands near one. Read lift = ratio ÷ chance.

- 9 of 12 cuts on an onset (75 %) with chance 0.40: lift 1.9, a real habit (CUT14 = 75 %, chance 0.40).
- 5 of 12 (42 %) with chance 0.40: no habit; do not write “cuts on the beat”.
- Under 6 cuts, under 4 onsets or overview mode: report the count, not a rule.
- Proxy and estimate bases (speech_proxy, font_size_est, ducking) are weaker than measured ones; say so in the observation.
- The UGC baseline (XRF05) is context, not cause: a value above the category's median does not show it worked.

## Items

Each line: how to judge, then a common mistake. U = also on the UGC research screen.

### FMT Format and metadata

- **FMT01 Length.** summary end − start for this range. Mistake: a range measurement is not the reel length.
- **FMT02 Aspect ratio and resolution.** Display width × height after rotation. Mistake: a 16:9 file inside a 9:16 canvas (see FMT15).
- **FMT03 Fps and variable frame rate.** summary fps, vfr flag. Mistake: rounding 29.97 to 30 without checking cut timing.
- **FMT04 HDR.** summary hdr. Mistake: judging color from an HDR frame without the warning.
- **FMT05 Video format.** One format word (vocabulary format). U. Mistake: choosing by topic instead of how it is filmed.
- **FMT06 Category.** Beauty, fashion, food, app… as the creator names it. Mistake: inventing a niche the creator would not use.
- **FMT07 Sells one product.** A named, tagged or central product. U. Mistake: a background object is not a sale.
- **FMT08 Selling kind.** shop, sponsored, offer, showcase, first that applies. U. Mistake: calling every review sponsored.
- **FMT09 Ad disclosure.** Wording, place and time of #광고, paid partnership, #ad. Mistake: dropping it from a new edit.
- **FMT10 Filming place.** Vocabulary setting for most of the reel. U. Mistake: a mirror is a look, not a place.
- **FMT11 Place changes across shots.** Shots whose setting differs from the previous one. U. Mistake: counting angle changes.
- **FMT12 Screen-recording share.** Shots that are app screens or recordings. Mistake: a phone held on camera is not a recording.
- **FMT13 Series marker.** “Part 2”, “EP 3”, day counts. Mistake: copying the number into a new video.
- **FMT14 Sound track present.** summary audio not null. Mistake: silence inside a track is still a track.
- **FMT15 Letterbox or blurred fill.** Bars or blurred copy around a smaller picture. Mistake: treating the bars as composition.
- **FMT16 Measured range.** detail or overview, windows, warnings. Mistake: drawing frame-level rules from an overview.

### STO Scene structure

- **STO01 Scene count.** 3–8 story units, not cuts. U. Mistake: one scene per shot.
- **STO02 Scene role.** Vocabulary beat per scene. U. Mistake: labeling by visuals instead of what the scene does.
- **STO03 Scene boundaries.** Start and end seconds, snapped to a cut. Mistake: leaving gaps or overlaps.
- **STO04 Scene title and line.** 2–5 words and one sentence. U. Mistake: quoting the reel's words.
- **STO05 Problem first stated.** Second the pain is said or written. Mistake: inferring a problem nobody states.
- **STO06 Result first shown.** First frame where the outcome is visible. Mistake: confusing a promise of a result with the result.
- **STO07 Proof scenes.** Count and first time of scenes that let a viewer check a claim. U. Mistake: decoration is not proof.
- **STO08 Before-after structure.** Same subject in two states. Mistake: different lighting or angle makes it unfair.
- **STO09 Comparison structure.** A against B in turns or split. Mistake: a single product shown twice.
- **STO10 List structure.** “3 ways”, numbered items. Mistake: counting items that are only implied.
- **STO11 Tutorial steps.** Visible step count. Mistake: merging steps the creator separates.
- **STO12 Point of view.** First person, third person, interview. Mistake: selfie framing is not always first person.
- **STO13 Speech-led or picture-led.** Speech share plus whether the picture explains alone. Mistake: music counts as speech in a rough proxy.
- **STO14 What moves a scene on.** An action, a line or a text card. Mistake: assuming the cut itself.
- **STO15 Recurring motif.** Same shot or framing returns. Mistake: similar color is not a motif.
- **STO16 Loop structure.** Last frame leads into the first. Mistake: a black end card rules a loop out.
- **STO17 Scene length spread.** Seconds per scene. Mistake: averaging away a long proof scene.
- **STO18 Fill-in script frame.** Timed lines with [blanks]. U. Mistake: keeping the original claims instead of blanks.
- **STO19 Remix variables.** What can change while the structure holds. U. Mistake: listing the product as the only variable.
- **STO20 Why it works (hypothesis).** Two or three guesses, marked as guesses. U. Mistake: stating them as causes.

### HOK Hook (0–3 s)

- **HOK01 First-frame content.** Face, product, text, result or action in frame 0. Mistake: reading a later tile as the first.
- **HOK02 First-frame face size.** Face height ÷ frame height from the hook sheet. Mistake: guessing from a mid-roll tile.
- **HOK03 First-frame text.** A text row starting near 0 and its box. Mistake: filmed text (role scene) is not a hook title.
- **HOK04 First spoken line.** Exact first sentence from the transcript. U. Mistake: paraphrasing it as if quoted.
- **HOK05 Silence before first word.** First speech in speech_proxy, words if present. Mistake: room noise as speech.
- **HOK06 First text time.** hook3 first text. Mistake: a persistent watermark is not the first text.
- **HOK07 Headline style.** The 0–3 s title's color, stroke, plate, band and size. U. Mistake: taking the caption style.
- **HOK08 Hook type.** One vocabulary hook word. U. Mistake: “other” when one type plainly fits.
- **HOK09 Hook levers.** Vocabulary lever words, several allowed. U. Mistake: every number is not a proof lever.
- **HOK10 Stop device.** speech, text, action: what stops the scroll. U. Mistake: listing all three by default.
- **HOK11 Opens with a question.** First line or title is a question. Mistake: a question mark later in the reel.
- **HOK12 Opens with a number.** A count, price or percent in the first line. Mistake: a date.
- **HOK13 Calls out the viewer.** “If you…”, “people who…”. Mistake: “you” used generically.
- **HOK14 Promise.** What the viewer will learn or see, one line. Mistake: copying the creator's words.
- **HOK15 Payoff time.** Second the promise is delivered. Mistake: the first mention of the product.
- **HOK16 Cuts in 0-3 s.** hook3 cut count. U. Mistake: counting flashes twice.
- **HOK17 Text tracks starting in 0-3 s.** hook3. Mistake: one title that grows word by word is one track.
- **HOK18 Overlays starting in 0-3 s.** hook3 stickers, logos, images. Mistake: the creator's watermark.
- **HOK19 Onsets in 0-3 s.** Count and first onset. Mistake: assuming each onset is a sound effect.
- **HOK20 Motion ratio 0-3 s.** hook3 motion against the whole. Mistake: a camera shake inflates it.
- **HOK21 Loudness ratio 0-3 s.** hook3 loudness against the whole. Mistake: reading a quiet open as low energy.
- **HOK22 First cut time.** First shot's length. Mistake: a dissolve start, not its middle.
- **HOK23 First effect time.** cadence first accent. Mistake: counting the first caption as an effect.
- **HOK24 Result first.** The outcome appears before the process. Mistake: a thumbnail-like still at 0 s only.
- **HOK25 Cold-open origin.** Where the opening clip sits in the story, asked when unclear. Mistake: assuming it was moved.
- **HOK26 Hook text equals speech.** Title and first line say the same. Mistake: partial overlap counts only if the claim matches.
- **HOK27 Eye contact in first frame.** Eyes to lens in frame 0. Mistake: eyes to a screen near the lens.
- **HOK28 Pattern break.** Sudden zoom, drop, gesture or sound in 0–1 s. Mistake: a normal first cut.
- **HOK29 Hook length.** Second the hook ends and setup begins. Mistake: fixing it at 3 s.
- **HOK30 Readable as a still.** Frame 0 alone tells the topic. Mistake: judging with the caption you already read.

### USP Message and persuasion

- **USP01 Core USP line.** What is different, in one line, from words and pictures. Mistake: a generic benefit any product has.
- **USP02 Pain.** The problem stated, with time. U. Mistake: a pain the reel never says.
- **USP03 Benefit.** The stated gain. U. Mistake: merging two benefits into one claim.
- **USP04 Offer.** Discount, free item, gift, code. U. Mistake: carrying an old offer into a new video.
- **USP05 Proof.** Numbers, reviews, before-after, demo. U. Mistake: a claim repeated louder is not proof.
- **USP06 Proof kind.** before-after, number, review capture, demo, certification. Mistake: one label for mixed proof.
- **USP07 Social proof.** Sales, stars, comments shown. Mistake: inventing counts for a new edit.
- **USP08 Authority.** Expert, badge, certification visible. Mistake: a lab coat is not a credential.
- **USP09 Comparison target.** Competitor or old way compared. Mistake: saving a named competitor claim without the creator.
- **USP10 Objection handled.** “Even for sensitive skin?” and its answer. Mistake: answers the reel does not give.
- **USP11 Price shown.** Time and box of a price. Mistake: reusing the number in a new video.
- **USP12 Urgency or scarcity.** “Today only”, limited stock. Mistake: adding urgency that is not true.
- **USP13 Message repetition.** Times the key benefit is said or written. Mistake: counting captions of the same line twice.
- **USP14 Claim-to-demo gap.** Seconds from a claim to the shot that shows it. Mistake: pairing a claim with an unrelated shot.
- **USP15 Said part vs shown part.** Share of named parts shown within a few seconds. U. Mistake: matching by guess without words.
- **USP16 Testimony or explanation.** First-person experience or neutral explanation. Mistake: a scripted line as testimony.
- **USP17 Emotional or functional appeal.** Feeling versus spec. Mistake: forcing one when both carry the reel.
- **USP18 Audience named.** Who it is for, as stated. Mistake: inferring the audience from looks.
- **USP19 Argument order.** problem → solution → result, or another order. Mistake: the order of shots, not claims.
- **USP20 Conditions and negations.** “only”, “unless”, “not for”. Mistake: dropping them when shortening.

### CTA Nudge and call to action

- **CTA01 CTA present.** Any request to act. U. Mistake: a closing smile is not a CTA.
- **CTA02 First CTA time.** First second an ask is said or shown. U. Mistake: the end card time when a CTA is spoken earlier.
- **CTA03 CTA wording.** Exact words for the ledger; new words for each new video. U. Mistake: saving the wording as a rule.
- **CTA04 CTA kind.** link, comment, save, follow, order, cart. Mistake: “check it out” is not an order request.
- **CTA05 CTA means.** speech, text, sticker, gesture. Mistake: listing text when only the voice asks.
- **CTA06 CTA position.** band and x of the CTA text. Mistake: the caption band.
- **CTA07 CTA dwell.** Seconds the CTA stays. Mistake: the clip length after it.
- **CTA08 Proof-to-CTA gap.** Seconds from proof to ask. Mistake: measuring from the last cut.
- **CTA09 Mid-video CTAs.** Asks before the end. Mistake: a teaser line is not a CTA.
- **CTA10 CTA style.** Color, plate, stroke of the CTA text. Mistake: assuming it equals captions.
- **CTA11 CTA entry motion.** text entry for the CTA track. Mistake: inferring motion from one tile.
- **CTA12 Sound on CTA entry.** sync onset at the CTA start. Mistake: a beat that happens to be there (check chance).
- **CTA13 Platform product tag.** Instagram's own tag, added when posting. Mistake: drawing a fake tag.
- **CTA14 Save prompt.** “Save this”. Mistake: a bookmark icon alone.
- **CTA15 Comment question.** A question that invites comments. Mistake: a rhetorical hook question.
- **CTA16 CTA on last frame.** The ask is still visible at the end. Mistake: an end card logo alone.

### MOD Mood and tone

- **MOD01 Mood words.** Two or three words: calm, upbeat, premium, funny, ASMR. Mistake: words the creator would reject; ask.
- **MOD02 Delivery energy.** calm, medium, high from delivery and speech rate. U. Mistake: judging a person, not the delivery.
- **MOD03 Speech rate.** Words or syllables per second from words. Mistake: estimating from caption length.
- **MOD04 Pitch range.** No reliable measurement; ask or leave blank. Mistake: describing a voice you cannot hear.
- **MOD05 Humor devices.** Caption jokes, sound gags, deadpan cuts. Mistake: calling a reaction shot a joke.
- **MOD06 Lo-fi or produced.** Phone-casual or lit and graded. Mistake: noise from compression is not a look.
- **MOD07 Brightness impression.** From per-shot luma when present, else seen. Mistake: one dark tile.
- **MOD08 Saturation impression.** Same. Mistake: a colorful product inflates it.
- **MOD09 Warmth impression.** Same. Mistake: white balance of one room.
- **MOD10 Music mood.** Song name plus the creator's word for it. Mistake: inferring mood from the title.
- **MOD11 Tempo.** summary bpm (detail only). Mistake: half or double time; check against cuts.
- **MOD12 Deliberate silence.** Quiet rows that sit on a reveal or pause. Mistake: every quiet row is intent.
- **MOD13 Text register.** Casual or polite, emoji use. Mistake: mixing captions and quoted comments.
- **MOD14 Emoji frequency.** Emoji in text plus emoji overlays. Mistake: counting the same sticker per tile.
- **MOD15 Screen clutter.** density text and overlay area. Mistake: a full-screen text card is one item.
- **MOD16 ASMR leaning.** High-band energy with close hands and little speech. Mistake: hiss or wind.

### CMP Composition

- **CMP01 Framing mix.** Share of shots per framing word. U. Mistake: framing of the product, not the frame.
- **CMP02 Look mix.** Share per look word. U. Mistake: “talk” for a face that never speaks.
- **CMP03 Subject placement.** Center, thirds, left or right. Mistake: placement of the text.
- **CMP04 Face size.** Face height ÷ frame per shot. Mistake: estimating from the small sheet without scale.
- **CMP05 Headroom.** Space above the head. Mistake: a crop that later moves.
- **CMP06 Gaze direction.** To lens, to product, off screen. Mistake: reading eyes through glare.
- **CMP07 Hands-led shots.** Shots where hands do the action. Mistake: hands visible but idle.
- **CMP08 Selfie or tripod.** Arm's-length front camera or fixed camera. U. Mistake: a gimbal is not a tripod.
- **CMP09 Mirror selfie.** Phone in the mirror. U. Mistake: a reflection in the background.
- **CMP10 Top-down or flat lay.** Overhead shots share. U. Mistake: a high angle is not top-down.
- **CMP11 Background tidiness and color.** Clean, busy, one color. Mistake: describing the person.
- **CMP12 Vertical or horizontal crop.** Native vertical or cropped landscape. Mistake: bars counted as framing.
- **CMP13 Split screen or picture-in-picture.** Two images at once. Mistake: a sticker of a photo is an inset only if it plays.
- **CMP14 Space kept for text.** Where text sits and what the frame leaves empty there. Mistake: centers of sheet tiles.
- **CMP15 Subject-text collisions.** Text over a face, product or hands. Mistake: brief overlaps during a move.
- **CMP16 Product share of frame.** Product area ÷ frame in product shots. Mistake: packaging fills the frame, the product does not.

### CAM Camera and staging

- **CAM01 Camera motion mix.** static, handheld, push, pull, pan, whip per shot. U. Mistake: a digital zoom as a push.
- **CAM02 Digital zooms and scale.** Punch-ins and their scale. U. Mistake: a real dolly as a digital zoom.
- **CAM03 Zoom trigger.** Word, beat or action at the zoom. Mistake: assuming the beat without sync.
- **CAM04 Zoom hold and easing.** Hold time and ease in or out. Mistake: one tile cannot show easing.
- **CAM05 Shake effect.** Added shake, not handheld. U. Mistake: real handheld wobble.
- **CAM06 Speed change.** Slow, fast or ramp per shot. U. Mistake: a dropped-frame source.
- **CAM07 Freeze frame.** Held frame length. Mistake: a static scene with no motion.
- **CAM08 Reverse playback.** Action runs backward. Mistake: a gesture filmed backward on purpose.
- **CAM09 Hand staging.** Unboxing, presenting, applying. Mistake: describing hands' appearance.
- **CAM10 Subject enters or leaves frame.** Entrances and exits as transitions. Mistake: a cut on the move.
- **CAM11 Multiple angles.** Same action from several angles. Mistake: a repeat of the same clip.
- **CAM12 Screen-recording emphasis.** Tap dots, cursor, zoom on UI. Mistake: the app's own animation.
- **CAM13 Lighting.** Window, ring light, mixed, night. Mistake: inferring from one tile.
- **CAM14 People on camera.** Distinct people visible. Mistake: counting reflections.
- **CAM15 Props.** Objects that carry the staging. Mistake: listing brands.
- **CAM16 Outfit-change transition.** Change hidden by a cover or jump. Mistake: a normal cut between days.
- **CAM17 Transition direction.** Direction of a whip or slide. U. Mistake: camera pan direction inside a shot.

### CUT Cut grammar

- **CUT01 Shot count.** shots count. U. Mistake: overview candidates are not shots.
- **CUT02 Cuts by kind.** cut, flash, fast, dissolve counts. Mistake: fast candidates are uncertain.
- **CUT03 Median shot length.** shots median. U. Mistake: the mean when one long shot dominates.
- **CUT04 Shot length spread.** p10, p90, shortest, longest. Mistake: dropping the outliers that carry the style.
- **CUT05 Shot length after the hook.** Mean after 3 s. U. Mistake: a reel shorter than two post-hook shots.
- **CUT06 Cuts per minute and pace.** slow, medium, fast. U. Mistake: comparing a 7 s reel by rate alone.
- **CUT07 Longest shot.** Where and why it holds. Mistake: a black or static tail.
- **CUT08 Bursts.** Runs of three or more short shots. Mistake: flash frames as shots.
- **CUT09 Jump-cut share.** Same framing joined. U. Mistake: guessing from different tiles.
- **CUT10 Punch-in cuts.** Jump with a scale change. U. Mistake: a framing change between takes.
- **CUT11 Cut on action.** Cuts inside a movement. Mistake: one tile per shot cannot show it; check both sides.
- **CUT12 Speech across a cut.** Words that continue over a cut (J or L). U. Mistake: music over a cut.
- **CUT13 Cuts between words.** Cuts not inside a word (0.08 s margin). U. Mistake: claiming it without words.
- **CUT14 Beat-synced cuts.** beat_sync share against chance. U. Mistake: a high share with high chance.
- **CUT15 Cut-to-onset offsets.** Typical offset and its sign. U. Mistake: averaging early and late cuts to zero.
- **CUT16 Cuts in quiet gaps.** Cuts inside non-speech gaps. Mistake: a proxy is not a pause in words.
- **CUT17 Transition mix.** Share per transition word. U. Mistake: hard cuts hidden by flashes.
- **CUT18 Transition length.** Span in frames or seconds. Mistake: a dissolve read as a cut.
- **CUT19 Same source repeated.** The same clip used twice. Mistake: a similar take.
- **CUT20 B-roll length.** Picture-only stretches. Mistake: b-roll under voice is still b-roll.
- **CUT21 A/B-roll share.** Shots per roll when every shot is known. U. Mistake: guessing roll for unclear shots.
- **CUT22 A/B switching pattern.** Sequence like a a b a b. U. Mistake: smoothing it into a rule.
- **CUT23 Shot role mix.** Share per role word. U. Mistake: role conf under 0.35 counted.
- **CUT24 Lip-sync share.** Shots where the visible person says the words. U. Mistake: voice-over over a face.
- **CUT25 Black frames.** black rows. Mistake: a dark room.
- **CUT26 Flashes.** flash cuts; with its clean, pair_flash rows give the added light and whether it steps in or out on a cut. U. Mistake: a camera flash inside the shot.
- **CUT27 Zoom reset after a cut.** Zoom returns to fill on the next shot. Mistake: one tile.
- **CUT28 What changes between shots.** role, roll, framing, look, camera, product. U. Mistake: listing nothing when only color changes.
- **CUT29 Last cut to end.** ending last shot. Mistake: a fade tail.
- **CUT30 Deliberate sound drop.** Sudden silence at a cut or line. Mistake: a quiet source clip.

### PAC Pacing

- **PAC01 Peak accent density.** cadence most accents in 10 s. U. Mistake: counting captions as accents.
- **PAC02 First accent.** cadence first. Mistake: the first cut.
- **PAC03 Accent spacing.** Typical gap between accents. Mistake: one burst sets the rule.
- **PAC04 Energy curve.** Five spans of motion, loudness, onsets. Mistake: reading loudness as interest.
- **PAC05 Longest unchanged stretch.** No cut, text or onset. Mistake: a talking stretch can be intended.
- **PAC06 Longest caption gap.** Speech without a caption. Mistake: music without words.
- **PAC07 Kept pauses.** Pauses left in on purpose. Mistake: every quiet row.
- **PAC08 Mid-video sag.** Accent density 30–70 % against the whole. Mistake: a demo that needs calm.
- **PAC09 Climax time.** energy peak plus what the frames show. Mistake: a loud sound effect.
- **PAC10 Tempo change points.** Where onset density changes. Mistake: a song section change only.
- **PAC11 Ending acceleration.** Last 20 % density against the whole. Mistake: an end card stretch.

### CAP Spoken captions

- **CAP01 Captions present.** caption role tracks. U. Mistake: titles as captions.
- **CAP02 Burned-in or platform captions.** Burned in the picture or added by the app; ask if unsure. Mistake: assuming burned.
- **CAP03 Position band.** text band of caption tracks. U. Mistake: one centered title moves the band.
- **CAP04 Horizontal alignment.** style align and x. Mistake: center x for left-aligned text.
- **CAP05 Characters or words per line.** chars_per_line median. U. Mistake: counting a two-line block as one line.
- **CAP06 Max lines.** Most lines at once. U. Mistake: a long quote card.
- **CAP07 Phrase dwell.** Seconds a phrase stays. Mistake: track length including fades.
- **CAP08 Reading speed.** cps. Mistake: fine for a repeated word, not for a sentence.
- **CAP09 Lead or lag against speech.** Caption start minus word start. Mistake: without words, say unknown.
- **CAP10 Matches the speech.** Verbatim or summary. Mistake: judging from captions alone.
- **CAP11 Spoken-word highlight.** off, color, box, scale, reveal. U. Mistake: emphasis of key words is not karaoke.
- **CAP12 Highlight color.** accentColor. U. Mistake: the plate color.
- **CAP13 Highlighted word share.** Accent words ÷ words. Mistake: dividing by tracks.
- **CAP14 Highlight scale.** Size of a highlighted word against the rest. Mistake: a new line, not a scale.
- **CAP15 Latin capitals.** All caps in Latin captions. U. Mistake: Korean text has no case.
- **CAP16 Entry motion.** none, fade, pop, rise, slide, type. U. Mistake: a cut-in as pop.
- **CAP17 Exit motion.** Same words for the exit. Mistake: assuming exit mirrors entry.
- **CAP18 Font family.** Candidates only; verify with an editable source or the creator. Mistake: saving the top candidate as verified. A catalog candidate applies as saved with a font_candidate check, but stays a candidate until the user confirms it.
- **CAP19 Weight.** Candidate weight. Mistake: stroke makes text look heavier.
- **CAP20 Size.** cap height and font_size_est (canvas /90). U. Mistake: pixel cap height is not font size.
- **CAP21 Text color.** style color. U. Mistake: color under a tint.
- **CAP22 Stroke.** Stroke color and width. U. Mistake: shadow read as stroke.
- **CAP23 Shadow.** Shadow color, offset, blur. Mistake: plate edge.
- **CAP24 Plate.** Background color, padding, radius. U. Mistake: a blurred video area.
- **CAP25 Tracking.** tracking_px. Mistake: font metrics differ between candidates.
- **CAP26 Line spacing.** line_gap_px. Mistake: two separate tracks stacked.
- **CAP27 Glow.** glow flag. Mistake: bloom from the source.
- **CAP28 Italic.** style italic. Mistake: a slanted font family.
- **CAP29 Emoji in captions.** Emoji inside caption text. Mistake: sticker emoji.
- **CAP30 Line-break rule.** By phrase or by words. Mistake: breaks forced by width.
- **CAP31 One-word captions.** Phrases of one or two words. Mistake: a single title word.
- **CAP32 Captions over faces.** Times a caption covers a face. Mistake: brief motion overlap.
- **CAP33 Caption safe-area intrusions.** text unsafe for captions. Mistake: ignoring the right-side buttons.

### TXT On-screen text (headline, label, keyword, proof, CTA)

- **TXT01 Text roles present.** hook, caption, keyword, label, proof, cta. Mistake: measured roles are caption, title, label, scene only; judge the rest.
- **TXT02 Distinct text styles.** caption_profile look groups. Mistake: one style with highlight counted twice.
- **TXT03 Headline position and size.** band and size estimate of the title. Mistake: a caption in the first second.
- **TXT04 Keyword emphasis.** One word large or colored. Mistake: karaoke highlight.
- **TXT05 Labels with pointers.** Text tied to an arrow or line. Mistake: a caption near an object.
- **TXT06 Number count-up.** Digits rolling to a value. Mistake: a static number.
- **TXT07 Typewriter effect.** Text grows letter by letter. Mistake: word-by-word captions.
- **TXT08 Text motion path.** Motion keys of a moving text. Mistake: camera motion under fixed text.
- **TXT09 Dwell against reading time.** Dwell ÷ (characters ÷ comfortable cps). Mistake: one-word text.
- **TXT10 Most text at once.** density. Mistake: a filmed sign.
- **TXT11 Text area share.** Area of text boxes. Mistake: plate area as text.
- **TXT12 Entry trigger.** Cut, onset, word or action at the entry. Mistake: coincidence; check sync.
- **TXT13 Filmed text (signs, packaging).** role scene, also a formula or pattern inside a background graphic; never rebuild it as text. A row with role_was "scene" (pair measurements from reverseproc-2026.12.18.12) was read as filmed text, but the pair found it missing from the clean and inside an added text layer, so its role is now caption, title or label: rebuild it like other added text. Mistake: copying package text or a formula pattern as a caption.
- **TXT14 Font substitute approval.** Creator's yes for a catalog substitute. Mistake: approval for one role used for all.
- **TXT15 Mixed scripts.** Hangul, Latin, digits, emoji in one line. Mistake: a font without the glyphs.

### CPN Components (layers on top)

- **CPN01 Overlay count and kinds.** sticker, logo, image, emoji rows. Mistake: text counted as overlays.
- **CPN02 Graphic kind.** Vocabulary graphic. U. Mistake: “other” for a price tag.
- **CPN03 Comment-reply bubble.** A replied comment shown. U. Mistake: saving the commenter's name.
- **CPN04 Price tag.** Price graphic. U. Mistake: reusing the price.
- **CPN05 Checklist.** Ticked items. U. Mistake: a numbered caption.
- **CPN06 Arrow or pointer.** Graphic that points. U. Mistake: a hand pointing (PPL07).
- **CPN07 Logo or watermark.** Never carried to another brand. Mistake: storing it in the style.
- **CPN08 Handle shown.** Username on screen. Mistake: saving it; ask instead.
- **CPN09 Inset or picture-in-picture.** Moving image box. Mistake: a photo sticker.
- **CPN10 Proof card.** Screenshot or review card. Mistake: a decorative card.
- **CPN11 Progress bar or timer.** Bar or countdown. Mistake: platform progress bar.
- **CPN12 Border or frame.** Frame around the picture. Mistake: letterbox.
- **CPN13 Pinned or following.** Overlay travel near 0 is pinned; a larger travel follows something. U. Mistake: slow drift as tracking.
- **CPN14 Entry and exit.** overlay entry and exit. Mistake: inferred from one tile.
- **CPN15 Size and position.** Box normalized by measured raster. U. Mistake: sheet pixels.
- **CPN16 Trigger.** What starts it. Mistake: chance timing.
- **CPN17 Tied to a sound.** Onset at its start. Mistake: a music beat that is always near.
- **CPN18 Stacking order.** What covers what. Mistake: transparency read as order.
- **CPN19 Recurring component.** Same shape returning. Mistake: two different stickers of one pack.

### COL Color and grading

- **COL01 Mean brightness.** Per-shot luma mean when present. Mistake: one dark shot.
- **COL02 Contrast.** Luma p5–p95 spread. Mistake: a white background.
- **COL03 Saturation.** Mean saturation. Mistake: a colorful product.
- **COL04 Warmth.** Red minus blue balance. Mistake: room lighting is not a grade.
- **COL05 Tint.** Green against magenta. Mistake: a plant-heavy scene.
- **COL06 Clipped highlights.** Share at the top. Mistake: a window behind.
- **COL07 Crushed blacks.** Share at the bottom. Mistake: black clothing.
- **COL08 Color consistency across shots.** Spread across shots. Mistake: mixing locations.
- **COL09 Three-color palette.** Three dominant colors. Mistake: copying them as brand colors.
- **COL10 Filter look.** The app or filter, as the creator states. Mistake: naming a filter from a look.
- **COL11 Vignette.** look vignette: corner ÷ center brightness, below 1 darkens the edges. Mistake: a dark background or a centered bright subject lowers it too.
- **COL12 Grain.** look grain: pixel noise on smooth areas (0–255). Mistake: compression blocks.
- **COL13 Sharpness or blur.** look sharpness at working size. Mistake: motion blur or a soft background.
- **COL14 Skin smoothing.** Beauty filter, as stated. Mistake: judging skin; ask.
- **COL15 Black-and-white spans.** Desaturated spans. Mistake: a gray scene.
- **COL16 Text-background contrast.** qa_caption_contrast on the real frames. Mistake: comparing color codes only.

### BGM Background music

- **BGM01 Music present.** Song identified or a steady beat. Mistake: a song under speech can be faint.
- **BGM02 Song name.** music title and artist, or the creator's answer. U. Mistake: guessing from the caption.
- **BGM03 BPM.** summary bpm. Mistake: half or double time.
- **BGM04 Beat phase.** First beat time against cuts. Mistake: assuming bar starts.
- **BGM05 Music start.** When music enters; ask if unclear. Mistake: room sound.
- **BGM06 Music ending.** Fade or hard stop. Mistake: the video end.
- **BGM07 Ducking under voice.** Music level in speech minus without, an estimate. Mistake: a quieter song section.
- **BGM08 Voice-to-music gap.** audio_mix_report on the edit. Mistake: measuring the source mix only.
- **BGM09 Drop or build-up.** Energy jump. Mistake: a sound effect.
- **BGM10 Phrase boundary on a cut.** Cuts on musical phrase starts. Mistake: without a beat grid.
- **BGM11 Trending sound.** Creator's answer; added when posting. Mistake: claiming a trend.
- **BGM12 Original sound only.** No music. Mistake: low music under talk.
- **BGM13 Song changes.** Count of switches. Mistake: a breakdown.
- **BGM14 Genre and mood.** Creator's words. Mistake: guessing a genre.

### SFX Sound effects

- **SFX01 Sound-effect candidates.** Short onsets outside speech. Mistake: footsteps or claps.
- **SFX02 Sound on cuts.** Cuts with an onset within 0.05 s. Mistake: dense music.
- **SFX03 Sound on text entry.** Text starts with an onset. Mistake: chance.
- **SFX04 Sound kind.** whoosh, swoosh, hit, pop, click, riser, glitch; an onset_info candidate is a hint. U. Mistake: naming a sound you cannot hear.
- **SFX05 Level against voice.** Effect loudness minus speech. Mistake: without measured onset detail.
- **SFX06 Risers.** Rising sounds before a reveal. Mistake: a song build.
- **SFX07 Sound-cut punch.** Sound cut to silence for impact. Mistake: a pause in speech.
- **SFX08 Laughter or applause.** From transcript tags. Mistake: inventing reactions.
- **SFX09 Sound-picture offset.** Onset minus visual event. Mistake: a 1-frame difference is noise.

### VOX Speech and narration

- **VOX01 Speech share.** speech_ratio and speech_proxy. U. Mistake: singing.
- **VOX02 Voice mode.** talk, voiceover, music, none. U. Mistake: voiceover over a visible face.
- **VOX03 On-camera speech or voice-over.** Share of lip-synced shots. U. Mistake: one talking shot.
- **VOX04 Transcript.** Timed words from the paid transcription. Mistake: a raw transcript is not timing.
- **VOX05 Speech rate.** Words or syllables per second. U. Mistake: counting pauses in.
- **VOX06 Speech start delay.** Seconds before first word. Mistake: breath noise.
- **VOX07 Pauses between words.** Pause lengths kept. U. Mistake: cut pauses look like no pauses.
- **VOX08 Sentence length.** Words per sentence. Mistake: caption lines as sentences.
- **VOX09 Speaker count.** Distinct voices or speakers. Mistake: one voice with two tones.
- **VOX10 Fillers removed.** Share of “um” kept or cut. Mistake: without words.
- **VOX11 Retake traces.** Repeated phrases. Mistake: deliberate repetition.
- **VOX12 Language.** Language of speech and text. Mistake: one loanword.
- **VOX13 Speech register.** Casual, polite, scripted. Mistake: judging the speaker.
- **VOX14 Voice processing.** EQ, speed, effects, asked if unclear. Mistake: phone mic tone.
- **VOX15 Voice level consistency.** Speech loudness spread. Mistake: music level.
- **VOX16 Integrated loudness.** summary lufs. Mistake: as a target instead of an observation.
- **VOX17 True peak and loudness range.** sound lra and true peak, per window when measured in windows. Mistake: claiming them from RMS.
- **VOX18 Room tone.** Floor in quiet stretches. Mistake: music bed.
- **VOX19 Speech repeated on screen.** Share of words also written. U. Mistake: captions are by definition repeated.

### PRD Product exposure

- **PRD01 First product appearance.** First tile with the product legible. U. Mistake: a blurred corner.
- **PRD02 First name mention.** Said or written name. Mistake: the caption of the post.
- **PRD03 Product on screen in total.** Seconds and share. U. Mistake: counting off-frame time.
- **PRD04 Parts shown.** Vocabulary part words shown up close. U. Mistake: a part in passing.
- **PRD05 Parts mentioned.** Part words in the speech. U. Mistake: without words.
- **PRD06 Hand contact.** Times hands touch, lift, open, apply. U. Mistake: hands near the product.
- **PRD07 Product share of frame.** Area in product shots. Mistake: box versus product.
- **PRD08 Logo facing camera.** Logo readable. Mistake: storing the logo.
- **PRD09 Use demo.** The product used. Mistake: held up only.
- **PRD10 Before and after.** Results compared. Mistake: unfair lighting.
- **PRD11 Unboxing.** Opening shown. Mistake: a pre-opened box.
- **PRD12 Product label text.** Label text on screen. Mistake: package text as a label component.
- **PRD13 Product protect box.** Where the product sits, to keep text off it. Mistake: one box for a moving product.
- **PRD14 Detail shots.** Shots with role detail. U. Mistake: a closeup face.
- **PRD15 Worn-shot share.** Shots with look worn. U. Mistake: holding is not wearing.
- **PRD16 Substitute product shown.** Another product used for comparison. Mistake: implying a claim about it.

### PPL People on camera

- **PPL01 Shots with a person.** Share with any person. U. Mistake: a reflection.
- **PPL02 Face visible.** Any visible face. U. Mistake: describing the face.
- **PPL03 Hands only.** Share with hands but no face. Mistake: a cropped face.
- **PPL04 People count.** Distinct people. Mistake: identifying them.
- **PPL05 Looks at camera.** Share of shots with eye contact. Mistake: sunglasses.
- **PPL06 Reaction shots.** Shots with role reaction. U. Mistake: a talking shot.
- **PPL07 Pointing gestures.** Times a hand points. Mistake: holding.
- **PPL08 Gender or age (never record).** Not part of a style. U. Mistake: writing it anywhere.

### END Ending

- **END01 Last shot length.** ending. Mistake: including a black tail.
- **END02 Ending role.** cta, result, loop, joke. Mistake: the last spoken word only.
- **END03 Last text.** Role and band of the last text. Mistake: a watermark.
- **END04 End card.** Logo or handle card; same brand only. Mistake: carrying it to another brand.
- **END05 Loop.** Last frame matches the first; frame loop exists only for a single-window measurement. Mistake: a similar background.
- **END06 Music ending.** Fade or hard stop. Mistake: the clip end, not the music.
- **END07 Black tail.** Black at the end. Mistake: a dark last shot.
- **END08 Last word to end.** Seconds after the last word. Mistake: without words.
- **END09 Proof, CTA and end spacing.** Seconds between them. Mistake: missing proof.
- **END10 Next-part tease.** “Part 2 tomorrow”. Mistake: a CTA.

### SAF Platform, safety and accessibility

- **SAF01 Safe-area intrusions.** text unsafe and density. Mistake: centering everything instead.
- **SAF02 More than three flashes a second.** density flashes and black. Mistake: an effect added later is not measured here.
- **SAF03 Caption contrast.** qa_caption_contrast, fail under 4.5:1. Mistake: a dark plate makes it pass.
- **SAF04 Smallest text size.** Smallest cap height and estimate. Mistake: filmed text.
- **SAF05 Ad disclosure kept.** Disclosure present when required. Mistake: removing it in a shortened edit.
- **SAF06 Music rights.** Song name only, never the audio. Mistake: promising the song can be reused.
- **SAF07 Third-party faces or names.** Never stored. Mistake: using them in a new edit.

### XRF Across references

- **XRF01 References agreeing.** n of N references with the same value. Mistake: confidence above n/N.
- **XRF02 Conditional rule.** When a choice differs, with a trigger and a counterexample. Mistake: a rule from one reel.
- **XRF03 One-off.** A choice seen once. Mistake: saving it as a rule.
- **XRF04 Sub-series.** Distinct recipes inside one account. Mistake: averaging two series into one style.
- **XRF05 Gap against the UGC baseline.** Category UGC values from editing_reference_get, as context. Mistake: treating it as cause.
- **XRF06 Coverage notice.** What was not measured or seen. Mistake: hiding missing items.

### PAR Clean to final pair

Only for a final measured with its clean. Without a pair, judge these as seen from both videos or leave them blank.

- **PAR01 Clean footage kept.** pair align.matched_ratio and pair_time rows with src null. Mistake: counting a regraded shot as new footage.
- **PAR02 Time remap against the clean.** pair_time src, speed, reorder, skip and freeze in final order. Mistake: reading a skip as a cut inside one take.
- **PAR03 Added text layers.** pair overlay text, coverage, max_simultaneous, center_y and pair_overlay rows of type text. Mistake: text burned into the clean is not an edit.
- **PAR04 Added graphic layers.** pair_overlay rows of type graphic (stickers, insets, cards), checked on the sheet. A graphic row's lettering (from reverseproc-2026.12.18.15): true is a layer over 10 % of the frame where strokes of even width make over 30 % of its mask pixels (the median over its well-matched frames), usually large see-through words the final's OCR could not read. It does not measure the words: read them from the sheet or the final's frame and rebuild them as text in the row's ink color and opacity (ink null: editor-save section 9, Measured text ink — a plated layer takes plate.color and plate.opacity, else the color and see-through read on the final's frame); never invent words. A text row inside its box at that time (a turned title) is that layer: build it once. An arrow or ring sticker can read true too: check the frame. false is not lettering (every smaller layer), null not measured; text rows and older measurements have no lettering. Mistake: a moving object in the footage is not a layer.
- **PAR05 Plates and overlay entry/exit.** pair_overlay plate color and opacity, entry and exit kinds. Mistake: a dark scene behind white text is not a plate.
- **PAR06 Color grade against the clean.** pair grade dL, contrast, saturation and curves. Mistake: a grade measured over few matched frames.
- **PAR07 Clean sound kept.** pair audio keep_gain_db and pair_audio gains. Mistake: a silent clean has no kept sound.
- **PAR08 Added sound layer.** pair audio added_lufs, added_share and music start, end, end_shape, with speech_minus_music_lu and duck_db as estimates. Mistake: a different take of the voice is not music.

## Shot ledger

One row per shot, the same field names as the shot rows of `editing_reference_get` with ugc_id, so a creator's reel and a UGC reference compare in one table.

- **at**, **to**: shot start and end in source seconds, from cuts.
- **look**, **framing**, **camera**, **product**, **setting**: one vocabulary word each, from the shot sheet tile; blank when unsure.
- **person**: anyone or part of anyone visible.
- **action**: English, one line, what happens (no physical traits).
- **transition**, **direction**, **transition_seconds**: into this shot; first shot is cut.
- **roll**, **role**, **role_confidence**: a or b roll, one role word, your confidence 0–1; under 0.35 leave role blank, under 0.6 mark it uncertain.
- **lip_sync**: the visible person says the words now; blank when you cannot tell.
- **speed**: 1 normal, 0.5 slow, 2 fast, the average for a ramp.
- **text**, **line**: on-screen text and speech overlapping the shot by more than 0.05 s (line needs words).
- **color**, **motion**: brightness, saturation, warmth and camera motion when the optional measurement is present.

## From ledger to recipe

Save after every reference has a filled ledger. `evidence[].trait` is the ledger ID; the observation carries the value, the reference numbers and seconds; confidence is agreeing references ÷ references (XRF01). Fill structured fields where a recipe field exists (the recipe column) and keep the rest in evidence and rules. Put repeated items first, keep one or two strongest rows per trait with short observations (about 80 characters) and about 40 rows total; the recipe holds 100 evidence rows and 12,000 bytes, and over budget the server drops evidence rows only (same-trait duplicates, then lower confidence, then later rows; at least one remains) and reports `evidence_trimmed`. Spend the budget on rules, beats, type and components first. Items with no value go to missing.

```json
{"evidence":[
 {"ref":1,"at":0,"until":3,"trait":"HOK08","observation":"result hook in 3/3 refs: finished fold at 0 s, process after","confidence":1},
 {"ref":2,"at":4.1,"trait":"CUT14","observation":"75% of cuts on an onset, chance 0.40 (refs 1,2); ref 3 talk-only","confidence":0.67},
 {"ref":1,"at":1.2,"trait":"CAP03","observation":"captions in band lower, x 0.5, 2 lines max (CAP06) in all refs","confidence":1}],
 "pace":{"median_shot":1.4,"max_gap":0.4,"first_effect":0.3,"max_density":5},
 "missing":["BGM02 song unidentified in ref 2, creator not asked yet"]}
```

Mapping: HOK08 → hook.pattern, HOK09 and HOK10 → hook.levers, CUT03 → pace.median_shot, PAC01 → pace.max_density, HOK23 or PAC02 → pace.first_effect, CUT17 → pace.transition (catalog key), CAP03–CAP28 → type.caption, HOK07 → type.hook, CTA10 → type.cta, CPN items → components, VOX16 → sound.lufs, BGM07 → sound.duck_db, BGM03 → sound.bpm, BGM02 → sound.songs, STO items → beats. A measured value outside a recipe field's range stays an observation, not a target.

## UGC vocabulary

The same words as the UGC research screen and its reference rows.

- **look**: mirror (mirror selfie), selfie (front camera held by the person), closeup (face or object fills the frame), detail (macro of a product detail), worn (product on the body), held (product in hand), flatlay (laid on a surface), lifestyle (everyday scene), talk (person mainly talking to camera), text (text card, app screen or screen recording).
- **framing**: extreme, close, medium, full. **camera**: static, handheld, push (moves in), pull (moves out), pan, whip.
- **product**: worn, held, detail, flatlay, none.
- **transition** (into the shot): cut, jump (same framing), zoom (punch-in), whip, flash, dissolve, glitch. **direction**: left, right, up, down.
- **roll**: a = a person talks, acts or reacts on camera; b = footage of what the words are about (product, situation, comparison, graphic, app screen).
- **role**: speaker (talking to camera), reaction (a facial or body reaction), product (the product itself), detail (a close look at one part or texture), lifestyle (an everyday situation), proof (result, before-after, number, review or screenshot as evidence), graphic (text card or graphic-only frame).
- **setting**: bedroom, living, kitchen, bathroom, car, office, store, street, outdoor, gym, studio (plain backdrop or set), screen (screen recording or app screen), other.
- **format**: talking, screen-demo, text-story, skit, pov, reaction, tutorial, review, before-after, listicle, storytime, trend, interview, slideshow, montage, asmr, other.
- **hook**: pov, problem, before-after, question, claim, result, story, reaction, tutorial, list, unboxing, review, trend, skit, demo (app screen or product working at once), other.
- **lever**: callout (names the viewer's situation), gap (a question or missing piece), number (numeric proof), derisk (removes a risk), break (breaks the expected pattern). **stop**: speech, text, action.
- **beat**: hook, problem, demo, result, proof, offer, cta, story, other. **voice**: talk, voiceover, music, none.
- **selling**: shop (link, cart, product tag, link in bio), sponsored (ad or paid-partnership disclosure), offer (price, discount, coupon, sale, giveaway), showcase (product is the subject without the others).
- **graphic**: comment-reply, price, emoji, checklist, text-card, arrow, other. **sfx**: whoosh, swoosh, hit, pop, click, riser, glitch, other.
- **karaoke**: off, color, box, scale, reveal (shuut editor only). **entry**: none, pop, rise, type, fade (measured rows add slide). **band**: top, upper, middle, lower, bottom.
- **part**: waist, hem, pocket, fit, fabric, length, collar, sleeve, button, zipper, texture, finish, coverage, shade, tone, scent, wear, packaging, swatch, label, logo.
