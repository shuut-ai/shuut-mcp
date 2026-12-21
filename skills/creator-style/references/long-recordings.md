# Long recordings and replays

**Read this when** a source is longer than 180 s (a recording, a stream, a talk) or the creator wants highlights from a local OBS replay folder. The rest of measuring is in [SKILL.md](../SKILL.md), “Gather timed evidence”.

## Long recordings

- A source up to 180 s is measured frame by frame without a range (in windows of 60 s or less, one measurement). Long recordings (measurement ceiling four hours / 4 GiB; upload limits may be lower): survey the whole timeline first. Candidates are where energy, screen, speaker turn or audience response change together; include quiet demonstrations and late payoffs. Check lead-in, action, reaction and recovery, drop duplicate reactions, then remeasure the chosen ranges with a fresh key and range {start,end} in absolute source seconds, 0.1–60 s each. An overview is sampled, not frame by frame. For your own confirmed file, a range plus make_clip true and rights confirmation also makes a working MP4: once `editing_evidence_get` says done, its `clip.file_id`; evidence times (cuts, captions, protected areas) stay in absolute source seconds; only when you place the clip file itself, subtract clip.start once for its in/out. Keep the master and the time map; never silently swap a downscaled working copy for a required master.

## A local replay folder

- In an authorized local OBS session, [recording intake](replays.md) covers completed replays while the host is connected. No permanent listener. A recording is not a broadcast subscription. For a highlight lead with the earned payoff, then just enough setup to understand it; avoid spoiling a suspense-led piece. Preserve who did what and the reaction's actual cause.
