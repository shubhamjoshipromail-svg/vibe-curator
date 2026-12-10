# Vibe Curator v2: the open engine

Date: 2026-12-10. Status: approved by the owner on 2026-12-10 (MIT licence, name Vibe Curator).

## Intent

Vibe Curator was built as a product: four AI providers, accounts, credits, a
hosted server. Version 2 turns it into an open-source tool that reaches as many
people as possible for as little cost as possible, to the owner and to the
user, and that earns attention when shared.

The idea: the user's own agent (Claude Code, Codex, Cursor, Claude Desktop) is
the creative brain and pays for the thinking. Vibe Curator supplies what an
agent cannot do well on its own:

- dither a real image or video properly and repeatably;
- run the result as a live, tunable scene;
- check that an effect the agent wrote compiles and is safe to run;
- let the agent see what it made, so it can iterate;
- export a still, a loop, or a self-contained page.

## Goals

1. One install command, zero API keys, zero accounts.
2. First result in under two minutes from install.
3. Dithering that is real: true algorithms on the user's own pixels, not a
   style prompt sent to an image model.
4. One engine with two front doors: an agent plugin, and a static web page that
   needs no install.
5. A stranger understands what it is from the first screen of the README.
6. The owner pays nothing to run it (static hosting only).

## Non-goals (this version)

- Music, ambience and audio reactivity.
- Accounts, credits, Stripe, the Market.
- Image or video generation. Sources come from the user, or from the agent's
  own image tool if it has one.
- A hosted connector for claude.ai or ChatGPT.
- Changes to the macOS app or the Chrome extension.
- Porting the canvas treatments (motion cells, edge echo, tracked grid) and
  the region effects (fire, rain, fog). These are phase-two candidates.

## Anti-goals

- Any step that needs a key or a sign-up.
- A heavy install (no bundled headless browser download).
- Output that reads as a cheap filter. Each dither mode must hold up next to a
  known-good reference.
- Breaking the live production app. `main` deploys to Railway automatically;
  none of this work may change what `main` serves until the owner says so.
- Any network call from the engine. The user's media stays on their machine.

## What exists today (relevant parts)

- `src/effects/harness.ts`: the effect contract. The model writes one GLSL
  function, `vec4 effect(vec2 uv, vec4 src)`, with fixed uniforms (time,
  resolution, energy, intensity, four knobs, an 8-colour palette). A static
  guard rejects unbounded loops (cap of 64 iterations).
- `src/effects/compile.ts`: compiles a candidate shader on a throwaway WebGL2
  context and returns the compiler log, which drives a retry loop.
- `server/shader-prompt.mjs`: the instructions that teach a model the contract.
- `src/effects/builtin.json`: seven shipped effects written to that contract.
- `src/source-aware/processor.ts`: source drawing with drift and flow motion.
- There is no dithering algorithm anywhere. Dithered looks come from image
  model style prompts.
- Rendering goes through Pixi, which compiles filters as GLSL ES 1.00. The
  checker has to imitate Pixi's preamble exactly to avoid false passes.

## Approaches considered

1. **Agent plugin plus local engine, sharing its page with a static
   playground. Chosen.** Zero keys, zero hosting cost, works in every agent
   that speaks MCP, and the playground link is the shareable demo. Reaches
   agent users directly and everyone else through the playground.
2. **Static playground only.** Widest reach and simplest, but no agent loop,
   so it does nothing an agent user could not get from any dither website.
3. **Hosted connector.** Reaches non-developers inside chat apps, but the
   owner pays for hosting and rendering. Deferred.

The owner picked approach 1 on 2026-12-10.

## Design

### Shape

New code lives under `packages/` in this repository. The existing app at the
repository root is not moved or edited.

```
packages/
  engine/      browser library: renderer, dither, palettes, scene document
  playground/  static page: the preview surface and the public demo
  plugin/      CLI + MCP server + agent instructions
```

### The scene document

One JSON document describes a scene. It is the contract between agent, page and
export, and replaces the old preset for this engine. Versioned from the start.

```
{
  "version": 1,
  "source":  { "kind": "image" | "video", "ref": "<local path or data ref>" },
  "motion":  { "kind": "none" | "drift" | "flow", "amount": 0.03, "speed": 0.75 },
  "effects": [ { "name": "...", "glsl": "...", "params": [..up to 4..], "intensity": 1 } ],
  "dither":  { "mode": "...", "grid": 320, "strength": 1, "animate": 0, ...mode options },
  "palette": { "kind": "preset" | "custom" | "auto", "colors": ["#...", ...] }
}
```

The engine validates a document before rendering and reports every problem in
plain words, naming the field.

The plugin keeps one active scene per running server and saves it as a
`.vibe.json` file in the folder the agent is working in, so a scene can be
reopened, shared and committed.

### Render pipeline

Raw WebGL2 with `#version 300 es`. Pixi is not used in the engine: the engine
needs a full-screen pass chain and nothing else, and dropping Pixi removes the
ES 1.00 preamble mismatch that the current checker works around.

1. Source frame (image, or current video frame) drawn cover-fit, with motion.
2. Effect stack, each effect one pass, using the existing contract unchanged.
   The seven built-in effects must compile and look the same. With audio out
   of scope, `audio()` returns 0 and `uEnergy` follows a slow fixed cycle, so
   effects written for the old app still run.
3. Dither stage at the pixel-grid resolution (`dither.grid` is the grid width;
   height follows the aspect ratio).
4. Nearest-neighbour upscale to the display, so pixels stay crisp.

