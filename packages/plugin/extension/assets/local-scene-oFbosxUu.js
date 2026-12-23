var e=[`none`,`bayer2`,`bayer4`,`bayer8`,`blue-noise`,`halftone`,`floyd-steinberg`,`atkinson`],t=[`motion-cells`,`edge-echo`,`tracked-grid`],n=[`rain`,`fire`,`light-flicker`],r=[`mood`,`motion`,`depth`,`glow`,`atmosphere`,`intensity`],i={ambience:{kind:`none`,gain:.4},music:{gain:.65},master:{gain:.8}},a=[`living-koi`,`drifting-cloud`,`blooming-flower`],o=4e4,s=[`light`,`balanced`,`full`],c=[`mono`,`ink-paper`,`greys4`,`moss4`,`ember4`,`dusk8`],l=/^#[0-9a-fA-F]{6}$/;function u(e){return typeof e==`object`&&!!e&&!Array.isArray(e)}function d(e){return typeof e==`string`?JSON.stringify(e):String(e)}function f(i){let f=[];if(!u(i))return{ok:!1,errors:[`scene must be an object`]};let p=(e,t,n,r)=>{(typeof e!=`number`||!Number.isFinite(e)||e<n||e>r)&&f.push(`${t} must be a number from ${n} to ${r} (got ${d(e)})`)},m=(e,t,n,r)=>{(typeof e!=`number`||!Number.isInteger(e)||e<n||e>r)&&f.push(`${t} must be a whole number from ${n} to ${r} (got ${d(e)})`)},h=(e,t,n)=>{(typeof e!=`string`||!n.includes(e))&&f.push(`${t} must be one of ${n.join(`, `)} (got ${d(e)})`)};i.version!==1&&f.push(`version must be 1 (got ${d(i.version)})`);let g=i.source;u(g)?(h(g.kind,`source.kind`,[`image`,`video`,`procedural`,`generated`]),g.kind===`procedural`&&h(g.ref,`source.ref`,a),typeof g.ref!=`string`&&f.push(`source.ref must be text (got ${d(g.ref)})`)):f.push(`source must be an object`);let _=(e,t)=>{if(!u(e)){f.push(`${t} must be an object`);return}typeof e.label!=`string`&&f.push(`${t}.label must be text (got ${d(e.label)})`);let{min:n,max:r,value:i}=e;typeof n!=`number`||typeof r!=`number`||typeof i!=`number`||!Number.isFinite(n)||!Number.isFinite(r)||!Number.isFinite(i)?f.push(`${t} needs numeric min, max and value`):(n>r||i<n||i>r)&&f.push(`${t}.value must be between its min ${n} and max ${r} (got ${i})`)},v=i.motion;u(v)?(h(v.kind,`motion.kind`,[`none`,`drift`,`flow`]),p(v.amount,`motion.amount`,0,.2),p(v.speed,`motion.speed`,0,4)):f.push(`motion must be an object`);let y=i.effects;Array.isArray(y)?(y.length>16&&f.push(`effects can hold at most 16 entries (got ${y.length})`),y.forEach((e,t)=>{let n=`effects[${t}]`;if(!u(e)){f.push(`${n} must be an object`);return}if(typeof e.name!=`string`&&f.push(`${n}.name must be text (got ${d(e.name)})`),typeof e.glsl!=`string`&&f.push(`${n}.glsl must be text (got ${d(e.glsl)})`),typeof e.enabled!=`boolean`&&f.push(`${n}.enabled must be true or false (got ${d(e.enabled)})`),p(e.intensity,`${n}.intensity`,0,1),!Array.isArray(e.params)){f.push(`${n}.params must be a list`);return}e.params.length>4&&f.push(`${n}.params can hold at most 4 entries (got ${e.params.length})`),e.params.forEach((e,t)=>_(e,`${n}.params[${t}]`))})):f.push(`effects must be a list`);let b=u(g)&&g.kind===`generated`,x=i.generator;if(b){u(x)?(typeof x.glsl==`string`?x.glsl.length>4e4&&f.push(`generator.glsl can be at most ${o} characters (got ${x.glsl.length})`):f.push(`generator.glsl must be text (got ${d(x.glsl)})`),Array.isArray(x.params)?(x.params.length>4&&f.push(`generator.params can hold at most 4 entries (got ${x.params.length})`),x.params.forEach((e,t)=>_(e,`generator.params[${t}]`))):f.push(`generator.params must be a list`)):f.push(`generator must be an object with glsl and params when source.kind is "generated"`);let e=e=>Array.isArray(e)&&e.some(e=>u(e)&&e.enabled===!0);e(i.treatments)&&f.push(`treatments need a picture, clip or built-in scene; a generated scene draws its own movement`),e(i.living)&&f.push(`living effects need a picture, clip or built-in scene; a generated scene draws its own movement`)}else x!==void 0&&f.push(`generator is only used when source.kind is "generated"`);let S=i.dither;u(S)?(h(S.mode,`dither.mode`,e),m(S.grid,`dither.grid`,16,1024),p(S.strength,`dither.strength`,0,1),p(S.animate,`dither.animate`,0,1),p(S.cell,`dither.cell`,2,32),p(S.angle,`dither.angle`,0,180)):f.push(`dither must be an object`);let C=i.palette;if(!u(C))f.push(`palette must be an object`);else if(C.kind===`preset`)h(C.name,`palette.name`,c);else if(C.kind===`custom`){let e=C.colors;Array.isArray(e)?((e.length<2||e.length>16)&&f.push(`palette.colors needs 2 to 16 colours (got ${e.length})`),e.forEach((e,t)=>{(typeof e!=`string`||!l.test(e))&&f.push(`palette.colors[${t}] must look like #rrggbb (got ${d(e)})`)})):f.push(`palette.colors must be a list`)}else C.kind===`auto`?m(C.count,`palette.count`,2,16):f.push(`palette.kind must be one of preset, custom, auto (got ${d(C.kind)})`);let w=(e,t)=>{(typeof e!=`string`||!l.test(e))&&f.push(`${t} must be a colour like "#a1b2c3" (got ${d(e)})`)},T=(e,t)=>{typeof e!=`boolean`&&f.push(`${t} must be true or false (got ${d(e)})`)},E=(e,t,n,r)=>{if(e!==void 0){if(!Array.isArray(e)){f.push(`${t} must be a list`);return}e.length>n&&f.push(`${t} can hold at most ${n} entries (got ${e.length})`),e.forEach((e,n)=>u(e)?r(e,`${t}[${n}]`):f.push(`${t}[${n}] must be an object`))}};if(E(i.treatments,`treatments`,4,(e,n)=>{h(e.kind,`${n}.kind`,t),T(e.enabled,`${n}.enabled`),p(e.cellSize,`${n}.cellSize`,4,48),p(e.trail,`${n}.trail`,.05,4),p(e.glow,`${n}.glow`,0,1),p(e.density,`${n}.density`,0,1),p(e.response,`${n}.response`,0,3),w(e.color,`${n}.color`),p(e.sourceVisibility,`${n}.sourceVisibility`,0,1)}),E(i.living,`living`,8,(e,t)=>{if(h(e.kind,`${t}.kind`,n),T(e.enabled,`${t}.enabled`),p(e.intensity,`${t}.intensity`,0,1),p(e.speed,`${t}.speed`,0,4),e.color!==void 0&&w(e.color,`${t}.color`),!u(e.region))f.push(`${t}.region must be an object with x, y, width and height`);else for(let n of[`x`,`y`,`width`,`height`])p(e.region[n],`${t}.region.${n}`,0,1);e.mask!==void 0&&(!Array.isArray(e.mask)||e.mask.length<3||e.mask.length>64?f.push(`${t}.mask must be a list of 3 to 64 points`):e.mask.forEach((e,n)=>{u(e)?(p(e.x,`${t}.mask[${n}].x`,0,1),p(e.y,`${t}.mask[${n}].y`,0,1)):f.push(`${t}.mask[${n}] must be an object with x and y`)}))}),i.feel!==void 0){let e=i.feel;if(!u(e))f.push(`feel must be an object`);else for(let t of r)p(e[t],`feel.${t}`,0,1)}if(i.audio!==void 0){let e=i.audio;!u(e)||!u(e.ambience)||!u(e.music)||!u(e.master)?f.push(`audio must be an object with ambience, music and master`):(h(e.ambience.kind,`audio.ambience.kind`,[`none`,`rain`,`wind`,`fire`,`room`,`water`]),p(e.ambience.gain,`audio.ambience.gain`,0,1),p(e.music.gain,`audio.music.gain`,0,1),p(e.master.gain,`audio.master.gain`,0,1))}if(i.quality!==void 0&&h(i.quality,`quality`,s),i.tone!==void 0){let e=i.tone;u(e)?(p(e.brightness,`tone.brightness`,-1,1),p(e.contrast,`tone.contrast`,-1,1)):f.push(`tone must be an object`)}return f.length?{ok:!1,errors:f}:{ok:!0,scene:i}}function p(e){return{version:1,source:e,motion:{kind:`none`,amount:.03,speed:.75},effects:[],dither:{mode:`bayer4`,grid:320,strength:1,animate:0,cell:6,angle:45},palette:{kind:`preset`,name:`mono`},tone:{brightness:0,contrast:0}}}var m=[{name:`text mosaic`,glsl:`// Rebuilds the picture from characters. Each character is a 5x5 bitmap packed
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
}`,intensity:1,enabled:!1,params:[{label:`Columns`,min:40,max:120,value:80},{label:`Lift shadows`,min:0,max:1,value:.5},{label:`Colour`,min:0,max:1,value:0},{label:`Light in the letters`,min:0,max:1,value:1}]},{name:`neon edges`,glsl:`// Traces the picture's edges in light on a dark ground.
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
}`,intensity:1,enabled:!1,params:[{label:`Sensitivity`,min:.5,max:8,value:3},{label:`Line width`,min:.5,max:4,value:1.5},{label:`Picture underneath`,min:0,max:1,value:.12}]},{name:`sound pulse`,glsl:`// Breathes with the scene's sound: bass swells the light, treble adds sparkle.
// With sound off it follows the slow built-in swell instead.
vec4 effect(vec2 uv, vec4 src) {
  float bass = max(audio(0), audio(1));
  float air = max(audio(5), audio(6));
  float r = length(uv - 0.5);
  float swell = (bass * uP0 + (uEnergy - 0.5) * 0.3) * smoothstep(0.9, 0.1, r);
  float spark = step(0.985 - air * 0.05 * uP1, hash21(floor(uv * 180.0) + floor(uTime * 12.0))) * air * uP1;
  vec3 c = src.rgb * (1.0 + swell) + spark;
  return vec4(mix(src.rgb, clamp(c, 0.0, 1.0), uIntensity), src.a);
}`,intensity:1,enabled:!1,params:[{label:`Bass swell`,min:0,max:2,value:1},{label:`Sparkle`,min:0,max:1,value:.5}]}],h={generatedAt:`2026-08-10T20:50:50.551Z`,effects:[{name:`psychedelic-fractal-vortex`,notes:`A bold kaleidoscopic fractal vortex bends the source into rotating color symmetry, with bass expansion, midrange rotation and high-frequency sparkles.`,glsl:`mat2 psyRotate(float a) {
    float c = cos(a);
    float s = sin(a);
    return mat2(c, -s, s, c);
}

