---
name: edit-project
description: Change an existing shuut Edit Studio project with the editor's own tools, the way a person edits by hand - cuts, silence and filler jump cuts, beat cuts, auto captions and caption styles, color, LUTs, speed ramps, transitions, 9:16 short videos from a long video, clips into a gap, NLE files (FCPXML, OTIO, EDL), SRT - live in the user's open editor tab or on the server, with frame checks and one-step undo. Use when the user wants to edit, fix, trim, restyle or reformat a video project they already have in shuut, or pastes an 'edit this shuut project' request.
---

# Edit a shuut project with the editor's tools

The Edit Studio's own editing tools (about 273: the same ones a person uses) run from here as plans. A plan is applied in the user's open editor tab when one is connected (they watch it change) or in the server's editor otherwise, and saved as a new revision. Editing is free; only `captions_auto` inside a plan spends transcription credits.

1. Find the project: `editor_projects_list` (pass `query` with a word of its name), or the 32-character `project_id` the user gave or pasted. If several fit, ask which one.
2. Read it once: `editor_state` with the `project_id`. The lines show tracks and elements with aliases (like e3a9fk for an element, t4b0ep for a track, m91d2x for a media file), start–end seconds on the timeline, and what is applied (fx:, filter:, tr: transition, silence:, st: sticker, text style). Long project: narrow with `from`, `to` or `track`. An alias comes from the item's own id, so the same item has the same alias in every tab and conversation; a deleted item's alias is refused. Note `where` in the result (live: the user's tab; server: no tab is open; see "Where it runs").
3. Look up only the tools you need: `editor_tools` with `query` (a few words, English or Korean: "silence", "speed curve", "자막") gives one line per tool, `name(arg*:type=default)`, * = required; `names` gives full input schemas. Do not list every category.
4. Send the whole change as one plan: `editor_run` with the `project_id`, `plan` (steps `{tool, input}`, up to 200) and a new `idempotency_key`. Choose steps in the order of "Choosing steps". If any step fails, every step is rolled back and the project is as it was. Credits a `captions_auto` step already spent are not returned by the rollback (unless the transcription itself failed and was refunded); sending the same clips again reuses that transcription without a new charge. Add `expect` for what must hold afterwards; for a large or deleting plan, send it with `dry_run: true` first and then again without it (new key).
5. Use the result instead of reading again: `diff` lines (+ added, - removed, ~ changed), `warnings` and each step's `steps[].warnings` (gaps, overlaps, slips under one frame, values snapped to frames), `revision` and `undo_token`. Read `editor_state` again only when the user changed the project in between (a newer revision) or you lost the lines.
6. Check the picture: `editor_preview` with the `project_id` and an `idempotency_key`, plus `at` "cuts" (clip starts), "captions" (caption middles) or "even" (the default), or `times` (up to 12 seconds on the timeline, instead of `at`). It returns one sheet of up to 12 frames; if `done` is false, call again with the same arguments and the same `idempotency_key`. With the user's tab open the sheet comes from that tab (`at` "captions" always runs on the server); on the server it counts toward a daily limit and runs one task at a time with exports. Look at the sheet, fix what is wrong with another plan and look again: at most 3 rounds, then tell the user what is left. The sheet shows pictures only: never claim you checked the sound.
7. Wrong result: if the result had an `undo_token` (a plan that ran live in the user's tab), `editor_run` with the `project_id`, that `undo_token` alone (no `plan`) and a new `idempotency_key` puts the project back as it was before that plan. On the server `undo_token` is null: follow the result's `warnings` and `next_step`. Reverting to the revision before the plan (`editor_project_update` with the `project_id`, `action` "revert" and that `revision`, the `revision` of your previous `editor_state` or `editor_run` result) is safe only while the plan's revision is still the newest: check with `editor_project_get` and `include_revisions`. If anything was saved after it, see undo_blocked in "When it fails".
8. Tell the user in one or two lines what changed and how to undo it (the undo_token, or the revision to revert to), with `open_url`. A plan is saved as soon as it runs: no `editor_save` and no export is needed unless the user wants a file.

Example arguments for `editor_run`:

```json
{ "project_id": "<project_id>", "plan": [{ "tool": "audio_remove_silence", "input": { "elementIds": ["e3a9fk"], "minSeconds": 0.4, "paddingSeconds": 0.08 } }, { "tool": "transition_apply_all", "input": { "type": "dissolve", "duration": 0.2 } }], "expect": { "noOverlaps": true }, "idempotency_key": "jumpcut-1" }
```

## Choosing steps

- A list of shots (a new rough cut, a remake of a reference): one `timeline_apply_spec` step with the whole shot list. To change a timeline that came from a spec: `timeline_get_spec`, change the values, then `timeline_apply_spec` with `replace: true` (the user's hand edits on the same ids stay).
- Repeated cuts are one macro step: `element_split_every` (every N seconds), `cut_pattern` (a rhythm or a jump cut, up to 2,000 pieces), `cut_ranges` (keep or remove ranges of one clip; `timeBase` "source" for seconds in the file), `montage_build` (pieces from many clips, optionally on the beat).
- The same change on many elements: give `elementIds`, or add `each` (a selector like `{"type":["video"]}`, `{"track":"t4b0ep"}`, `{"from":10,"to":20}`, `{"effect":["blur"]}`, `{"name":"[C12]"}`) and optional `pick` (odd, even, first:N, every:N, "1,3,5-8"). Inside `input`, "$it" is the element, "$it.start" its start, "$i1" its number, {"$alt":[1,1.15]} alternates and {"$lerp":[1,2]} ramps from the first to the last. Keep a selector as narrow as the request: `{"type":["text"]}` also picks titles and labels.
- Only then single steps. A later step can use an earlier result: "$prev.elementId", "$2.elementIds".
- Something already applied (fx:, filter:, tr:, st: in the lines): change it with the matching update, replace or remove tool (`effect_update_params`, `effect_replace`, `filter_set_intensity`, `filter_remove`, `transition_update`, `transition_remove`, `sticker_update`, `sticker_remove`) instead of adding it again.
- Times: 1.5, "1.5s", "36f", "00:00:01:06" (the timecode the editor shows), "1:02.5", or "+3f" and "-0.2s" relative to the element's current value. They snap to frames; a moved value is noted in `warnings`.
- Tools marked [확인필요] delete or overwrite. They are part of the plan like any other step, so the plan's one undo covers them (the `undo_token` in the tab, a revision revert on the server); tools whose work could not be brought back are not offered here. Tools that only move the user's view (playhead, selection, zoom) are not available either: pass element ids instead of selecting.

## Where it runs

`where` in each result says where the plan ran: live in the user's open editor tab, or on the server's editor (no tab). Both save the same revision. When no tab is open and the server editor cannot run the call, it returns needs_editor with `open_url` instead: then the user has to open the editor (see the paths below) and you call again. Pick the path for the app you run in:

- **Claude Code, Codex CLI and other agents with a shell**: when a result says `where` "server" (no tab), ask the user once whether to open the editor so they can watch the changes. On yes, open `open_url` from the result in their browser: `open "<open_url>"` on macOS, `start "" "<open_url>"` on Windows, `xdg-open "<open_url>"` on Linux. The user signs in to shuut there if asked; from the next call on, plans run live in that tab. On no (or no answer), keep going on the server and do not ask again. A needs_editor or source_too_large error means the server editor cannot run this: ask the same question.
- **Codex in the ChatGPT desktop app**: ask the user once whether to keep the editor open next to the conversation. On yes, open the returned `open_url` in Codex's built-in browser (its in-app browser tool, for example open_in_codex with a browser target) and leave it open after your turn ends, as the session page. Before each plan, check whether the tab for this project is still open: if it is, reuse it without reloading; if the user closed it, do not open it again (they chose to), and keep going on the server. Never open a second tab for the same project, and never build a URL yourself. The user signs in to shuut in that browser once.
- **claude.ai, Claude Desktop and ChatGPT**: the editor window opens in the conversation with the project's tracks. When the user taps a clip, caption or sound there, you are told "사용자가 편집 창에서 고른 것: C12 자막 … 3.20–5.10초" with the project_id: C12 or S3 is the item's id from the saved spec. Select it in a plan with `each` `{"name":"[C12]"}`. An id with `~` (S3~2: a piece cut from S3) names a piece no spec item has: read `editor_state` with `from` and `to` around its seconds and use that element's alias in `elementIds`. Keep a plan that picks items by name or by such a piece to 12 steps or fewer, so the result lists every step, and check `steps[].warnings` for the step on it. A request typed in the window's "이렇게 고쳐 줘" box arrives as the user's message with that item. When the user saves or deletes in the window, it makes a new revision: plan from that one.
- **Phones and apps without a browser for you**: use the server path; on needs_editor, give the user `open_url` and ask them to open it on a computer, then call again.

## Recipes

Each is one `editor_run` plan unless it says otherwise. Replace the aliases with the ones in your `editor_state` lines.

**Silence jump cut**: `audio_remove_silence {elementIds, thresholdDb, minSeconds, paddingSeconds}`. To see what it would cut first, add `"preview": true` (nothing changes). To cut again with other settings, give the cut pieces (silence: in the lines) as `elementIds`; `audio_restore_silence {elementIds}` puts the silence back.

**Filler words** (음, 어, 그, um, uh): the clip's file id is in the media list of `editor_project_get`. Call `captions_transcribe` with that file as `audio` and a unique `idempotency_key` (1 credit per started 2 minutes, charged at once; the same key returns the same job) and wait with `jobs_wait`. The words have times in seconds of the file; a long transcript comes in pages: while `transcript.next_offset` is set, call `jobs_result` with `transcript_offset` for the rest. Remove each filler, keeping 30–200 ms around the words next to it and never cutting inside a word, in one step: `cut_ranges {elementId, remove, timeBase}` with `timeBase` "source". `transcript.pauses` (0.5 s or longer) are ready-made places to cut too.

Example arguments for `editor_run`:

```json
{ "project_id": "<project_id>", "plan": [{ "tool": "cut_ranges", "input": { "elementId": "e3a9fk", "timeBase": "source", "remove": [[2.31, 2.62], [7.05, 7.4], [15.9, 16.35]] } }], "idempotency_key": "fillers-1" }
```

**Cuts on the beat**: `audio_detect_beats {elementId}` on the music, then `audio_cut_on_beats {elementIds, musicElementId, every}` (every 4 = once a bar) or `audio_align_to_beats {musicElementId, every}` to move every cut onto a beat, in the same plan.

**Auto captions with a style**: `captions_auto` runs only in the user's open editor tab (it spends transcription credits; the server editor refuses it with needs_editor): if no tab is open, ask the user to open the editor (see "Where it runs") before this recipe. `captions_auto {maxCredits, preview}` with `preview: true` returns the price and length without spending; then the real step with `maxCredits` set to that price (spoken clips only, up to 10 minutes; the language is detected). The new captions are the + lines of its `diff`: style only those in a second plan with `text_apply_preset {elementIds, preset}` and a `preset` such as "popular-variety-yellow" (not every text element: titles and labels would change too). If the diff list is cut short, take the track alias of those + lines and select with `each` `{"track": …}`, or read that track with `editor_state` and `track` to get every new caption.

Example arguments for `editor_run`:

```json
{ "project_id": "<project_id>", "plan": [{ "tool": "text_apply_preset", "input": { "elementIds": ["e5d10q", "e5d11r", "e5d12s"], "preset": "popular-variety-yellow" } }], "idempotency_key": "captions-style-1" }
```

**Several 9:16 short videos from one long video**: pick the moments (the user's choice, or sentences from `captions_transcribe`). For each short: `editor_project_update` with the `project_id`, `action` "duplicate", a `name` and an `idempotency_key` (works once the project has been opened in the editor) gives a copy; read the copy once with `editor_state`, then one plan on the copy: keep only that moment, make the canvas 9:16 and fill it.

Example arguments for `editor_run`:

```json
{ "project_id": "<project_id>", "plan": [{ "tool": "cut_ranges", "input": { "elementId": "e3a9fk", "keep": [["1:12", "1:41.5"]] } }, { "tool": "canvas_set_size", "input": { "preset": "9:16" } }, { "tool": "transform_fit", "each": { "type": ["video"] }, "input": { "elementId": "$it", "mode": "fill" } }], "expect": { "duration": "29.5s" }, "idempotency_key": "short-1" }
```

**A file into a gap**: a `file_id` the user already has in shuut (an earlier result or an upload; a file on their disk: upload it first, see the upload skill) goes in with `media_import_file {fileIds, addToTimeline, at, track}`, `at` at the gap and `track` "main" (or "overlay" to lay it over).

**Color, LUT, speed and transitions**: `filter_apply {elementIds, filterId, intensity}` (presets like "kodak-gold", "orange-teal"), `adjust_set {elementIds, values}` (`{"exposure":10,"contrast":15,"temperature":-20}`), `filter_import_lut {elementIds, cube, intensity}` with the .cube text the user gave, `speed_apply_curve_preset {presetId, elementIds}` ("hero", "montage", "bullet" …) or `speed_set_curve {points, elementIds}`, `transition_apply_all {type, duration}` or `transition_apply {elementIds, type, duration}` for one cut. Already applied: use the update tools (see "Choosing steps").

**Files for another editor**: `editor_export` with the `project_id`, `format` "fcpxml" (Final Cut Pro), "otio" (OpenTimelineIO, DaVinci Resolve), "edl" (CMX3600), or "srt" / "vtt" for the captions, and an `idempotency_key`. Built at once from the current revision (no render, free). The file is always at `export.url`; a small one (up to about 24 KB) also comes back as text in `export.content`, which is then the whole file. spec_stale: the user's latest editor changes have not reached the server yet, so export the MP4 or try again after they stop editing. no_captions: there are no captions for srt or vtt.

**Render**: `editor_export` with the `project_id` and an `idempotency_key` renders the MP4 (or WebM, GIF, M4A, WAV) on the server; if `done` is false, wait with `editor_task_wait` and the `task_id`. Tell the user it takes about a minute for 5 s of 1080×1920, and give them the file (`export.url`).

## Notes on files

When the user asks you to remember what is in a file, or when this work needs a long file looked at more than once, you may save a short note on it: `files_note` with the `file_id` and a `note` ("0-3 s close-up of the cup, best frame 5 s, shaky 12-14 s"). `files_list` with `query` finds files by their note, and `editor_project_get` shows notes on the project's media.

## Saving and other tools

- Every plan is already saved as a new revision. Do not save the project again with `editor_save` from a spec you kept from before: that would replace what the plans changed. If you need `editor_save` after plans, start from the current spec (`editor_project_get` with `include_spec: true`).
- A project made with `editor_save` keeps working here: its spec items are elements named `[S1] …`, `[C1] …` (select them with `each` `{"name":"[C1]"}`).
- The user's own changes in the editor, made while you work, stay in the same undo history; `undo_token` refuses to undo past them (undo_blocked).

## When it fails

- plan_failed: nothing changed. Read `steps` (the failing step's error), fix it and send the whole plan again with a new `idempotency_key`.
- invalid_input naming a tool that is not an editor tool: it suggests close names; find the right one with `editor_tools`.
- `done` false (the server editor is still working) or timeout: call again with the same arguments and the same `idempotency_key`; it never runs twice.
- outcome_unknown: the plan was sent to the user's tab and its result is not known. Do not send it again: read `editor_state` and check whether the change is there.
- save_pending: the plan worked and is being saved; it shows up shortly. Go on, and check with `editor_state` later that the revision has moved.
- save_failed in the user's tab: the change is in their editor but was not saved. Do not send it again: ask the user to save in the editor or reopen the project, then read `editor_state`.
- save_failed or save_blocked on the server, save_blocked in the tab, and signed_out: nothing from the plan is left (saving was stopped, or the tab is signed out of shuut or into another account). Tell the user what the message says and ask them to fix it (sign in to shuut in that tab, or resolve what the editor shows), then send the plan again with a new `idempotency_key`.
- project_changed: the user opened another project in that tab while the plan ran; the rest of the plan did not run and nothing was saved. Read `editor_state`, then send the plan again with a new `idempotency_key`.
- undo_blocked or undo_unavailable: the plan cannot be undone as one step (later edits, or a plan run on the server: the server editor does not take `undo_token`, and opening a tab does not change that for a plan the server ran). First try a plan that reverses its `diff` (put back what it removed, take out what it added, set changed values back). If that is not possible, ask the user. Revert to the revision before the plan (`editor_project_update` with `action` "revert" and that `revision`) only when nothing was saved after the plan's revision (check with `editor_project_get` and `include_revisions`): a revert would also drop those later changes.
- editor_task_busy: another server task (an export, a preview or a command) is running for this account. Wait for it (`editor_task_wait` with its `task_id` for an export), then call again with the same arguments, or give the user `open_url` so it runs in their tab.
- source_too_large: the server editor cannot open this project; see "Where it runs" (the user's tab can).
- editor_server_failed: follow its `next_step`. When it says the command had started, read `editor_state` and check the revision before sending anything again.
- link_off: the user turned off the AI link in their editor tab. Ask them to turn it back on (the AI chip in the editor header) or to close that tab; do not edit around it.
- stopped_by_user: the user stopped the plan in their editor. Ask them what they want before sending anything again.
- link_unavailable: the link to the user's editor tab is briefly unavailable. Call again in a little while; it does not move to the server editor on its own (that would change the project behind the open tab).
- request_key_conflict: that `idempotency_key` was already used for a different plan, and that earlier plan may already be applied. Read `editor_state` first; if the earlier change is not there, send this plan with a new `idempotency_key`.
- request_key_expired: that `idempotency_key` is more than 24 hours old. Read `editor_state` (the earlier plan may have run), then send with a new `idempotency_key`.
- needs_editor: this plan needs the user's open editor tab (for example `captions_auto`, or the server editor cannot run it): ask the user to open the editor, see "Where it runs", then call again. tab_closed: read `editor_state` before a new plan. busy: retry in a few seconds. rate_limited: put the work into fewer, larger plans.
- project_deleted: `editor_project_update` with the `project_id` and `action` "restore", then retry.
