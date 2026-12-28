# Writing for the model

Leave `model` out unless the user named one. It is then chosen for each scene by what that scene needs (references, length), so scenes can end up on different models and resolutions, and the film looks uneven. The answer to each `canvas_video_ops` call names the model and resolution it planned. When they differ, set one `model` and `resolution` that takes every scene on all of them (`canvas_video_ops` `action` "edit"), before the price. Ids, lengths, ratios and options come from `canvas_models`; this page only says how to write the time and the action.

| Model family | Time | Good to know |
|---|---|---|
| Seedance 2.5, 2.6, their Flash versions too | "Shot 1 (0-3s)", "Shot 2 (3-7s)": whole seconds, no gap, the last one ends with the clip | put the main action early; 10 seconds usually take 900 to 2,400 characters, much longer prompts lose actions |
| Seedance 2.0, its Fast and Mini versions too | number the shots in order and take the seconds as a rough guide | fewer shots, one or two in 5 seconds |
| Muse Video 2 | about 10 seconds a clip works best | tie each reference to its name once, at first mention, then use only the name; in the shots, say what is there rather than what is not; the closing "No subtitles, …" line stays |
| Kling, every version and Flash too | write the second of every cut | say what the shot after the cut shows; when a storyboard picture is a reference, say it is a plan and not to be drawn |

The closing line "No subtitles, no on-screen text, no background music." goes into every prompt, whatever the model.

Any other model: seconds without gaps, one action per shot.

## Actions a model can finish

- In 5 seconds: two or three small actions that follow from each other. With more, the later ones blur or go missing.
- End an action on something it touches: "her fingertips reach the rim of the cup and stop". A distance ("stops 20 cm away") is often ignored.
- Cause and result are two shots: the throw, then the broken glass.
- Someone in view who does not speak: "lips closed", or turned away. Otherwise the wrong mouth moves.
- A turned camera: list what is on screen from left to right ("from the left: her back, the sofa, the window").
- Not reliable, so tell it another way: letters and screens, clocks, mirrors, crowds, three or more props moving at once.