vec3 psySpectrum(float h) {
    vec3 wheel = 0.54 + 0.46 * cos(6.2831853 * (h + vec3(0.00, 0.67, 0.33)));
    vec3 ramp = mix(palette(4), palette(6), 0.5 + 0.5 * sin(h * 6.2831853));
    ramp = mix(ramp, palette(7), 0.22 + 0.18 * cos(h * 12.5663706));
    return mix(ramp, wheel, 0.58);
}

vec4 effect(vec2 uv, vec4 src) {
    float aspect = uResolution.x / max(uResolution.y, 1.0);
    float bass = 0.65 * audio(0) + 0.35 * audio(1);
    float mids = 0.55 * audio(3) + 0.45 * audio(4);
    float highs = 0.55 * audio(6) + 0.45 * audio(7);
    float response = uP3;
    float t = uTime * (0.10 + uP1 * 0.28) + mids * response * 0.55;

    vec2 p = (uv - 0.5) * vec2(aspect, 1.0);
    float radius = length(p);
    float symmetry = max(3.0, floor(uP0 + 0.5));
    float sector = 6.2831853 / symmetry;
    float angle = atan(p.y, p.x) + t;
    angle = abs(mod(angle + sector * 0.5, sector) - sector * 0.5);
    float pulse = 1.0 + bass * response * 0.16;
    vec2 fold = vec2(cos(angle), sin(angle)) * radius * pulse;

    vec2 z = fold * (2.25 + 0.22 * sin(t * 0.7));
    vec2 constant = vec2(-0.48 + 0.08 * sin(t * 0.31), 0.56 + 0.08 * cos(t * 0.23));
    float trap = 10.0;
    float escaped = 0.0;
    float depth = clamp(uP2, 4.0, 18.0);
    for (int i = 0; i < 18; i++) {
        if (float(i) < depth && escaped < 0.5) {
            z = vec2(z.x * z.x - z.y * z.y, 2.0 * z.x * z.y) + constant;
            trap = min(trap, abs(length(z) - 0.72));
            if (dot(z, z) > 9.0) escaped = 1.0;
        }
    }

    float filaments = exp(-trap * (18.0 + depth * 0.8));
    float tunnel = 0.5 + 0.5 * sin(22.0 * log(radius + 0.055) - t * 5.0 + filaments * 4.0);
    float spokes = 0.5 + 0.5 * cos(angle * symmetry * 2.0 + t * 1.7);
    float pattern = clamp(filaments * 1.15 + tunnel * 0.32 + spokes * 0.18, 0.0, 1.0);

    vec2 warp = vec2(cos(angle), sin(angle)) * (0.025 + 0.035 * pattern);
    warp *= uIntensity * (0.55 + 0.45 * uEnergy);
    vec2 sampleUv = clamp(uv + warp * psyRotate(t * 0.25), vec2(0.002), vec2(0.998));
    float split = (0.0015 + highs * response * 0.006) * uIntensity;
    vec3 bent;
    bent.r = texture(uTexture, clamp(sampleUv + warp * split * 18.0, vec2(0.002), vec2(0.998))).r;
    bent.g = texture(uTexture, sampleUv).g;
    bent.b = texture(uTexture, clamp(sampleUv - warp * split * 18.0, vec2(0.002), vec2(0.998))).b;

    float hue = fract(radius * 1.85 - t * 0.12 + pattern * 0.48 + mids * 0.18);
    vec3 color = psySpectrum(hue);
    float sparkle = pow(max(0.0, sin((angle + radius * 9.0) * symmetry + t * 3.0)), 18.0);
    sparkle *= highs * response;
    vec3 psychedelic = mix(bent, color * (0.52 + pattern * 0.92), 0.35 + pattern * 0.48);
    psychedelic += palette(7) * sparkle * 0.75;
    psychedelic += color * filaments * (0.20 + bass * response * 0.32);

    float vignette = smoothstep(1.05, 0.18, radius);
    float strength = clamp(uIntensity * (0.72 + 0.28 * uEnergy), 0.0, 1.0);
    vec3 outRgb = mix(src.rgb, psychedelic, strength * (0.58 + 0.34 * vignette));
    return vec4(outRgb, src.a);
}`,params:[{label:`Kaleidoscope Symmetry`,min:3,max:12,value:8},{label:`Rotation Speed`,min:0,max:2,value:.62},{label:`Fractal Depth`,min:4,max:18,value:13},{label:`Audio Response`,min:0,max:2,value:1.35}],slug:`psychedelic-fractal`,prompt:`bold audio-reactive psychedelic fractal tunnel over the image with rotating kaleidoscopic symmetry, liquid radial distortion, rainbow cycling, recursive-looking geometry and glowing trails; bass expands, mids rotate and highs sparkle`,provider:`codex`,model:`hand-authored-v1`},{name:`drifting-embers`,notes:`Sparse, softly glowing motes rise slowly behind the scene with parallax layers, gentle sway and slow twinkle.`,glsl:`vec3 emberLayer(vec2 uv, float aspect, float seed, float dens, float speed, float glowSize, float thresh) {
    vec2 st = uv * vec2(aspect, 1.0) * dens;
    st.x += sin(uTime * 0.043 + seed * 3.17) * 0.45;
    st.y += uTime * speed;
    vec2 cell = floor(st);
    vec2 f = st - cell;
    vec3 acc = vec3(0.0);
    for (int j = -1; j <= 1; j++) {
        for (int i = -1; i <= 1; i++) {
            vec2 g = vec2(float(i), float(j));
            vec2 id = cell + g;
            float r = hash21(id + vec2(seed * 17.3, seed * 5.1));
            if (r < thresh) continue;
            vec2 off = vec2(hash21(id + vec2(3.7, 1.9)), hash21(id + vec2(9.1, 5.3)));
            off.x += 0.14 * sin(uTime * 0.19 + r * 24.0);
            off.y += 0.06 * sin(uTime * 0.11 + r * 11.0);
            vec2 d2 = f - g - off;
            float d = length(d2);
            float sv = max(glowSize * (0.55 + 0.9 * hash21(id + vec2(2.2, 8.8))), 0.002);
            float core = exp(-(d * d) / (sv * sv) * 2.6);
            float halo = exp(-d / (sv * 3.0));
            float tw = 0.62 + 0.38 * sin(uTime * 0.33 + r * 31.0);
            vec3 col = mix(palette(5), palette(7), hash21(id + vec2(4.4, 6.6)));
            acc += col * (core + halo * 0.30) * tw;
        }
    }
    return acc;
}

