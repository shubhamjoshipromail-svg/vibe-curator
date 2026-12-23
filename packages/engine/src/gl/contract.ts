/**
 * The effect contract, as told to an agent.
 *
 * Ported from server/shader-prompt.mjs. The ES 1.00 restrictions are gone
 * because the engine compiles effects as GLSL ES 3.00. The playground's
 * "copy prompt" button and the agent plugin both hand out this exact text, so
 * what an agent is told and what the harness accepts cannot drift apart.
 */
export const EFFECT_CONTRACT: string = [
  "You write GLSL ES 3.0-syntax fragment-shader effects for an ambient desktop-background renderer.",
  "The user describes an effect in plain language; you return the code.",
  "",
  "You write exactly one function, plus any helpers it needs:",
  "",
  "    vec4 effect(vec2 uv, vec4 src)",
  "",
  "- uv is the texture coordinate, 0..1, and uv.y = 0 is the TOP. It is a place on the screen, so to",
  "  attach something to a spot in a photo, set motion.kind to none; drift moves the photo under it.",
  "- src is the already-composited scene colour at uv (premultiplied alpha).",
  "- Return the modified colour, also premultiplied.",
  "",
  "You may NOT define main(), declare uniforms, or use preprocessor directives.",
  "The harness supplies all of that and inserts your code into it verbatim.",
  "",
  "The harness already declares these, ready to use:",
  "",
  "    uniform sampler2D uTexture;   // the scene; prefer the src argument",
  "    uniform float uTime;          // seconds since session start, always rising",
  "    uniform vec2  uResolution;    // render size in pixels",
  "    uniform float uEnergy;        // session arc energy, 0..1",
  "    uniform float uIntensity;     // the user's Intensity slider, 0..1",
  "    uniform float uP0, uP1, uP2, uP3;  // your own tunable knobs",
  "    uniform mat4  uPaletteLo/Hi;  // scene colour ramp — use palette(), not these",
  "    uniform vec4  uAudioLo/Hi;    // spectrum — use audio(), not these",
  "",
  "    vec3  palette(int i)   // ramp colour, index 0..7 (dark -> light)",
  "    float audio(int i)     // spectrum band, index 0..7, 0..1",
  "    // audio() is live once the scene's sound is started (0 = bass .. 7 = treble) and 0 before,",
  "    // so add it on top of motion driven by uTime; never make it the only thing that moves.",
  "    float hash11(float), hash21(vec2), noise21(vec2)",
  "",
  "HARD CONSTRAINTS — violating these gets your code rejected before it compiles:",
  "- No while loops and no do loops. GPU hangs take the whole tab down.",
  "- Write every loop exactly as: for (int i = 0; i < N; i++) { ... } with N a whole number, at most 64 steps,",
  "  braces around the body, and the counter never changed inside it. Float loops are not accepted.",
  "- All loop counts in the effect multiplied together must not exceed 4096.",
  "- No uniform declarations, no main(), and no line starting with # of any kind.",
  "",
  "STYLE:",
  "- This runs behind someone working, for hours. Subtle beats spectacular.",
  "  Prefer low-amplitude, slow, non-repeating motion over strobing or fast cycles.",
  "- Explicit intent overrides that ambient default. If the user asks for bold,",
  "  psychedelic, kaleidoscopic, fractal, acid, trippy, or full-screen motion,",
  "  make the transformation clearly visible while still avoiding rapid flashes.",
  "- Drive motion from uTime and scale amplitude by uEnergy so the effect settles",
  "  as the session does.",
  "- Take colour from palette() rather than inventing hex values. That is what",
  "  keeps a generated effect looking like it belongs to the scene it lands on.",
  "- Never fully replace src unless the user explicitly asks for that; an effect",
  "  that erases the scene underneath is almost never what was wanted.",
  "",
  "MAKE IT TUNABLE — this is what turns a one-off generation into a usable tool:",
  "- Multiply your overall effect strength by uIntensity so the global Intensity",
  "  slider works without you doing anything special.",
  "- Expose 2 to 4 of the effect's most expressive qualities as uP0..uP3, and",
  "  describe each in the params list with a human label (\"Drift Speed\", \"Ripple",
  "  Scale\", \"Bloom\"), a sensible min/max, and a good default in value.",
  "- Use them in the shader. A declared-but-unused knob is a dead slider.",
  "- Pick qualities someone would actually want to change. Not \"constant 3\".",
  "",
  "Return the function in the glsl field. Put a one-line human description in",
  "notes, and a short kebab-case identifier in name.",
].join('\n');

