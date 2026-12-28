# Checks and repairs

## Before anything is paid for

Read your own scene list once and fix it there, where it is free. Do not show the user this list.

- Every scene happens because of the one before ("so" or "but") and tells the viewer something new.
- What the ending needs (object, line, wish) was seen or heard earlier.
- Every shot has a purpose, one action and an end one can see.
- The shot seconds fill the clip without gaps. Lines fit at 5 Korean syllables or 2.5 English words a second, and the last second is free.
- The look sentence is the same in every scene, letter by letter. The light of a place is worded the same at the same hour.
- Left and right, held things, wet, broken or worn things, and who sits, stands or has left all carry over.
- Each scene has only its own elements in `ref_ids`, and calls them by their exact names.

## Every scene, before joining

`canvas_edit_video` `op` "breakdown" reads a scene and puts a table of its cuts, action and spoken lines next to it. Pass the scenes in `node_ids` (up to 20) and `language` set to the story's.

- It costs no credits, but each video read uses the user's daily reading allowance (about 20 videos a day on a free account, shared with other text tools). Read each scene once, and again only after it was made again.
- One call may not reach every scene. The answer lists scenes as "Not started yet": call again with exactly those. "Not done" gives a reason per scene.
- When a table says it stops at a second, call again for that scene with that second as `start`.
- When the allowance is used up (daily_cap), do not call again today. Check with "capture_frame" (below) if you can look at pictures, compare with the script what you can, and tell the user what was not checked.

Compare every table with your script:

- the action happened and reached its end;
- the right person says the right line, whole;
- the cuts and sizes are roughly the ones you wrote;
- nobody extra, no captions or letters, no music.

The table does not judge faces. When you can look at pictures, and only for a scene that seems wrong or shows the lead up close, `op` "capture_frame" with `times` (seconds in that scene) makes one image node per time, free. Open those images and compare face, hair, clothes, hands and props with the character's picture. When you cannot open images, skip this. If you could not check something, say so rather than calling it fine.

## Repairs, from free to paid

Take the first step that solves it.

1. Leave it, when nobody would notice at normal speed.
2. Trim it: a frozen start, a bent last second. `canvas_timeline_ops` `action` "edit", step trim_clip with `clip` (the scene's node id, or the clip id when that node is used twice) and `start` and `end` in seconds of the scene's own video, not of the timeline. Free, and the scene stays as it was. Never cut into a line or its reaction. Captions move along, but lines in the cut part go away and the answer counts them.
3. Fix it in the timeline, free: a misheard caption (edit_text), its look (style_captions), a title, a volume. Making captions is not free: `action` "captions" costs credits for speech it has not heard yet, within the agreed total. For files it already transcribed it is free.
4. Make the scene again, once, for a missing action or line, another face, a swapped prop. Find the cause first (script, reference picture, wording, or plain chance) and change only that. It must fit in the total the user agreed to.
5. The same fault twice means the shot is wrong, not the luck. Split it into two shots, show the result or a reaction instead, or drop it. When that needs more credits than agreed, keep the better take and tell the user what is off and what one more try costs.

| Fault | Change |
|---|---|
| action missing or cut short | fewer actions, move it earlier, end it on a contact |
| two people swap places | say who is on the left and right in every shot |
| the wrong mouth moves | one speaker in view, the other "lips closed" or from behind |
| the same person twice | no mirror, no reflection; name how many people there are |
| the face drifts | larger in frame, turned less, only the elements of that scene |
| it looks like a still with a drifting camera | camera static, start in the middle of the action |
| two scenes do not match | copy the light words and the state from the scene before |

## The finished film

Run `op` "breakdown" on the exported video (same allowance; the parts of a table that stopped early too) and read it as if you had never seen the script. Can you tell who wants what, what stands in the way and how it ends? Do directions and eye lines hold across the cuts, does the brightness jump, is a reaction cut off? A film too long to read in one go is refused: the scene tables then have to do. Repair with steps 1 to 3 (no new captions beyond the agreed total) and export the same timeline again. Whatever is left goes into your answer in one sentence.
