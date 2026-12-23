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
- **Generation is the one exception, and it is opt-in.** "Create with AI"
  (`packages/playground/src/ai`) calls a provider only after the person adds
  a key of their own and presses a button, straight from their browser. Never
  ship a key, never route calls through a server of ours, never put a key in
  an address, and never make any other feature depend on it. The engine and
  the extension must not import that folder.
- **The engine and the plugin have zero runtime dependencies.** Keep it so.
- Write the failing test first. Every package has tests; run them before you
  say something works.

## Map

| Path | What it is | Check it |
|---|---|---|
| `packages/engine` | Renderer: scene document, palettes, dithering (CPU reference and GPU), effect harness, the stage (treatments, living effects, built-in scenes), sound, runtime, exports, player | `npm test && npm run typecheck` |
| `packages/playground` | The studio page: library and gallery, editor, full-screen player. Imports the engine's source directly | `npm test && npm run build`; `npm run dev` serves it on port 5180 |
| `packages/plugin` | Agent plugin: `src/bridge.mjs` (local server), `src/mcp.mjs` (tools), `web/` (built page, committed) | `npm test` |
| `chrome-extension` | Manifest V3 New Tab extension | `npm run verify` |

Run commands from inside the package. Engine and playground need `npm ci`
once; the plugin needs nothing.

## How a picture gets made

source (image, video, a built-in animated scene, or a generated scene drawn
by its own code) → the stage, only when the
scene has treatments, living effects or a built-in source → cropped to fit,
tone and feel applied, moved → effects, in order → dither into a small grid of
`dither.grid` pixels across → enlarged to the canvas with hard edges.

`createRuntime` in `runtime.ts` wires this together: the renderer (WebGL), the
stage (`stage.ts`, a 2D canvas that the renderer reads like video) and the
sound engine (`audio.ts`). The page, the exported HTML and the extension all
play through the runtime, so use `runtime.render`, not `renderer.render`.
The pure maths behind each lives beside it and is what the unit tests cover:
`stage-math.ts`, `audio-math.ts`, `feel.ts`.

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

- **Feel.** `feel.ts` gives the grade the source shader applies.

The stage draws treatment marks on one layer and glows that layer once. Do not
put a canvas shadow on each mark: thousands of shadow blurs a frame made
Chrome drop its graphics process, which blanks every canvas on the page and
blocks WebGL for the site for minutes. If the page ever says the browser does
not support WebGL2 after you changed drawing code, suspect this first.

## Common changes

**Add a treatment or a living effect.** Add the kind to `TREATMENT_KINDS` or
`LIVING_KINDS` in `scene.ts`, the signal to `treatmentSignal` in
`stage-math.ts` (with a test) or the drawing to `drawLiving` in `stage.ts`,
and a label in the playground's `main.ts`. Check it in the browser.

**It starts from one link.** A person pastes the repository's address into
their agent and everything after that happens in the chat. `START.md` is the
script the agent follows; `FIRST_CONVERSATION` in `packages/plugin/src/mcp.mjs`
is the short form sent with the tools. Nothing is hosted by us, so do not add
steps that need a published page. An agent with only a shell uses
`vibe-curator call <tool>` (`src/cli.mjs`): the first call starts a background
server, whose port and token are noted in `~/.vibe-curator/session.json`,
readable by that user only. The command line has its own door on the server
(`/cli/call`) and its own token; the page's token must not open it. When you
add or change a tool, check `START.md` still tells the truth.

**No keys: the agent brings its own tools.** Agents that make images (Codex,
ChatGPT, Antigravity) use that and hand the file to `create_scene`; the others
draw by code. Never word anything so an agent asks a person for a key.

**The studio lives where the agent is.** `open_studio in_agent=true` gives the
address for an agent's own browser pane and stops the server opening Chrome.
The server keeps the open scene in memory (`/agent/keep`), so the studio can
move or be refreshed without losing it. The new tab extension answers only in
Chrome, so `use_as_new_tab` moves the studio there when it has to. What the
person types in "Ask your agent" waits on the server until the agent calls
`wait_for_person`. For chats that draw tool interfaces (MCP Apps), `show_scene`
hands the scene to `web/inline.html`, built from `inline-entry.ts`: one file,
no network, controls sent back as `adjust_shown`, which the model never sees.

**Time is part of the product.** Each call an agent makes costs several
seconds of its thinking, far more than the work itself. So a tool that changes
the scene sends back `frames` (four moments in one picture, and what was
measured), the set-up fetches only `packages/plugin` (2 MB; the whole
repository is 150), and `create_generated_scene` takes the palette with the
first draft. Before adding a step to `START.md`, see if an existing answer can
carry it. Never save time by dropping a look at the result.