### Dither stage

Modes in version 1:

| Mode | Where it runs | Live |
|---|---|---|
| Ordered (Bayer 2, 4, 8) | GPU | yes |
| Blue noise | GPU, from a tiled noise texture | yes |
| Halftone dots (cell size, angle) | GPU | yes |
| Error diffusion: Floyd-Steinberg, Atkinson | CPU, at grid resolution | yes, with shimmer on moving sources |

- Error diffusion is sequential and does not fit a fragment shader. At grid
  resolution (a few hundred pixels wide) it is cheap enough to run per frame
  on the CPU. The docs say plainly that it shimmers on motion and that ordered
  and blue-noise modes are the stable choices for live scenes.
- Colour matching against the palette happens in OKLab, so reduced palettes
  keep hue relationships instead of drifting grey.
- `animate` moves the threshold pattern over time, for a living grain.
- The blue-noise texture is generated by a build script in this repo
  (void-and-cluster) and committed, so there is no third-party asset licence
  to track.

### Palettes

- Presets: 1-bit, 2-bit greys, and a small set of named limited palettes.
- Custom: 2 to 16 hex colours.
- Auto: extracted from the source once on load (median cut), on the CPU.

### Playground page

A static Vite site. It is both the public demo and the preview the plugin
opens. Standalone: drop an image or video, choose a look, move sliders, export.
A "copy prompt for your agent" button gives the effect contract plus the
current scene, for people without the plugin. When opened by the plugin it
also connects to the local server and takes instructions from the agent.

Hosting: GitHub Pages from this repo. Not Railway.

### Plugin

`npx vibe-curator` starts a stdio MCP server plus a local HTTP and WebSocket
server bound to localhost. The npm name `vibe-curator` appeared free on
2026-12-10; the builder confirms before relying on it.

**The preview tab is the renderer.** The Node process never touches WebGL. On
first need it opens the playground page in the user's browser; compile checks,
screenshots and exports run in that tab and return over the WebSocket. This
avoids a headless browser download. If no tab is connected within a short
wait, the tool returns a clear message saying to open the printed URL.

The local server hands the page the source file over localhost HTTP. It serves
only files the agent named in `create_scene`.

The three packages are self-contained, each with its own `package.json`. The
root `package.json` and the root build are not changed, so the production
deploy cannot be affected.

Tools:

| Tool | Does |
|---|---|
| `create_scene` | Start a scene from a local image or video path and a look. |
| `update_scene` | Patch the scene document (dither, palette, motion, params). |
| `add_effect` | Submit GLSL written to the contract. Runs the loop guard and a real compile; returns the compiler log on failure so the agent can fix and resubmit. |
| `screenshot` | Return the current frame as an image, so the agent can see its work. |
| `preview` | Return the local URL and open it. |
| `export` | Write PNG, GIF, MP4 or WebM, or a single self-contained HTML file. |
| `list_looks` | List dither modes, palettes and built-in effects with their options. |

Agent instructions ship with the plugin as a skill file: the effect contract
(moved from `server/shader-prompt.mjs` and updated for ES 3.00), how the
dither options behave, and the loop "change, screenshot, judge, adjust".

Distribution: a Claude Code plugin manifest, and a plain MCP config snippet
for Codex, Cursor and Claude Desktop.

### Export

- PNG: canvas to blob.
- MP4 / WebM: WebCodecs with an MIT-licensed muxer; fall back to MediaRecorder
  WebM where WebCodecs is missing.
- GIF: an MIT-licensed encoder; the reduced palette makes GIFs small.
- HTML: one file with the engine and the scene inlined. This is the wallpaper
  and the thing people post.

Loops export at a fixed duration with motion and animation periods chosen so
the last frame meets the first.

### Safety

The existing argument holds: a fragment shader cannot reach the network, files
or the page. The loop guard stays. The local server binds to localhost only,
accepts WebSocket connections only from its own page origin, and reads only
the file paths the agent passes to `create_scene`.

### Testing

- Dither and palette maths are pure functions with unit tests against small
  hand-checked fixtures.
- GPU dither modes are checked against the CPU reference of the same mode on
  fixed inputs, within a small tolerance.
- The seven built-in effects must compile under the new harness.
- Plugin tools are tested against a fake page connection.

## Order of work

1. Engine and playground page: pipeline, dither modes, palettes, PNG export.
2. Plugin: server, tools, compile loop, screenshot, agent instructions.
3. Remaining exports: video, GIF, single-file HTML.
4. Relaunch packaging: new README with a demo GIF at the top, licence file,
   GitHub Pages, npm publish, plugin listing. Publishing steps use the owner's
   accounts and wait for the owner.

## Calls made by the designer (not yet confirmed by the owner)

- Same repository, new `packages/` folder, old app untouched.
- Raw WebGL2 instead of Pixi inside the engine.
- The preview tab does all rendering; no headless browser.
- Error diffusion on the CPU at grid resolution.
- Blue-noise texture generated in-repo.
- Canvas treatments and region effects wait for phase two.
- Keep the name Vibe Curator.
- Licence: MIT, applied at the repository root.

## Before the relaunch (outside this build)

- Scan the git history for secrets before promoting the repo.
- Decide what happens to the old app and the Railway deploy.
- Clear the stale worktrees and branches.

## Left to the builder

Internal module boundaries, the exact preset palette list, slider ranges,
muxer and GIF library choice within MIT-compatible licences, test runner
choice inside `packages/`, and the visual design of the playground page
within the existing Vibe Curator look.
