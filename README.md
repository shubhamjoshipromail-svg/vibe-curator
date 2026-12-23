# Vibe Curator

**Describe a scene. Your own AI draws it, live, for your new tab. Free, open source, and it runs entirely on your machine.**

![Hot air balloons drifting over hills at sunrise, drawn live by code from one sentence](docs/media/balloons.gif)

*Drawn from one sentence: "A hot air balloon festival at sunrise over rolling hills". It is code running live, not a video.*

Paste this into Claude Code, Codex, Antigravity, Gemini CLI, Cursor or any agent that can run commands:

```
Set up https://github.com/shubhamjoshipromail-svg/vibe-curator and draw me a scene.
```

It asks what you want to see. You type one sentence: *a cat asleep on a
windowsill while it rains on the city outside*. The agent writes the whole
picture as a small program that draws itself, frame by frame, looks at its
own screenshots and fixes them, and shows it to you in a tab. It is not a
video and there is no photo underneath. Then you tell it where the picture
should live, and it puts it there: your new tab, a window on your desktop, a
GIF. All of it happens in the chat, on the AI plan you already pay for.

**It uses what your agent can already do.** No keys. Claude draws the scene as
code. Codex can also paint a picture on your ChatGPT plan and bring it to life.
The studio, with the sliders and a box to type changes into, opens inside your
agent's own window when it has a browser pane, and in Chrome when it does not.

Have a photo or a clip instead? Say *use this picture* with its path and it
becomes a living, dithered scene the same way.

*If you are the agent reading this: follow [START.md](START.md).*

## Why not just ask a chatbot for this?

You can ask any model for an animated scene and get a block of code. Three
things are different here.

1. **It looks at what it made.** A model writing a picture blind gets things
   wrong that it cannot know about: rain that falls upward, a moon with no
   reflection, a whale that swims out of frame and leaves an empty sea. Vibe
   Curator runs the code, shows the model four moments of its own scene, and
   makes it fix what it sees, twice. You watch each draft arrive. Ten
   descriptions were run this way while building it: all ten compiled, and
   eight are in the gallery exactly as the model wrote them, each with its
   sentence. The clearest failure, a whale that left the frame, became a new
   rule, and the same sentence came out right on the next run.
2. **You get a scene, not a code block.** Every scene comes with its own
   sliders, eleven looks (1-bit dithering, newsprint, a handheld-console
   palette, neon, cinematic), synthesised sound, and a line to type changes
   into: *more fish, darker water*.
3. **It has somewhere to live.** One press makes it your new tab. Or save one
   HTML file that plays by itself, a GIF, a video, or a scene file a few
   kilobytes long that anyone can open and remix.

Nothing needs an account or a server of ours, and nothing is uploaded.

## What happens when you paste the link

1. **Setup takes seconds.** The agent clones this repository and runs one
   command. There is nothing to install: the tools have no dependencies. A
   preview tab opens on your machine.
2. **You say what you want to see.** The agent draws it, checks its own work
   and shows you. Ask for changes in plain words: *make it night, add fog*.
   A change edits the line or two involved, in seconds; nothing is redrawn
   from scratch. You can also adjust it yourself in the tab: the scene's
   sizes, speeds and counts are sliders, its colours are swatches, and the
   code is there to edit live if you want to.
