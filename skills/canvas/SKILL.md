---
name: canvas
description: Make a film, anime, short drama, ad or music video from one line of story, or make and edit single pictures, clips and sounds, on the user's shuut canvas (an open board of text, images, videos, sounds and timelines) while they watch the page. Covers script, look, camera shots, characters, scenes, review, music and the finished MP4. Use when the user names their canvas, pastes a shuut.ai/canvas address, or says "this" about something on it (캔버스에서, 이거 움직이게 해 줘, 캔버스에 숏드라마·영화·애니 만들어 줘).
---

# Work on the user's canvas

Answer the user in their language. They may not know what a node is: do the whole request and talk about pictures, clips and sounds. A story, drama, film or any video of several scenes: go by "One line of story to a finished film" below.

1. Find the canvas and what is on it: `canvas_get`. Leave out `canvas_id` for the canvas the user has open, or pass the address they pasted. Then pass the `canvas_id` it returned in every later call: the user may switch canvases while you work, and running, deleting, undoing and sharing need it. No canvas open: `canvas_list`, or `canvas_create` for a new one.
2. `selected_node_ids` is what the user has selected right now. "This", "these" or "이거" means those nodes. Nothing selected and more than one thing fits: ask which one.
3. Do the request with one call per thing asked (table below); the tools place and connect the result. Same edit on several nodes: one call with all of them in `node_ids`.
4. Free edits are done when the call returns. A result with `work_id` is still running: do not call the edit again, wait with `canvas_node_status` and `work_ids`. When the result has `run_node_ids`, nothing ran yet: call `canvas_run_nodes` with those `node_ids`, a new `idempotency_key` and `max_spend_credits` 50. Up to 50 credits for one request goes ahead without a question; count what this request already spent and pass only what is left of the 50. If it answers max_spend_exceeded, nothing was charged: tell the user that price once, and after a yes call again with the same `node_ids`, the same `idempotency_key` and the price as `max_spend_credits`. Several things to make for one request (a film, a set of pictures): add everything up and ask once for the total, not piece by piece. Use `dry_run: true` first only when the user asked for the price or set a budget. Automatic captions do not use `canvas_run_nodes`: call `canvas_timeline_ops` with `action` "captions" and `accept_credits` set to what is left of the 50 (or of the total they agreed to); when it answers needs_confirmation, ask the same way and call again with the price it gives.
   Only a few things are made at the same time. If the answer says some nodes were not started, follow its `next_step`, then run only those with a new `idempotency_key`, until all are made; the price the user agreed to still holds.
   One `idempotency_key` belongs to one run, from its price to its result. `replayed` true means the key was used before and this call made nothing new. If the answer never arrived or a node is `uncertain`, call again with the same key and the same `node_ids`: it reports that run and does not charge twice. A new key can charge again, so use one only after quote_expired or quote_changed, for nodes the result says were not started, or for a node whose failure and refund you have seen.
5. Wait with `canvas_node_status` and `wait_seconds` 35. What you started finishes by itself: when the answer gives `estimated_seconds_left`, do other work or sleep that long, then ask once, instead of asking again and again. In ChatGPT, where nothing can tell the user later, do not end your turn: keep asking until it is done, or tell the user it is still running on their canvas once it takes more than twice the first estimate. You are finished waiting when `done` is true or only `uncertain` nodes are left (tell the user about those and check later). `takes` has every picture of one run with its file: compare those, do not switch the node's result to look. A node that uses another node's result is run after that one is done. When an entry in `works` has `run_node_ids`, its edit only made plans: run them as in step 4, then its `then_run_node_ids` when the nodes they use are done.
6. Call `canvas_show` with `op` "focus" and the new `node_ids`, then say in one or two sentences what you made, the credits it used (leave it out when it was free) and anything that failed.

