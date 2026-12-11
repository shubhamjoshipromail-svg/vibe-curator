# vibe-curator

Turn any picture or clip into a living, dithered scene from your own coding
agent. Everything runs on your machine: no key, no account, no upload.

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

## Tools

| Tool | Does |
|---|---|
| `get_guide` | Lists looks, dither modes, palettes, field ranges and the effect contract |
| `create_scene` | Starts a scene from an image, video, `.vibe.json` or a built-in animated scene, and opens the preview tab |
| `get_scene` | Returns the scene document |
| `update_scene` | Changes the scene with a partial document: look, tone, feel, treatments, living effects, sound |
| `add_effect` | Compiles and adds a shader effect the agent wrote |
| `set_music` | Attaches an audio file to the scene, or removes it |
| `screenshot` | Returns a PNG of the scene as it looks now |
| `export_scene` | Saves PNG, GIF, video, a self-playing HTML page or a scene file |
| `save_project`, `list_projects`, `open_project` | Keep scenes in the library in the preview tab and reopen them |

The server listens on `127.0.0.1` only and needs a per-run token. Set
`VIBE_PORT` to choose the port. Requires Node 20 or newer and a browser with
WebGL2.

Source, documentation and licence (MIT): <https://github.com/shubhamjoshipromail-svg/vibe-curator>