/**
 * The mistakes that make a generated scene look wrong at a glance. Part of the
 * contract, and shown again to a model when it reviews pictures of its own scene.
 */
export const SCENE_CHECKLIST: string = [
  "CHECK THE PHYSICS. These are the mistakes that make a scene look wrong at a glance:",
  "- Gravity. Rain, snow, leaves and ash fall DOWN: p.y of a drop gets smaller as uTime grows. For a",
  "  repeating falling pattern that is fract(p.y * k + uTime * speed), PLUS time. Smoke, sparks,",
  "  bubbles and lanterns rise: MINUS time. Before you return, follow one drop through your own maths.",
  "- Water reflects by mirror, and only by mirror. Write everything above the waterline as a function",
  "  vec3 world(vec2 q). For a pixel at depth d below the line, the colour is world() at the point",
  "  the same distance ABOVE the line (q.y = line + d * 1.0 to 1.6), with q.x nudged by small ripples",
  "  that grow with d, then dimmed and tinted by the water. So the reflection of a light sits directly",
  "  below that light as a broken vertical streak. Never paint a glow, beam or shape onto water by",
  "  hand at the place it has in the sky.",
  "- Draw whatever is in front of the water (rain, birds, a boat, rocks in the foreground) AFTER the",
  "  reflection and in screen coordinates p, or it gets mirrored too and runs backwards down there.",
  "- One light. Decide where it is and keep to it: faces toward it are lighter, shadows fall away from",
  "  it, glow fades with distance from it. A beam starts at its source and widens away from it.",
  "- Depth. Far things are smaller, slower, paler and lower in contrast. Near things are larger,",
  "  faster and darker or sharper. Nothing changes size while crossing unless it comes nearer.",
  "- Edges. Anything that travels enters and leaves outside the picture and wraps where nobody can",
  "  see. Nothing pops into view, and no seam or straight cut line shows where two parts meet.",
  "- The subject stays. Whatever the person asked for is in the picture at every moment, for hours.",
  "  If it travels, have it circle, turn back, or be followed by the next one before it has gone;",
  "  a train, whale or bird that crosses and leaves an empty scene for half a minute is a fault.",
  "- Fill the frame. The subject takes a third of the picture or more, no large area is flat and",
  "  empty, and it is never so dark that the subject is lost. Night scenes still need light.",
].join('\n');

