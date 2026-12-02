# Picking and adjusting moments by hand

You pick the moments when a `shorts` job waits at stage awaiting_selection (SKILL.md step 3): use "What makes a moment work" below with the pack's `head.rules`. Started with `select` "server", the job picks them itself. Read this also when the user names a moment ("the part where he crashes the plane"), wants a clip longer or shorter, or asks why a moment was left out.

## Where a short can start and end

- Each short's project uses a window file: the moment plus 8 s of spare footage before and after. Shots `S1`, `S2` … use it with `in`/`out` in window seconds (the moment starts near 8.0).
- Small change (up to about 6 s at either end): a later end is the last shot's `out` (not past the window's length); in a stack or split short also add the same seconds to the `to` of that shot's bands (`U<n>` with the shot's number, and its `U<n>-2` and the `-fill` items when there are), or the extra seconds lose the facecam; nothing else moves. An earlier start is the first body shot's `in` (not below 0; with a cold open the body starts at the shot with the flash `transition`): that shot gets longer and every later shot moves later by the same amount, but captions, bands, stickers and sounds keep their times, so in the same patch give that shot's own bands (stack or split: `U<n>` and any `U<n>-2` and `-fill` items) the same smaller `in` and a `to` that much later (their `at` stays), and set the `at` (and `to`) of every later item that much later (`HOOK` stays at 0; layouts.md shows the same shift the other way). The added part has no captions yet: add a caption item for any words spoken there, or say the new seconds are uncaptioned.
- Bigger change, or a moment the job did not pick: start the job again on the same source (its `file_id`, or the same link) with `ranges` around the moment (give 20-30 s of room on each side; the job still places the exact cut), `count` 1, and `focus` describing it. Captions, framing and the hook title are then made for the new cut. This is a new job: it transcribes and charges the whole source again (1 credit per started 2 minutes of it, plus 2 for the short), not only the range: tell the user before starting it.
- A moment the user times exactly ("12:30 to 13:05"): `ranges` `[{"start": 750, "end": 785}]` with `seconds` `{"min": 30, "max": 40}`; the job snaps the ends to whole words and nearby pauses.

## What makes a moment work

- **Stands on its own.** The first line makes sense without the rest of the video. Bad openers: "as I said", "that thing", "so anyway", "like I mentioned", "그거", "아까 말한", "그래서" at the very start.
- **Hook in the first 3 s.** A claim, a question, a surprise, a raised voice or something happening on screen. Never a greeting, a setup sentence or a menu.
- **Complete ending.** End after the last word of a finished thought plus at most 0.5 s. Never end on "and", "but", "so", "그래서", "근데", in the middle of a list, or on a promise ("I'll explain later").
- **One idea per short.** Two good stories make two shorts.

### Game streams

- Start 2-4 s before the event (the setup: the chase begins, the jump, the enemy appears), not at the explosion itself.
- Keep the reaction until it peaks and starts to drop (the streamer's laugh or shout fades). Silence that is part of the joke stays.
- Strong signals: a sudden shout or laugh, "clip that", a burst of scene changes or motion, a big sound (crash, gunfire), big text on screen ("WASTED", "VICTORY", read from the frames), and for YouTube links the most-replayed parts. The job keeps an on-screen event and the streamer's words about it in one short rather than cutting through them.
- Leave out: menus, loading screens, the map, a frozen facecam with nothing happening, long stretches of driving.
- Captions matter less than in talk: if the streamer is mostly silent, a short with only the hook title is fine.

### Podcasts and interviews

- One question with its full answer, a strong or surprising claim with its reason, or a story with its payoff.
- Start on the answer's first sentence when the question is long; keep the question when the answer makes no sense without it.
- Avoid cross-talk at the start, inside jokes that need earlier context, and sponsor reads.

### Lectures, webinars, tutorials

- One concept with one example, or one tip with its result.
- Avoid "on the previous slide", slide numbers, "we'll see in a minute", and Q&A that needs the question repeated.
- A screen recording is framed whole (fit) so text stays readable; crop into a slide only when the user asked for it.

## Explaining what was left out

The job drops moments for a reason (`rejected_count` says how many, `rejected` gives each one's source `start`/`end` seconds and `reason`): `overlap` another short, `similar_text` (the same words), `menu_or_blank`, `sponsor`, `edge_of_stream` (setup and goodbyes), `too_short`, `too_long` (could not fit the length without losing its setup or payoff), `below_score`, `no_payoff` or `no_match`. Match the user's moment to an entry by its time and say that reason in the user's words ("it overlapped the chase clip"); do not guess a reason that is not listed. Offer to make a moment they name with `ranges` if they still want it. A job warning `few_clips:<made>:<expected>` means the rest were too weak to publish, so fewer shorts were made.