vec4 effect(vec2 uv, vec4 src) {
    float aspect = uResolution.x / max(uResolution.y, 1.0);
    float dens = max(uP0, 2.0);
    float spd = uP1;
    float gs = uP2;

    vec3 g = vec3(0.0);
    g += emberLayer(uv, aspect, 1.0, dens, spd, gs, 0.80) * 1.00;
    g += emberLayer(uv, aspect, 2.0, dens * 1.63, spd * 0.62, gs * 0.72, 0.84) * 0.55;
    g += emberLayer(uv, aspect, 3.0, dens * 0.71, spd * 1.41, gs * 1.35, 0.88) * 0.35;

    // soft vertical fade so motes appear and dissolve rather than pop at edges
    float fade = smoothstep(0.0, 0.22, uv.y) * smoothstep(1.0, 0.72, uv.y);
    float breath = 0.85 + 0.15 * sin(uTime * 0.07);
    float lift = 0.30 + 0.70 * uEnergy;
    float snd = 1.0 + 0.25 * audio(1);

    g *= uP3 * uIntensity * fade * breath * lift * snd;

    // mostly behind the scene, with a faint bleed through solid areas
    float behind = 1.0 - src.a * 0.85;
    return vec4(src.rgb + g * behind, src.a);
}`,params:[{label:`Density`,min:3,max:20,value:8},{label:`Drift Speed`,min:0,max:.3,value:.055},{label:`Glow Size`,min:.02,max:.35,value:.1},{label:`Brightness`,min:0,max:1.5,value:.6}],slug:`drifting-motes`,prompt:`slow glowing particles drifting upward behind the scene, like embers or dust catching light, sparse and calm`,provider:`anthropic`,model:`claude-opus-5`,elapsedMs:39829,usage:{input:1964,output:3299}},{name:`submerged-caustics`,notes:`Slow layered caustic ripples with gentle refractive lensing and palette-tinted underwater light bands.`,glsl:`float causticField(vec2 p, float t){
    float v = 0.0;
    float amp = 1.0;
    float sum = 0.0;
    for (int i = 0; i < 4; i++) {
        float fi = float(i);
        vec2 q = p * (1.0 + fi * 0.75);
        q += vec2(sin(t * 0.13 + fi * 1.7), cos(t * 0.11 + fi * 2.3)) * 0.7;
        float n = noise21(q + vec2(t * 0.06 * (1.0 + fi * 0.25), -t * 0.045 - fi * 3.1));
        v += amp * sin(6.2831853 * (n * 1.4 + t * 0.035 * (1.0 + fi * 0.3) + fi * 0.21));
        sum += amp;
        amp *= 0.55;
    }
    return v / max(sum, 0.0001);
}

