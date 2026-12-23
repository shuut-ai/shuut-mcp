# Apply a style: plan fields, packs and narration

**Read this when** you build the plan for `editor_style_apply` (“Apply to new footage” in [SKILL.md](../SKILL.md), step 4), look up catalog categories, use a public effect pack, or the take is a narration (“Choose the take” in [SKILL.md](../SKILL.md)).

## Plan fields

Example arguments for `editor_style_apply`:

```json
{"style_id":"Sty0123456789abcdefghi","style_revision":1,"idempotency_key":"demo-fold-A01","edits":[{"key":"result-first","name":"Paper fold · result first","source":"<file_id>","plan":{"fps":30,"cuts":[{"id":"result","from":8,"to":9},{"id":"fold","from":1,"to":5}],"cues":[{"id":"guide","component":"step","at":1.2,"text":"모서리를 맞춰요"},{"id":"closer","component":"detail","at":2.1,"x":0.52,"y":0.56}],"protect":[{"kind":"product","at":0,"to":5,"box":[0.18,0.4,0.62,0.32]}]}}]}
```

Replace example IDs and facts. Per edit: unique key, name, source (confirmed video file_id), plan; optional media (slot name → personal file_id, src reserved) and fonts [{family,file_id,weight,style}]. Use unique IDs starting with a letter or digit, up to 20 letters, digits, hyphens or underscores; no double underscore. Times are seconds:

- cuts [{id,from,to,role?,speed?,zoom?,pan?,transition?,media?,flip?,hold?,rotation?}] in playback order, from/to on the **source**, or on the video in the media slot a cut names (so one edit can draw from several takes; that video's length, size and sound apply). Use whole-frame boundaries and speed 0.01–5. Zoom is a start/end pair relative to fill. Pan is [dx,dy] canvas pixels or two {x,y} endpoints. Flip "horizontal" (a mirror selfie's logo reads the right way round), "vertical" or "both". Rotation in degrees, −45 to 45, shows the corners: raise zoom a little (about 1.07 for 2° on 9:16). A still frame: hold (seconds) instead of to shows the frame at from for that long, silent, without speed or volume. Repeated cuts are allowed, each with a different ID. Re-evaluate the crop for landscape footage. Check integral fps 24, 25, 30, 50 or 60 against the actual timing, especially for variable-rate sources.
- Look: color can carry adjust, filter and effects [{type,params}] in stack order. Each cut can override each whole field, including effects:[] for a clean shot, or set volume in dB. Use ease only for a moving zoom or pan. On a component with a real overlay file use mask, blend and effects on that layer. Prefer a clean master over a guessed look. Confirm allowed values using the catalog.
- All other times, including words, are **absolute on the new edit**. Caption: {id,at,to,text,role?,words?,x?,y?}; role hook, caption, keyword, label, proof or cta selects a type. Optional words [{text,start,end}] follow speech exactly; only a type with karaoke (color, box, scale or reveal) lights up words, from measured intervals. Type fontSize is in canvas height / 90; x/y are normalized centers. Keep x_basis:"anchor" on a left- or right-aligned type to pin x to that edge across phrases. Per-cue positions, boxes and motion use text centers; calibrate against actual ink. Use *one phrase* for emphasis. Verify the face for every used role.
- Cue: {id,component,at,to?,text?,media?,from?,words?,x?,y?}. The component's delay shifts its start; to is an absolute end, otherwise its duration applies. From is the start in the auxiliary file. Component kinds: title, step, keyword, tag, quote, proof, cta, inset, sticker, punch, sound, music, matte. Give each an id, kind, duration and descriptive trigger. Add a slot for licensed assets, box [left,top,width,height] normalized, sound for a built-in accent, zoom for punch, or motion [{t,x,y,scale,opacity,rotation?}] with increasing t from 0 to 1. Keep a sound, plate and label together as one cue when they express one beat. Supply a real foreground for a matte, not a claim that one was extracted.
- Protect [{at,to,kind,box}] on the output canvas for face, product, caption and safe areas. Split a moving region into timed boxes. Do not remove protection to pass a check. Set the right crop first, move text or choose another beat, recheck. Estimated footprints cannot prove actual pixels are clear.

## Catalog categories

Categories: transition, effect, mask, blend, filter, adjust, caption_in, caption_out, motion_caption, layer_in, layer_out, sound, sticker, text_preset, caption_style, variety_caption, simple_caption, caption_template, title_scene, pack, font. Example: category font, query “한글 700”. A purpose word in the query (가격, 순위, 후기, 훅, cta) lists reels text looks of that kind first. Read each field path; an example is a partial value for its parent, not a whole plan. A verified or candidate family must also cover the glyphs used.

## Public effect packs

- No private style yet, or the user names a look (“네온 타이틀”, “한 단어 자막”): `editing_styles_list` with `packs` true (and a `query`) lists shuut's public effect packs; they need no private-style permission. Read one with `editing_style_get` (`style_id` "pack:…") and apply it to new footage through `editor_style_apply`, its `style_id` and revision as `style_revision`; that makes a new project. On a project that already exists, use the pack's keys in `editor_save` `spec_patch` instead. To change a pack, save its recipe as the user's own style (`editing_style_save`, private-style permission). If `editing_styles_list` has no `packs` field here, packs are not on this connection yet.

## Narration, end to end

1. Write the script from what the picture shows, one line per beat, no claim the footage does not prove. Fit each line to its beat (Korean speech runs about 6–7 syllables per second) and leave reveals silent.
2. The voice is the paid step: follow the voice-music skill, “Narrate in the creator's voice”. It returns one audio file per line in their cloned voice, so each line's length is known. No cloned voice yet: offer the clone or a stock voice, and never present a stock voice as theirs.
3. Apply the style to the picture (`editor_style_apply`), timing cuts to the lines.
4. In one `editor_save`, add each line as an `audio` item (lane voice, `duck_trigger` true) at its beat, one caption per line, and mute or lower the source sound per shot (muted true, or volume in dB to keep room tone):

```json
{"project_id":"<project_id>","base_revision":1,"idempotency_key":"narration-01","media":{"line1":"<line_1_file_id>","line2":"<line_2_file_id>"},"spec_patch":{"add":{"audio":[{"id":"N1","media":"line1","lane":"voice","at":0.4,"duck_trigger":true},{"id":"N2","media":"line2","lane":"voice","at":3.1,"duck_trigger":true}],"captions":[{"id":"NC1","at":0.4,"to":2.9,"text":"<line 1>"},{"id":"NC2","at":3.1,"to":5.6,"text":"<line 2>"}]},"set":[{"id":"<shot_id>","volume":-18}]}}
```

5. Word highlights need measured word times: transcribe the narration files (the same paid step as in “Apply to new footage” in [SKILL.md](../SKILL.md)). Then review (“Review before handing over” in [SKILL.md](../SKILL.md)).
