---
name: clip-shorts
description: Turn one long video (stream VOD, gameplay, podcast, interview, webinar, lecture, vlog) into several vertical shorts with shuut in one call - shuut takes the link, the uploaded file or an upload link the user opens on any device, transcribes it with speakers, picks the moments that stand on their own, reframes them for 9:16 (facecam over gameplay, speaker tracking, two-person split, blurred fit), adds word-timed captions, a hook title and post text, and saves every short as an editable shuut editor project - then check a sample, fix framing, captions, bleeps and effects, and hand over a table with MP4s on request. Use when the user asks for shorts, reels, TikToks, clips or highlights cut from a long video, a local file or a link (YouTube, Twitch or Kick VOD, X, TikTok, Instagram). Not for making new footage or shorts from a topic or prompt (make-video, promo-video), and not for trimming or polishing one clip the user already cut (editor-save).
---

# Cut a long video into editable shorts

One `shorts` call does the heavy work on shuut's servers: it fetches the video (or takes the uploaded file), transcribes it with who is speaking, picks the moments, cuts them, frames them for vertical and saves one editor project per short. Your part: bring the source in, start the job, wait, check a sample, fix what is off, and hand over the results. It works in chat apps without a shell too: an upload link takes the file from any device. Only shrinking a file and measuring MP4 files need a shell. Some installs add a helper, `scripts/shorts.mjs` next to this SKILL.md: use it if it is there; every step also works without it (the references give the plain ffmpeg commands). If `shorts` is not in your tool list, or a call returns tool_closed, Shorts is not open for this shuut account yet: say so and stop.