vec4 effect(vec2 uv, vec4 src) {
    float aspect = uResolution.x / max(uResolution.y, 1.0);
    float scale = mix(1.5, 9.0, clamp(uP0, 0.0, 1.0));
    float t = uTime * mix(0.15, 1.2, clamp(uP1, 0.0, 1.0));

    vec2 p = vec2(uv.x * aspect, uv.y) * scale;

    float e = 0.055;
    float c  = causticField(p, t);
    float cx = causticField(p + vec2(e, 0.0), t);
    float cy = causticField(p + vec2(0.0, e), t);

    float amp = uIntensity * (0.35 + 0.65 * uEnergy);

    // gentle lensing along the caustic gradient
    vec2 grad = vec2(cx - c, cy - c) / e;
    float lens = uP2 * 0.006 * amp;
    vec2 off = grad * lens;
    off += vec2(sin(t * 0.21 + uv.y * 3.1), cos(t * 0.17 + uv.x * 2.7)) * lens * 0.35;

    vec2 uv2 = clamp(uv + off, vec2(0.001), vec2(0.999));
    vec4 bent = texture(uTexture, uv2);

    // slight chromatic spread for a watery feel
    float ca = lens * 0.5;
    bent.r = texture(uTexture, clamp(uv + off * (1.0 + ca * 40.0), vec2(0.001), vec2(0.999))).r;
    bent.b = texture(uTexture, clamp(uv + off * (1.0 - ca * 40.0), vec2(0.001), vec2(0.999))).b;

    vec4 col = mix(src, bent, clamp(uIntensity, 0.0, 1.0));

    // caustic light bands: ridged, sharpened
    float ridge = 1.0 - abs(c);
    ridge = pow(clamp(ridge, 0.0, 1.0), mix(2.0, 9.0, clamp(uP3, 0.0, 1.0)));

    float band = ridge * (0.55 + 0.45 * audio(2));
    vec3 lightCol = mix(palette(5), palette(7), 0.55 + 0.45 * ridge);
    vec3 shade = palette(2);

    float glow = band * amp * 0.55;
    float dip = (1.0 - ridge) * amp * 0.05;

    vec3 rgb = col.rgb + lightCol * glow * col.a + lightCol * glow * 0.25;
    rgb = mix(rgb, shade * col.a, dip);

    return vec4(rgb, col.a);
}`,params:[{label:`Ripple Scale`,min:0,max:1,value:.42},{label:`Drift Speed`,min:0,max:1,value:.3},{label:`Lens Strength`,min:0,max:2,value:.8},{label:`Caustic Sharpness`,min:0,max:1,value:.55}],slug:`underwater-light`,prompt:`make the background look like light refracting underwater: slow caustic ripples playing across everything, gentle lensing`,provider:`anthropic`,model:`claude-opus-5`,elapsedMs:24181,usage:{input:1963,output:2036}},{name:`crt-phosphor-drift`,notes:`Emulates an old CRT: slow rolling scanlines with a drifting bright band, radial chromatic fringing, soft phosphor bloom and a gentle vignette.`,glsl:`vec3 tapRGB(vec2 p){ return texture(uTexture, clamp(p, vec2(0.0), vec2(1.0))).rgb; }

