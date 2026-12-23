---
name: vibe-curator
description: Use when asked to draw or describe a living scene, animated wallpaper or new tab background, or to dither a picture or clip, make pixel-art, 1-bit, halftone, neon, text-mosaic or retro-screen looks, bring a still to life with rain, flame or flicker, add ambience or music, write a live shader effect over an image or video, or produce an animated wallpaper, GIF loop or self-playing page. Drives the vibe-curator tools.
---

# Vibe Curator

You have tools that turn a picture or clip into a living, dithered scene shown
in a browser tab on this machine. You write the look; the tab renders it. No
keys needed, nothing uploaded.

## Lead the conversation

The person should not have to read anything. Ask what they want to see in one
question, draw it, look at it yourself at least twice before you show it, then
take changes in plain words. A change to a generated scene is a small edit
with `edit_generated_scene` (read the code with `get_scene`, replace the lines
involved), never a rewrite of the whole scene. When they are happy, ask where it should live and
put it there: `use_as_new_tab` for the Chrome new tab (it returns the steps to
guide them through if the extension is missing), `export_scene` with `html`
opened in an app window for the desktop, or a GIF or video to share. One
question or instruction at a time.

If you have a browser or preview pane of your own that the person can see, call
`open_studio` with `in_agent` true before anything else and open the address it
returns there; otherwise the studio opens in their Chrome. In an app that shows
tool interfaces in the chat, call `show_scene` when the scene is ready. After
you hand over, call `wait_for_person`: the studio has a box where they type to
you. Do what it returns, then wait again with `said` (one line they see there); stop after about five quiet minutes.

## The loop

1. `get_guide` once (`topic` `scene` or `picture` leaves out what you do not
   need). It lists the looks, dither modes, palettes, built-in
   effects, every field's allowed range, and the contract for writing effects.
