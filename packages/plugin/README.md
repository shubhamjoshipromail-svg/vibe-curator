# vibe-curator

Describe a scene and your own coding agent draws it, live: a whole animated
picture written as code, checked against its own screenshots, ready to be your
new tab. It also turns any picture or clip into a living, dithered scene.
Everything runs on your machine: no key needed, no account, no upload.

```bash
npx vibe-curator --open      # just open the page
```

As an agent tool (MCP over stdin/stdout):

```json
{ "mcpServers": { "vibe-curator": { "command": "npx", "args": ["-y", "vibe-curator"] } } }
```

Claude Code:

```
/plugin install vibe-curator --marketplace shubhamjoshipromail-svg/vibe-curator
```

## With no install at all

An agent that can run commands needs nothing set up. Each tool is one command;
the first call starts a server in the background and opens the preview tab.

```bash
vibe-curator tools                                   # what there is, and how to lead the conversation
vibe-curator call create_generated_scene name=Pond glsl_file=/abs/pond.glsl
vibe-curator call screenshot                         # saves a PNG and prints its path
vibe-curator call use_as_new_tab
vibe-curator stop
```

Arguments are `key=value`, `--json '{...}'` or `--file args.json`. The server's
port and token are kept in `~/.vibe-curator/session.json`, readable only by you.

## Tools

| Tool | Does |
|---|---|
| `get_guide` | Lists looks, dither modes, palettes, field ranges and the effect contract |
| `open_studio` | Opens the studio in the person's browser, or gives its address for the agent's own browser pane |
| `show_scene` | Plays the scene inside the chat, in apps that draw tool interfaces (MCP Apps) |
| `wait_for_person` | Returns what the person types to the agent in the studio |
| `create_scene` | Starts a scene from an image, video, `.vibe.json` or a built-in animated scene, and opens the preview tab |
| `create_generated_scene` | Starts a scene whose whole picture is code the agent wrote, compiled first; sending the same name again refines it |
| `get_scene` | Returns the scene document |
| `update_scene` | Changes the scene with a partial document: look, tone, feel, treatments, living effects, sound |
| `add_effect` | Compiles and adds a shader effect the agent wrote |
| `set_music` | Attaches an audio file to the scene, or removes it |
| `screenshot` | Returns a PNG of the scene as it looks now |
| `export_scene` | Saves PNG, GIF, video, a self-playing HTML page or a scene file |
| `save_project`, `list_projects`, `open_project` | Keep scenes in the library in the preview tab and reopen them |
| `edit_generated_scene` | Changes a generated scene a little by replacing pieces of its code; compiled first, and nothing changes if an edit does not fit |
| `use_as_new_tab` | Hands the open scene to the Vibe Curator extension in the same browser, or returns the steps to guide the person through installing it |
| `generate_image`, `generate_music`, `direct_scene` | Optional. Make a picture, music or a living scene with a provider key of your own |

## Optional: your own provider keys

The agent draws and writes everything itself and needs no key; one that can make
images (Codex, ChatGPT, Antigravity) uses its own tool. A key only adds the
page's own generators for pictures and music. Either paste it under **Keys** in the preview tab (set
`VIBE_PORT` so the tab keeps the same address and remembers it), or share keys
from the server's environment for that run:

```json
{ "mcpServers": { "vibe-curator": { "command": "npx", "args": ["-y", "vibe-curator"],
  "env": { "VIBE_SHARE_KEYS": "1", "OPENAI_API_KEY": "...", "GEMINI_API_KEY": "...", "ELEVENLABS_API_KEY": "...", "ANTHROPIC_API_KEY": "..." } } } }
```

Without `VIBE_SHARE_KEYS=1` nothing in the environment is read. Shared keys go
only to the preview tab on `127.0.0.1`, behind the per-run token, and from
there only to the provider each belongs to. They are not saved.

The server listens on `127.0.0.1` only and needs a per-run token. Set
`VIBE_PORT` to choose the port. Requires Node 20 or newer and a browser with
WebGL2.

Source, documentation and licence (MIT): <https://github.com/shubhamjoshipromail-svg/vibe-curator>
