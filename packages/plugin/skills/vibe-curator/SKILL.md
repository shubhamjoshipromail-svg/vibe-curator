---
name: vibe-curator
description: Use when asked to dither a picture or clip, make pixel-art, 1-bit, halftone or retro-screen looks, write a live shader effect over an image or video, or produce an animated wallpaper, GIF loop or self-playing page from one. Drives the vibe-curator tools.
---

# Vibe Curator

You have tools that turn a picture or clip into a living, dithered scene shown
in a browser tab on this machine. You write the look; the tab renders it. No
keys, nothing uploaded.

## The loop

1. `get_guide` once. It lists the looks, dither modes, palettes, built-in
   effects, every field's allowed range, and the contract for writing effects.
2. `create_scene` with an absolute path to an image, a video, or a `.vibe.json`.
   Optionally pass a `look` id as a starting point.
3. `screenshot`. Look at it. This is the only way to know what the person sees.
4. Change it with `update_scene` (a partial scene: only the fields to change)
   or `add_effect` (a shader you write). Then `screenshot` again.
5. Repeat 4 until it matches what was asked. Then `export_scene`.

Do not describe a result you have not looked at.

## Getting good pictures

- **Dark source, sparse result.** Dithering here preserves light exactly, so a
  dark picture in two colours comes out mostly dark. Raise `tone.brightness`
  (0.3 to 0.7 is typical) before touching anything else. Brightness is applied
  before contrast.
- **Pixel size is `dither.grid`**: pixels across. 160 to 240 reads as chunky
  retro, 320 to 480 as fine. Below 120 most detail is gone.
- **Modes.** `bayer4`/`bayer8`: crisp ordered pattern, the classic look.
  `blue-noise`: grain without a visible pattern. `halftone`: newsprint dots,
  sized by `dither.cell`, turned by `dither.angle`. `floyd-steinberg` and
  `atkinson`: organic, best on stills; on video they run on the CPU and get
  slow above about 480 across, so prefer an ordered mode for clips.
- **Colour.** `{"kind":"auto","count":N}` picks N colours from the picture
  itself and usually looks best for colour work. Presets give a fixed mood.
  A custom palette is 2 to 16 hex colours.
- **Movement.** `motion.kind` `drift` or `flow` moves a still gently;
  `dither.animate` makes the grain itself shimmer. Keep `motion.amount` small
  (0.02 to 0.06).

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
"Use a scene file" button. Offer that when someone wants it as a wallpaper.

## If the tab is not there

The first tool call opens the tab. If a call says the preview tab did not
connect, give the person the address from the message and ask them to open it.
One tab at a time: a second tab on the same address will fight the first.