| The user says | Call |
|---|---|
| remove the background, upscale, expand, relight, change the angle, crop, fix the colors | `canvas_edit_image`, the matching `op` |
| change this in the picture ("make the cup red") | `canvas_edit_image`, `op` "edit", the change as `prompt` |
| make it move, make a video of this | `canvas_video_ops`, `action` "create", the picture as the first frame; `canvas_edit_image` `op` "animate" for a poster that moves, with `style` "gif" when they want a GIF |
| faster, shorter, mute, grab a frame, GIF, remove captions, dub | `canvas_edit_video`, the matching `op` |
| cut or fade a sound, split voice and music | `canvas_edit_audio`, the matching `op` |
| a new picture, clip, voice, music, 3D model | `canvas_image_ops`, `canvas_video_ops`, `canvas_audio_ops`, `canvas_model3d_ops` |
| a script, plan or list | `canvas_text_ops` |
| join these clips, add captions, export the video | `canvas_timeline_ops`; to join and get the finished video in one call: `action` "create" with `export` "mp4" |
| tidy up, tag, rename, make a table or storyboard, comments | `canvas_manage`, the matching `op` |
| move, connect, group, notes, put a file here | `canvas_apply_ops` |
| delete, undo what you did, go back to an older version, stop, share | `canvas_sensitive_ops`, the matching `op` |

Example arguments for `canvas_edit_image`:

```json
{ "op": "remove_background", "node_ids": ["node_k3f9x2m1qa", "node_p7d4w8r2zt"] }
```

## One line of story to a finished film

Everything happens on this canvas with the `canvas_` tools, joining and the MP4 included. Recipes for work outside a canvas (short-drama, promo-video, editor-save) end in other studios, where the user does not see the result here: do not switch to their tools. When a tool named here is not in your tool list, search for it once by its exact name, then tell the user which one is missing.

Order: script, look, storyboard (optional), then the whole film planned without making anything (pictures, voices, elements, scenes, music), one price for all of it, pictures and voices made, scenes made, review, join, report. Everything from the price on is under "Run, review and join the film" below. The user is asked once, for that price; every other check is yours. What they left open (length, shape, genre, names) you decide.

Details, each worth reading once at its step: camera and cuts in [shots](references/shots.md), the genre and anime in [genres](references/genres.md), time and actions per model in [models](references/models.md), checks and repairs in [review](references/review.md).

- **Script.** `canvas_create` with the story's title as `name` (or the canvas they have open). Write the script yourself into one `canvas_text_ops` text.
  - One sentence first: someone wants X, but Y stands in the way, so Z. Every scene follows from the one before with "so" or "but"; where only "and then" fits, cut or change it.
  - The first 3 seconds start inside the trouble, never with weather, walking or greetings. About two thirds in, one turn gives something seen early a new meaning. The last image answers the first; an episode then opens the next question.
  - Scenes of about 10 seconds, each in one place, with 1 to 4 shots. Six make a minute. Two or three characters, all adults.
  - Lines sound like people talking and never explain the plot. They must fit: about 5 Korean syllables or 2.5 English words a second, with the last second of the scene left for a reaction.
- **Look.** One sentence for the whole film: the kind of film, its colors and texture ("Photorealistic Korean TV drama shot on 35mm film, muted colors, fine grain"). It opens every scene prompt, letter by letter the same. Light is not part of it: each place gets its own light sentence per time of day. Nothing that brings black bars (anamorphic, letterbox). Anime and other animation: name the medium and use the same sentence for the character and place pictures.
- **Storyboard (optional).** When the user wants to see or change the plan first: `canvas_manage` `op` "table", `mode` "storyboard", one row per shot as tab-separated `text` (in column order: visual, lines, seconds, keyframe left empty, size, angle, move, light, sound, notes, scene number). What carries over goes into the notes. The table is free. Still make one video per scene, not one per row.
- **Looks and voices.** One `canvas_image_ops` picture per character who returns (that person alone: full body front, side and back plus a face close-up, plain grey background, no text) and per place (no people). One `canvas_audio_ops` speech per speaking character: the `voice` described in words and one calm sentence of 4 to 6 seconds. Only plan them for now: they cost credits too and belong in the one price.
- **Elements.** Right away, while the pictures are still only planned: `canvas_element_ops` per character and place with `role`, the picture's node as `main`, the voice's node as `voice`. The element takes their results once they are made and keeps the face, the clothes and the voice the same in every scene.
- **Scenes.** One `canvas_video_ops` per scene, in story order, titled "1. …", "2. …", with only that scene's elements in `ref_ids` (at most three with a voice), `seconds` 10 and the same `ratio` everywhere (9:16 short drama, 16:9 film). Leave `model` out unless the user named one; when the plans come out on different models, set one for all of them ([models](references/models.md)). Write the prompt in English, in this order:
  1. The look sentence.
  2. Who is there, by the exact names of their elements; the place, hour and weather; the light that is really there and its side, worded the same in every scene at that place and hour; who stands left and right; what the scene before left behind (held, wet, broken, who sits, who has gone). No mirrors or reflections: the same person comes out twice.
  3. The shots with seconds that leave no gap: "Shot 1 (0-3s): size, angle, static or one move. How it starts, one action, the end one can see." A feeling is something the body does (the thumb stops on the button), and hands have something to do. The first shot differs in size or angle from the last one of the scene before. The camera is static unless a move has a reason. Two people who face each other keep their sides and eye lines in every shot.
  4. Spoken lines inside their shot, in the story's language, in quotation marks after the name and tone. One speaker per shot, face in view; anyone else in view has lips closed. Quote nothing else.
  5. The sounds of the room and the action, then "No subtitles, no on-screen text, no background music."