vec3 phosphorGlow(vec2 uv, float rad){
    vec3 g = vec3(0.0);
    for(int i = 0; i < 12; i++){
        float a = float(i) * 0.5235988;
        float ring = (i < 6) ? 1.0 : 2.0;
        g += tapRGB(uv + vec2(cos(a), sin(a)) * rad * ring);
    }
    return g / 12.0;
}

vec4 effect(vec2 uv, vec4 src){
    vec2 c = uv - 0.5;
    float r2 = dot(c, c);
    float amp = uIntensity * (0.35 + 0.65 * uEnergy);

    // --- chromatic aberration, strongest toward the edges ---
    float ab = uP2 * 0.006 * (0.15 + r2 * 3.0) * uIntensity;
    vec3 col;
    col.r = tapRGB(uv + c * ab).r;
    col.g = src.g;
    col.b = tapRGB(uv - c * ab).b;

    // --- soft phosphor bloom, tinted by the light end of the ramp ---
    float rad = 0.0015 + uP3 * 0.006;
    vec3 g = phosphorGlow(uv, rad);
    float lum = dot(g, vec3(0.299, 0.587, 0.114));
    vec3 tint = mix(palette(5), palette(7), 0.5 + 0.5 * lum);
    col += g * tint * uP3 * 0.55 * (0.6 + 0.4 * uEnergy) * uIntensity;

    // --- rolling scanlines ---
    float lines = uResolution.y * 0.28;
    float roll = uTime * uP1 * 0.035;
    float scan = sin((uv.y - roll) * lines * 6.2831853);
    float depth = uP0 * 0.5 * amp;
    col *= 1.0 - depth * (0.5 + 0.5 * scan);

    // --- slow drifting retrace band ---
    float bandPos = fract(uv.y * 0.5 - uTime * uP1 * 0.012);
    float band = exp(-pow((bandPos - 0.5) * 7.0, 2.0));
    col += palette(4) * band * 0.05 * amp;
    col *= 1.0 + band * 0.06 * amp;

    // --- gentle vignette toward the darkest ramp step ---
    float vig = smoothstep(0.95, 0.18, r2 * 1.9);
    col = mix(palette(0) * src.a, col, mix(1.0, vig, 0.75 * uIntensity));

    // faint interference shimmer, settles as energy drops
    float sh = (noise21(vec2(uv.y * 180.0, uTime * 1.7)) - 0.5) * 0.02 * amp;
    col += sh * src.a;

    vec4 outc = vec4(col, src.a);
    return mix(src, outc, uIntensity);
}`,params:[{label:`Scanline Depth`,min:0,max:1,value:.35},{label:`Roll Speed`,min:0,max:3,value:.8},{label:`Edge Aberration`,min:0,max:2,value:.7},{label:`Phosphor Glow`,min:0,max:1.5,value:.45}],slug:`crt-phosphor`,prompt:`old CRT monitor: rolling scanlines, slight chromatic aberration at the edges, soft phosphor glow and a gentle vignette`,provider:`anthropic`,model:`claude-opus-5`,elapsedMs:27070,usage:{input:1976,output:2159}},{name:`high-window-lightshaft`,notes:`A soft diagonal sun shaft with slowly turning dust motes drifting inside it, added over the scene without hiding it.`,glsl:`float shaftFall(float t){
    return smoothstep(0.85, -0.75, t);
}

vec4 effect(vec2 uv, vec4 src){
    float asp = uResolution.x / max(uResolution.y, 1.0);
    vec2 p = (uv - 0.5) * vec2(asp, 1.0);

    // shaft orientation: falls downward, tilted by uP0 degrees
    float a = radians(uP0);
    vec2 dir = vec2(sin(a), -cos(a));
    vec2 nrm = vec2(cos(a), sin(a));

    // very slow non-repeating sway of the beam
    float sway = sin(uTime * 0.033) * 0.055 + sin(uTime * 0.0187 + 1.7) * 0.032;
    float d = dot(p, nrm) + sway * (0.35 + 0.9 * uEnergy);

    float w = max(uP1, 0.02);
    float core = exp(-(d * d) / (w * w));
    float halo = exp(-(d * d) / (w * w * 7.0)) * 0.45;

    float t = dot(p, dir);
    float fall = shaftFall(t);

    // gentle internal banding, barely visible
    float band = 1.0 + 0.10 * sin(d * 9.0 + uTime * 0.11) * fall;

    float shaft = (core + halo) * fall * band;
    shaft *= 1.0 + 0.18 * audio(1) * uEnergy;

    // drifting dust motes, only lit where the shaft is
    float dust = 0.0;
    for(int i = 0; i < 3; i++){
        float fi = float(i);
        float sc = 26.0 + fi * 17.0;
        vec2 drift = vec2(0.014 + 0.006 * fi, -0.007 - 0.004 * fi) * uTime * max(uP3, 0.0);
        vec2 q = (p + drift) * sc + fi * 13.7;
        vec2 cell = floor(q);
        vec2 f = fract(q) - 0.5;
        float r1 = hash21(cell + fi * 31.0);
        float r2 = hash21(cell + fi * 17.0 + 5.3);
        vec2 c = (vec2(r1, r2) - 0.5) * 0.72;
        float dd = length(f - c);
        float breath = 0.55 + 0.45 * sin(uTime * (0.25 + r1 * 0.45) + r2 * 6.2831);
        float m = smoothstep(0.17, 0.0, dd) * step(0.74, r1) * breath;
        dust += m * (1.0 - fi * 0.26);
    }
    dust *= max(uP2, 0.0);

    vec3 glow = palette(5) * shaft * 0.26
              + palette(6) * shaft * 0.22
              + palette(7) * shaft * shaft * 0.20;
    glow += palette(7) * dust * shaft * 1.15;

    float amp = uIntensity * (0.35 + 0.65 * uEnergy);
    return vec4(src.rgb + glow * amp, src.a);
}`,params:[{label:`Shaft Angle`,min:-70,max:70,value:32},{label:`Shaft Width`,min:.03,max:.5,value:.14},{label:`Dust Amount`,min:0,max:1.5,value:.6},{label:`Dust Drift`,min:0,max:2,value:.6}],slug:`volumetric-shaft`,prompt:`a soft shaft of light falling diagonally across the scene with slow dust turning inside it, like sun through a high window`,provider:`anthropic`,model:`claude-opus-5`,elapsedMs:36520,usage:{input:1966,output:3094}},{name:`aurora-veil-curtains`,notes:`Soft vertical aurora curtains breathe slowly across the upper part of the scene, tinted from the palette and added as gentle light.`,glsl:`float auroraFbm(vec2 p){
    float s = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
        s += a * noise21(p);
        p = p * 2.03 + vec2(1.7, -0.9);
        a *= 0.5;
    }
    return s;
}