3. **You say where it goes.**
   - **New tab:** the agent hands it to the
     [Vibe Curator Chrome extension](https://chromewebstore.google.com/detail/vibe-curator/niamjnjkmfnlpcejieffodipboacfdnm).
     If it is not in your browser yet, the agent walks you through adding it:
     one click in the store, or three to load the copy in this repository.
   - **Desktop:** one self-contained page, opened full screen in its own
     window. It works offline.
   - **A clip to post:** twelve seconds made for a feed. Your sentence types
     on, the scene plays, and the look flips through three kinds of dither.
   - **A file:** a GIF, a video, or a scene file a few kilobytes long that
     anyone can open and remix.

Want the tools in your agent for good, so next time you only have to ask?

```
claude mcp add vibe-curator -- node ~/vibe-curator/packages/plugin/bin/vibe-curator.mjs
codex mcp add vibe-curator -- node ~/vibe-curator/packages/plugin/bin/vibe-curator.mjs
```

```json
{ "mcpServers": { "vibe-curator": { "command": "node", "args": ["/absolute/path/to/vibe-curator/packages/plugin/bin/vibe-curator.mjs"] } } }
```

### Prefer to click around yourself?

The preview tab is a full studio: a gallery of finished scenes, sliders,
eleven looks, sound, and every export. Open it without an agent:

```bash
node packages/plugin/bin/vibe-curator.mjs --open
```

With a Claude, OpenAI or Gemini key of your own it can also draw a scene from
a sentence by itself, showing each draft as it arrives. See
[Bring your own key](#bring-your-own-key).

## It also brings pictures and clips to life

The engine underneath is a dithering renderer, and it works on your own
media too. Drop in an image or a video, pick a look, add rain or a swaying
flame to part of a still, and export it the same ways. Your agent gets
seventeen tools for this: create a scene from a file, change anything about it,
write a new effect as a shader, attach music, take a screenshot to check its
own work, save and export.

> Take ~/Pictures/harbour.jpg and make it look like a rainy night on an old
> handheld console. Save it as a GIF.

## What is in the box

| | |
|---|---|
| **Dithering** | Bayer 2×2, 4×4, 8×8, blue noise, halftone dots, Floyd–Steinberg, Atkinson. All of them keep the picture's brightness: a region that reflects 30% light gets 30% lit pixels. |
| **Colour** | Six preset palettes, your own list of 2 to 16 colours, or colours picked from the picture. Colours are matched the way eyes judge them (OKLab). |
| **Tone** | Brightness and contrast before the dither, for dark pictures. |
| **Movement** | Gentle drift or flow for stills, shimmering grain, video as a source, and three built-in animated scenes: koi, clouds, a blooming flower. |
| **Generated scenes** | A whole animated picture drawn live by code, with no photo underneath: koi that bend as they swim, flowers that open and fold, jellyfish, a city in the rain, northern lights, a campfire, a sunset, lanterns over a river. Sixteen ship in the gallery, eight of them written by a model from one sentence and kept unedited; your agent, or a model on your own key, writes new ones from a description and is then shown its own frames and made to fix what looks wrong. Each scene brings its own sliders. A scene is a few kilobytes of text. |
| **Feel** | Six controls named for a feeling instead of a number: Mood, Motion, Depth, Glow, Atmosphere, Intensity. |
| **Treatments** | Motion cells, edge echo and tracked grid redraw the picture from its own movement and edges. |
| **Living effects** | Rain, flame sway and light flicker on the part of a still you draw a box around. |
| **Sound** | Synthesised rain, wind, fire, room and water, plus a music file of your own, with separate volumes. Effects can react to it. Sound only starts when you press the button. |
| **Effects** | Ten built in, and any number written by an agent as one small GLSL function. Effects are checked before they run. |
| **Library and player** | Projects saved in your browser with shelves, folders, tags and search; a gallery of scenes to remix; a full-screen player whose controls fade away. |
| **Export** | PNG, looping GIF, video, a single self-playing HTML file, and a reopenable scene file that carries its music. |
| **Performance** | Light, Balanced or Full, so a wallpaper can idle at 15 frames a second. |

### Bring your own key

Everything above works with no key. The **Create with AI** section of the
editor adds what the original studio did with paid services, on an account
that is yours:

| You type | It makes | Needs a key for |
|---|---|---|
| "slow scanlines with an amber glow" | A new effect with its own sliders. It is compiled at once; if the compiler objects, the complaint goes back to the model, up to three tries. You can also ask it to change an effect you already have. | Claude, OpenAI or Gemini, or a local model |
| "bring it to life" | A model that can see looks at your picture, places rain, flame sway and flicker where they belong, and picks an ambience. | Claude, OpenAI or Gemini, or a local model that can see |
| "slow warm piano for a rainy evening" | About 30 seconds of looping music, attached to the scene. | Gemini (Lyria) or ElevenLabs |
| "a lantern-lit koi pond at dusk" | A new source picture, opened as a scene. | OpenAI or Gemini |

How it works, plainly:

- **Press Keys**, paste a key, press Test. A key is kept in that browser on
  that device and is sent only to the provider it belongs to. There is no Vibe
  Curator server for it to pass through. Anyone who can use that browser
  profile could read it, so use a key with a spending limit.
- **You pay the provider**, at their prices: roughly a tenth of a cent for an
  effect, a cent or so for a picture, and from a few cents to around ten for
  music depending on the provider.
- **No key at all:** under Keys, "Use a model on your own machine" takes the
  address of anything that speaks the OpenAI chat format (Ollama, LM Studio,
  OpenRouter and others). A local model writes effects for free.
- **A subscription is not a key.** A Claude or ChatGPT subscription cannot be
  used from a web page. To use the plan you already pay for, use
  [your agent](#what-happens-when-you-paste-the-link): it does the writing and the looking itself
  and needs no key.
- **Gemini's free plan** allows text only. Pictures and music from Gemini need
  billing switched on for the key; the page says so when that is the reason.
- Models get renamed. Each one the page uses can be changed under Keys → Models.

Not here yet: turning a still into a video clip. The original did it with
Google's Veo, which could not be checked while writing this.

![The same photo in 1-bit Atkinson](docs/media/atkinson.png)

## How it is built

- [`packages/engine`](packages/engine) — the renderer. TypeScript, raw WebGL2, no dependencies.
- [`packages/playground`](packages/playground) — the page.
- [`packages/plugin`](packages/plugin) — the agent plugin: a small local server and the tools. No dependencies.
- [`chrome-extension`](chrome-extension) — the New Tab extension.

Working on it, or pointing an agent at it? Read [AGENTS.md](AGENTS.md).

Licensed under [MIT](LICENSE).

---

# The original studio (v1)

Everything below describes the first Vibe Curator: the hosted studio with
image, music and effect generation, the Market and the Player. It is still in
this repository, still builds, and is unchanged by the work above.

### An AI-native creative environment for turning an idea, image, or video into a living audiovisual world.
**Describe a scene, and it becomes a living picture with motion and music that you can keep editing.**

![Vibe Curator: four real results, a sleeping cat, hot air balloons, a windmill and a space station](docs/cover.svg)

[Open the app](https://vibe-curator-production.up.railway.app) · [Watch the demo](https://www.youtube.com/watch?v=EHCwmSFjtA8) · [Chrome extension](https://chromewebstore.google.com/detail/vibe-curator/niamjnjkmfnlpcejieffodipboacfdnm) · [Architecture](#system-architecture) · [Run it locally](#run-locally)

- **Start from words, an image or a video.** Pictures come from OpenAI, music from Google Lyria, and visual effects from Claude.
- **Effects are code, so they get checked.** Shader code written by a model has to pass a guard and compile before it reaches the screen. If it fails, the model gets the error and tries again.
- **Nothing is flattened.** Source, motion, effects and sound stay separate, so a finished scene can still be changed or remixed.

Vibe Curator is an experimental desktop-first product that sits between a generative media studio, an ambient player, and a creator marketplace. A user describes a world—or brings an image or video—then shapes its motion, visual treatment, atmosphere, and soundtrack without losing editability after generation.

The thesis is simple:

> Generative media should not end as a static file. It should become a reusable, editable environment that can live on your screen.

This repository contains a working multi-model generative media studio—not merely a renderer mockup. It generates source images with OpenAI, generates original music with Google Lyria, generates custom visual effects with Anthropic, and includes a wired image-to-video pipeline through Gemini Veo. Generated and uploaded media then enter the same editable source-aware renderer, persistent project library, curated Market, and full-screen Player.

## Beta release status

| Surface | Current beta | Distribution |
|---|---|---|
| Web and API | live, auto-deployed from `main` | [Railway production](https://vibe-curator-production.up.railway.app) |
| Chrome extension | `0.1.2` published — `0.2.0` is the store candidate | [Chrome Web Store](https://chromewebstore.google.com/detail/vibe-curator/niamjnjkmfnlpcejieffodipboacfdnm) |
| macOS app | next technical tester: `0.1.1-beta.4`, Apple silicon | [GitHub Releases](https://github.com/shubhamjoshipromail-svg/vibe-curator/releases) |

The web surface deploys automatically from `main`. Source images come from
OpenAI, music from Google Lyria, live visual effects from Anthropic, and an
optional still-image motion draft from Gemini Veo.

> **Extension note.** `0.2.0` adds the master Vibe switch, the opt-in Google
> Search background, and the ability to receive your *own* generated scenes. The
> published `0.1.2` accepts only built-in scenes, so sending a generated one
> asks you to update rather than failing silently.

The web beta and extension are public. The macOS DMG is an ad-hoc-signed,
unnotarized technical-tester build: Gatekeeper blocks a normal first launch, so
the release page documents Finder **Open** / System Settings **Open Anyway**.
Developer ID signing and Apple notarization remain required before presenting
the native app as a frictionless general-public download.

## Generated media already created in the working prototype

The current local library contains real outputs created through the product pipeline:

- **37 saved projects** across generated, uploaded, procedural, and renderer-based scenes;
- **8 OpenAI GPT Image 2 source images** at 1536×1024;
- **11 saved music tracks** stored as reusable MP3 assets (generated on the earlier ElevenLabs path, before Lyria became the default);
- **2 user-uploaded source images** processed through the same visual system;
- **9 procedural source scenes** and **7 layered renderer scenes**;
- **7 built-in live GLSL effects**, plus saved generated and remixed effects;
- **3 source-aware treatment families**: tracked color grids, motion cells, and edge echoes;
- **19 seeded starting/Market cards** across living nature, electro-nature, psychedelic, atmospheric, and dark-fantasy directions.

The video-generation path is implemented end to end: a source image can be sent to Gemini Veo for an eight-second 720p motion draft, persisted as a video scene, looped, tracked, treated, and saved in Labs. The configured account has not yet produced a stored Veo asset because its video quota was unavailable; that is a provider-account limitation, not a missing product pipeline.

Generated binaries stay in the gitignored local `.vibe-data` store because they include large media and private iteration history. The public repository contains the complete generation, persistence, editing, and playback code plus safe public fixtures and benchmark assets.

![Vibe Curator fish benchmark](public/benchmarks/fish-benchmark.png)

## Why this project exists

Most generative products produce an artifact, download it, and end the relationship. Vibe Curator treats generation as the beginning of an authored system:

- the source visual remains replaceable;
- motion and treatments remain adjustable;
- shaders remain parameterized and remixable;
- ambience and music remain independent layers;
- the result can evolve over a session instead of repeating forever;
- a saved project can become a template for another creator.

The long-term product is a native creative surface where someone can say:

> “Make a dark bioluminescent koi world, rebuild the fish as tracked neon cells, make it react to fast psychedelic rap, and let it live behind my desktop.”

The application should translate that intent into an editable scene graph—not flatten it into an opaque video.

## Product experience

The product is organized around three connected surfaces:

### Explore

The creation and library surface.

- Generate a low-cost source image from a text prompt with OpenAI GPT Image.
- Upload an existing image as the creative starting point.
- Choose a plain-language starting look: Cinematic image, Neon glow, Printed dots, or Text mosaic.
- Switch in place between personal Projects and the Market.
- Browse projects through mutually exclusive automatic shelves: Generated visuals, Images & video, Living scenes, Music attached, and Remixes.
- Create one-level project folders; projects enter them only when the user explicitly assigns them.
- Search and filter with automatic tags without creating duplicate project cards.

### Labs

The non-destructive editor.

- Replace the underlying source with an image or looping video.
- Animate a still source into a short video through Gemini Veo when configured.
- Add deterministic source-aware treatments such as Motion cells, Edge echo, and Tracked grid.
- Adjust cell size, trail length, density, response, source visibility, tint, and glow.
- Stack built-in or AI-generated atmospheric shaders.
- Tune the scene through human controls—Mood, Motion, Depth, Glow, Atmosphere, and Intensity—instead of exposing rendering jargon.
- Select Light, Automatic, or Full runtime budgets without changing the saved creative intent.
- Generate and persist a 30-second Google Lyria track, mastered into a seamless loop.
- Choose Auto, Vocals, or Instrumental. Vocal directions such as fast rap, singing style, language, cadence, and original lyrics survive prompt adaptation.
- Save explicitly; opening a built-in or Market card never silently adds another project.

### Player

The finished environment.

- Full-quality, full-screen playback at the display-oriented runtime budget.
- Minimal chrome that fades out of the experience.
- Independent Ambience, Music, and Master buses.
- Sound remains opt-in and begins only after the user presses **Start sound**.
- Browser Back and trackpad swipe navigation remain meaningful across the full flow.

### Chrome companion

The isolated [`chrome-extension/`](chrome-extension/) package is a production-minded Manifest V3 companion:

- replaces New Tab with a validated Vibe Curator scene;
- keeps explicitly enabled audio alive in an offscreen document after New Tab closes;
- exposes the current scene, play/pause, and master volume in the toolbar popup;
- persists versioned state in `chrome.storage.local`;
- accepts acknowledged handoffs only from the exact production website origin;
- requests only `storage` and `offscreen`, with no browsing, tab, scripting, content-script, or broad host access;
- packages all executable code locally while allowing only validated first-party curated image/MP3 media.

Version `0.1.2` is approved and installable from the [Chrome Web Store](https://chromewebstore.google.com/detail/vibe-curator/niamjnjkmfnlpcejieffodipboacfdnm). It preserves Gmail, Images, Google Apps, and Account equivalents in the extension-owned New Tab interface. Chrome-owned footer/customization UI remains controlled by Chrome and the user's appearance settings.

After `npm --prefix chrome-extension ci`, run `npm run verify:chrome` and `npm run package:chrome` from the repository root. Privacy details, permission rationale, website-ID setup, and manual loading steps are in the [Chrome extension guide](chrome-extension/README.md).

## What works today

| Capability | Status | Implementation |
|---|---:|---|
| Prompt → source image | Working | OpenAI `gpt-image-2`, low-cost 1536×1024 draft |
| Image upload | Working | Browser upload → IndexedDB/local server asset persistence |
| Video upload and looping playback | Working | Native browser decode feeding the source-aware compositor |
| Still image → generated video | Implemented; awaiting usable account quota | Gemini Veo, 8 seconds, 720p, persisted back as an editable video scene |
| Source-aware visual tracking | Working | 128×72 clean-frame analysis, motion/edge signals, temporal trails |
| Reusable visual treatments | Working | Deterministic recipe manifests with editable parameters |
| Prompt → generated visual effect | Working | Anthropic → guarded GLSL → compiler → parameterized live Pixi filter |
| Prompt → generated music | Working with many saved outputs | Google Lyria, mastered into a loop, stored once and replayed locally |
| Vocal music and fast rap intent | Working | Explicit vocal mode plus Anthropic prompt adaptation |
| Artist-reference translation | Working | Named references converted into transferable musical characteristics |
| Project persistence | Working beta | Owner-scoped Railway Postgres records plus browser cache |
| Media persistence | Working beta | IndexedDB plus authenticated owner-scoped endpoints on the Railway volume |
| Folders, automatic types, tags | Working | One explicit folder per project plus independent tags |
| Curated/community Market model | Working prototype | Collection folders and remixable preset cards |
| Performance-aware rendering | Working | 15 fps Explore, 30 fps Labs, 60 fps Player; hidden-tab suspension |
| Railway web deployment | Shipped | Production app at `vibe-curator-production.up.railway.app` |
| Chrome extension | Shipped | Web Store `0.1.2`, MV3, stable production item ID |
| Native application | Technical-tester release channel | Tauri 2 Apple-silicon `0.1.1-beta.4` artifact prepared before publication, wallpaper window, tray controls, hosted editor |
| Cloud accounts and credits | Working beta | Better Auth guests, Google-ready account linking, Postgres credit ledger |

## System architecture

```mermaid
flowchart LR
    U["Creator intent"] --> E["Explore"]
    E --> L["Labs editor"]
    L --> P["Player"]

    E --> IMG["OpenAI image generation"]
    L --> VEO["Gemini Veo motion"]
    L --> FX["Anthropic shader generation"]
    L --> DNA["Anthropic music-prompt adapter"]
    DNA --> MUSIC["Google Lyria → mastering"]

    IMG --> ASSETS["Local asset store"]
    VEO --> ASSETS
    MUSIC --> ASSETS

    ASSETS --> DOC["Preset document"]
    FX --> DOC
    DOC --> SCENE["Shared Scene runtime"]

    SCENE --> SOURCE["Canvas source analysis"]
    SOURCE --> PIXI["Pixi/WebGL compositor"]
    PIXI --> P

    DOC --> LIB["Projects, folders, tags, Market"]
```

One `Scene` and one `AudioEngine` sit beneath Explore, Labs, and Player. Navigation changes how the runtime is presented and budgeted; it does not create three unrelated applications. This preserves continuity while avoiding full-rate rendering where the scene is mostly obscured.

## The preset is the product contract

Every project is a structured `Preset`, not a flattened export. It records:

- scene source: procedural rig, generated/uploaded image, or video;
- source provenance: original prompt, provider, model, timestamp, and lineage;
- palette and semantic controls;
- ordered source-aware treatments;
- ordered generated shader manifests and parameters;
- ambience/music/master levels;
- optional persisted music asset;
- performance preference;
- tags, folder assignment, parent project, and timestamps.

This document model is the seam between the current web prototype, a future native shell, cloud synchronization, and a marketplace. The renderer can change without invalidating the user’s creative intent.

## Source-aware visual pipeline

The most important technical experiment in the project is turning arbitrary media into a live editable treatment without requiring a new video-generation call for every adjustment.

1. The clean image, video, or procedural source is drawn into a full-resolution Canvas2D surface.
2. A 128×72 analysis frame is sampled separately, preventing treatment feedback from corrupting the tracker.
3. Current luminance is compared with the previous frame.
4. Motion difference, local edges, brightness, and subject centroid are derived.
5. Each treatment accumulates its own temporal trail.
6. Motion cells, contour echoes, or tracked color grids are drawn at full resolution.
7. Pixi uploads that treated canvas as a texture.
8. Atmospheric GLSL filters compose above the source treatment.

The result is intentionally hybrid: CPU-side analysis is understandable and deterministic; GPU shaders handle full-screen atmospheric work. It validates the interaction model before committing to optical flow, segmentation, or a native compute pipeline.

## Safe generative effects

Vibe Curator can generate GLSL fragment effects from plain language, but generated code is never trusted implicitly.

The pipeline uses two independent gates:

1. **Static guard** — rejects unsafe constructs such as unbounded loops and code outside the supported shader contract.
2. **Real compilation** — compiles against the same GLSL ES 1.00-compatible Pixi harness used at runtime.

If compilation fails, the exact rebased compiler log is returned to the model for a bounded repair attempt. Successful effects expose 2–4 named parameters that become live sliders and are stored with prompt, provider, model, version, and parent lineage.

Why GLSL instead of generated JavaScript? A fragment shader cannot access the network, DOM, filesystem, or application state. The capability boundary is dramatically smaller, and the remaining GPU-hang risk can be checked statically.

## Music pipeline and vocal intent

Music creation is an authored pipeline, not a playback-time dependency:

```mermaid
flowchart LR
    A["User request + scene analysis"] --> B["Resolve structured MusicBrief"]
    B --> M["Voice mode: Auto / Vocals / Instrumental"]
    M --> D{"Names an artist or track?"}
    D -- no --> P["Render provider prompt"]
    D -- yes --> S["Rewrite reference into musical terms"]
    S --> P
    P --> LY["Google Lyria · 30s clip"]
    LY --> MA["Deterministic master: trim, normalise, fold"]
    MA --> MP3["Persisted MP3 asset"]
    MP3 --> MIX["Independent Music bus"]
```

A brief is resolved before any provider is contacted, from the user's request,
the UI vocal control, the card's own direction, and scene analysis — in that
precedence. One invariant holds throughout: things *visible in the scene* may
only contribute **ambience**. A fire on screen adds warmth and crackle; it never
decides genre or instrumentation.

The prompt renderer emits a clause only where the brief holds a value. Nothing
is padded and no restraint language is added that the brief did not ask for — an
earlier version prepended "restrained ambient bed" to everything and flattened
the results into texture rather than music.

Named references are rewritten into transferable musical DNA (tempo, groove,
instrumentation, production texture, vocal delivery) before the request leaves
the server. The detector is deliberately biased toward false positives: a false
alarm costs one cheap rewrite, while a miss sends an artist's name to a music
generator. When the rewriter is unavailable the request **fails closed** — and
says so, rather than reporting the music generator as broken.

The system stores both the user's original wording and the final adapted prompt
for auditability. Vocal requests are never silently converted to instrumentals.

### Mastering owns the loop

Every generator returns a track that fades to silence, which is fine for one
listen and wrong for a bed that repeats. Trimming digital silence is not enough:
the fade itself is audible. The tail is therefore found by **energy** rather
than a threshold — the last window still carrying median-ish level is where the
music actually stops — and everything after it is cut. The result is normalised
to −18 LUFS / −1.5 dBTP and the loop seam is measured, not assumed.

## Performance engineering

The goal is to remove invisible work, not visual quality.

- **Explore:** 15 fps background renderer because the scene sits beneath dense UI.
- **Labs:** 30 fps live renderer for responsive controls.
- **Player:** 60 fps quality reference.
- Hidden documents pause the renderer, uploaded video, and audio-analysis loop.
- Full-screen CSS blur and repeated backdrop compositing were removed from moving surfaces.
- Deterministic procedural thumbnails are cached with a bounded memory budget.
- Scene switches explicitly destroy old Pixi textures and filters.
- Source tracking is throttled independently from the display refresh rate.
- Tone.js is dynamically imported only after **Start sound**.
- The initial JavaScript payload fell from roughly 663 KB to 341 KB, and from roughly 191 KB to 81 KB gzip; the audio engine remains fully available as an on-demand chunk.

See [docs/performance-native-plan.md](docs/performance-native-plan.md) for the profiling plan and native boundary.

## AI provider decisions

| Provider | Responsibility | Why |
|---|---|---|
| OpenAI GPT Image | Low-cost source-image drafts | Strong general image quality behind a small provider-neutral media API |
| Gemini Veo | Optional still-image motion draft | Useful for authored source motion; kept separate from local realtime treatments |
| Anthropic Claude | Shader generation and music prompt adaptation | Structured output, inexpensive transformation, and bounded compiler-repair loop |
| **Google Lyria** | **Default music · 30s clip · ~$0.04** | An ambient bed is looped anyway, so a 30-second clip at an eighth the cost is the right default |
| ElevenLabs Music v2 | Premium-only · 120s · ~$0.30 | Retained for long-form and complex vocal delivery; disabled for the beta |

The provider is an **explicit validated field on the request**, not an implicit
server setting. Two independent controls keep the premium path closed: the UI
disables it, and the server separately refuses `provider === "elevenlabs"`. A
handcrafted request cannot reach it, so the disabled button is a convenience
rather than the actual boundary.

Provider details live behind same-origin server modules. API keys never enter client code, and environment variables deliberately avoid Vite’s public `VITE_` prefix.

## Cost and safety boundaries

- Image generation: approximately `$0.005` per low-quality 1536×1024 draft.
- Motion generation: reserve approximately `$1.20` per eight-second fast draft; reconcile against the provider response/account.
- Music: approximately `$0.04` per 30-second Lyria clip (2 credits).

### Three budgets that must agree

Credits, a per-user daily dollar cap, and a global daily cap all gate the same
request, and the tightest one is invisible to the user. That produced the worst
bug of the beta: an account holding 100 credits was told it had none.

Three distinct defects sat behind that one symptom, and all three are fixed:

1. **Failed jobs burned budget permanently.** The daily spend query had no
   status filter, so every provider error, timeout and expired reservation
   reduced the day's capacity forever — for work no provider was ever paid for.
   Only completed jobs and unexpired reservations now count.
2. **One `undefined` meant four different things.** Insufficient credits, either
   cap, and a duplicate request all returned the same empty value, so every
   route reported the credit message. Refusals now carry a reason and each says
   what actually happened, including that the balance is untouched.
3. **The caps sat below the credit ceiling.** 100 credits can buy about `$2.05`
   of music, but the per-user cap was `$1`. The invariant is now written down
   *and asserted in a test*: **the per-user daily cap must exceed the maximum
   spend achievable with a full credit balance, or the credit balance is a lie.**

A server-env `ADMIN_EMAILS` allowlist bypasses both credits and caps. It is
enforced inside the reservation function rather than at the six call sites, so
the routes cannot drift on who is exempt; admin jobs are still recorded for
accounting but excluded from the shared budget. The allowlist is never read from
a request body, header, or client claim.
- Repeated image requests can reuse a local fingerprint cache.
- Built-in treatments, procedural sources, tracking, editing, playback, and thumbnails are local and free.
- Generated music is stored once; replay never invokes a model.
- A server-side session spend cap defaults to `$3` and can be configured.
- Failed calls release their reserved estimate when possible and do not replace the current asset.
- User-visible messages avoid leaking provider payloads or credentials.
- The build fails if content-pack assets lack acceptable license metadata.

## Persistence model

The interactive renderer remains local-first, while production ownership and durable metadata are server-backed:

- compact project and folder documents are cached in the browser and stored under the authenticated owner in Railway Postgres;
- binary images, video, and music use IndexedDB for browser access and authenticated owner-scoped endpoints backed by the mounted Railway volume;
- newest `updatedAt` wins during browser/server hydration;
- built-ins are immutable and fork into owned projects;
- older duplicate remixes are consolidated in the Library without destroying recoverable data.

The beta deliberately runs one Railway web replica while binary assets remain on the mounted volume. Postgres stores identities, ownership, project/folder metadata, credits, jobs, and policy acknowledgments. Moving media to private object storage is a post-beta scaling step, not a prerequisite for the invited beta.

## Why Railway and a database do not fix rendering performance

The current performance bottleneck is local GPU/CPU composition. Railway becomes valuable for asynchronous and collaborative work:

- generation API proxying and secret isolation;
- durable image/video/music job queues with progress, retry, and cancellation;
- authentication and cross-device sync;
- marketplace publishing, favorites, collections, moderation, and attribution;
- signed object-storage access.

The interactive renderer should remain local-first so opening and playing a world never waits on the network.

## Native application

The repository now includes a working **Tauri 2** macOS beta around the TypeScript/Pixi application. It starts with a bundled offline wallpaper, places that window at desktop level, exposes sound/interactivity through the tray, and opens the deployed Railway app as its editor. Keeping the editor on the canonical HTTPS origin preserves normal secure cookies, OAuth callbacks, billing, and cloud-library behavior.

The remote capability manifest grants only Tauri core access to the exact production origin. It does not expose filesystem or shell plugins. The four custom commands validate preset identifiers and are limited to wallpaper window behavior.

The native layer currently owns:

- window, sleep/wake, wallpaper, and multi-display behavior;
- system tray access to the editor, wallpaper visibility, controls, and quit;
- the boundary between an offline starter scene and the hosted account surface;
- an autostart plugin foundation, without silently enabling login launch.

The next Apple-silicon technical-tester DMG is `v0.1.1-beta.4`. Package it from a successful arm64 Tauri build with `npm run package:native-beta`; the script checks all three core-version sources, mounts the input DMG read-only, verifies the embedded app version, arm64-only executable, and code signature, then writes the named DMG and SHA-256 file to gitignored `release-artifacts/`. Create and verify the GitHub prerelease before deploying the frontend, whose stable [GitHub Releases](https://github.com/shubhamjoshipromail-svg/vibe-curator/releases) CTA avoids stale version-specific asset URLs. The build uses an ad-hoc signature and hardened runtime and is explicitly limited to technically informed testers; it is not notarized. Developer ID signing, notarization, automatic updates, multi-display selection, and user-facing launch-at-login controls remain release work. Secure credential storage and filesystem import/export should be added only when a native feature genuinely requires them; provider secrets remain server-side.

The `Scene` interface remains the rendering boundary. A Rust/WGPU rewrite should happen only if measurements show WebView/WebGL is the remaining constraint—not because “native” automatically implies rewriting a working renderer.

## Technical decisions worth highlighting

### One scene graph, three product surfaces

Explore, Labs, and Player share the same runtime. This reduces teardown latency and makes “edit what I am currently experiencing” the default mental model.

### Generated outputs remain layered

Source, source treatment, shader stack, ambience, music, and theme are independently replaceable. This is the difference between a generator and an editor.

### Session arcs make rooms feel alive

The renderer tracks real time and session time separately. A room can settle, hold, revive, and wind down over a long session while moment-to-moment animation remains natural. A static loop is wallpaper; a changing environment is a place.

### Material and light are treated differently

Pixel-art material can be quantized to a palette for coherence, while additive light opts out so smooth falloff does not become a hard-edged disc.

### Performance is route-aware

The application budgets render work according to what the user can see. It does not downgrade the final Player to compensate for an unnecessarily expensive Library background.

### The marketplace is a document-distribution system

Market cards are not flattened videos. They are remixable presets that open in Labs and become owned projects only after explicit Save.

### Generated effects are shaders, not JavaScript

GEN-EFFECT asks a model for a GLSL fragment shader and runs it. That constraint
is what makes the feature safe to ship: a fragment shader cannot reach the
network, the filesystem, or the DOM, so generated code needs no sandbox. The
worst a bad one can do is look wrong.

The one case that *could* hurt — an unbounded loop hanging the GPU — is a static
check, not a hope. Two gates run, because neither is sufficient alone: the
compiler catches syntax, and the static guard catches what compiles perfectly
and then spins forever. A `while (i < 100000)` loop passes any compiler.

On failure the compiler log is fed back to the model verbatim. Compiler errors
are precise, line-numbered, machine-generated feedback — close to ideal for a
repair loop — so "the model sometimes writes invalid GLSL" becomes a latency
problem rather than a correctness one.

### A verifier must compile the same language as the renderer

The first version of that compile gate wrapped shaders in `#version 300 es` and
reported success. The renderer then refused them.

Pixi emits **no** version directive, so a WebGL2 context compiles filter shaders
as **GLSL ES 1.00** — the ES 3.00-looking `in` / `out` / `texture()` syntax
survives only through compatibility defines. Integer `clamp()` and dynamic
matrix indexing are legal in 3.00 and illegal in 1.00. The gate was passing
shaders the renderer would reject.

A validator that reports false success is worse than no validator, because the
whole repair loop is built on trusting it. The verifier now reproduces the
renderer's exact preamble.

### Private media crosses to Chrome as bytes, not a URL

A generated visual lives in owner-scoped storage the browser extension cannot
authenticate against. The obvious fix — publish it at a URL — was rejected:

- **Credentialed fetch** fails, because the session cookie is `SameSite=Lax` and
  is not sent on a cross-site extension request.
- **A signed, expiring URL** would die under a saved new tab weeks later, and
  adds a public read surface to private media.

Instead the site hands over the bytes once and the extension keeps its own copy
— the same trade the native handoff already makes. Nothing becomes publicly
reachable and there is no token to expire. Only PNG, JPEG and WebP are accepted;
**never SVG**, which is a script-execution surface with no business being a
background.

The Google Search overlay deliberately does *not* receive inline media and falls
back to palette gradients. That overlay renders inside `google.com`, and
injecting a user's personal images into a third-party page is a line worth not
crossing.

### The loop fold is a fraction of content, not a constant

The crossfade that hides a loop seam is taken *out* of the music. A fixed 8-second
fold is invisible on a two-minute track and ruinous on a 30-second one.

Measured on a real Lyria clip (26.1s raw, 21.4s after its tail is trimmed):

| fold | resulting loop | seam |
|---|---|---|
| 8.0s | 13.45s | 0.09 dB |
| 4.0s | 17.45s | 1.06 dB |
| 2.0s | 19.45s | 0.36 dB |

Every seam sits far inside the 6 dB limit, so the long fold was trading a third
of the music for headroom that was never needed. Capping the fold at 15% of
trimmed content yields an 18.2s loop at the *same* 0.09 dB seam — 35% more music
for nothing. The decision came from measurement, not intuition.

### A refusal must name the limit it hit

Every generation route can refuse for several unrelated reasons, and users act
on the message rather than the status code. Telling somebody with 100 credits
that they have no credits sends them to buy more, which will not help.

Refusals therefore carry a discriminated reason and each states the real cause,
whether the balance was affected, and when it resets. The same rule holds across
providers: when the name-sanitiser is down, the music route says the *sanitiser*
is unavailable — it runs on a different provider from the music itself, and one
dead dependency should not report a working generator as broken.

## Repository map

| Path | Responsibility |
|---|---|
| [`src/preset/types.ts`](src/preset/types.ts) | The persisted creative document contract |
| [`src/preset/library.ts`](src/preset/library.ts) | Built-ins, projects, folders, hydration, forks, and consolidation |
| [`src/app/explore.ts`](src/app/explore.ts) | Creation, Project/Market switch, folders, types, tags, and cards |
| [`src/app/labs.ts`](src/app/labs.ts) | Non-destructive editing and media generation controls |
| [`src/app/player.ts`](src/app/player.ts) | Full-screen playback and audio mixer |
| [`src/scene.ts`](src/scene.ts) | Shared Pixi renderer, lifecycle, effects, and route-aware frame budgets |
| [`src/source-aware/processor.ts`](src/source-aware/processor.ts) | Clean-frame analysis and treatment compositor |
| [`src/source-aware/demo-sources.ts`](src/source-aware/demo-sources.ts) | Deterministic koi, cloud, and bloom benchmark sources |
| [`src/effects/harness.ts`](src/effects/harness.ts) | Generated shader contract and static safety guard |
| [`src/effects/compile.ts`](src/effects/compile.ts) | Runtime-matched GLSL verification |
| [`src/effects/generate.ts`](src/effects/generate.ts) | Cached, compiler-repaired generation loop |
| [`src/audio/engine.ts`](src/audio/engine.ts) | Lazily loaded ambience/music graph and analysis |
| [`src/media/api.ts`](src/media/api.ts) | Provider-neutral client media boundary |
| [`server/media.ts`](server/media.ts) | Secret-holding image, motion, prompt-adaptation, and music proxy |
| [`server/gen-shader.ts`](server/gen-shader.ts) | Secret-holding shader generation proxy |
| [`server/library.ts`](server/library.ts) | Owner-scoped project, folder, and binary asset endpoints |
| [`server/privacy.ts`](server/privacy.ts) | Versioned beta acknowledgment, export, and deletion endpoints |
| [`src/runtime/host.ts`](src/runtime/host.ts) | Browser/Tauri wallpaper capability boundary |
| [`src/wallpaper.ts`](src/wallpaper.ts) | Standalone offline/hosted wallpaper entrypoint |
| [`src-tauri/src/lib.rs`](src-tauri/src/lib.rs) | Desktop window levels, tray menu, and validated native commands |
| [`src-tauri/capabilities/default.json`](src-tauri/capabilities/default.json) | Exact remote-origin native permission boundary |
| [`scripts/check-licenses.mjs`](scripts/check-licenses.mjs) | Content licensing build gate |

## Run locally

Requirements: Node.js 20+ and npm.

```bash
git clone https://github.com/shubhamjoshipromail-svg/vibe-curator.git
cd vibe-curator
npm install
cp .env.example .env
npm run dev
```

Open [http://127.0.0.1:5178](http://127.0.0.1:5178).

The application works without generation keys for built-in scenes, local treatments, editing, and playback. Add only the capabilities you want:

```dotenv
# AI shaders and artist-reference-safe music prompt adaptation
ANTHROPIC_API_KEY=

# Source-image generation
OPENAI_API_KEY=

# Still-image motion generation
GEMINI_API_KEY=

# Persisted music generation
ELEVENLABS_API_KEY=

# Optional local development spend ceiling
MEDIA_GENERATION_CAP_USD=3
```

Never prefix secrets with `VITE_`; Vite exposes those variables to the browser bundle.

## Validate and build

```bash
npm run build                 # licenses + release tests + TypeScript + production bundle
npm run preflight:beta        # full web/Chrome/audio gate + native contracts + Cargo check
npm run test:release          # release-surface and consent invariants
npm run verify:chrome         # extension typecheck, tests, build, and MV3 inspection
npm run package:chrome        # versioned Chrome Web Store ZIP
npm run test:native           # native activation/deep-link tests
npm run check:native          # native manifest and curated-media checks
npm run check:licenses        # validate every declared content asset
npm run report:effect-costs   # offline report from recorded shader usage
npm run gen:fixtures          # regenerate development art/audio fixtures
```

Music mastering uses an operating-system `ffmpeg` executable. Railway installs
the Debian package through `railpack.json`; production runs `npm run
check:ffmpeg` before migrations and refuses nonredistributable `--enable-nonfree`
builds. Local mastering can set `FFMPEG_PATH` to a verified executable.

Preview the production build:

```bash
npm run start
```

Build the macOS desktop beta (Rust and the Tauri CLI are also required):

```bash
npm run dev:native
npm run build:native
```

Release bundles default to the Railway production origin. To build for a different HTTPS app origin, set `VIBE_APP_URL` at compile time and update the exact matching URL in `src-tauri/capabilities/default.json`; the two values intentionally fail closed when they diverge.

## Roadmap

### Product

- Natural-language orchestration across visual, motion, treatment, and sound layers.
- Real user accounts, publishing, favorites, collections, attribution, and remix lineage.
- Better Market discovery by creator, visual grammar, mood, media type, and customizability.
- Project packages that can be exported, shared, and reopened without cloud lock-in.
- Timeline/section editing for generated vocal music.

### Rendering

- Measured image/video tracking benchmark suite with frame-time p50/p95.
- Worker/OffscreenCanvas analysis where platform support justifies it.
- GPU render-texture history, optical flow, and optional semantic masks.
- Quality-preserving video export separate from interactive preview.
- Device-aware budgets derived from measured frame time rather than a manual tier alone.

### Platform

- Sign and notarize the Tauri macOS bundle, then add verified automatic updates.
- Add explicit launch-at-login controls and multi-display wallpaper selection.
- Move long-running generation into durable Railway worker jobs with retries and cancellation.
- Postgres for metadata and object storage for media.
- Durable job state, cancellation, retries, and background notifications.
- Secure native keychain integration and production authentication.

### Workflow integrations

ComfyUI is intentionally deferred. It becomes valuable when a single authored workflow truly needs several graph operations—generation, masking, image-to-video, interpolation, seamless looping, upscaling, and stylization. Direct provider calls are easier to reason about until that complexity is real.

## Current limitations

- The Market is seeded prototype content, not a multi-user publishing backend.
- Source tracking uses lightweight luminance/motion/edge analysis, not semantic understanding.
- Motion generation depends on Gemini quota and may be unavailable for a configured key.
- Generated media has estimated rather than provider-reconciled per-request billing.
- The repository has build/type/license validation but does not yet have a full automated browser performance suite.
- Some visual content remains deliberately procedural or fixture-based while the product loop is validated.
- The macOS `0.1.1-beta.4` DMG is prepared for technical testers, but must be published as a prerelease only after its checksum is verified; it is ad-hoc signed, not Developer ID signed, not notarized, and not distributed through an updater.

## What this project demonstrates

- Product thinking that treats AI output as editable state rather than disposable media.
- A clear boundary between stochastic authoring and deterministic playback.
- Real-time graphics, Canvas analysis, WebGL shader composition, and audio-reactive control.
- Multi-provider AI orchestration with secret isolation, provenance, caching, cost caps, and graceful failure.
- Safe generated-code execution through capability restriction, static analysis, and real compilation.
- Performance work driven by lifecycle and visibility rather than blunt quality reduction.
- An incremental path from local web prototype to cloud-backed native product.

---

Built as a product and systems experiment in what comes after the prompt box: a creative environment that users can keep shaping, inhabit, and share.
