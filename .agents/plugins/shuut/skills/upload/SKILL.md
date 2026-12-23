---
name: upload
description: Bring the user's own image, video or audio file (or a font for editor captions, or their own posted Instagram reels) into shuut and get a file_id for other shuut tools. Use when the user gives a local file or a public URL to use in shuut (to edit, transcribe or pass to another tool as an input), or wants to use reels they already posted.
---

# Use the user's own file

Answer the user in their language.

Every tool that takes an image, video or audio input takes a shuut `file_id`. Uploading and importing are free (the account's daily upload limit applies).

1. The first time an account uses shuut through MCP, shuut records the account's one-time media upload notice as accepted, so uploads and imports work right away. Only an account that withdrew that notice gets media_consent_required from `media_upload` and `media_import_url`: the user must accept it again in a browser (sign in at https://shuut.ai and upload any file there). You cannot accept it on the user's behalf: ask the user to do it, then retry.
2. If the file is on the public web: call `media_import_url` with its https URL and use the returned `file_id`. The URL must serve the file itself (not a web page) without a login. A TikTok, Instagram, YouTube or X post link is a page, so it is refused: for the user's own post use their original file (camera roll, the app's export) or, on a connected Instagram, “The user's own Instagram posts” below; a long video of theirs (YouTube, a stream) goes by its link into the long-video-to-clips workflow on the full connection; to study how a post is edited, the measurement in the creator-style skill (by link, after the user confirms they may use it); to remake a short reference as their own new video, the creator-research skill. Never download someone else's post to post it again.
3. In ChatGPT, a file the user attached in this conversation goes to `media_import_url` as `attachments` when that field is in your tool list (it is shown only there); if it is not (some apps still have an older shuut tool list), ask the user for a public https link to the file (step 2).
4. If the file is local and you can run shell commands: call `media_upload` with `mime` and the exact `bytes` (or `files` for several, which returns one curl line for all), then send the raw bytes to `upload_url` with HTTP PUT and the given Content-Type header from your shell. This is shuut's own upload: do it even when the user asked to use only shuut tools. If curl says `Could not resolve host` or `Operation not permitted`, your shell has no network: ask the user to allow it (in Codex, approve running the command outside the sandbox, or set `network_access = true` under `[sandbox_workspace_write]` in the Codex config). Do not work around it by printing the file as base64 in the shell and sending that: the base64 floods your context, large files get cut off, and the upload fails. For example:

   ```sh
   curl -X PUT -H 'Content-Type: image/png' --data-binary @photo.png '<upload_url>'
   ```

   If you cannot run shell commands, call `media_upload_open` if it is in your tool list: it opens a window where the user picks the files, and it returns their `file_id`s. If it is not in your tool list or no window appears, ask the user for a public URL (step 2). `data_base64` (the file as base64 in the call) is only for a small file when nothing else works: the server takes up to 4 MB, but clients often cut base64 near 1 MB (about 750 KB of file), and a cut file is refused as base64_truncated. With a shell, use the PUT above. The result of `data_base64` is the file itself with its `file_id` (no PUT or `media_confirm`), and the same content within 15 minutes returns the same `file_id`.

   For a single video over 100 MB (up to 1 GB), pass the original local path as `filename`. You get `parts[]` (no `upload_url`) and a `curl` line that PUTs the parts with their headers. Keep the `upload_id` and part URLs. If you omitted `filename` on the first call, set SHUUT_FILE to the original path before running the line. In that case part URLs cannot be reissued: use the original URLs for missing parts, or start over without `upload_id` if you need new URLs. Never guess the path.

   Run the line, then call `media_confirm` with the `upload_id`. On a retryable join error, repeat `media_confirm` without resending. Wait for parts in progress, then send only the missing parts and confirm again. If you supplied `filename` on the first call and `media_upload` lists `upload_id` as an input, get fresh part URLs with the same `mime`, `bytes`, `filename` and original `upload_id` only if the file is unchanged. If that input is missing, use the original part URLs or start a new upload. For a different or edited video, omit `upload_id` even when the name and size match.