vec4 effect(vec2 uv, vec4 src) {
    float density = uP0;
    float speed   = uP1;
    float height  = uP2;
    float glowAmt = uP3;

    float t = uTime * speed;

    // slow lateral sway of the whole veil
    float sway = sin(t * 0.031 + uv.y * 1.4) * 0.12
               + sin(t * 0.017 - uv.y * 2.7) * 0.06;

    // y strongly compressed -> features elongate into vertical curtains
    vec2 q = vec2(uv.x * density + sway, uv.y * 0.30 - t * 0.012);
    float n1 = auroraFbm(q);
    float n2 = auroraFbm(q * 1.83 + vec2(4.2, t * 0.019));

    float curtain = max(n1 * 0.75 + n2 * 0.45 - 0.34, 0.0);
    curtain = pow(curtain, 1.7) * 2.2;

    // fine filaments inside the curtains
    float fil = auroraFbm(vec2(uv.x * density * 3.1 + sway * 2.0, uv.y * 0.9 - t * 0.02));
    curtain *= 0.72 + 0.55 * fil;

    // vertical placement: fade in from the horizon line, soften near the top
    float base = 1.0 - clamp(height, 0.05, 1.0);
    float mask = smoothstep(base, base + 0.28, uv.y);
    mask *= 1.0 - 0.45 * smoothstep(0.80, 1.0, uv.y);

    // slow, non-repeating breath
    float breath = 0.62
                 + 0.24 * sin(uTime * 0.061)
                 + 0.14 * sin(uTime * 0.023 + 1.9);

    float band = 0.85 + 0.30 * audio(1) + 0.18 * audio(4);

    float g = curtain * mask * breath * band;
    g *= glowAmt * uIntensity * (0.30 + 0.70 * uEnergy);
    g = clamp(g, 0.0, 1.0);

    // palette-derived cool veil colour, brighter in the dense cores
    vec3 col = mix(palette(3), palette(5), smoothstep(0.0, 0.55, curtain));
    col = mix(col, palette(7), smoothstep(0.60, 1.30, curtain) * 0.55);
    col = mix(col, palette(4), 0.25 * (1.0 - uv.y));

    vec3 outRgb = src.rgb + col * g * 0.85;
    float outA = min(1.0, src.a + g * 0.5);
    return vec4(outRgb, outA);
}`,params:[{label:`Curtain Scale`,min:1,max:12,value:4.5},{label:`Drift Speed`,min:0,max:2.5,value:.8},{label:`Veil Height`,min:.2,max:1,value:.55},{label:`Glow`,min:0,max:1.5,value:.6}],slug:`aurora-veil`,prompt:`a faint aurora veil breathing slowly across the upper half of the scene, soft vertical curtains, never harsh`,provider:`anthropic`,model:`claude-opus-5`,elapsedMs:33285,usage:{input:1967,output:2673}},{name:`rain-streaked-glass`,notes:`Droplets and slow-running trails on a pane of glass, refracting the scene through soft defocus with palette-tinted highlights.`,glsl:`float dropsLayer(vec2 p, float t, float scale, float seed, float trailAmt){
    vec2 q = vec2(p.x*scale, p.y*scale*0.6);
    float col = floor(q.x);
    float cr = hash11(col*7.31 + seed*3.7);
    float yy = q.y + t*(0.35 + 0.85*cr);
    float row = floor(yy);
    float h = 0.0;
    for(int k=0;k<2;k++){
        float rw = row - float(k);
        float rr = hash21(vec2(col*1.7 + seed, rw*2.3));
        float rx = col + 0.5 + (rr - 0.5)*0.5;
        float ry = rw + 0.5 + (hash11(rr*31.7 + seed) - 0.5)*0.5;
        vec2 d = vec2(q.x - rx, yy - ry);
        float rad = 0.13 + 0.18*rr;
        float drop = smoothstep(rad, rad*0.2, length(d*vec2(1.0,1.3)));
        float wob = 0.03*sin(d.y*9.0 + rr*22.0 + t*1.1);
        float tw = 0.03 + 0.045*rr;
        float trail = smoothstep(tw, 0.0, abs(d.x + wob));
        trail *= smoothstep(1.15, 0.04, d.y) * step(0.0, d.y);
        trail *= 0.55 + 0.45*sin(d.y*14.0 - rr*11.0);
        h = max(h, max(drop, trail*trailAmt));
    }
    return h;
}