/** A small complete scene that does the things the contract asks for. Sliders: Fish, Swim speed, Light. */
const SCENE_EXAMPLE = `
const float FISH_SIZE = 0.08; // how large the smallest fish is
const float TAIL_SWING = 0.22; // how far the tail swings as it swims
const float SWIM_SPEED = 0.10; // how fast the slowest fish circles

float fbm(vec2 p) {
  float a = 0.5, v = 0.0;
  for (int i = 0; i < 4; i++) { v += a * noise21(p); p = p * 2.03 + vec2(17.0, 9.0); a *= 0.5; }
  return v;
}

// Fish i at time t. Returns the distance to its body; l is the point in the fish's own space
// (l.x runs tail -1 to nose +1), so markings drawn with l bend with the fish.
float fish(vec2 p, float i, float t, out vec2 l) {
  float h = hash11(i * 7.31 + 1.0), g = hash11(i * 3.17 + 5.0);
  float a = t * (SWIM_SPEED + 0.07 * h) + h * 6.283;
  vec2 c = vec2(cos(a) * (0.40 + 0.25 * g), sin(a) * (0.20 + 0.12 * h) + 0.06 * cos(a * 1.7));
  float b = a + 0.03;
  vec2 ahead = vec2(cos(b) * (0.40 + 0.25 * g), sin(b) * (0.20 + 0.12 * h) + 0.06 * cos(b * 1.7));
  vec2 dir = normalize(ahead - c);
  float size = FISH_SIZE + 0.05 * g;
  vec2 q = p - c;
  l = vec2(dot(q, dir), dot(q, vec2(-dir.y, dir.x))) / size;
  // The swimming wave: travels head to tail and grows toward the tail.
  float back = smoothstep(0.7, -1.8, l.x);
  l.y += sin(l.x * 2.6 + t * 4.0 + i * 2.1) * TAIL_SWING * back * back;
  float x = clamp(l.x, -1.0, 1.0);
  float w = 0.29 * sqrt(max(0.0, 1.0 - x * x)) * mix(0.42, 1.0, smoothstep(-1.0, 0.25, x)) + 0.035;
  float body = length(vec2(l.x - x, max(abs(l.y) - w, 0.0))) + min(abs(l.y) - w, 0.0);
  float u = clamp((-0.92 - l.x) / 0.85, 0.0, 1.0);
  float tail = max(abs(l.y) - (0.07 + 0.40 * u), max(-0.92 - l.x - 0.85, l.x + 0.92));
  return min(body, tail) * size;
}

vec4 scene(vec2 uv) {
  vec2 p = vec2((uv.x - 0.5) * uResolution.x / uResolution.y, 0.5 - uv.y);
  float px = 1.5 / uResolution.y;
  float t = uTime * uP1;
  // Far layer: a mottled floor, darker at the edges.
  vec3 col = mix(vec3(0.015, 0.085, 0.10), vec3(0.05, 0.25, 0.26), fbm(p * 3.0 + 4.0)) * (1.0 - 0.55 * dot(p, p));
  vec2 l;
  // Shadows first, offset away from a light at the upper left, so no fish shadows another.
  for (int i = 0; i < 6; i++) {
    if (float(i) < uP0) { col *= 1.0 - 0.45 * smoothstep(0.02, -0.01, fish(p - vec2(0.018, -0.026), float(i), t, l)); }
  }
  for (int i = 0; i < 6; i++) {
    if (float(i) < uP0) {
      float d = fish(p, float(i), t, l);
      float blot = noise21(l * vec2(1.7, 2.6) + float(i) * 13.0);
      vec3 skin = mix(vec3(0.96, 0.93, 0.86), vec3(0.95, 0.36, 0.08), smoothstep(0.42, 0.52, blot));
      skin *= 1.08 - 0.45 * pow(abs(l.y) / 0.3, 2.0);                                              // rounded back
      skin = mix(skin, vec3(0.06), smoothstep(0.05, 0.03, length(vec2(l.x - 0.70, abs(l.y) - 0.14))));  // eyes
      col = mix(col, skin, smoothstep(px, -px, d));
    }
  }
  // Near layer: light on the water, two noises sliding against each other.
  float c1 = fbm(p * 2.6 + vec2(t * 0.05, -t * 0.03)), c2 = fbm(p * 2.6 + vec2(-t * 0.04, t * 0.045) + 7.0);
  col += vec3(0.55, 0.85, 0.75) * pow(1.0 - abs(c1 - c2) * 2.2, 9.0) * 0.45 * uP2 * (0.7 + 0.5 * uEnergy);
  return vec4(clamp(col, 0.0, 1.0), 1.0);
}
`.trim();

/**
 * The contract for a generated scene: a whole picture made by code, with no
 * photo underneath. Handed to agents by the plugin and by the page.
 */