5. Call `media_confirm` with the `upload_id` (or `upload_ids`) to get the `file_id` (status "pending" means the bytes have not arrived yet; `last_error` explains a rejected attempt, and the same `upload_url` can be retried until it expires).
6. Pass the `file_id` to any tool that takes an image, video or audio input. Outputs of earlier jobs already have a `file_id`: pass it as it is (never download a result to upload it again), and `products_list` returns saved product photo file_ids. To add files to an existing editor project, first check plan availability as in edit-project. If available, give their file ids to a `media_import_file` step of an `editor_run` plan. Otherwise give the project's `open_url` for manual import; uploading alone does not add files to the timeline. When the user wants you to remember what is in a file, save a short note on it with `files_note` (it replaces the earlier note, which `files_list` shows: keep what is still true); `files_list` finds files by their notes. `assets_delete` removes a job from the history, a saved product or a brand kit (it cannot be undone: ask the user first). There is no tool to delete an uploaded file: uploads and results are kept privately until the account is deleted, and to erase a file completely the user asks shuut support; the contact address is in the privacy policy at https://shuut.ai/legal/privacy.
7. If you edited a video for the user locally (ffmpeg or another editor), upload its clean sources and the final render, then save the final video with `editor_save` (auto-save is a setting of the user's shuut account, on unless turned off at https://shuut.ai/account#apps; on autosave_off ask the user once and save only on a yes, with `user_requested: true`; not if the user said not to save; not intermediates, previews or candidates), and give the user the project's `open_url` and where it was saved. Saving the same video again updates its project: always pass `key` = the final output file path, plus its `project_id` if you have it (see the editor-save skill).

Example arguments for `media_upload`:

```json
{ "mime": "image/png", "bytes": 245760, "filename": "mug.png" }
```

## Several local files at once

For up to 10 local files, call `media_upload` once with `files` instead of `mime`/`bytes`/`filename`. Give each item's exact `bytes` and its path as `filename` (up to 120 characters; an absolute path or one relative to the folder you will run curl in, never starting with `~`, which curl cannot read inside quotes):

```json
{ "files": [{ "mime": "image/png", "bytes": 245760, "filename": "mug.png" }, { "mime": "video/mp4", "bytes": 8123456, "filename": "clip.mp4" }] }
```

Read every size in one shell command instead of guessing (`bytes` is the exact size): `wc -c mug.png clip.mp4` prints the exact bytes of each file. Uploads need no shuut sign-in in the shell: each `upload_url` is a short-lived link for that one file, so never put a token or password in the command.

Every item is checked before anything is created: if one has a wrong type, is too large or has too long a name, the call fails naming that item and nothing is created; fix it and send the whole list again. The hourly and daily upload counts, the daily 10 GB size limit (the last 24 hours) and the failed-upload limit are checked up front for this call only, not reserved: a PUT can still be refused with 429 if other uploads use them up first. `media_confirm` shows such a refusal as `last_error`.

The result has `uploads[]` (one `upload_id`, `upload_url` and `headers` each, same order) and `curl`, one shell line that PUTs each file separately and prints `files[N] failed` for any that did not go through (replace any `<file N>` with the path). Then call `media_confirm` once with `upload_ids`: `uploads[]` gives each file's `file_id` or why it is not ready (`pending`, `expired`, `last_error`, or an error such as not_found), and `ready`/`not_ready` count them. Some can be ready while others are not: retry only those.

Limits: images 20 MB, audio 20 MB, video 1 GB (one file per `media_upload` call; over 100 MB it comes back in parts, see step 4; `files` and `media_import_url` take videos up to 100 MB), fonts 40 MB. Types: PNG, JPEG, WebP, AVIF, HEIC (stored as JPEG), MP4, MOV, WebM, MP3, WAV, M4A, and TTF, OTF, WOFF, WOFF2 fonts (`font/ttf` etc.), which only editor text uses: other tools refuse a font `file_id`.

## The user's own Instagram posts

To use reels or posts the user already published (for example to learn their editing style), import the originals instead of passing links: a link is a web page, not the file. `social_media_list` (type "reels" or "all", limit, cursor) lists the posts of the user's connected Instagram business or creator account (or connected Threads account) with date, caption start and whether the original can be imported (a video's length is known only after import); pass account_id only when several accounts are connected (account_choice_required lists them). `social_media_import` takes `media_ids` (up to 10 per call) and returns one file id per post. not_connected: show the returned connect_url. Neither tool is in ChatGPT: there the user attaches the files. A post marked not importable or media_url_withheld (Instagram withholds the original of a reel with licensed music) or a failed import: ask for the user's own original (the camera roll file or the editing app's export) and upload it (step 4, or `media_upload_open`); never fetch its post link instead, and ask the user for its song name.

## People in files

Photos, videos and voices of people may only be used if they are the user's own or the person gave permission. Some tools take `consent`: pass `consent: true` only after the user confirms in this conversation that the person gave permission. Never set it on your own.