**The page has one pitch.** Describe a scene, your own AI draws it, it becomes
your new tab. The home page leads with that, and a scene drawn by code shows
four panels (its own controls, look, sound, use it) with everything else under
"More controls". Keep new controls out of the first four unless everyone
needs them. While a scene is written the page shows the making of it: each
draft, the frames the model was shown, and what it said (`MakingStep` in
`ai/effect-gen.ts`).

**Add a gallery scene.** One `make(...)` entry in
`packages/playground/src/gallery.ts`. A test checks every entry validates.

**Add a generated scene.** A generated scene is a picture drawn entirely by
code: `source.kind` `generated` plus `generator: { glsl, params }`, where the
code is one function `vec4 scene(vec2 uv)`. Write it in its own file under
`packages/playground/src/generated`, export it from `index.ts`, and add one
`coded(...)` entry to the gallery. The files under `generated/described` were
written by a model from the sentence in their `prompt` field and are kept
unedited: they are templates, and a record of what the pipeline produces, so
improve the pipeline and regenerate them instead of hand-fixing one. The unit test only checks the document;
whether the code compiles and looks right can only be seen in the browser, so
open it there. The code goes through the same guard as effects
(`guardEffectSource(src, 'scene')`), and the rules agents read are
`SCENE_CONTRACT` in `gl/contract.ts`, with the physical rules in
`SCENE_CHECKLIST`. When a model-written scene comes out wrong, fix the rule or
the review that should have caught it, never the one scene: the point is that
any description comes out well. Scenes are drawn with `p.y` up; the contract's
first line of code does the flip, because `uv.y` is 0 at the top and code
written the usual way otherwise runs upside down (rain fell upward). The renderer draws it into its own small
target at about twice the grid, then treats that as the picture, so tone, feel,
effects and every look apply. Treatments and living effects are refused on one.

**Editing a generated scene after it is made** never redoes it. `knobs.ts` in
the playground holds the three exact changes to a scene's code: a number it
named (`const float NAME = 1.0; // what it is`, one per line, becomes a
slider), a `vec3` colour it wrote (a swatch) and a find-and-replace edit that
must match one place. The page's "Fine-tune", "Its colours" and "Edit the
code" use them; the agent's `edit_generated_scene` and the page's "Change
just that" (`tweakGeneratedScene`, one model call, no review) send edits.
Everything is compiled before it is applied. The contract tells writers to
name their numbers; older scenes that did not still get colours, the code
box and edits in words.

**The clip for sharing** (`packages/playground/src/clip.ts`, format `clip`) is
a video, tall or near square to fit the scene, drawn on a 2D canvas around the scene's frames: the sentence the
scene was drawn from, the scene, three other looks, and where it came from.
It is recorded in real time by the browser, paced by
`pause` in the engine's `export.ts`, because a hidden page's timers slow to a
crawl; a recording with too few frames is refused, never saved. The page remembers the sentence only while
the scene is open (`madeFrom`); it is not a scene field.

**What happens to a new photo.** `alive.ts` gives a still a gentle drift.
`light.ts` measures its light when a look with a preset palette goes on and
lifts a dark one, as ordinary tone; `wear` in `main.ts` puts a look on and
takes back what the last one brought. `source.ts` turns an SVG into pixels,
because a graphics card reads one without a set size as a blank. The plugin
converts HEIC with macOS's own `sips`. After changing a look or a built-in
effect, try it on a dark photo, a pale drawing and a busy one: a look that
flatters the sample can flatten all three.

**Add an ambience.** Add the kind to `AMBIENCE_KINDS` in `audio-math.ts` and
`scene.ts`, and its recipe to `audio.ts`. Ambience is synthesised; do not add
audio files.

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

**Add or change a generator.** Everything is in `packages/playground/src/ai`:
`keys.ts` (what is stored and which model each job uses), `providers.ts` (the
exact request and answer of each provider, as pure functions),
`effect-gen.ts` (the compile-and-retry loop, and for whole scenes the
look-and-revise loop: the page renders four frames with `lookAtGenerated`,
`review.ts` measures them, and the model is shown the picture and must find
its own faults, twice), `direct.ts` (living effects
from a picture), `media-gen.ts` (music wording) and `studio.ts` (the
controls). Unit tests cover the request shapes with no network; they cannot
tell you a provider still accepts them. Check a changed call once against the
real provider with your own key, kept in the git-ignored `.env`, before
saying it works. Provider failures are reworded by `explainFailure`, which
must never echo a key.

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

`GET /agent/keys` hands the page provider keys from the environment for that
run, and only when the person set `VIBE_SHARE_KEYS=1` (`keysFromEnv`). Keep
it opt-in and behind the token.

To try the tools by hand, start the server and send it lines of JSON-RPC, or
simply install it into an agent as the README shows.

## The Chrome extension

The extension has two separate ways to receive a scene. Do not merge them.
The second has two doors: a file the person picks, and one press from the
studio.

