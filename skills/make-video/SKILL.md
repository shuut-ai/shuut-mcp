---
name: make-video
description: Generate videos with shuut (Seedance, Kling, Veo and other video models) from text, a first frame, first and last frames, or reference images, and extend clips. Use when the user asks to create, animate or extend a video.
---

# Make a video

Answer the user in their language.

1. For image-to-video, first get a `file_id` for the start image (see the upload skill, or use the `file_id` of an image you generated).
2. Optional: `models_explore` with kind "video" lists model ids and per-second prices (a short summary row each); for one model's lengths, ratios and resolutions, call it again with model set to that exact id, or with `fields` "full". Without `model`, shuut picks one that fits the inputs.
3. Call `generate_video` with `prompt` (and `first_frame` if any), `seconds`, `ratio` and `idempotency_key`; it charges at once (video is billed per second for most models). Only when the user asks for the price first or sets a budget, call it with `dry_run: true` before that (see the price-check skill). With a `first_frame`, most models make the video in that picture's shape: leave `ratio` out (or give the picture's own ratio). For another shape, first make the picture in that ratio (`image_edit` operation expand, or `resize_image`) and pass that `file_id` as `first_frame`; a ratio far from the picture's is refused before anything is charged.
4. Call `jobs_wait` repeatedly until `done` is true (1-5 minutes; each call waits up to 40 s).
5. Show the result. Apps that show shuut's result card under the call (ChatGPT, claude.ai, Claude Desktop) play it there: do not paste its URLs or ask the user to open them; give `outputs[].original.url` (full resolution, when present) or `outputs[].url` only when the user wants to save the file. Elsewhere, share `outputs[].url` for playback and `outputs[].original.url` for the full-resolution source when present. Both expire at their stated times; `jobs_result` returns fresh ones. The original object has file_id, url, url_expires_at, mime and, when known, bytes, width, height, seconds and codec. To use the clip in another tool (extend it, add sound or a lip-sync, put it in an edit), pass its `file_id`; never download it and upload it again.
6. To continue the clip, call `generate_video` with `extend_video` set to the output `file_id`. To start the next shot from where this one ends, `video_frame` (free) turns the clip's last frame into an image `file_id`; pass it as `first_frame` of the next `generate_video`.
7. To make one finished video from several clips, voice and music (cuts, captions, logo), pass their `file_id`s to `editor_save`, then `editor_export` for the MP4 (or WebM, GIF, M4A, WAV) (see the promo-video and editor-save skills). Build and change it there: never download the results to cut, mix or render them with ffmpeg or code. Local tools are only for files that exist only on the user's device, a local render the user asks for, or a video the user won't save to the Edit Studio (offer to render it locally and hand over the file).

Example arguments for `generate_video`:

```json
{ "prompt": "The camera slowly pushes in as steam rises from the cup", "first_frame": "<image_file_id>", "seconds": 5, "idempotency_key": "cup-video-1" }
```

For a multi-shot film from a shot list, use `director_create` (`plan_write` with kind director drafts the shot list for free); to compare takes cheaply, make 480p drafts with `draft: true` and finalize only the chosen one with `director_finalize` (within 14 days, same take). For several clips at once, use `generate_video_batch` (see the batch skill). shuut expands a short prompt for the model; when you send an exact, detailed prompt (for example to Seedance) and want it used word for word, pass `enhance: false`. To reuse the same person or place across films (not in ChatGPT: use the shuut Cinema Studio in the browser there), save its image once with `director_library` (action save: the image file_id, a name, kind cast or place; for a cast, use face or outfit); action list returns its file_id and, for a cast, use face or outfit only when set, to put into `director_create` references (kind person or place, the same name). Faces must be the user's own or with permission.

Other ways to start a video:

- `director_frame_create` makes a first frame that keeps a product photo exact; `avatar_scene_create` makes first frames of a person presenting a product (then `avatar_video_create`).
- `avatar_video_create` makes a person talk to an audio file: mode photo, lipsync, stock (a stock presenter, no photo needed) or product_review. `models_explore` kind video rows with `avatar_mode` (ask with `fields` "full") are the other models for that mode (pass the id as `model`; stock rows list `avatars`).
- `story_scene_create` makes the frames of a consistent story one by one (pass the previous frame's `file_id` as `previous`; `plan_write` with kind scenes drafts them).
- `photo_template_create` turns a photo into a short 9:16 video in two steps: `step` still (the first frame), then `step` video. The server writes the prompts.

## When it fails

- If `quote.seconds_adjusted` is true, the length was fitted to what the model or account allows: tell the user the billed `seconds`.
- A failed or cancelled job is refunded in full, except error.code outcome_unknown (see the price-check skill): check the same job_id later with `jobs_get` and do not resubmit.
- A photo of a real person needs the person's permission; see the upload skill for `consent`.

## Detail shots for an edit

For “디테일샷 몇 개 생성해서 필요할 때 활용해줘” on a reel the user is editing. Each shot is a paid step; say how many you plan before making them.

1. **Read the mood** from the edit: a frame sheet (`editor_preview`) or the style's scene sheet gives the palette, light, lens distance, ratio and fps. Take one or two reference frames with `video_frame` with `video`, `at` (clean moments of the product or subject) and the reel's `ratio`.
2. **Pick the moments** that need a closer look: texture, hands using it, a label, before and after. Two to four shots are usually enough, each made at the model's shortest length (often 4 s; a shorter `seconds` is raised and billed at that length) and trimmed when placed.
3. **Make them.** A still: `generate_image` with those frames in `references`, the reel's `ratio` and a prompt that keeps the same light and color (“macro close-up of the knit texture, same warm window light and muted beige palette as the reference, shallow depth of field”). A moving shot: `generate_video` with the frame or that still as `first_frame` (not `reference_images`), `audio` false and a slow single camera move; leave `ratio` out, as the shot follows the picture's shape (step 3 at the top). Pick the `model` and `resolution` that make at least the reel's size (the reel's short side, 1080 for a 1080×1920 reel; `models_explore` with the model id lists its resolutions): left to auto-pick, a 768×1344 take laid over 1080×1920 looks soft next to the footage. Never invent features the product does not have.
4. **Tag each result**: after `jobs_wait`, call `files_note` with the result's `file_id` and a `note` such as "broll:<style name> knit texture, warm window light", so `files_list` with `query` "broll:<style name>" finds them for the next edit.
5. **Place them** as muted overlay cutaways over speech, trimmed to 0.6–1.5 s each even when the take is longer, or as an inserted shot in a pause, with the same color settings as the shot around them, and check the seams with `editor_preview` (the creator-style skill, “Patch one moment”; editor-save section 5 for `spec_patch`). A 24 fps take judders in a 30 or 60 fps reel: run `video_tools_create` operation fps_boost on the whole take first, before trimming (it refuses clips under 1 s; edit-video skill).
