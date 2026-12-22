/**
 * Built-in effects added in v2, on top of the seven carried over from the
 * original studio. They follow the same contract an agent writes to.
 */
import type { SceneEffect } from '../scene';

const TEXT_MOSAIC = `// Rebuilds the picture from characters. Each character is a 5x5 bitmap packed
// into an integer; darker cells get sparser characters. Pair it with a dither
// grid of Columns x 12, two pixels to each dot of a character, so they stay crisp.
float glyphBit(int n, vec2 c) {
  ivec2 q = ivec2(floor(c * 6.0));
  if (q.x > 4 || q.y > 4) { return 0.0; }
  int a = (4 - q.x) + 5 * (4 - q.y);
  return float((n >> a) & 1);
}
vec4 effect(vec2 uv, vec4 src) {
  float cols = floor(uP0);
  vec2 cell = vec2(1.0 / cols, (1.0 / cols) * uResolution.x / uResolution.y);
  vec2 id = floor(uv / cell);
  vec2 inCell = fract(uv / cell);
  vec3 c = texture(uTexture, (id + 0.5) * cell).rgb;
  float g = pow(dot(c, vec3(0.2126, 0.7152, 0.0722)), 1.0 - uP1 * 0.6);
  int n = 0;
  if (g > 0.03) { n = 4096; }
  if (g > 0.08) { n = 65600; }
  if (g > 0.15) { n = 332772; }
  if (g > 0.24) { n = 15255086; }
  if (g > 0.35) { n = 23385164; }
  if (g > 0.48) { n = 15252014; }
  if (g > 0.62) { n = 13199452; }
  if (g > 0.78) { n = 11512810; }
  vec3 ink = mix(vec3(1.0), c / max(0.08, max(c.r, max(c.g, c.b))), uP2);
  // The letters carry light as well as shape, or a photo turns into one flat wall of type.
  vec3 text = ink * glyphBit(n, inCell) * mix(1.0, 0.18 + 0.95 * smoothstep(0.05, 0.85, g), uP3);
  return vec4(mix(src.rgb, text, uIntensity), src.a);
}`;

const NEON_EDGES = `// Traces the picture's edges in light on a dark ground.
float lum(vec2 p) { return dot(texture(uTexture, p).rgb, vec3(0.2126, 0.7152, 0.0722)); }
vec4 effect(vec2 uv, vec4 src) {
  vec2 d = uP1 / uResolution;
  float gx = lum(uv + vec2(d.x, 0.0)) - lum(uv - vec2(d.x, 0.0));
  float gy = lum(uv + vec2(0.0, d.y)) - lum(uv - vec2(0.0, d.y));
  // Fine texture (stone, grass, hair) is edges everywhere. Compare each edge with how busy its
  // surroundings are, so outlines glow and texture stays dark.
  float busy = 0.0;
  for (int i = 0; i < 8; i++) {
    float a = float(i) * 0.7854;
    busy += abs(lum(uv + vec2(cos(a), sin(a)) * d * 5.0) - lum(uv + vec2(cos(a), sin(a)) * d * 7.0));
  }
  float edge = smoothstep(0.04, 0.34, (length(vec2(gx, gy)) - busy * 0.16) * uP0);
  float pulse = 0.85 + 0.15 * sin(uTime * 1.3 + uv.y * 6.0) + audio(1) * 0.6;
  vec3 hue = src.rgb / max(0.12, max(src.r, max(src.g, src.b)));
  vec3 neon = hue * edge * pulse * 1.6 + src.rgb * uP2;
  return vec4(mix(src.rgb, clamp(neon, 0.0, 1.0), uIntensity), src.a);
}`;

const SOUND_PULSE = `// Breathes with the scene's sound: bass swells the light, treble adds sparkle.
// With sound off it follows the slow built-in swell instead.
vec4 effect(vec2 uv, vec4 src) {
  float bass = max(audio(0), audio(1));
  float air = max(audio(5), audio(6));
  float r = length(uv - 0.5);
  float swell = (bass * uP0 + (uEnergy - 0.5) * 0.3) * smoothstep(0.9, 0.1, r);
  float spark = step(0.985 - air * 0.05 * uP1, hash21(floor(uv * 180.0) + floor(uTime * 12.0))) * air * uP1;
  vec3 c = src.rgb * (1.0 + swell) + spark;
  return vec4(mix(src.rgb, clamp(c, 0.0, 1.0), uIntensity), src.a);
}`;

export const EXTRA_EFFECTS: SceneEffect[] = [
  { name: 'text mosaic', glsl: TEXT_MOSAIC, intensity: 1, enabled: false, params: [
    { label: 'Columns', min: 40, max: 120, value: 80 },
    { label: 'Lift shadows', min: 0, max: 1, value: 0.5 },
    { label: 'Colour', min: 0, max: 1, value: 0 },
    { label: 'Light in the letters', min: 0, max: 1, value: 1 },
  ] },
  { name: 'neon edges', glsl: NEON_EDGES, intensity: 1, enabled: false, params: [
    { label: 'Sensitivity', min: 0.5, max: 8, value: 3 },
    { label: 'Line width', min: 0.5, max: 4, value: 1.5 },
    { label: 'Picture underneath', min: 0, max: 1, value: 0.12 },
  ] },
  { name: 'sound pulse', glsl: SOUND_PULSE, intensity: 1, enabled: false, params: [
    { label: 'Bass swell', min: 0, max: 2, value: 1 },
    { label: 'Sparkle', min: 0, max: 1, value: 0.5 },
  ] },
];
