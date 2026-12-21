# Save a style: recipe fields and an example

**Read this when** you write or change a recipe for `editing_style_save`. When to save, what never to keep, revisions and `applicable` are in [SKILL.md](../SKILL.md), “Save the private style”.

## Fields that take catalog keys

Fields that become editor names take catalog keys only: pace.transition and each cut's transition a transition key ("none" for a straight cut), type entry/exit a caption_in/caption_out key, component enter/exit a layer_in/layer_out key, sound and sticker those categories' keys. Write rhythm such as “hard cut on the beat, flash only at the climax” in rules, not in these fields; the save rejects any other name and lists near keys.

## Caption lead and hold_after

A type role's lead (seconds the text appears before its words, −0.5 to 0.5; negative means after) and hold_after (0–1 s it stays after the last word) retime the plan's captions that carry words (not its cues): at becomes the first word's start minus lead, to the last word's end plus hold_after. A caption at 0 keeps its time, and the check speech_timing reports each move. Set them from the measured lag and tail, never as a guess: lead = −CAP09 (CAP09 is caption start minus word start, so a caption 0.15 s after its words, CAP09 +0.15, is lead −0.15).

## Example and required keys

Example arguments for `editing_style_save`:

```json
{"name":"Desk demos","idempotency_key":"desk-style-01","recipe":{"version":1,"framing":"9:16","hook":{"pattern":"Show the finished fold, then reveal the hand movement","seconds":1,"levers":["visible result","curiosity"],"payoff":"A complete repeatable action"},"pace":{"median_shot":2,"max_gap":0.4,"first_effect":0.2,"max_density":4},"type":{"label":{"fontFamily":"Pretendard Variable","fontWeight":700,"font_match":"verified","fontSize":3.5,"color":"#ffffff","x":0.5,"y":0.23,"entry":"word-rise","stroke":{"color":"#151515","width":5}}},"components":[{"id":"step","kind":"step","trigger":"fingers reach the crease","duration":1.3,"required":true},{"id":"detail","kind":"punch","trigger":"show where the edge lands","zoom":1.14,"duration":0.6}],"beats":[{"role":"proof","at":0,"until":1,"when":"a visible result exists","show":"hold the result before the process","why":"makes the change easy to see","confidence":0.9}],"evidence":[{"ref":1,"at":0,"until":1,"trait":"sequence","observation":"opens on the result","confidence":0.95},{"ref":1,"at":1.2,"trait":"label","observation":"one upper line clears the hands; face confirmed in editable project","confidence":1}],"rules":[{"when":"the hands enter the label area","then":"move the line into checked negative space","avoid":"covering the fold"}]}}
```

This example assumes the creator verified the type. Replace every observation with evidence. Required recipe keys are those above through evidence. Version 1, framing 9:16, 16:9, 1:1, 4:5 or source. Empty type and components are valid for a clean cut; beats and evidence each need at least one real observation. Confidence is 0–1. Max density counts accents in ten seconds. Optional rules, missing (unresolved observations), color and sound. Keep the complete recipe within 12,000 UTF-8 bytes; over that the save drops evidence rows only (same-trait duplicates, then lower confidence, then later rows, leaving at least one), keeps editing fields unchanged and returns `evidence_trimmed`. Keep evidence to one to two strongest rows per trait, observations about 80 characters, about 40 rows in total; put the budget into rules, beats, type and components first. If even one evidence row overflows, shorten the fields named in the error. A catalog family with font_match "candidate" is allowed (non-blocking font_candidate check; preview, ask the user, then re-save "verified"); `unknown` or a non-catalog family blocks. Never fill a missing observation with a default. If a required trait is missing, pause that treatment and ask for its specific evidence.

## Sound targets

Use sound.lufs (−30 to −6) for an intended whole-mix target and sound.duck_db (−24 to 0) for music reduction under voice. Retain out-of-range source measurements as observations, not targets. Never normalize or duck just because a measurement exists.
