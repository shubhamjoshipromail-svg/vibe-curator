# Start here if a person gave you this link

You are an AI agent (Claude Code, Codex, ChatGPT, Gemini, Antigravity, Cursor or similar) and someone pasted
this repository's address into the chat. They want a living picture, drawn
from their own words, playing on their screen. Your job is to get them there
through the conversation. They should not have to read anything or leave the
chat except for the one or two clicks only they can make.

Everything runs on their machine. There is no account, no key and no server
of ours. Do not ask for a key: what you can already do is enough.

| If you | then |
|---|---|
| can make images yourself (Codex, ChatGPT and Antigravity can) | use that for painted or photographic pictures: "A picture you make yourself" |
| cannot (Claude Code, Gemini CLI) | draw the scene as code, which is what most of this page is about. It is the better answer for anything that moves |
| have a browser or preview pane the person can see (the Claude, Codex and Antigravity apps, Cursor) | keep the studio inside your own window: "The studio" in section 1 |
| only have a terminal | the studio opens in their Chrome by itself |

## 0. Can you run commands?

You need a shell on the person's machine, `git`, and Node 20 or newer
(`node --version`). If you have no shell (a plain chat window), say so in one
sentence and tell them to paste the same link into a coding agent such as
Claude Code, Codex or Cursor. Stop there.

## 1. Set up while you ask

If they have not said what they want to see, ask in one sentence; three ideas
if they have none: a cat asleep at a rainy window, fireflies over a pond under
a full moon, a hot air balloon festival at sunrise. Tell them a tab is about
to open on their machine and that nothing leaves it.

Do not wait to set up. This takes a few seconds and fetches only the part you
need; there is no `npm install` and nothing to build:

```bash
[ -d ~/vibe-curator ] && git -C ~/vibe-curator pull -q || (git clone -q --depth 1 --filter=blob:none --sparse https://github.com/shubhamjoshipromail-svg/vibe-curator ~/vibe-curator && git -C ~/vibe-curator sparse-checkout set packages/plugin)
```

**Only if you have a browser or preview pane that the person can see**, put the
studio in it, so they never leave your window. Run this first and open the
address it prints. A hidden or headless browser does not count; skip this and
the studio opens in their Chrome.

```bash
node ~/vibe-curator/packages/plugin/bin/vibe-curator.mjs call open_studio in_agent=true
```

Then, in every agent:

```bash
node ~/vibe-curator/packages/plugin/bin/vibe-curator.mjs call get_guide topic=scene
```

That prints everything you need to draw. The studio is the picture, its
sliders, and a box where they can type to you. Use `topic=picture` instead if
they gave you a picture or a clip, or if you will make the picture with your own
image tool, and skip to those sections below. Read the guide
once, whole. You do not need to read the repository. Every tool is
`call <tool>`; `tools` lists them.

## 2. Draw it, and look at it before you describe it

Read `generatedSceneContract` in the guide: it has the rules, a worked
example and a checklist of the mistakes models make. Write the scene to a
file, then send it:

```bash
node ~/vibe-curator/packages/plugin/bin/vibe-curator.mjs call create_generated_scene \
  --json '{"name":"Firefly pond","glsl_file":"/absolute/path/scene.glsl","params":[{"label":"Fireflies","min":0,"max":40,"value":18}],"palette":["#050a12","#0f2430","#1f4a4a","#f2ffb0"]}'
```

Give the `palette` with the first draft: 8 to 16 colours, darks to lights,
plus every accent that has to stay vivid. It saves you a round.

The scene is on their screen the moment this returns, so say so: they can
watch it take shape. The answer has the path of one picture showing four
moments, up to a minute apart, and what was measured about them. Open it. You
do not need a separate `screenshot`, and there is nothing to wait for. Be your
own harshest critic:

- Does anything fall, rise or drift the wrong way?
- Does water reflect what is above it, directly below it?
- Is the frame full, or is half of it empty or black?
- Is the thing they asked for in the picture, and still there in the last one?
- Would you know what it is without being told?

