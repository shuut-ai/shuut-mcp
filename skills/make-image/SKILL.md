---
name: make-image
description: Generate images with shuut (GPT Image, Nano Banana, Seedream and other image models) from a text prompt and optional reference images, including YouTube thumbnails and Reels or Shorts covers from a frame of the user's video. Use when the user asks to create, draw or render a picture, poster, product shot, illustration, thumbnail or cover (썸네일·커버).
---

# Make an image

Answer the user in their language.

1. Optional: `models_explore` with kind "image" lists the image models (a short summary row each); for one model's ratios and resolutions, call it again with model set to that exact id, or with `fields` "full". Without `model`, shuut uses its default photo model.
2. Call `generate_image` with `prompt` and `idempotency_key`; it charges at once and returns a `job_id` in about a second. Only when the user asks for the price first or sets a budget, call it with `dry_run: true` before that (see the price-check skill). Reference images go in `references` as `file_id`s (see the upload skill).
3. Call `jobs_wait` with that `job_id` until `done` is true (usually 10-60 s).
4. Show the results. Apps that show shuut's result card under the call (ChatGPT, claude.ai, Claude Desktop) already show them there: do not paste `outputs[].url` or ask the user to open it; give a URL only when the user wants to save the file. Elsewhere, show each `outputs[].url`. The URLs expire at `url_expires_at`; `jobs_result` returns fresh ones. To edit or reuse a result, pass its `file_id` to the next tool; never download it and upload it again.

Example arguments for `generate_image`:

```json
{ "prompt": "A ceramic mug on a linen tablecloth, soft morning light", "ratio": "1:1", "count": 2, "idempotency_key": "mug-1" }
```

For several prompts at once, use `generate_image_batch` (see the batch skill). For one-click presets (for example resize-image or scenes-pro), call `get_presets` and `get_preset_instructions`.

For detail shots matched to a reel the user is editing (references from its frames, tagged with `files_note` for reuse), follow the make-video skill, “Detail shots for an edit”.

## Thumbnails and covers (썸네일·커버)

1. From the user's own video: `video_frame` with `video`, `at` (the second with the best expression: ask, or look at a frame sheet first) and `ratio` "16:9" for YouTube or "9:16" for a Reels or Shorts cover. It center-crops to that ratio and is free.
2. `image_edit` with that frame as `image` and the change as `prompt` ("brighter, face larger on the right, plain background, big yellow text “3초 만에”"), or `generate_image` with the frame in `references` and a `prompt`. YouTube shows thumbnails at 16:9, 1280×720 or larger: a 16:9 frame from a vertical video is only 1080×608 and some models' default 1K output is smaller, so pass `resolution` "2K" to `image_edit` or `generate_image`.
3. Text: two to five words, in quotes in the prompt. Check the spelling on the result; fix a wrong word with `image_edit` with the thumbnail as `image`, `operation` "text" and `text_replacements`. It has to read at phone size.
4. Each step charges at once like any image (quote with `dry_run` only when the user asks). A real person's face needs their permission (`consent`, see the upload skill); a celebrity's face without permission is not offered.

## When it fails

- A failed job is refunded in full; read `error.code` and `error.message` from `jobs_get` before changing the prompt.
- content_blocked or a refused person photo: the model refused it and the job is refunded; tell the user the reason. Another model may accept it: try one only if the user wants to.
- To edit the result, pass the output `file_id` to `image_edit` (see the edit-photo skill).