1. Get the source.
   - A link (YouTube, Twitch or Kick VOD, X, TikTok, Instagram, or a direct video file URL): pass it as `source` `{"url": "…"}`. A video the user did not make needs permission: ask once whether it is theirs, permitted or for reference, and pass `rights_confirmed` true only after they confirm.
   - A local file up to 1 GB, with a shell: upload it (see the upload skill: `media_upload` with `mime`, the exact `bytes` and the path as `filename`, run the curl line it returns, then `media_confirm`) and pass the `file_id` as `source` `{"file_id": "…"}`.
   - An upload link, for no shell (claude.ai, ChatGPT), a file over 1 GB (up to 4 GB) or a link our servers cannot download: start with `upload` true and no `source`. The result's `upload` has a `url` and the time it expires: give the user that url to open on any device (phone or computer, no login); they start uploading before that time (1 hour) and finish within 6 hours. The job goes on by itself when the upload ends.
   - A `file_id` source has no title: pass `name` (what the video is, for example the file's name without its extension) so its shorts get their own folder, Shorts/<name>; without it they go to Shorts/Untitled with other files' shorts. An upload link takes the uploaded file's name.
2. Start: call `shorts` with `action` "start", the `source` (or `upload` true), only the settings the user's words set (table below) and an `idempotency_key`. Tell the user in one sentence what you started (how many shorts, what length, what it looks for) so they can change it.
3. Wait: call `shorts` with `action` "get", the `job_id` and `wait_seconds` 35, again and again until the stage is done, failed or canceled. With an upload link, nothing moves until the file is in: after giving the link, wait for the user to say the upload finished (the page shows it), then call again. First `candidates` appear (the picked moments, not built yet): show them to the user once, one line each (source time and hook), so they see what is coming. Then finished shorts appear in `clips` (id, edit score, length, source `start` and `end`, hook, project and link) while the rest is still running: you may start checking them (step 4) before the job ends. Don't report progress on every call; `timings_ms` says how long each finished stage took if the user asks why it is slow. `action` "cancel" stops the job; projects already made stay, the unmade part is refunded.
4. Check a sample, not everything: the top 3 shorts plus one short per layout that appears in the results. For each, call `shorts` "get" with the `job_id` and `clip` (that short's id): its detail has the short's `layout`, `warnings` (what each one means is in `references/checks.md`) and `speakers`. Then call `editor_preview` with the `project_id`, `at` "captions", `height` 480 and an `idempotency_key` (one preview runs at a time, about 45 s each). Look for the problems in `references/checks.md`: a face or facecam cut off, captions over a mouth or the facecam, text outside the safe area, black or empty frames, an unreadable hook title, a dead first frame, a sticker over a face or the facecam.
5. Fix what you saw: `editor_save` with the `project_id`, a `spec_patch` and a new `idempotency_key` changes only those items and keeps the project's canvas, frame rate and blurred fill (recipes in `references/layouts.md` and `references/captions.md`: framing, captions, speaker colors, bleeps, stickers, sound effects, the cold open), then preview that short again. At most 2 fixes per short; whatever is still off goes in the notes column.
6. Deliver a table, best first: # · edit score · source time (mm:ss-mm:ss) · length · hook · link (`open_url`) · notes. Add one line on where they were saved (the Shorts folder) and that every short opens in the shuut editor to change by hand. The edit score ranks how well each moment works as a short within this video (hook, stands alone, payoff, energy); it is not a view or reach forecast, so call it the edit score and never "viral score".
7. MP4s only when asked: `editor_export` with the `project_id` (or up to 10 `project_ids`: repeat the same call for the rest) and an `idempotency_key` (wait with `editor_task_wait`). The server export takes at most about 38 s of 1080x1920 at 30 fps and about 19 s at 60 fps (game recordings are often 60 fps; when half the rate fits, the job makes a long short from a 60 fps source at 30 fps, with the warning fps_halved_for_export; longer than about 38 s, the warning export_too_long); for longer shorts, more than 10 or a quota refusal, the user exports from the editor at the link (it renders on their device). With a shell you can measure a downloaded MP4 (`references/checks.md`: the helper's check-render, or ffprobe and ffmpeg directly).
8. Posting, only when the user asks: call `shorts` "get" with `clip` for that short. Its detail has `post` (title, caption and up to 3 hashtags written from what was said) as a draft the user can change, and `cover_ms`, the suggested cover frame as milliseconds into the finished short (`cover_url`, when present, is that frame as a picture). With a connected account, `social_publish` with `account_id`, the exported MP4's `file_id` and the post's `title`, `caption` and `hashtags` only prepares the post. The user publishes it at the `confirm_url` it returns. It cannot set the cover: tell the user the time (as m:ss.s) to pick as the cover in the platform's app after posting (a TikTok draft: in TikTok). Never post on your own.
9. Follow-ups use the same source without uploading again: other or more moments → start again with the `file_id` from the result's `source`, a new `focus`, `ranges`, `count` or `seconds` and a new `idempotency_key`; one short longer or shorter → change that project (each short keeps 8 s of spare footage before and after, `references/moments.md`). A new job transcribes and charges the whole source again (1 credit per started 2 minutes of it, plus 2 per short), even with `ranges` or `count` 1: say so before starting one. A source that came by link or upload link has no `file_id`: start again with the same link, or a new upload link.

Example arguments for `shorts`:

```json
{ "action": "start", "source": { "file_id": "<video_file_id>" }, "name": "GTA night stream", "count": 12, "seconds": { "min": 15, "max": 45 }, "focus": "police chases and big crashes", "idempotency_key": "gta-vod-shorts-1" }
```

## Defaults

Use these unless the user said otherwise; ask only when the source itself is unclear. Turn the user's words into fields:

| Setting | Default | User says … → field |
|---|---|---|
| How many | by length (about one per 6 minutes of source, at least 3; 1 hour gives 10-20) | "give me 5" → `count` (1-40) |
| Length | talk 20-60 s, game moments 15-40 s | "under 30 seconds" → `seconds` `{"max": 30}` (5-180) |
| Ratio | 9:16, 1080x1920 | "square" → `aspect` "1:1"; also "4:5", "16:9" |
| Layout | chosen per scene: facecam over gameplay, speaker tracking, two-person split, blurred fit | "keep the whole frame" → `layout` "fit"; "stack", "track", "split", "full" |
| Captions | bold-pop, word by word, key words highlighted; in talk with two or more people, each speaker's lines get their own color | "Hormozi style" → `captions` `{"style": "hormozi"}`; also "pill", "one-word", "clean", "mrbeast", "none" |
| Hook title | on, first 0-3 s, from what was said | "no title" → `hook` false |
| Pauses and fillers | in talk, gaps over 0.55 s shortened and filler words ("um", "uh", "음") and repeated false starts cut; game moments untouched | "keep the pauses and ums" → `trim_silence` false |
| Transcription | with speakers and every word as said; plain fast transcription if that fails | "just be quick" → `transcriber` "fast" (no speaker colors, no speaker-following cuts) |
| Swearing | left as said | "bleep the swearing" → `censor` "beep" (a bleep over the word, its caption letters masked like f***) |
| Cold open | when the biggest moment comes more than 6 s in, its 2.5 s plays first, then a flash into the short | "no teaser at the start" → `cold_open` "off" |
| Sound effects and stickers | at most 3 built-in effects per short (one per 15 s, quieter under speech) and 2 emoji stickers, on a laugh or shout, a sudden loud sound, a punch-in zoom or a big on-screen moment | no start field: remove them per short (`references/layouts.md`) |
| What to find | the strongest self-contained moments | "only the funny parts" → `focus` (300 characters at most) |
| Where to look | the whole source | "from 1:20:00 to the end" → `ranges` (seconds). It only narrows where moments are picked: the whole source is still fetched, transcribed and charged, and it must still be 4 hours or less |
| Saved to | the user's space, folder Shorts/<title> (an uploaded file: Shorts/<name>) | team or brand work → `space` "team" and `folder` as in the editor-save skill |
| MP4 | none | "render them too" → `export` true (server export, one at a time) |

## Money

- Price only when the user asks or sets a budget (see the price-check skill): `dry_run` true returns the quote without starting; then start with that quote as `max_spend_credits`.
- The quote assumes the most shorts the job may make (and 4 hours for a link or an upload link, whose length is not known yet); what it does not use is refunded, and a failed job is refunded in full. Every job pays for the whole source's sound, also a follow-up job on the same source. Previews, fixes and saves are free (daily limits apply); exports use the user's daily export count.

## Honesty

- You saw frame sheets; you did not hear the sound. Say "measured" only for numbers you measured with ffmpeg or the helper, and say what you did not check (the shorts you did not preview, the bleeps and effects you did not hear).
- The edit score is a ranking inside this video. Never promise views, reach or virality, and never call a short "viral". Hook titles, post text and quotes come from what was said in the video; do not invent lines.
- Someone else's video needs the owner's permission to post; say so once when the source is not the user's.
- Talk about the user's shorts, not about tools, ids, stages or error codes: say what happened to their video and what you will do next.

## When it fails

The job's error is in `job_error` (its code) and `next_step` says what to do; the tool's own errors come back as the call's error.
- bot_check or login_required (the site blocked our servers, or the video needs a login), and private, geo_blocked, unsupported_site or download_failed: the same link fails again. Start again with `upload` true and give the user the upload link for the video file (step 1). For a private or members-only video, ask for the user's own file.
- unreadable: the file is not a video we can read. Ask for another file (an MP4 is safest) through a new upload link.
- upload_expired: the upload did not start within 1 hour or finish within 6. It was refunded in full; start again with `upload` true for a new link and tell the user the time limits.
- transcribe_failed: too much of the speech could not be transcribed. It was refunded in full and does not count toward the daily job limit: start again once with a new `idempotency_key`; if it fails again, say so (`ranges` does not help: the whole source is transcribed).
- grant_daily_cap (when starting): today's limit for credits granted to this account is used up. Nothing was charged and the balance is not low: say that the limit resets at 00:00 Korea time (the error gives the exact time) and start again after it with a new `idempotency_key`; credits the user paid for still work. Never tell the user to add credits for this.
- Too long (over 4 hours): only a part of 4 hours or less can go in, and `ranges` does not get around it. With a shell, cut that part (`references/long-sources.md`: `shrink --start --end`, or ffmpeg) and upload it; without one, ask the user for a file of that part through the upload link. Too big: shrink it or use the upload link (up to 4 GB). Too short (under a minute): edit it directly with the editor-save skill instead.
- invalid_input names the field: fix it and start again with a new `idempotency_key`. no_team: `space` "team" but the account has no team; save to the personal space. The same key returns the same job, so a retry after a cut-off call is safe.
- Some shorts are missing: the job leaves out moments that overlapped, repeated, showed menus or black screens, were sponsor reads, sat at the very start or end of a stream, or lacked a payoff (`rejected_count`). Mention it in one line if the user expected more.
- Busy (two jobs running): wait for one with `action` "get", or cancel it.
- daily_limit (when starting): this account started as many shorts jobs as its plan allows in the last 24 hours. Nothing was charged and the source is fine: do not retry now or with another file; tell the user, and start again with a new `idempotency_key` after `retry_after_seconds` (when the oldest of those jobs is 24 hours old).
- unavailable: our servers were busy or not ready. Nothing was charged and it is not the user's fault: start the same request again in a few minutes with a new `idempotency_key`; do not ask for another file or link.
- upload_too_long: the uploaded video is longer than the upload link allowed. It is not counted; start again with `upload` true for a new link (with `max_spend_credits` high enough for its length, or none). A link takes at most 5 new files; after that (upload_restarts) start again for a new link.
- A fix is refused because the user edited the project meanwhile: read the project again (`editor_project_get` with `include_spec` true) and patch the current items, or leave that short as it is.