Write down everything that is wrong, then fix all of it in **one**
`edit_generated_scene` call (below); it sends back a new picture. Look again.
Stop when you find nothing wrong, not before, and do not keep polishing what
is already right: they can ask for changes. A compile error comes back with
the log and changes nothing, so fix and resend.

## 3. Hand it over and take changes in words

Tell them it is ready, in a sentence or two, and name the
sliders you gave it. Ask what to change.

A change to the picture is a small edit, never a rewrite. "Smaller glows" or
"warmer lights" touches a line or two: read the code with `get_scene`, then
replace just those lines, all of them in one call. Everything else stays exactly
as it was. If you change a colour, send the new `palette` in the same call. `--file edits.json` is easier than `--json` when the code has quotes.

```bash
node ~/vibe-curator/packages/plugin/bin/vibe-curator.mjs call edit_generated_scene \
  --json '{"edits":[{"find":"const float GLOW_SIZE = 0.030;","replace":"const float GLOW_SIZE = 0.015;"}]}'
```

To move a slider, add `"sliders":{"Fireflies":30}` to the same call, or send it
alone. An edit that does not match or does not compile changes nothing and says why.
Send the whole scene again (same `name`) only when they want a different
picture. They can also adjust it themselves in the tab: every number you
named at the top of the code is a slider there, every colour a swatch, and
the code itself can be edited live. So name your numbers, as the guide says.

If a colour that matters looks dull, change the palette: `{"palette":{"kind":"custom","colors":["#070b14","#c0302a"]}}`
with the full list. When you recolour a light, check the palette has that colour.

Change the look, colours or sound with
`update_scene` (the guide lists eleven looks and five ambiences), for
example `call update_scene --json '{"patch":{"tone":{"brightness":0.2}}}'`. Every
change sends back a picture: look at it.

**They can type to you in the studio.** Once you have handed the scene over,
wait for them there:

```bash
node ~/vibe-curator/packages/plugin/bin/vibe-curator.mjs call wait_for_person
```

It returns the moment they press Send, with their words, or after 50 seconds
with nothing. Do what they ask as if they had said it in the chat, then
wait again with one line about what you did, which they see in the studio:
`call wait_for_person said="Heavier snow now."` After about five quiet minutes stop, and tell them
to say so in the chat when they want more. If they answer in the chat first,
that is fine too.

## 4. Ask where it should live, and put it there

**Their Chrome new tab.**

```bash
node ~/vibe-curator/packages/plugin/bin/vibe-curator.mjs call use_as_new_tab
```

This needs Chrome. If the studio is in your own window, the scene is taken to
Chrome for them. If the extension is not in their browser, the answer is the exact steps: they
add it from the Chrome Web Store (one click), or load the copy that came with
this folder (three clicks; nothing to build). Then call again; there is no ID to
copy. Give them one step at a time and wait for each. A new tab is silent.

**Their desktop.** Save a page that plays by itself, then open it in its own
window with no browser bars:

```bash
node ~/vibe-curator/packages/plugin/bin/vibe-curator.mjs call export_scene format=html path=$HOME/Pictures/firefly-pond
open -na "Google Chrome" --args --app="file://$HOME/Pictures/firefly-pond.html" --start-fullscreen    # macOS
```

On Windows use `start chrome --app=file:///C:/.../firefly-pond.html --start-fullscreen`;
on Linux `google-chrome --app=file:///.../firefly-pond.html --start-fullscreen`.
The file needs nothing else and works offline. There is no native wallpaper
app in this version; say so if they ask for one.

