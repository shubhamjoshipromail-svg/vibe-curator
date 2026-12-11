# Working on Vibe Curator

A guide for contributors and for coding agents. It covers the open-source v2
(engine, playground, agent plugin) and the Chrome extension. The original
hosted studio lives in `src/`, `server/` and `src-tauri/` and is described in
the README; leave it alone unless the task is about it.

## Ground rules

- **Never push to `main` without the owner's say.** `main` deploys the hosted
  studio automatically. Work on a branch and open a pull request.
- **Nothing in v2 may need a key, an account or a network call.** The engine,
  page and plugin run on the user's machine. Do not add analytics or remote
  fonts, scripts or images.
- **The engine and the plugin have zero runtime dependencies.** Keep it so.
- Write the failing test first. Every package has tests; run them before you
  say something works.

## Map

| Path | What it is | Check it |
|---|---|---|
| `packages/engine` | Renderer: scene document, palettes, dithering (CPU reference and GPU), effect harness, exports, player | `npm test && npm run typecheck` |
| `packages/playground` | The page. Imports the engine's source directly | `npm test && npm run build`; `npm run dev` serves it on port 5180 |
| `packages/plugin` | Agent plugin: `src/bridge.mjs` (local server), `src/mcp.mjs` (tools), `web/` (built page, committed) | `npm test` |
| `chrome-extension` | Manifest V3 New Tab extension | `npm run verify` |

Run commands from inside the package. Engine and playground need `npm ci`
once; the plugin needs nothing.

## How a picture gets made

source (image or video, cropped to fit, laid on black, tone applied, moved)
→ effects, in order → dither into a small grid of `dither.grid` pixels across
→ enlarged to the canvas with hard edges.

Everything about a scene is one JSON document (`packages/engine/src/scene.ts`).
`validateScene` is strict and reports every problem at once, naming the field.
A scene plus its picture is a **scene file** (`.vibe.json`, `SceneBundle` in
`export.ts`): the unit that moves between the playground, the plugin, the
exported HTML page and the extension.

Two things must stay in step:

- **CPU and GPU dithering.** `dither/cpu.ts` is the reference; the shader in
  `gl/shaders.ts` mirrors it. Open the playground with `?selftest=1` after
  touching either: it compares them pixel for pixel and must report all rows
  passing. Unit tests cannot run WebGL, so this page is the only check.
- **Tone.** `tone.ts` and the source shader apply the same curve.

## Common changes

**Add a palette.** Add it to `PRESET_PALETTES` in `palette.ts` and to
`PRESET_PALETTE_NAMES` in `scene.ts`. A test fails if the two differ.

**Add a look.** One line in `packages/playground/src/looks.ts`. A look only
sets dither and palette fields.

**Add a dither mode.** Add the name to `DITHER_MODES`, the threshold to
`dither/threshold.ts` or the kernel to `dither/cpu.ts`, the same maths to the
dither shader, and a row to `selftest.ts`. The mode must preserve light; the
test "gives a colour the share of white that matches its luminance, in every
mode" covers every mode in `DITHER_MODES`.

**Add an agent tool.** Add a case to `run` in
`packages/playground/src/agent.ts`, the method to `PageApi` in `api.ts` and
`main.ts`, then the tool and its schema in `packages/plugin/src/mcp.mjs`, with
a test in `test/mcp.test.mjs`. Rebuild the plugin's page (below).

**Change the page.** After any change under `packages/engine` or
`packages/playground`, run `npm run build:web` in `packages/plugin` and commit
the new `web/` folder. The plugin serves that folder, so a stale copy means
agents get the old page. `packages/plugin/web` is generated: never edit it by
hand.

**Change what effects may contain.** The guard is `guardEffectSource` in
`gl/harness.ts`; the wording agents read is `EFFECT_CONTRACT` in
`gl/contract.ts`. Change both, and the skill at
`packages/plugin/skills/vibe-curator/SKILL.md`. The guard exists because a
shader with an unbounded loop can freeze a person's whole machine; loosen it
only with a test for each new form you allow.

## The plugin's server

`vibe-curator` speaks MCP on stdin/stdout and serves the page on
`127.0.0.1`. The page asks the server for work (`POST /agent/next`), does it
with the engine, and posts the answer (`POST /agent/result`). Three protections
matter and have tests: it binds to loopback only, it refuses requests whose
`Host` is not its own, and every `/agent/` route needs a random token made at
start-up, sent in a header. Local files reach the page through one-use
addresses the server issues; the page can never name a path.

To try the tools by hand, start the server and send it lines of JSON-RPC, or
simply install it into an agent as the README shows.

## The Chrome extension

The extension has two separate ways to receive a scene. Do not merge them.

1. **Website handoff** (`core.ts`, `service-worker.ts`). The hosted studio
   sends a preset. This path is deliberately narrow: it rejects shader code,
   video, `blob:` URLs and unknown fields. Leave it as strict as it is.
2. **Scene files** (`local-scene.ts`, `local-scene-ui.ts`). The person picks or
   drops a `.vibe.json` on the New Tab page. `checkSceneFile` validates it
   (raster pictures and plain video only, never SVG; size cap; the engine's
   own `validateScene`), it is stored in the extension's IndexedDB on that
   device, and the engine's player draws it. Nothing is sent anywhere.

The extension bundles the engine at build time by importing
`../../packages/engine/src/...`. Engine changes reach extension users only
when a new extension version is built and published.

**What needs a store release and what does not.** New looks, palettes used in
scenes, agent-written effects and whole new scenes are data inside a scene
file: people load them with no release. A release is needed only when the
player itself changes: a new dither mode, a new scene field, a change to the
effect harness, or anything in the extension's own pages. If you add a scene
field, older published extensions will refuse files that use it, so say so in
the pull request.

**Try it locally.** `npm ci && npm run build` in `chrome-extension`, then
`chrome://extensions` → Developer mode → Load unpacked → the `dist` folder.
Open a new tab and use **Use a scene file**. `npm run package` makes the store
zip under `artifacts/`. Publishing to the Chrome Web Store is done by the
owner; do not attempt it.

The manifest's content security policy allows `data:` for pictures and video
because scene files carry their picture inline. It must never allow remote
scripts; `tests/manifest.test.ts` checks that.

## Known limits

- Floyd–Steinberg and Atkinson run on the CPU. On moving sources they get slow
  above about 480 pixels across.
- Video export records in real time with the browser's recorder, so the format
  (WebM or MP4) depends on the browser.
- The plugin drives one preview tab. Two tabs on the same address take turns.
- Only Chromium has been checked by hand. Safari and Firefox are untested.
- Effects keep their own clock, so a GIF or video loop is seamless for motion
  but not necessarily for an effect.
