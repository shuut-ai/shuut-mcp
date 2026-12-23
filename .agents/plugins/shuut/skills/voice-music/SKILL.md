---
name: voice-music
description: Make voice-overs, multi-speaker dialogue, background music and sound effects with shuut, clone the user's own voice, clean a noisy voice recording, offer music when the user wants a popular song, or score and dub an existing video. Use when the user asks for narration, text to speech, a voice, their own voice, music, BGM, a jingle, a sound effect, a cleaner voice or captions timing (내레이션·BGM·효과음·잡음 제거·더빙).
---

# Voice-over, dialogue and music

Answer the user in their language.

1. Call `voices_list` to choose a voice (and the model it belongs to). Without a voice, shuut reads with Adam on elevenlabs/flash-v2.5, the default model. It also lists which models take `emotion` and `pace`, and the user's own cloned voices (ids starting with `vc_`).
2. Call `generate_audio` with mode "speech" and `text`; each line becomes one audio file (see “Direct the reading” for pauses and stress). For two to four speakers use mode "dialogue" with `turns`.
3. For music or sound effects use mode "music" or "sfx" with a `prompt` and `seconds`, or pass a `video` to score that video (the result follows the video's length; leave out `seconds` and `loop` then). With a `video`, the sfx result is that video with the sound added (MP4).
4. The call charges at once; only when the user asks for the price first or sets a budget, make it with `dry_run: true` before (see the price-check skill). The `generate_audio` description states the current line, character and length limits; a length outside the range is fitted to the nearest allowed length and the quote shows `requested_seconds` and `seconds_adjusted`.
5. Call `jobs_wait`; audio is usually ready in under a minute.
6. Show the result. Apps that show shuut's result card under the call (ChatGPT, claude.ai, Claude Desktop) play the audio there: do not paste its URL or ask the user to open it; give the URL only when the user wants to save the file. Elsewhere, share `outputs[].url`. To put the audio under a video, make a face speak it or edit it, pass its `file_id` to that tool (`editor_save`, `avatar_video_create`); never download it and upload it again. Mix voice, music and clips in Edit Studio (`editor_save`, editor-save skill), never by downloading them to ffmpeg or code; local tools are only for files that exist only on the user's device, a local render the user asks for, or a video the user won't save to the Edit Studio (offer to render it locally and hand over the file).

Example arguments for `generate_audio`:

```json
{ "mode": "music", "prompt": "Warm lo-fi instrumental for a skincare ad", "seconds": 20, "idempotency_key": "music-1" }
```

Example arguments for `generate_audio`:

```json
{ "mode": "speech", "text": "Meet the new serum. <break time=\"0.5s\"/> It sinks in fast!!!", "idempotency_key": "voice-1" }
```

## Direct the reading

The default model elevenlabs/flash-v2.5 (and elevenlabs/flash-v2.5-myvoice, the default for cloned voices) reads what is in `text`:

- End a sentence with "!!!" to shout it; "!!" barely changes it.
- `<break time="0.8s"/>` adds a pause, up to 3 s.
- `pace` 0.8-1.2 speeds it up or slows it down (a faster `pace` is read at 1.2).
- Write numbers as usual. In Korean text shuut writes them out as they are read (1,000원 → 천 원, 3가지 → 세 가지) before Flash reads them.
- Audio tags in brackets such as [whispers] or [laughs] are removed, because Flash would read the tag's name aloud. To whisper or use tags, pass `model` "elevenlabs/v4-tts" and put the tag before the words (or set `emotion`); that model ignores `<break>`.

## Related tools

- `dub_video`: translate the speech in a video into another language in the speakers' own voices. To match the lips to the dub, call `avatar_video_create` with mode "lipsync", the original as `video`, the dubbed result's `file_id` as `audio` (a video up to 60 s with a sound track works as `audio`) and `consent` (same rule as below).
- `avatar_video_create`: make a photo speak an audio file (mode photo), or re-sync a video's lips to it (mode lipsync).
- To change the voice in a recording or in a video's speech to another voice, use the preset `sound-voice-change` (`get_preset_instructions`); it follows the same voice consent as dubbing.
- To split a recording (MP3 or WAV) into separate speech, sound-effect and music files, use the preset `sound-stems` (`get_preset_instructions`); each result file names its `track`, and it follows the same voice consent.
- `captions_transcribe`: words with start and end times from an audio or video file (1 credit per started 2 minutes of transcribed audio, up to 5): tell the user in one line that it is paid and call it only after they agree. For a subtitle file, pass `format` "srt" or "vtt": the result then has the file text under that name, ready to save or hand over. Pass `language` (two letters, for example "ko") and `vocabulary` (up to 20 words the speech uses, such as brand and people's names) to get those words right. A WAV or MP3 longer than 10 minutes is transcribed for its first 10 minutes only (the transcript then says truncated and gives the source length in source_seconds); video up to 10 minutes and M4A up to 2 minutes (for a longer one, extract the sound as MP3 and transcribe that). Long results come in pages: while `transcript.next_offset` is set, call `jobs_result` with `transcript_offset` (and the same `format`) and join the pages in order. For captions in an `editor_save` project, build the `captions` items from the words in `transcript`, not from the subtitle file.
- `editor_save`: put the voice, music and sound effects under video clips with captions in one editable project (free); `editor_export` renders the MP4 (or WebM, GIF, M4A, WAV).

## Voices of real people

A cloned voice (`vc_...`) or dubbing uses a real person's voice: it must be the user's own or used with that person's permission. Pass `consent: true` only after the user confirms in this conversation. Never set it on your own. Asked for a celebrity's or another person's voice without their permission: say shuut cannot do that, and offer a similar voice from `voices_list` or a clone of the user's own voice.

## Clone the user's own voice

shuut clones only the user's own voice, with the same separate consent as the shuut app. It is free (one saved voice per account). In ChatGPT, if `voice_clone_create` is not among your shuut tools even after a tool search (that app can still have an older shuut tool list), cloning is not available in this app yet: say so, and offer a voice from `voices_list` or recording one in the shuut app at https://shuut.ai/sound?kind=myvoice.

1. The voice owner records about a minute of natural speech: WAV, MP3 or M4A (a phone voice memo works), quiet room, 20-180 seconds. If the user cannot make a recording file, they can record in the shuut app at https://shuut.ai/sound?kind=myvoice.
2. Upload it (see the upload skill): with a shell, `media_upload` with `bytes`, then PUT the raw bytes to `upload_url` and call `media_confirm`; `data_base64` only for a small file. If the error code is media_consent_required (only an account that withdrew the one-time upload notice gets it), the user must accept the notice again in a browser at https://shuut.ai; you cannot accept it for them.
3. Call `voice_clone_create` with `name`, `audio` (the file_id), `consent: false`, an `idempotency_key` and `dry_run: true`. It checks the recording without cloning and returns the `notice` (purpose, data, retention, processors, the right to refuse, policy links). Show the user that notice as it is.
4. Ask the user to confirm in this conversation that the recording is their own voice and that, having read the notice, they agree to have it cloned for use in shuut. This consent is separate from shuut's terms; do not continue without it, and never assume it.
5. Only then call `voice_clone_create` with `name`, `audio` (the file_id), `consent: true` and an `idempotency_key`. It runs in the background: resend the same arguments until `status` is `done` (gives `voice_id`) or `failed` (read `error.next_step`). Never change the key while it is running.
6. Read a script in that voice: `generate_audio` with mode "speech", `voice` set to the `vc_...` id, `model` omitted (or one of `my_voices[].models` from `voices_list`), `consent` true (the user confirmed it is their own voice) and an `idempotency_key`. For a talking avatar, pass the resulting audio `file_id` as `audio` of `avatar_video_create`.

shuut does not import voice ids from other services. `voices_delete` deletes a voice (or all, withdrawing consent, which also stops clones still in progress) at shuut and the provider; use it only when the user asks.

## Clone the voice from the creator's reels

When the creator wants the voice in their posted reels cloned instead of recording a sample. Each model step below charges at once; say so before the first one.

1. Use the reels' `file_id`s (imported with `social_media_import` or uploaded originals; see the upload skill). Keep only reels where the creator alone speaks, and ask them to confirm it is their own voice.
2. If music or effects play under the voice, split them off first. `generate_audio` mode "stems" takes only MP3 or WAV: turn the reel's sound into a WAV (a scratch project holding the reel, `editor_export` with `format` wav, then delete that project; or ffmpeg with a shell), run stems on it with `consent` true after that confirmation and an `idempotency_key`, and keep the output whose `track` is speech.
3. Per reel, `generate_audio` mode "veed-clean" with `source` = that speech file (or the reel itself when nothing plays under the voice), `options` {"outputFormat": "wav"}, `consent` true and an `idempotency_key` (a new one per reel): the speech, cleaned, as an audio file.
4. Cloning needs 20-180 s of speech in one file. If one reel is too short, put the speech files back to back in a scratch project (`editor_save` with a `spec` whose audio items are those files, lane voice, one after another, no music), `editor_export` it with `format` m4a, then delete the scratch project (`editor_project_update` action "delete").
5. Clone with steps 3-5 of “Clone the user's own voice”: `voice_clone_create` with `name`, `audio` (the speech file's id), `dry_run: true`, `consent: false` and an `idempotency_key`, show the notice, and only after the creator agrees here, the same arguments with `consent: true` and without `dry_run`, resent with the same key until it is done. Keep the `vc_` id outside any saved editing style.

## Narrate in the creator's voice

For a narration take of “이 영상 내 스타일로 편집해줘” (the creator-style skill decides when).

1. `voices_list`: find the creator's `vc_` voice. None yet: clone it (above) or offer a stock voice, saying it is not their voice.
2. `generate_audio` mode "speech", `voice` = the `vc_` id, `model` omitted, `consent` true (the creator confirmed it is their own voice), an `idempotency_key` and `text` = the script with one line per beat. Each line becomes its own audio file, so each line's length is known. With `dry_run: true` the quote gives the estimated seconds per line: use it to shorten a line longer than its beat before paying.
3. `jobs_wait`; keep each line's `file_id` and seconds in order.
4. Place the lines with the creator-style skill (“Choose the take”) or the editor-save skill: one `audio` item per line, lane voice, `duck_trigger` true, at its beat, one caption per line, the source sound muted or lowered. Export and read the loudness (creator-style, “Review before handing over”).

## Clean a noisy voice recording

For “목소리 잡음·에코 없애줘”. This is sound; grain in a dark picture is a different fix (the edit-video skill).

1. In an edit project, try the free editor steps first (the edit-project skill, “Clean a voice”: noise reduction, voice EQ, loudness).
2. Still noisy or echoing: `generate_audio` with `mode` "veed-clean", the recording or video as `source` and `consent` (only after the user confirms it is their voice or the speaker agreed). It charges at once and returns the cleaned speech as an audio file.
3. Put it back under the picture: an `audio` item (lane voice) at the clip's start with the clip muted (the editor-save skill, section 5), then export a short part and listen, or ask the user to.

## A popular song (요즘 그 노래 넣어줘)

shuut cannot add commercial songs or fetch a song by name. Offer one of these instead: music made for the video (`generate_audio` with `mode` "music" and a `prompt` with the tempo, mood and instruments, never the song's title or artist), a track the user has the rights to (upload it, see the upload skill), or adding the song in TikTok or Instagram when posting, from the app's own music library. A song identified in a reel is a name only: never its audio.
