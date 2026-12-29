# Genre notes

Find the row that fits and take only that one into the look, the shots and the rhythm. Translate a director or a title the user names into lens, light and rhythm; do not put the name in a prompt.

| Genre | What drives it | Camera | Light and color | Rhythm | Avoid |
|---|---|---|---|---|---|
| Short drama | trouble in the first second, a question at the end | medium and closer, close-up for the blow | faces easy to read | 2-5 s a shot, longer on the reaction to a reveal | opening on weather, walking or greetings |
| Romance | what keeps them apart | 50-85mm, slow push-in on the one who listens | soft light from the side, a warm lamp behind | the reaction comes one beat late | letting sunset and music do the work |
| Thriller, horror | what we do not know yet | 24-35mm, static, empty space beside the person | one lamp that is really in the room, the rest dark | long, longer, then short | showing the threat early |
| Comedy | someone very serious about a bad plan | wide and static, both people in one frame | bright and even | hold the funny shot | moving the camera on the punchline |
| Action | a goal, a clock, a clear map of the place | wide first, contact over the shoulder | outlines stand out from the background | shorter and shorter, then one long look at the result | several moves in one shot |
| Ad | one promise and proof we can see | product at its own eye level, still, while light or a hand moves | large soft light that shows the material | problem, use, change, product | numbers, reviews or effects nobody gave you |
| Music video | the sections of the song | one lens or one move per section | the color changes at the chorus | cuts sit on the bars | singing faces from the front: lips do not follow the song |

## Action

- One hit per shot. Weight comes first: hips, shoulders, arm, then contact.
- Hide the contact over a shoulder or behind a body. The result (the fall, the dropped cup, the dust) is the next shot.
- Start each shot already in motion. Show the whole place once before the first blow and keep each side on its side of the frame.
- Rewrite blows as dodges, chases and things that break when a scene is refused.

## Music video

- The user's own song (a sound on the canvas, or a `file_id` you place there): it is the music, so make none and leave it out of the price. The scenes together last as long as the song or the part they want. You cannot hear it: take the story from its title and what the user said, and say so at the end. Do not export or caption anything to look for its lyrics.
- No song yet: write the lyrics into the script, in the user's language, tagged [Verse] and [Chorus], about one short line for every 5 seconds. Make it with one `canvas_audio_ops`: `type` "music", `lyrics` = those lines, the style as `prompt`, `seconds` = all scenes together. `instrumental` true only when the user wants no singing.
- Each scene shows what is sung then. No spoken lines and no voice samples. Show a singer from the side, from behind or far away.
- Join with the song as `audio`, mute the scenes (`canvas_timeline_ops` `action` "edit", step mute_track, `track` "visual"), then export.

## Anime and other animation

Choose one medium and name it in concrete words. The same sentence goes into every scene, and into the character and place pictures too: a photo of a person as reference pulls a drawn film back to live action.

- 2D: "Hand-drawn 2D anime, clean even line, flat cel shading in two tones, a fixed palette of five colors, painted backgrounds." No film grain, lens numbers or background blur in the prompt.
- 2D shots: the pose must read as a black silhouette. Every action has three parts: a small move the other way, the action, then it settles and holds. Frame it like a drawing and use pans, tilts and straight pushes. Skip orbits, handheld and rack focus.
- 3D: "Stylized 3D animated feature, rounded shapes, warm bounced light." Lenses, moves and light work as in live action; exaggerate poses and timing, keep the weight.
- Clay or paper: name the material, small sets, slightly stepped motion.
- Use what live action cannot do: one exaggeration of size, time or gravity that means something in the story.
- Emotion sits in eyes, brows and posture. Speaking works best in close, calm shots.