float glassHeight(vec2 p, float t, float dens, float trailAmt){
    float h = dropsLayer(p, t, 7.0*dens, 0.0, trailAmt);
    h = max(h, dropsLayer(p, t*1.27, 11.0*dens, 4.7, trailAmt)*0.8);
    h = max(h, dropsLayer(p, t*0.81, 17.0*dens, 9.1, trailAmt)*0.55);
    return h;
}

vec4 effect(vec2 uv, vec4 src){
    float amp = uIntensity*(0.35 + 0.65*uEnergy);
    float ar  = uResolution.x/max(uResolution.y, 1.0);
    vec2  p   = vec2(uv.x*ar, uv.y);
    float t   = uTime*uP0;
    float dens = max(uP1, 0.2);

    float px = 1.4/max(uResolution.y, 1.0);
    float h  = glassHeight(p, t, dens, 0.8);
    float hx = glassHeight(p + vec2(px,0.0), t, dens, 0.8) - glassHeight(p - vec2(px,0.0), t, dens, 0.8);
    float hy = glassHeight(p + vec2(0.0,px), t, dens, 0.8) - glassHeight(p - vec2(0.0,px), t, dens, 0.8);
    vec2  g  = clamp(vec2(hx,hy)/(2.0*px), -60.0, 60.0);

    // soft defocus between the droplets
    float br = uP3*0.011*(1.0 - 0.65*h);
    vec4 blur = vec4(0.0);
    for(int i=0;i<8;i++){
        float fi = float(i);
        float a  = fi*2.3999 + uTime*0.04;
        float r  = br*sqrt((fi + 0.5)/8.0);
        vec2 o   = vec2(cos(a)/ar, sin(a))*r;
        blur += texture(uTexture, clamp(uv + o, 0.002, 0.998));
    }
    blur /= 8.0;

    vec4 base = mix(src, blur, clamp(uIntensity, 0.0, 1.0)*0.9);

    // refraction through each bead
    vec2 ro = -g*uP2*0.0055*amp;
    ro.x /= ar;
    vec4 refr = texture(uTexture, clamp(uv + ro, 0.002, 0.998));

    float m   = smoothstep(0.06, 0.45, h);
    float rim = clamp(length(g)*0.012, 0.0, 1.0)*smoothstep(0.04, 0.5, h);

    vec4 col = mix(base, refr*1.04, clamp(m*amp, 0.0, 1.0));
    col.rgb += palette(7)*rim*0.09*amp;
    col.rgb += palette(6)*h*0.025*amp;
    col.rgb = mix(col.rgb, col.rgb*0.95 + palette(1)*0.05, uIntensity*0.45);
    col.a = src.a;
    return col;
}`,params:[{label:`Rain Speed`,min:0,max:.5,value:.12},{label:`Droplet Density`,min:.4,max:2.5,value:1.15},{label:`Refraction`,min:0,max:2,value:1},{label:`Defocus`,min:0,max:2,value:.8}],slug:`rain-on-glass`,prompt:`looking through a rain-streaked window: droplets refracting the scene, slow trails running down, soft defocus between them`,provider:`anthropic`,model:`claude-opus-5`,elapsedMs:74126,usage:{input:1966,output:6449}}]},g=`#version 300 es
precision highp float;

in vec2 vUv;
out vec4 outColor;

// Compatibility with effects written for the original harness.
#define vTextureCoord vUv
#define texture2D texture

uniform sampler2D uTexture;

// Seconds since the scene started. Always increasing.
uniform float uTime;
// Render target size in pixels.
uniform vec2 uResolution;
// Slow 0..1 cycle. Scale motion and intensity by this.
uniform float uEnergy;
// The effect's Intensity slider, 0..1. Multiply your strength by this.
uniform float uIntensity;
// Up to four effect-specific knobs.
uniform float uP0;
uniform float uP1;
uniform float uP2;
uniform float uP3;
// The scene's colour ramp and the audio spectrum, read through palette() and audio().
uniform mat4 uPaletteLo;
uniform mat4 uPaletteHi;
uniform vec4 uAudioLo;
uniform vec4 uAudioHi;

vec3 palette(int i) {
  if (i <= 0) return uPaletteLo[0].rgb;
  if (i == 1) return uPaletteLo[1].rgb;
  if (i == 2) return uPaletteLo[2].rgb;
  if (i == 3) return uPaletteLo[3].rgb;
  if (i == 4) return uPaletteHi[0].rgb;
  if (i == 5) return uPaletteHi[1].rgb;
  if (i == 6) return uPaletteHi[2].rgb;
  return uPaletteHi[3].rgb;
}
float audio(int i) {
  if (i <= 0) return uAudioLo.x;
  if (i == 1) return uAudioLo.y;
  if (i == 2) return uAudioLo.z;
  if (i == 3) return uAudioLo.w;
  if (i == 4) return uAudioHi.x;
  if (i == 5) return uAudioHi.y;
  if (i == 6) return uAudioHi.z;
  return uAudioHi.w;
}