- **Music.** One `canvas_audio_ops` with `type` "music", `instrumental` true and `seconds` = the length of all scenes together.
- **Music video.** The song leads and nobody talks: no voices, no spoken lines, and "Music video" in [genres](references/genres.md) instead of the step above. A song the user has is the music, so make none; otherwise make one with `lyrics` instead of `instrumental`. The scenes are muted when you join them.

Example arguments for `canvas_audio_ops`:

```json
{ "action": "create", "title": "서윤 목소리", "generation": { "type": "speech", "voice": "calm young korean woman", "language": "ko", "prompt": "오늘은 비가 올 것 같아서, 우산을 하나 더 챙겼어요." } }
```

Example arguments for `canvas_element_ops`:

```json
{ "action": "create", "title": "서윤", "role": "person", "main": "node_k3f9x2m1qa", "voice": "node_v8c2t5n0ye", "description": "Korean woman, 29, shoulder-length black hair, beige cardigan" }
```

Example arguments for `canvas_video_ops`:

```json
{ "action": "create", "title": "1. 우산을 건네다", "generation": { "ref_ids": ["node_p7d4w8r2zt", "node_b1h6s3g9uk"], "seconds": 10, "ratio": "9:16", "prompt": "Photorealistic Korean TV drama shot on 35mm film, muted colors, fine grain. 서윤 at the old bus stop, night, heavy rain; one orange streetlamp behind her on the left, the rest dark. 서윤 stands on the left with a closed yellow umbrella, her hair already wet; a man in a grey suit sits on the bench on the right, seen from behind. Shot 1 (0-3s): insert, 85mm, static. Rain fills the man's open palm; his fingers close. Shot 2 (3-7s): medium shot, eye level, 50mm, slow push-in that stops on her face. She holds the umbrella out until the handle touches his sleeve. 서윤 (softly): \"이거 쓰고 가세요.\" He stays turned away, silent. Shot 3 (7-10s): wide shot, 35mm, static. The closed umbrella already lies across his knees and he sits still. She runs off to the left until she is out of the frame. Sound: heavy rain on the tin roof, her steps in the water. No subtitles, no on-screen text, no background music." } }
```

## Run, review and join the film