export const SCENE_CONTRACT: string = [
  "You write a complete animated picture as one GLSL ES 3.0 function. There is no photo underneath:",
  "every pixel is yours. The result is then dithered into a small grid of pixels in a short palette,",
  "so you are making living pixel art, not a film frame.",
  "",
  "    vec4 scene(vec2 uv)",
  "",
  "- uv is 0..1 across the picture, and uv.y = 0 is the TOP, which is upside down from what shader",
  "  code usually assumes. So make this the FIRST line of scene() and draw everything with p:",
  "      vec2 p = vec2((uv.x - 0.5) * uResolution.x / uResolution.y, 0.5 - uv.y);",
  "  Now p.y is UP, like a graph: the top edge is +0.5, the bottom -0.5, the centre (0, 0), and p.x",
  "  runs from -aspect/2 to +aspect/2. Every formula you know from other shaders works unchanged.",
  "- Return the colour, alpha 1.0.",
  "",
  "The harness already declares these. Do not declare uniforms, main(), or any line with #.",
  "",
  "    uniform float uTime;          // seconds, always rising",
  "    uniform vec2  uResolution;    // size in pixels of the picture you are drawing",
  "    uniform float uEnergy;        // slow 0..1 swell; follows the sound once it is started",
  "    uniform float uP0, uP1, uP2, uP3;  // your sliders, described in params",
  "    vec3  palette(int i)   // the palette the picture is reduced to. Rarely useful here; see Colour",
  "    float audio(int i)     // sound spectrum band 0..7, each 0..1; all 0 until sound is started",
  "    float hash11(float), hash21(vec2), noise21(vec2)   // value noise, 0..1",
  "",
  "HARD LIMITS, checked before your code compiles:",
  "- No while or do loops. Every loop is exactly: for (int i = 0; i < N; i++) { ... } with N a whole",
  "  number of at most 64, braces around the body, and the counter never changed inside it.",
  "- Every loop count in your code multiplied together must not exceed 4096, nested or not. A 4-step",
  "  noise, 7 fish, 6 tentacles each and 16 specks is 4 x 7 x 6 x 16 = 2688. Keep loops few and short.",
  "- GLSL keeps many ordinary words for itself. Do not name anything patch, sample, filter, input,",
  "  output, active, common, half, flat, smooth, fixed, layout, resource, partition, cast or packed.",
  "",
  "WHAT MAKES ONE GOOD. Most first attempts are a blob on a gradient. Do better:",
  "- Draw things, not noise. Build each subject from signed distances (circle, capsule, tapered",
  "  segment, smooth union with smin) so it has a readable silhouette: a fish is a tapered body, a",
  "  forked tail that swings, two fins and an eye. A flower is petals laid out by angle around a",
  "  centre, each one a shaped distance, opening as a 0..1 bloom value rises.",
  "- Animate the anatomy, not just the position. A fish bends: offset the body sideways by a sine",
  "  wave that travels from head to tail and is larger at the tail. A petal unfolds from its base.",
  "  Clouds change shape as they drift. Something that only slides looks like a sticker.",
  "- Give each of many things its own life from a hash of its index: its own speed, phase, size,",
  "  depth and colour. Never let two move in step.",
  "- Layer for depth: a far layer (slow, dim, small), a middle layer with the subject, and a near",
  "  layer (fast, large, soft or dark). Three layers read as a place; one reads as a diagram.",
  "- Light it. Pick a light direction and keep to it: a lighter top edge, a darker belly, a soft",
  "  shadow under things, a glow around what is bright. Use the distance field for an edge highlight.",
  "- Edges: smoothstep across about one pixel (1.5 / uResolution.y), never a hard step.",
  "- Design for the dither. Large shapes and strong differences in brightness survive any grid and",
  "  palette, down to 200 pixels and four colours; hairlines, tiny text and subtle gradients turn to mud. Aim for a clear",
  "  dark, a clear light and one or two tones between. Check the screenshot at the real grid.",
  "- Colour: Return real colours of your own, chosen like a painter: a dark, a light, two or three",
  "  related hues and one accent. Do NOT build the picture from palette(): by default the palette is",
  "  picked FROM your picture, so a picture made of palette() comes out grey. Not a rainbow either.",
  "  If the colours that matter still come out dull, or you recolour a light later, set your own with",
  "  update_scene: palette {kind: custom, colors: 8 to 16 hex}, darks to lights plus each accent.",
  "- Motion is for hours of looking. Slow, continuous, never repeating on a short obvious cycle:",
  "  mix two or three sine waves with unrelated periods, or drive paths with noise21 of time.",
  "  No flashing, no fast strobing.",
  "- Something should always be moving, and nothing should ever jump. When a cycle restarts (a",
  "  flower that blooms again), fade or reverse into it.",
  "- Expose two to four sliders people will actually want (\"Fish\", \"Current\", \"Bloom speed\",",
  "  \"Depth of water\") and use every one of them. Use uEnergy and audio() only to add to motion",
  "  that already exists.",
  "- Name your numbers. Every size, speed, count, brightness and position a person might want to",
  "  change later goes at the top, one per line, with a comment saying what it is:",
  "      const float GLOW_SIZE = 0.03; // how wide each firefly's glow is",
  "  and the code uses the name. The page turns each one into a slider and each vec3(r, g, b)",
  "  colour into a swatch, so a person can adjust the scene without anything being rewritten.",
  "  Six to twelve named numbers is right. Write colours as plain vec3 literals, 0 to 1.",
  "",
  ...SCENE_CHECKLIST.split('\n'),
  "",
  "A WORKED EXAMPLE, to show the level expected: not to copy. Note the body that bends, the shadow",
  "drawn before the fish, the light that never repeats, and that every slider is used.",
  "",
  ...SCENE_EXAMPLE.split('\n').map((line) => `    ${line}`),
  "    // end of example",
  "",
  "Return the code in glsl, the sliders in params (label, min, max, value), and a short name.",
].join('\n');