float hash11(float p) {
  p = fract(p * 0.1031);
  p *= p + 33.33;
  return fract(p * (p + p));
}
float hash21(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float noise21(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash21(i), hash21(i + vec2(1, 0)), u.x),
             mix(hash21(i + vec2(0, 1)), hash21(i + vec2(1, 1)), u.x), u.y);
}`,_=`void main() {
  vec4 src = texture(uTexture, vUv);
  outColor = effect(vUv, src);
}`,v=`void main() {
  outColor = scene(vUv);
}`;function y(e){return`${g}\n\n${e.trim()}\n\n${v}\n`}var b=g.split(`
`).length+1;function x(e){return`${g}\n\n${e.trim()}\n\n${_}\n`}var S=4096;function C(e){return e.replace(/\\\r?\n/g,``).replace(/\/\*[\s\S]*?\*\//g,` `).replace(/\/\/[^\n]*/g,` `)}function w(e,t,n,r){let i=0;for(let a=t;a<e.length;a++)if(e[a]===n)i++;else if(e[a]===r&&--i===0)return a+1;return-1}var T=/^\s*int\s+([A-Za-z_]\w*)\s*=\s*(-?\d+)\s*;\s*\1\s*(<=?)\s*(-?\d+)\s*;\s*(?:\1\s*\+\+|\+\+\s*\1)\s*$/;function E(e,t=`effect`){let n=[],r=C(e);t===`scene`?/vec4\s+scene\s*\(/.test(r)||n.push("Must define `vec4 scene(vec2 uv)`."):/vec4\s+effect\s*\(/.test(r)||n.push("Must define `vec4 effect(vec2 uv, vec4 src)`."),(/\bwhile\b/.test(r)||/\bdo\b/.test(r))&&n.push("`while` and `do` loops are not allowed: they can hang the GPU. Use `for (int i = 0; i < N; i++) { ... }`."),/\bvoid\s+main\s*\(/.test(r)&&n.push(`Do not define main(): the harness provides it.`),r.includes(`#`)&&n.push(`Preprocessor directives (any line with #) are not allowed.`),/\buniform\b/.test(r)&&n.push(`Do not declare uniforms: use the ones the harness provides.`);let i=1,a=/\bfor\b/g;for(let e=a.exec(r);e;e=a.exec(r)){let t=r.indexOf(`(`,e.index),a=t>=0&&/^\s*$/.test(r.slice(e.index+3,t))?w(r,t,`(`,`)`):-1;if(a<0){n.push("A `for` loop has no readable header.");continue}let o=r.slice(t+1,a-1),s=`for (${o.trim()})`,c=T.exec(o);if(!c){n.push(`Loop \`${s}\` is not in the accepted form. Write it as \`for (int i = 0; i < N; i++) { ... }\` with whole numbers.`);continue}let[,l,u,d,f]=c,p=Number(f)-Number(u)+ +(d===`<=`);p>64&&n.push(`Loop \`${s}\` takes ${p} steps; the cap is 64.`),i*=Math.max(1,p);let m=a+(/^\s*/.exec(r.slice(a))?.[0].length??0),h=r[m]===`{`?w(r,m,`{`,`}`):-1;if(h<0){n.push(`Loop \`${s}\` needs braces around its body.`);continue}let g=r.slice(m,h);RegExp(`(?:\\+\\+|--)\\s*${l}\\b|\\b${l}\\s*(?:\\+\\+|--|<<=|>>=|[-+*/%&|^]?=(?!=))`).test(g)&&n.push(`Loop \`${s}\` changes its counter \`${l}\` inside the body, so its length cannot be counted.`)}return i>4096&&n.push(`The loops multiply to ${i} steps; the budget is ${S}. Loops in helper functions count as nested.`),{ok:n.length===0,errors:n}}h.effects.map(e=>({name:e.name,glsl:e.glsl,params:e.params.map(e=>({label:e.label,min:e.min,max:e.max,value:e.value})),intensity:1,enabled:!1})).concat(m);var D=`That is not a Vibe Curator scene file. Save one from the playground with "Save scene file".`,O=/^data:(image\/(png|jpeg|webp|gif|avif)|video\/(mp4|webm));base64,[A-Za-z0-9+/]+=*$/;function k(e){if(e.length>48e6)return{ok:!1,error:`That scene file is too large to keep. Use a shorter clip or a smaller picture.`};let t;try{t=JSON.parse(e)}catch{return{ok:!1,error:D}}if(typeof t!=`object`||!t||Array.isArray(t))return{ok:!1,error:D};let n=t,r=n.source;if(n.version!==1||typeof r!=`object`||!r)return{ok:!1,error:D};let i=f(n.scene);if(!i.ok)return{ok:!1,error:`The scene in this file has problems: ${i.errors.join(`; `)}`};let a=[...i.scene.generator?E(i.scene.generator.glsl,`scene`).errors:[],...i.scene.effects.flatMap(e=>E(e.glsl).errors)];if(a.length)return{ok:!1,error:`The scene in this file has problems: ${a.join(`; `)}`};let o={ok:!1,error:`The picture inside that scene file is not a kind this page can show.`};return r.kind===`procedural`||r.kind===`generated`?i.scene.source.kind===r.kind?{ok:!0,bundle:{version:1,scene:i.scene,source:{kind:r.kind}}}:o:r.kind!==`image`&&r.kind!==`video`||i.scene.source.kind!==r.kind||typeof r.dataUrl!=`string`||!O.test(r.dataUrl)||!r.dataUrl.startsWith(`data:${r.kind}/`)?o:{ok:!0,bundle:{version:1,scene:i.scene,source:{kind:r.kind,dataUrl:r.dataUrl}}}}var A=`vibe-curator-local`,j=`scene`;function M(e){return new Promise((t,n)=>{let r=indexedDB.open(A,1);r.onupgradeneeded=()=>r.result.createObjectStore(j),r.onsuccess=()=>t(r.result.transaction(j,e).objectStore(j)),r.onerror=()=>n(r.error??Error(`Storage is not available.`))})}function N(e){return new Promise((t,n)=>{e.onsuccess=()=>t(e.result),e.onerror=()=>n(e.error??Error(`Storage failed.`))})}async function P(){let e=await N((await M(`readonly`)).get(`current`));if(typeof e!=`string`)return;let t=k(e);return t.ok?t.bundle:void 0}async function F(e){await N((await M(`readwrite`)).put(JSON.stringify(e),`current`))}async function I(){await N((await M(`readwrite`)).delete(`current`))}export{b as a,E as c,f as d,F as i,i as l,I as n,x as o,P as r,y as s,k as t,p as u};