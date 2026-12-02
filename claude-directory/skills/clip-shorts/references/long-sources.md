# Long sources, big files and links

## Contents

- Limits
- Links
- The upload link
- Files over 1 GB
- OBS recordings and several audio tracks
- Hosts without a shell
- Very long sources

## Limits

| What | Limit |
|---|---|
| Source length | 4 hours: a longer source is refused even with `ranges` (which only narrows where moments are picked); cut a part of 4 hours or less first (`shrink --start --end` below, or ffmpeg) and upload that |
| Shortest source | 1 minute (shorter: edit it directly, see the editor-save skill) |
| Link download | up to about 4 GB, fetched at up to 1080p and 60 fps |
| Upload link (`upload` true) | 4 GB per video; start within 1 hour, finish within 6; not counted toward the daily upload amount |
| File uploaded with `media_upload` | 1 GB per video; uploads count toward 10 GB a day |
| Shorts per job | 40 |

## Links

- Works with YouTube, Twitch and Kick VODs, X, TikTok, Instagram and direct video file URLs (https, no login). Private, members-only, region-locked or live-now streams fail: use the upload link with the user's own file, or wait until the stream's VOD is up.
- Someone else's video needs permission. If the user already said the video is theirs ("my video", "I made", "내 영상") or permitted, pass `rights_confirmed` true; ask once only when that is unclear, and then pass it true only after the user confirms it is theirs, permitted, or reference use. Posting someone else's shorts needs the owner's permission anyway.
- A link is the easiest way for long streams: nothing to upload and the 4 GB server download is larger than the 1 GB upload.
- Sites sometimes block our servers (a bot check, or a login wall). The job then fails with a code that says so, and the same link fails again: switch to the upload link.

## The upload link

Start the job with `upload` true and no `source`. The result's `upload` has the `url` and the time it expires. Give the user the url in one line: they open it on any device (no shuut login needed: the link itself is the permission, so share it only with them), pick the video file, and the page uploads it in parts. They start within 1 hour of the link and finish within 6; the job then continues on its own. Wait for the user to say the upload finished, then call `shorts_get` with the `job_id`.
- Nothing is charged (Shorts is free). A link that expires before the upload is done does not count toward the daily job limit (start again for a new link).
- The result's `source` has no `file_id` afterwards: for another job on the same video, the user uploads again (or give a link).
- Use it for: no shell, a file over 1 GB, a site that blocks our servers, or a phone recording the user has on another device.

## Files over 1 GB

The simplest way is the upload link above (up to 4 GB as it is, no shrinking). To upload it yourself with `media_upload` instead (1 GB at most), shrink it first. If this skill folder has `scripts/shorts.mjs` (some installs do not; then use the commands after it), run it (Node 18+, ffmpeg and ffprobe; it never changes the original):

```sh
node <this skill folder>/scripts/shorts.mjs probe "stream.mkv"
node <this skill folder>/scripts/shorts.mjs shrink "stream.mkv"
```

`shrink` writes `stream.shorts.mp4` next to the source: H.264/AAC MP4 with the short side at 1080, 720 or 540 px (what fits the budget), the source frame rate up to 60 (30 when the budget is tight), aiming at 950 MB. It prints progress on stderr and the output path, size and settings as JSON. About 3 hours still fits at 540p; for longer files keep a part with `--start 1:00:00 --end 3:30:00` (then add the start to times in the copy to get original times). Upload the result with `media_upload` (one file per call; over 100 MB it comes back in parts with one curl line).

Without the script (video kb/s = 7,400,000 ÷ seconds − 128, at most 8000; 2600k below fits a 45-minute file):

```sh
ffmpeg -i stream.mkv -map 0:v:0 -map 0:a:0 -vf "scale=-2:1080,format=yuv420p" -c:v libx264 -preset veryfast -b:v 2600k -maxrate 3900k -bufsize 5200k -c:a aac -b:a 128k -ar 48000 -ac 2 -movflags +faststart stream.shorts.mp4
```

To look at a file without the script: `ffprobe -v error -show_entries format=duration,size:stream=index,codec_type,codec_name,width,height,avg_frame_rate,channels -of compact "stream.mkv"`.

## OBS recordings and several audio tracks

- OBS records MKV by default, which is not a `media_upload` type: `shrink` copies it into MP4 without re-encoding when it is under 1 GB and already H.264/AAC. Without a shell, try the upload link with the MKV as it is.
- With several audio tracks, track 1 usually holds the full mix and other tracks hold the mic or the game alone. `probe` shows `mean_db` per track (a silent track is near -91 dB or `-inf`).
- Transcription and moment picking work best with the voice clearly audible over the game: keep the full mix (`--audio 1`), or mix the mic and game tracks yourself with `--audio 2,3` when track 1 is empty or game-only.

## Hosts without a shell

In claude.ai, ChatGPT and other chat apps:
- A link is a good route: pass it as the source.
- A local file of any size up to 4 GB: the upload link (`upload` true) — the user opens it on their phone or computer and picks the file.
- A small file can also go through `media_upload_open`, a window where the user picks it (window uploads take videos up to 100 MB); in ChatGPT an attached file goes through `media_import_url`.
- Previews, fixes and saves all work without a shell. MP4s come from the server export (1 to 3 at a time, as the account's daily render minutes allow — see Server MP4s in SKILL.md), or the user exports from the editor.

## Very long sources

- The job reads all of it; one hour yields about 10-20 shorts. For a 3-4 hour stream, ask for more with `count` (up to 40) or point it at the best parts with `ranges` (it narrows only the picking: the whole source is still fetched and transcribed).
- Results arrive while the job runs: start checking the first shorts early.
- To try a different angle on the same stream later, reuse the `file_id` from the result's `source` (no new download or upload). It is a new job, so the whole source's sound is transcribed again and it counts toward the daily job limit: tell the user before starting it. A source that came by link or upload link has no `file_id`: start again with the same link, or a new upload link.