1. **Website handoff** (`core.ts`, `service-worker.ts`). The hosted studio
   sends a preset. This path is deliberately narrow: it rejects shader code,
   video, `blob:` URLs and unknown fields. Leave it as strict as it is.
2. **Scene files** (`local-scene.ts`, `local-scene-ui.ts`). The person picks or
   drops a `.vibe.json` on the New Tab page. `checkSceneFile` validates it
   (raster pictures and plain video only, never SVG; size cap; the engine's
   own `validateScene`), it is stored in the extension's IndexedDB on that
   device, and the engine's player draws it. Nothing is sent anywhere. Built-in
   animated scenes and generated scenes carry no picture and are accepted too.
   The code in a generated scene is a guarded shader, never script. Music in the file is
   dropped and the player is started with `sound: false`: a new tab is silent.

   **Use as my new tab** in the studio (`packages/playground/src/newtab.ts`)
   sends the same scene-file text as an external message
   (`scene-handoff.ts`). The worker takes it only from the studio's origins
   (`localhost` / `127.0.0.1` on this machine; the studio is never hosted), runs it
   through `checkSceneFile`, and stores it. It must never reach the preset
   path, and the preset path must never accept these origins; a test checks
   both. `checkSceneFile` also runs the shader guard on any code in the file.

The extension bundles the engine at build time by importing
`../../packages/engine/src/...`. Engine changes reach extension users only
when a new extension version is built and published.

**The released extension does not change, and nothing here may break it.**
People install it once and it can take the store days to approve another, so
the studio fits scenes to the extension, never the other way round.
`packages/plugin/extension` is the released build itself, byte for byte what
is in the store apart from `key`; agents have people load it from there, so
nobody builds it. `forNewTab` in the playground's `newtab.ts` turns anything
the released player does not know (a newer dither mode, palette, treatment)
into its nearest equal on the way to the new tab. `published-extension.test.ts`
hands every look, gallery scene, mode and built-in effect to that released
build and fails if it would refuse one, or if shaders gain a helper it lacks.
When it fails, change `forNewTab` or the scene. Never edit
`packages/plugin/extension` by hand, and do not run `npm run release` in
`chrome-extension` to make the test pass: that is for a new version the owner
has decided to publish, and it refuses to replace a released one.

**What needs a store release and what does not.** New looks, palettes used in
scenes, agent-written effects and whole new scenes are data inside a scene
file: people load them with no release. A release is needed only when the
player itself changes: a new dither mode, a new scene field, a change to the
effect harness, or anything in the extension's own pages. An extension
ignores a scene field it does not know, and refuses a value it does not know,
so give every new value a line in `forNewTab`.

**Try a change to it locally.** `npm ci && npm run build` in `chrome-extension`, then
`chrome://extensions` → Developer mode → Load unpacked → the `dist` folder.
The `key` in `public/manifest.json` gives that copy a fixed id, which the
studio knows (`LOCAL_BUILD_ID` in `newtab.ts`), so nobody copies an id. The
store refuses a manifest with a key, so `scripts/store-manifest.mjs` takes it
out of the zip. Change one and you must change the other.
Open a new tab and use **Use a scene file**. `npm run package` makes the store
zip under `artifacts/`. Publishing to the Chrome Web Store is done by the
owner; do not attempt it.

The manifest's content security policy allows `data:` for pictures and video
because scene files carry their picture inline. It must never allow remote
scripts; `tests/manifest.test.ts` checks that.

## Known limits

- Still-to-video generation from the original studio is not in v2. Google's
  Veo models were not available to check against.
- Model names are defaults in `ai/keys.ts` and will go stale; people can
  override each under Keys → Models.
- Writing a whole generated scene uses its own, stronger model slot
  (`anthropic.scene`). A small model compiles but draws blobs; checked live.
  OpenAI and Gemini use their one text model for scenes and were not checked.

- Sound cannot start by itself; browsers require a press. Exported GIFs and
  videos are silent.
- The library lives in the browser's IndexedDB for the page's address. The
  hosted page, a local server and the plugin's tab each have their own.
- The cloud built-in scene uses a canvas blur and costs about 60 ms a frame at
  full size on an M-series Mac. It is fine at the Balanced rate.

- Floyd–Steinberg and Atkinson run on the CPU. On moving sources they get slow
  above about 480 pixels across.
- Video export records in real time with the browser's recorder, so the format
  (WebM or MP4) depends on the browser.
- The plugin drives one preview tab, the one opened last. It starts empty, and
  the one before it is disconnected.
- Run end to end with real agents: Claude and Codex (painting with its own
  tool, and drawing by code). Gemini CLI, Antigravity, Cursor and VS Code were
  not. The scene in the chat was checked against a stand-in written from the MCP Apps
  specification, not inside a real chat app.
- Only Chromium has been checked by hand. Safari and Firefox are untested.
- Effects keep their own clock, so a GIF or video loop is seamless for motion
  but not necessarily for an effect.