- **Check the plan.** Before the price, read the scene list against "Before anything is paid for" in [review](references/review.md) and fix it while it is free.
- **One price.** Nothing of the film is made before this. Price every picture, voice, scene and the music in one `canvas_run_nodes` call with all their `node_ids` and `dry_run: true`. Scenes come back as `waiting` for their pictures, with their price in `later_cost_credits`. The film's total is `cost_credits` + `later_cost_credits` + 1 credit per scene when it gets captions + the price of one scene, kept for a second try and charged only if it is needed. Tell the user that total once, say what it covers, and get one yes; a budget they already gave is that yes while the total stays inside it, and a total of 50 or less needs none. What answers `blocked` was not planned right: fix what its message says and price again.
- **Two runs, no more questions.** First the nodes that were `ready` (pictures, voices, music): the `quote_id`, a new `idempotency_key` and the total as `max_spend_credits`. When they are done, look at the pictures if you can and make a wrong one again before any scene uses it. Then all scenes in one call: another new key, no `quote_id`, and what is left of the total as `max_spend_credits`. Every later call of this film passes what is left in the same way (captions: `accept_credits`). Ask again only when something would go over the total.
- **First scene alone (optional).** With four or more scenes you may run the hardest one first (a face and a line), and the others with a new key when it is right.
- **Blocked scene.** A scene that failed with content_blocked is refunded. Rewrite only that scene with `canvas_video_ops` `action` "edit" (no injury, weapon, threat, touching, real name or brand; show the reaction instead of the act) and run it with a new key. Inside the agreed total do not ask again. After two refusals, change what happens in the scene and tell the user.
- **Review.** When the scenes are done, call `canvas_edit_video` `op` "breakdown" with all of them in `node_ids`: it gives each one's cuts, action and spoken lines. It costs no credits but uses the daily reading allowance. Call again for the scenes it lists as not started, and from the second where a table stops. When the allowance is used up, do not retry ([review](references/review.md)). Compare the tables with the script. For what is wrong take the first step that solves it: leave what nobody notices; trim a bad start or end in the timeline (free); correct a caption or the sound there; make the scene again once with its cause corrected, inside the agreed total. The same fault twice: split the shot or show it another way.
- **Join.** `canvas_timeline_ops` `action` "create" with the scenes in story order as `clips`, the music as `audio` and the `ratio`. The music goes under the voices and longer music is cut to end with the picture, so leave the volumes alone unless the user asks. To trim, `action` "edit", step trim_clip with `clip` (the scene's node id) and `start` and `end` in seconds of that scene's own video, before captions. To start a narration with its scene: `action` "edit", step move_clip with `clip` (the voice's node id) and `at`; one that is still speaking pushes the next one later, so check the times in the answer. Then captions (`action` "captions"; bigger or colored: a style_captions step), then `action` "export" with `format` "mp4". When nothing needs trimming and no captions are wanted, `export` "mp4" in the create call does it at once. While it answers `running`, rest as its message says, then ask with `action` "export" and the timeline's `node_id`; creating again would make a second timeline. You are done when the finished video is on the canvas: show it and give the link.
- **Join a music video.** Create the timeline without `export`, then `action` "edit", step mute_track with `track` "visual", so that only the song is heard, then export. Captions only when the user wants the lyrics on the screen.
- **Report.** With several scenes, run "breakdown" on the finished video and read it as someone who does not know the script; repair only what is free, then export the same timeline again. Give the video, one sentence about it, what is still off and what one more try would cost.
- **Change one scene later.** Edit and run only that scene's node, wait, then `canvas_timeline_ops` `action` "export" on the same timeline: a clip made from a node plays that node's current result, so the new scene is in by itself. If you made it on another node, first `action` "edit", step replace_clip with `clip` (the old scene's node id) and `node_id` (the new one). If you had trimmed the scene, check `start` and `end` again. The video exported before still shows the old scene until you do.

## Good to know

- Values you leave out get the same defaults as the buttons on the page. Pass only what the user asked for. Model ids and their options come from `canvas_models`.
- Files: pass a `file_id` from `files_list` or `media_upload` (in ChatGPT, a file the user attached: `media_import_url` with `attachments`). Results come back as `file_id` with a `url` that works for an hour.
- Large canvases come in pages (`next_offset`); read single nodes in full with `node_ids`.
- The user sees each change as it happens and may be editing too. When you change something you read earlier, pass the `revision` of that answer as `base_revision`. `missed_changes` means they changed something since: read again before you change those nodes.
- `op` "undo" takes back one call of yours. For a whole request that took several calls, pass the `revisions` that `canvas_manage` `op` "history" marks as `yours`.
- `canvas_sensitive_ops`: only when the user asked for exactly that. The app may ask them to approve each call, so put everything to delete in one call. If the app refuses the call, say so: they can allow it in the app, or do it on the canvas themselves.

## When it fails

- invalid_input: the message lists what is allowed. Fix that value and call again; do not tell the user it cannot be done or send them to another app before trying the matching `op`.
- canvas_changed: nothing was written, because the user or another app changed that after you read it. `nodes` shows it as it is now: redo your change on top of it and keep what they wrote. Read what did not fit (`more_ids`, a next offset) with `canvas_get` first.
- insufficient_credits: nothing was charged. Tell the user the price, the balance and where to add credits (`top_up_url`).
- An error with `created_node_ids`: those nodes are already there. Continue from them, do not repeat the call.
- paused_by_user: the user paused AI work on this canvas. Stop and ask them.
- quote_changed or quote_expired: nothing was charged. Call again with a new `idempotency_key`; ask again only when it now costs more than the user agreed to.
- A failed node is refunded (`refunded` shows the credits once they are back); an `uncertain` one is not failed. Say why it failed, and run it again only if the user wants (or inside a film total they agreed to), with a new `idempotency_key`.