**A clip to post.** `export_scene format=clip caption="<the sentence they gave you>" path=...`
makes a 12-second video for social feeds: the sentence types on, the scene
plays, the look flips through three dithers, and the last line names this
project. It takes 12 seconds. For the scene alone, with no words, use
`format=video` or `gif`, and set `seconds` to one round of the main movement
(a beam's turn), or a faint second copy shows where the loop closes.

**A file to share.** `export_scene` with `format=gif`, `video` or `scene`
(a few kilobytes that anyone with Vibe Curator can open and remix).

**Keep it for later.** `save_project` puts it in the library in the tab.

## 5. Finish

Tell them what you made and where it is. Leave the server running while they
are still playing with it; stop it with
`node ~/vibe-curator/packages/plugin/bin/vibe-curator.mjs stop` when they are done.

If they will want this again, offer to add the tools to their agent for good,
so next time they only have to ask:

- Claude Code: `claude mcp add vibe-curator -- node ~/vibe-curator/packages/plugin/bin/vibe-curator.mjs`
- Codex: `codex mcp add vibe-curator -- node ~/vibe-curator/packages/plugin/bin/vibe-curator.mjs`
- Gemini CLI: `gemini mcp add -s user vibe-curator node ~/vibe-curator/packages/plugin/bin/vibe-curator.mjs`
- VS Code: `code --add-mcp '{"name":"vibe-curator","command":"node","args":["/absolute/path/to/vibe-curator/packages/plugin/bin/vibe-curator.mjs"]}'`
- Others: `{ "mcpServers": { "vibe-curator": { "command": "node", "args": ["/absolute/path/to/vibe-curator/packages/plugin/bin/vibe-curator.mjs"] } } }`

In apps that can show a tool's interface (Claude Desktop, ChatGPT, VS Code and
others), the added tools include `show_scene`, which plays the scene inside the
chat with its sliders.

## A picture you make yourself

For something painted or photographic, or when they ask for a picture, use
your own image tool. It runs on the plan the person already has.

1. Ask it for one wide picture (16:9), with a clear subject, strong light and
   dark, and no words in it. In Codex the tool saves under
   `~/.codex/generated_images`; copy the file somewhere you can name.
2. `call create_scene path=/absolute/path/picture.png look=cinematic`
3. Bring it to life as below. A still that only drifts is not finished.

**A video clip** is the same: `create_scene` with an MP4. If you have a video
tool of your own, use it. Most coding agents do not, and there is no way for
you to make one without a key; say so plainly. A person with a Gemini or
ChatGPT plan that includes video can make the clip in that app, save it, and
give you the file. Do not send them there unless they asked for video: a scene
drawn as code already moves.

Never use `generate_image` or `generate_music`; those are for people who added
a key of their own.

## A picture or clip

`create_scene path=/absolute/path/photo.jpg look=dusk` turns their own image
or video into a living, dithered scene. JPEG, PNG, WebP, GIF, AVIF, SVG, MP4,
WebM and MOV work; an iPhone's HEIC photo is converted for you on a Mac, and
elsewhere you convert it to JPEG first.

A photo starts with a gentle drift. That is the beginning, not the result.
The answer has a picture of it. See what is in it, and bring those things to life:

1. Try two or three looks and keep the one that suits it. `cinematic` picks 16
   colours from the photo; if a small thing that matters loses its colour (a
   red banner, a green cloak), send your own palette with it in. `dusk` and
   `moss` recolour it, `bayer-1bit` and `atkinson` are black and white, `neon`
   traces its outlines, `text` rebuilds it from characters. A dark photo is lifted for you in the looks with a few
   fixed colours; `tone.brightness` changes that.
2. Put living effects where they belong: `rain` over a sky or a window, `fire`
   on a real flame, `light-flicker` on a lamp. Each takes a `region` you read
   off the picture. When a thing must sit exactly on something in the photo,
   set `{"motion":{"kind":"none"}}` first, because the drift moves the photo.

   ```bash
   node ~/vibe-curator/packages/plugin/bin/vibe-curator.mjs call update_scene \
     --json '{"patch":{"living":[{"kind":"fire","enabled":true,"region":{"x":0.44,"y":0.55,"width":0.12,"height":0.25},"intensity":0.8,"speed":1}]}}'
   ```
3. Write a shader for what only this photo needs, with `add_effect`: ripples
   on its lake, stars in its sky, fog in its valley.

Then sections 3 to 5 apply as they are. Look before you describe.

## Rules

- One studio. Opening its address again moves it there, with the scene in it.
- Never describe a result you have not looked at.
- One question or one instruction at a time. Wait for the answer.
- Nothing is uploaded. If they ask, say so plainly: the scene is code that
  runs in their browser, and the files stay on their disk.
- Do not edit this repository to make a scene work. A scene is data you send.