2. `create_scene` with an absolute path to an image, a video, or a `.vibe.json`,
   (an iPhone's HEIC photo is converted on a Mac; elsewhere convert it first),
   or with `builtin` (`living-koi`, `drifting-cloud`, `blooming-flower`) for an
   animated scene that needs no file. Optionally pass a `look` id.
   When the person describes something to see rather than giving a file ("koi
   in a pond", "a city in the rain"), write it yourself with
   `create_generated_scene`: see "Writing a whole scene" below.
3. Look at the picture that comes back: four moments, up to a minute apart, and
   what was measured. Every tool that changes the scene sends one, so a separate
   `screenshot` is rarely needed.
4. List what is wrong, then change it all in as few calls as you can:
   `update_scene` (only the fields to change), `edit_generated_scene`, or
   `add_effect` (a shader you write).
5. Repeat 4 until it matches what was asked. Then `export_scene` for a file,
   or `save_project` to keep it in the person's library in the tab.

Do not describe a result you have not looked at.

## Getting good pictures

- **Dark source, sparse result.** Dithering here preserves light exactly, so a
  dark picture in a few colours comes out mostly dark. Passing a `look` to
  `create_scene` measures a photo and lifts a dark one for you. If you set the
  palette yourself, or it is still too dark, raise `tone.brightness` (0.3 to
  0.7 is typical) before touching anything else. Brightness is applied before
  contrast.
- **Pixel size is `dither.grid`**: pixels across. 160 to 240 reads as chunky
  retro, 320 to 480 as fine. Below 120 most detail is gone.
- **Modes.** `bayer4`/`bayer8`: crisp ordered pattern, the classic look.
  `blue-noise`: grain without a visible pattern. `halftone`: newsprint dots,
  sized by `dither.cell`, turned by `dither.angle`. `floyd-steinberg` and
  `atkinson`: organic, best on stills; on video they run on the CPU and get
  slow above about 480 across, so prefer an ordered mode for clips.
- **Colour.** `{"kind":"auto","count":N}` picks N colours from the picture
  itself and usually looks best for colour work. Presets give a fixed mood.
  A custom palette is 2 to 16 hex colours: use one when an accent (a red
  roof, a green cloak) comes out dull.
- **Movement.** A new photo starts with a gentle `drift`. `motion.kind` `flow`
  bends it like water, `none` stops it;
  `dither.animate` makes the grain itself shimmer. Keep `motion.amount` small
  (0.02 to 0.06).

## Making it feel alive

All of these are scene fields, changed with `update_scene`. Ranges are in
`get_guide` under `sceneFields`. Lists (`treatments`, `living`, `effects`)
replace whole, so send every entry you want to keep. Replies leave out the code
of effects that are off; name one without its code and it keeps it.

- **Feel.** `feel` is six 0-to-1 controls named for a feeling: `mood` (cool to
  warm), `motion` (still to alive), `depth`, `glow`, `atmosphere` (clear to
  hazy), `intensity`. Use them when someone asks for "warmer" or "dreamier"
  rather than a number. `mood` 0.5 and `motion` 0.5 change nothing.
- **Treatments** redraw the picture from its own movement and edges:
  `motion-cells` (cells of light where things move), `edge-echo` (a glowing
  trace on edges), `tracked-grid` (pluses and squares that follow the
  subject). They need movement to show: a video, a built-in scene, or a still
  with `motion`. Lower `sourceVisibility` to let the treatment carry the image.
- **Living effects** animate part of a still: `rain`, `fire` (sways the
  picture's own flame; put the region on a real flame or candle), and
  `light-flicker`. Each has a `region` in 0-to-1 fractions from the top left.
  Look at the picture first and place the region on what you see, with
  `motion.kind` `none` if it must sit exactly.
- **Sound.** `audio.ambience.kind` is a synthesised bed: `rain`, `wind`,
  `fire`, `room`, `water`. `set_music` attaches an audio file the person
  already has. Sound never starts by itself: the person presses Start sound.
  Say so. Effects can read the live sound through `audio(i)`, and the built-in
  `sound pulse` effect does.
- **Looks that carry an effect.** `text` rebuilds the picture from characters
  and `neon` traces its edges in light. Picking another look switches those
  effects back off.
- **Performance.** `quality` is `light` (15 frames a second), `balanced` (30)
  or `full` (60). Choose `light` for a wallpaper that runs all day.

## Pictures, clips and music, with no key

- **You can make images** (Codex, ChatGPT and Antigravity can): for a painted
  or photographic picture use your own image tool, wide, no words in it, then
  `create_scene` with the file it saved, and bring it to life.
- **You cannot** (Claude Code): draw the scene as code. Do not ask for a key.
- **Video:** `create_scene` takes an MP4. Use your own video tool if you have
  one; otherwise say you cannot make clips, and offer a scene drawn as code,
  which moves already. The person can also bring a clip made in another app.

`generate_image`, `generate_music` and `direct_scene` spend the person's own
provider key. Use them only when `get_guide` shows one is set up (`generation`)
and they asked for something to be generated. Never suggest adding one, and do
not retry in a loop.

## Writing a whole scene

`create_generated_scene` takes one GLSL function, `vec4 scene(vec2 uv)`, that
draws every pixel, plus up to four sliders. Nothing is generated by a service
and no key is involved: you write the picture. Read `generatedSceneContract`
in `get_guide` before the first one. It has the rules and, more usefully, what
separates a good scene from a blob on a gradient.

Work the way a person would paint it:

Plan all of it before you write, and send it whole, with its `palette`: one
good draft and one round of fixes beats five small steps. In the plan:

1. The composition: background, and the main subject as a clear silhouette.
2. Make the subject move the way the real thing does. A fish bends from head to
   tail; a flame is eaten away more the higher it goes; a petal opens from its
   base. Compare the first two moments in the picture: if only the
   position changed, it is not alive yet.
3. Add depth (a far layer, a near layer), light from one direction, and small
   things with lives of their own (pollen, sparks, rain, stars).
4. Fix faults with `edit_generated_scene`, all in one call. Sending the same
   `name` again replaces the whole code and keeps the look, colours and sound.
5. Judge it at the real size. The dither turns fine detail to noise, so favour
   large shapes and strong contrast. Try two looks with `update_scene`:
   `cinematic` keeps your colours, `dusk` or `moss` remap them.
6. Give it sound with `update_scene` (`audio.ambience.kind`), then save.

At each look, go through the physics checklist in the
contract against what you see: rain and snow fall down and smoke rises, water
reflects by mirroring the world about the waterline, things in front of the
water are drawn after the reflection, there is one light, and the subject
fills the frame. Scenes written blind get these wrong; looking is what fixes
them.

If it does not compile you get the compiler's log with line numbers in your
own code. The generated scenes in the page's gallery (Koi pond, Balloon festival,
Windmill in the wheat, Firefly pond and a dozen more) are written this way; open one and press "Copy its code" to read a worked
example.

Treatments and living effects need a picture, so they are refused on a
generated scene. Effects from `add_effect` work on top of one as usual.

## Writing an effect

An effect is one GLSL ES 3.00 function, `vec4 effect(vec2 uv, vec4 src)`, run
before dithering. The full contract is in `get_guide` under `effectContract`.
The rules that get effects refused:

- Loops must be exactly `for (int i = 0; i < N; i++) { ... }` with a constant
  N of 64 or less, braces, and no changing `i` inside. No `while`, no `do`.
- No `#` lines, no `uniform` declarations, no `main`.
- Sliders you declare in `params` are read as `uP0` to `uP3`, at most four.
- `uTime` is seconds, `uResolution` the size in pixels, `uTexture` the picture.

If it does not compile you get the compiler log back and the scene is
unchanged. Fix and resend with the same `name`; that replaces the effect.
Effects run before the dither, so think in smooth light and colour and let the
dither turn it into pixels.

## Saving

`export_scene` formats: `png`, `gif` (loop), `video` (loop; WebM or MP4
depending on the browser; takes as long as the clip), `html` (one file that
plays the scene anywhere, offline), `scene` (`.vibe.json`).

A `.vibe.json` can be reopened with `create_scene`, dropped on the playground,
or played on the New Tab page of the Vibe Curator Chrome extension with its
"Use a scene file" button. `use_as_new_tab` does that in one step; prefer it.

## If the tab is not there

The first tool call opens the tab. If a call says the preview tab did not
connect, give the person the address from the message and ask them to open it.
One studio at a time: opening the address again moves it there, with the scene in it.
