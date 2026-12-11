var dt=Object.defineProperty;var ht=(t,n,e)=>n in t?dt(t,n,{enumerable:!0,configurable:!0,writable:!0,value:e}):t[n]=e;var Be=(t,n,e)=>ht(t,typeof n!="symbol"?n+"":n,e);(function(){const n=document.createElement("link").relList;if(n&&n.supports&&n.supports("modulepreload"))return;for(const a of document.querySelectorAll('link[rel="modulepreload"]'))o(a);new MutationObserver(a=>{for(const r of a)if(r.type==="childList")for(const s of r.addedNodes)s.tagName==="LINK"&&s.rel==="modulepreload"&&o(s)}).observe(document,{childList:!0,subtree:!0});function e(a){const r={};return a.integrity&&(r.integrity=a.integrity),a.referrerPolicy&&(r.referrerPolicy=a.referrerPolicy),a.crossOrigin==="use-credentials"?r.credentials="include":a.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function o(a){if(a.ep)return;a.ep=!0;const r=e(a);fetch(a.href,r)}})();const Qe=["none","bayer2","bayer4","bayer8","blue-noise","halftone","floyd-steinberg","atkinson"],mt=["mono","ink-paper","greys4","moss4","ember4","dusk8"],pt=/^#[0-9a-fA-F]{6}$/;function ue(t){return typeof t=="object"&&t!==null&&!Array.isArray(t)}function te(t){return typeof t=="string"?JSON.stringify(t):String(t)}function Je(t){const n=[];if(!ue(t))return{ok:!1,errors:["scene must be an object"]};const e=(i,d,h,v)=>{(typeof i!="number"||!Number.isFinite(i)||i<h||i>v)&&n.push(`${d} must be a number from ${h} to ${v} (got ${te(i)})`)},o=(i,d,h,v)=>{(typeof i!="number"||!Number.isInteger(i)||i<h||i>v)&&n.push(`${d} must be a whole number from ${h} to ${v} (got ${te(i)})`)},a=(i,d,h)=>{(typeof i!="string"||!h.includes(i))&&n.push(`${d} must be one of ${h.join(", ")} (got ${te(i)})`)};t.version!==1&&n.push(`version must be 1 (got ${te(t.version)})`);const r=t.source;ue(r)?(a(r.kind,"source.kind",["image","video"]),typeof r.ref!="string"&&n.push(`source.ref must be text (got ${te(r.ref)})`)):n.push("source must be an object");const s=t.motion;ue(s)?(a(s.kind,"motion.kind",["none","drift","flow"]),e(s.amount,"motion.amount",0,.2),e(s.speed,"motion.speed",0,4)):n.push("motion must be an object");const l=t.effects;Array.isArray(l)?(l.length>8&&n.push(`effects can hold at most 8 entries (got ${l.length})`),l.forEach((i,d)=>{const h=`effects[${d}]`;if(!ue(i)){n.push(`${h} must be an object`);return}if(typeof i.name!="string"&&n.push(`${h}.name must be text (got ${te(i.name)})`),typeof i.glsl!="string"&&n.push(`${h}.glsl must be text (got ${te(i.glsl)})`),typeof i.enabled!="boolean"&&n.push(`${h}.enabled must be true or false (got ${te(i.enabled)})`),e(i.intensity,`${h}.intensity`,0,1),!Array.isArray(i.params)){n.push(`${h}.params must be a list`);return}i.params.length>4&&n.push(`${h}.params can hold at most 4 entries (got ${i.params.length})`),i.params.forEach((v,w)=>{const x=`${h}.params[${w}]`;if(!ue(v)){n.push(`${x} must be an object`);return}typeof v.label!="string"&&n.push(`${x}.label must be text (got ${te(v.label)})`);const{min:b,max:R,value:S}=v;typeof b!="number"||typeof R!="number"||typeof S!="number"||!Number.isFinite(b)||!Number.isFinite(R)||!Number.isFinite(S)?n.push(`${x} needs numeric min, max and value`):(b>R||S<b||S>R)&&n.push(`${x}.value must be between its min ${b} and max ${R} (got ${S})`)})})):n.push("effects must be a list");const u=t.dither;ue(u)?(a(u.mode,"dither.mode",Qe),o(u.grid,"dither.grid",16,1024),e(u.strength,"dither.strength",0,1),e(u.animate,"dither.animate",0,1),e(u.cell,"dither.cell",2,32),e(u.angle,"dither.angle",0,180)):n.push("dither must be an object");const f=t.palette;if(!ue(f))n.push("palette must be an object");else if(f.kind==="preset")a(f.name,"palette.name",mt);else if(f.kind==="custom"){const i=f.colors;Array.isArray(i)?((i.length<2||i.length>16)&&n.push(`palette.colors needs 2 to 16 colours (got ${i.length})`),i.forEach((d,h)=>{(typeof d!="string"||!pt.test(d))&&n.push(`palette.colors[${h}] must look like #rrggbb (got ${te(d)})`)})):n.push("palette.colors must be a list")}else f.kind==="auto"?o(f.count,"palette.count",2,16):n.push(`palette.kind must be one of preset, custom, auto (got ${te(f.kind)})`);if(t.tone!==void 0){const i=t.tone;ue(i)?(e(i.brightness,"tone.brightness",-1,1),e(i.contrast,"tone.contrast",-1,1)):n.push("tone must be an object")}return n.length?{ok:!1,errors:n}:{ok:!0,scene:t}}function Ge(t){return{version:1,source:t,motion:{kind:"none",amount:.03,speed:.75},effects:[],dither:{mode:"bayer4",grid:320,strength:1,animate:0,cell:6,angle:45},palette:{kind:"preset",name:"mono"},tone:{brightness:0,contrast:0}}}function Ke(t){const{kind:n,speed:e}=t.motion;if(n==="none"||e<=0)return 4;const o=(n==="flow"?2*Math.PI:4*Math.PI)/e;return Math.min(8,o)}function Le(t){if(!/^#[0-9a-fA-F]{6}$/.test(t))throw new Error(`Not a #rrggbb colour: ${t}`);const n=parseInt(t.slice(1),16);return[n>>16&255,n>>8&255,n&255]}function be(t){return"#"+t.map(n=>Math.max(0,Math.min(255,Math.round(n))).toString(16).padStart(2,"0")).join("")}function oe(t){return t<=.04045?t/12.92:Math.pow((t+.055)/1.055,2.4)}function gt(t,n,e){return vt(oe(t),oe(n),oe(e))}function vt(t,n,e){const o=Math.cbrt(.4122214708*t+.5363325363*n+.0514459929*e),a=Math.cbrt(.2119034982*t+.6806995451*n+.1073969566*e),r=Math.cbrt(.0883024619*t+.2817188376*n+.6299787005*e);return[.2104542553*o+.793617785*a-.0040720468*r,1.9779984951*o-2.428592205*a+.4505937099*r,.0259040371*o+.7827717662*a-.808675766*r]}function ge(t){return gt(t[0]/255,t[1]/255,t[2]/255)}const ye={mono:["#000000","#ffffff"],"ink-paper":["#1b1a17","#f2ead8"],greys4:["#000000","#555555","#aaaaaa","#ffffff"],moss4:["#0f2a1d","#2f5d3a","#7fa650","#d7e8a0"],ember4:["#1a0f1f","#7a1f3d","#e2622b","#ffd9a0"],dusk8:["#0d0b1e","#2a1f4e","#5a2d82","#b0408c","#f26a5b","#f9b26a","#fde9b8","#ffffff"]},bt=16384;function Oe(t,n){const e=ge(t),o=ge(n);return(e[0]-o[0])**2+(e[1]-o[1])**2+(e[2]-o[2])**2}function yt(t,n){const e=t.width*t.height,o=Math.max(1,Math.ceil(e/bt)),a=[];for(let d=0;d<e;d+=o){const h=d*4,v=t.data[h+3]/255;a.push([Math.round(t.data[h]*v),Math.round(t.data[h+1]*v),Math.round(t.data[h+2]*v)])}const r=d=>{let h=0,v=0;for(let w=0;w<3;w++){let x=255,b=0;for(const R of d)R[w]<x&&(x=R[w]),R[w]>b&&(b=R[w]);b-x>h&&(h=b-x,v=w)}return{widest:h,channel:v}},s=a.length?[a]:[];for(;s.length&&s.length<n;){let d=-1,h={widest:0,channel:0};if(s.forEach((b,R)=>{const S=r(b);S.widest>h.widest&&(d=R,h=S)}),d<0)break;const v=s[d],w=h.channel;v.sort((b,R)=>b[w]-R[w]);let x=v.length>>1;for(;x>1&&v[x][w]===v[x-1][w]&&v[x][w]!==v[0][w];)x--;v[x][w]===v[0][w]&&(x=v.findIndex(b=>b[w]!==v[0][w])),s.splice(d,1,v.slice(0,x),v.slice(x))}const l=new Set,u=[];for(const d of s){const h=[0,0,0];for(const x of d)h[0]+=x[0],h[1]+=x[1],h[2]+=x[2];const v=[Math.round(h[0]/d.length),Math.round(h[1]/d.length),Math.round(h[2]/d.length)],w=be(v);l.has(w)||(l.add(w),u.push(v))}const f=[0,0,0],i=[255,255,255];return u.length===0?[f,i]:(u.length===1&&u.push(Oe(u[0],f)>=Oe(u[0],i)?f:i),u)}function we(t,n){return t.kind==="custom"?t.colors.map(Le):t.kind==="auto"?n?yt(n,t.count):ye.mono.map(Le):(ye[t.name]??ye.mono).map(Le)}function wt(t){const n=[...t].sort((e,o)=>ge(e)[0]-ge(o)[0]);return Array.from({length:8},(e,o)=>n[Math.round(o*(n.length-1)/7)])}const xt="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",_e=Uint8Array.from(atob(xt),t=>t.charCodeAt(0));function Ze(t){let n=2,e=[0,2,3,1];for(;n<t;){const o=new Array(n*n*4),a=n*2;for(let r=0;r<n;r++)for(let s=0;s<n;s++){const l=4*e[r*n+s];o[r*a+s]=l,o[r*a+s+n]=l+2,o[(r+n)*a+s]=l+3,o[(r+n)*a+s+n]=l+1}e=o,n=a}return Float32Array.from(e,o=>(o+.5)/(t*t))}function De(t,n){return Math.floor(t*24*n)}function Et(t){let n=Math.PI*t*t;return t>.5&&(n-=4*(t*t*Math.acos(.5/t)-.5*Math.sqrt(t*t-.25))),Math.min(.9999,n)}function et(t){const n=(e,o)=>(e%o+o)%o;return{x:n(7*n(t,64),64),y:n(13*n(t,64),64),cells:.37*n(t,4096)}}function Tt(t,n){const e=et(De(n,t.animate));if(t.mode==="bayer2"||t.mode==="bayer4"||t.mode==="bayer8"){const o=t.mode==="bayer2"?2:t.mode==="bayer4"?4:8,a=Ze(o);return(r,s)=>a[(s+e.y)%o*o+(r+e.x)%o]}if(t.mode==="blue-noise")return(o,a)=>(_e[(a+e.y)%64*64+(o+e.x)%64]+.5)/256;if(t.mode==="halftone"){const o=t.angle*Math.PI/180,a=Math.cos(o),r=Math.sin(o),s=e.cells*t.cell;return(l,u)=>{const f=l+s,i=(f*a+u*r)/t.cell,d=(-f*r+u*a)/t.cell,h=i-Math.floor(i)-.5,v=d-Math.floor(d)-.5;return Et(Math.sqrt(h*h+v*v))}}return()=>.5}const Se=.2126,Pe=.7152,Ae=.0722,kt=t=>t<0?0:t>1?1:t,Me=Float32Array.from({length:256},(t,n)=>oe(n/255));function tt(t,n){const e=t.width*t.height,o=new Float32Array(e*3),a=t.data;for(let i=0;i<e;i++){const d=i*4;if(a[d+3]===255)o[i*3]=Me[a[d]],o[i*3+1]=Me[a[d+1]],o[i*3+2]=Me[a[d+2]];else{const h=a[d+3]/255;o[i*3]=oe(a[d]/255*h),o[i*3+1]=oe(a[d+1]/255*h),o[i*3+2]=oe(a[d+2]/255*h)}}const r=n.length,s=new Float32Array(r*3),l=new Float32Array(r*3),u=new Float32Array(r);n.forEach((i,d)=>{const h=oe(i[0]/255),v=oe(i[1]/255),w=oe(i[2]/255);s.set([h,v,w],d*3),l.set(ge(i),d*3),u[d]=Se*h+Pe*v+Ae*w});const f={width:t.width,height:t.height,data:new Uint8ClampedArray(e*4)};return{n:e,lin:o,count:r,palLin:s,palLab:l,palLum:u,out:f}}function nt(t,n,e){t.data[n*4]=e[0],t.data[n*4+1]=e[1],t.data[n*4+2]=e[2],t.data[n*4+3]=255}const Z={dark:0,light:0,q:0,nearestIsDark:!0};function ot(t,n,e,o){const{palLab:a,palLin:r,palLum:s,count:l}=t;let u=0,f=0;if(l===2&&s[0]!==s[1]){Rt(t,n,e,o);return}const i=Math.cbrt(.4122214708*n+.5363325363*e+.0514459929*o),d=Math.cbrt(.2119034982*n+.6806995451*e+.1073969566*o),h=Math.cbrt(.0883024619*n+.2817188376*e+.6299787005*o),v=.2104542553*i+.793617785*d-.0040720468*h,w=1.9779984951*i-2.428592205*d+.4505937099*h,x=.0259040371*i+.7827717662*d-.808675766*h;let b=1/0;for(let S=0;S<l;S++){const U=v-a[S*3],I=w-a[S*3+1],H=x-a[S*3+2],F=U*U+I*I+H*H;F<b&&(b=F,u=S)}f=u;let R=1/0;for(let S=0;S<l;S++){const U=r[S*3]-r[u*3],I=r[S*3+1]-r[u*3+1],H=r[S*3+2]-r[u*3+2];if(U*U+I*I+H*H===0)continue;const F=v-a[S*3],X=w-a[S*3+1],N=x-a[S*3+2],K=F*F+X*X+N*N;K<R&&(R=K,f=S)}Ue(t,u,f,n,e,o)}function Ue(t,n,e,o,a,r){const{palLin:s,palLum:l}=t,u=l[e]>=l[n],f=u?n:e,i=u?e:n,d=s[f*3],h=s[f*3+1],v=s[f*3+2],w=s[i*3]-d,x=s[i*3+1]-h,b=s[i*3+2]-v,R=Se*w*w+Pe*x*x+Ae*b*b;Z.dark=f,Z.light=i,Z.nearestIsDark=u,Z.q=R>0?kt((Se*(o-d)*w+Pe*(a-h)*x+Ae*(r-v)*b)/R):0}function Rt(t,n,e,o){const{palLab:a}=t,r=Math.cbrt(.4122214708*n+.5363325363*e+.0514459929*o),s=Math.cbrt(.2119034982*n+.6806995451*e+.1073969566*o),l=Math.cbrt(.0883024619*n+.2817188376*e+.6299787005*o),u=.2104542553*r+.793617785*s-.0040720468*l,f=1.9779984951*r-2.428592205*s+.4505937099*l,i=.0259040371*r+.7827717662*s-.808675766*l,d=(u-a[0])**2+(f-a[1])**2+(i-a[2])**2;(u-a[3])**2+(f-a[4])**2+(i-a[5])**2<d?Ue(t,1,0,n,e,o):Ue(t,0,1,n,e,o)}function St(t,n,e,o){const a=tt(t,n),{lin:r,out:s}=a;for(let l=0;l<t.height;l++)for(let u=0;u<t.width;u++){const f=l*t.width+u;ot(a,r[f*3],r[f*3+1],r[f*3+2]);const i=Z.nearestIsDark?Z.q*o:1-(1-Z.q)*o;nt(s,f,n[e(u,l)<i?Z.light:Z.dark])}return s}const Pt={"floyd-steinberg":[1,0,7/16,-1,1,3/16,0,1,5/16,1,1,1/16],atkinson:[1,0,1/8,2,0,1/8,-1,1,1/8,0,1,1/8,1,1,1/8,0,2,1/8]};function At(t,n,e,o){const a=tt(t,n),{lin:r,palLin:s,count:l,out:u,n:f}=a,i=Pt[e],d=new Float32Array(f*3),h=t.width,v=t.height;for(let w=0;w<v;w++)for(let x=0;x<h;x++){const b=w*h+x;ot(a,r[b*3],r[b*3+1],r[b*3+2]);const R=Z.dark*3,S=Z.light*3,U=Z.q,I=s[R]+U*(s[S]-s[R])+d[b*3],H=s[R+1]+U*(s[S+1]-s[R+1])+d[b*3+1],F=s[R+2]+U*(s[S+2]-s[R+2])+d[b*3+2];let X=0,N=1/0;for(let D=0;D<l;D++){const _=I-s[D*3],ee=H-s[D*3+1],V=F-s[D*3+2],ae=Se*_*_+Pe*ee*ee+Ae*V*V;ae<N&&(N=ae,X=D)}nt(u,b,n[X]);const K=(I-s[X*3])*o,C=(H-s[X*3+1])*o,Y=(F-s[X*3+2])*o;for(let D=0;D<i.length;D+=3){const _=x+i[D],ee=w+i[D+1];if(_<0||_>=h||ee>=v)continue;const V=(ee*h+_)*3;d[V]+=K*i[D+2],d[V+1]+=C*i[D+2],d[V+2]+=Y*i[D+2]}}return u}const at=["You write GLSL ES 3.0-syntax fragment-shader effects for an ambient desktop-background renderer.","The user describes an effect in plain language; you return the code.","","You write exactly one function, plus any helpers it needs:","","    vec4 effect(vec2 uv, vec4 src)","","- uv is the texture coordinate, 0..1.","- src is the already-composited scene colour at uv (premultiplied alpha).","- Return the modified colour, also premultiplied.","","You may NOT define main(), declare uniforms, or use preprocessor directives.","The harness supplies all of that and inserts your code into it verbatim.","","The harness already declares these, ready to use:","","    uniform sampler2D uTexture;   // the scene; prefer the src argument","    uniform float uTime;          // seconds since session start, always rising","    uniform vec2  uResolution;    // render size in pixels","    uniform float uEnergy;        // session arc energy, 0..1","    uniform float uIntensity;     // the user's Intensity slider, 0..1","    uniform float uP0, uP1, uP2, uP3;  // your own tunable knobs","    uniform mat4  uPaletteLo/Hi;  // scene colour ramp — use palette(), not these","    uniform vec4  uAudioLo/Hi;    // spectrum — use audio(), not these","","    vec3  palette(int i)   // ramp colour, index 0..7 (dark -> light)","    float audio(int i)     // spectrum band, index 0..7, 0..1","    // audio() currently returns 0; do not depend on it for visible motion.","    float hash11(float), hash21(vec2), noise21(vec2)","","HARD CONSTRAINTS — violating these gets your code rejected before it compiles:","- No while loops and no do loops. GPU hangs take the whole tab down.","- Write every loop exactly as: for (int i = 0; i < N; i++) { ... } with N a whole number, at most 64 steps,","  braces around the body, and the counter never changed inside it. Float loops are not accepted.","- All loop counts in the effect multiplied together must not exceed 4096.","- No uniform declarations, no main(), and no line starting with # of any kind.","","STYLE:","- This runs behind someone working, for hours. Subtle beats spectacular.","  Prefer low-amplitude, slow, non-repeating motion over strobing or fast cycles.","- Explicit intent overrides that ambient default. If the user asks for bold,","  psychedelic, kaleidoscopic, fractal, acid, trippy, or full-screen motion,","  make the transformation clearly visible while still avoiding rapid flashes.","- Drive motion from uTime and scale amplitude by uEnergy so the effect settles","  as the session does.","- Take colour from palette() rather than inventing hex values. That is what","  keeps a generated effect looking like it belongs to the scene it lands on.","- Never fully replace src unless the user explicitly asks for that; an effect","  that erases the scene underneath is almost never what was wanted.","","MAKE IT TUNABLE — this is what turns a one-off generation into a usable tool:","- Multiply your overall effect strength by uIntensity so the global Intensity","  slider works without you doing anything special.","- Expose 2 to 4 of the effect's most expressive qualities as uP0..uP3, and",'  describe each in the params list with a human label ("Drift Speed", "Ripple','  Scale", "Bloom"), a sensible min/max, and a good default in value.',"- Use them in the shader. A declared-but-unused knob is a dead slider.",'- Pick qualities someone would actually want to change. Not "constant 3".',"","Return the function in the glsl field. Put a one-line human description in","notes, and a short kebab-case identifier in name."].join(`
`),Lt=JSON.parse('[{"name":"psychedelic-fractal-vortex","notes":"A bold kaleidoscopic fractal vortex bends the source into rotating color symmetry, with bass expansion, midrange rotation and high-frequency sparkles.","glsl":"mat2 psyRotate(float a) {\\n    float c = cos(a);\\n    float s = sin(a);\\n    return mat2(c, -s, s, c);\\n}\\n\\nvec3 psySpectrum(float h) {\\n    vec3 wheel = 0.54 + 0.46 * cos(6.2831853 * (h + vec3(0.00, 0.67, 0.33)));\\n    vec3 ramp = mix(palette(4), palette(6), 0.5 + 0.5 * sin(h * 6.2831853));\\n    ramp = mix(ramp, palette(7), 0.22 + 0.18 * cos(h * 12.5663706));\\n    return mix(ramp, wheel, 0.58);\\n}\\n\\nvec4 effect(vec2 uv, vec4 src) {\\n    float aspect = uResolution.x / max(uResolution.y, 1.0);\\n    float bass = 0.65 * audio(0) + 0.35 * audio(1);\\n    float mids = 0.55 * audio(3) + 0.45 * audio(4);\\n    float highs = 0.55 * audio(6) + 0.45 * audio(7);\\n    float response = uP3;\\n    float t = uTime * (0.10 + uP1 * 0.28) + mids * response * 0.55;\\n\\n    vec2 p = (uv - 0.5) * vec2(aspect, 1.0);\\n    float radius = length(p);\\n    float symmetry = max(3.0, floor(uP0 + 0.5));\\n    float sector = 6.2831853 / symmetry;\\n    float angle = atan(p.y, p.x) + t;\\n    angle = abs(mod(angle + sector * 0.5, sector) - sector * 0.5);\\n    float pulse = 1.0 + bass * response * 0.16;\\n    vec2 fold = vec2(cos(angle), sin(angle)) * radius * pulse;\\n\\n    vec2 z = fold * (2.25 + 0.22 * sin(t * 0.7));\\n    vec2 constant = vec2(-0.48 + 0.08 * sin(t * 0.31), 0.56 + 0.08 * cos(t * 0.23));\\n    float trap = 10.0;\\n    float escaped = 0.0;\\n    float depth = clamp(uP2, 4.0, 18.0);\\n    for (int i = 0; i < 18; i++) {\\n        if (float(i) < depth && escaped < 0.5) {\\n            z = vec2(z.x * z.x - z.y * z.y, 2.0 * z.x * z.y) + constant;\\n            trap = min(trap, abs(length(z) - 0.72));\\n            if (dot(z, z) > 9.0) escaped = 1.0;\\n        }\\n    }\\n\\n    float filaments = exp(-trap * (18.0 + depth * 0.8));\\n    float tunnel = 0.5 + 0.5 * sin(22.0 * log(radius + 0.055) - t * 5.0 + filaments * 4.0);\\n    float spokes = 0.5 + 0.5 * cos(angle * symmetry * 2.0 + t * 1.7);\\n    float pattern = clamp(filaments * 1.15 + tunnel * 0.32 + spokes * 0.18, 0.0, 1.0);\\n\\n    vec2 warp = vec2(cos(angle), sin(angle)) * (0.025 + 0.035 * pattern);\\n    warp *= uIntensity * (0.55 + 0.45 * uEnergy);\\n    vec2 sampleUv = clamp(uv + warp * psyRotate(t * 0.25), vec2(0.002), vec2(0.998));\\n    float split = (0.0015 + highs * response * 0.006) * uIntensity;\\n    vec3 bent;\\n    bent.r = texture(uTexture, clamp(sampleUv + warp * split * 18.0, vec2(0.002), vec2(0.998))).r;\\n    bent.g = texture(uTexture, sampleUv).g;\\n    bent.b = texture(uTexture, clamp(sampleUv - warp * split * 18.0, vec2(0.002), vec2(0.998))).b;\\n\\n    float hue = fract(radius * 1.85 - t * 0.12 + pattern * 0.48 + mids * 0.18);\\n    vec3 color = psySpectrum(hue);\\n    float sparkle = pow(max(0.0, sin((angle + radius * 9.0) * symmetry + t * 3.0)), 18.0);\\n    sparkle *= highs * response;\\n    vec3 psychedelic = mix(bent, color * (0.52 + pattern * 0.92), 0.35 + pattern * 0.48);\\n    psychedelic += palette(7) * sparkle * 0.75;\\n    psychedelic += color * filaments * (0.20 + bass * response * 0.32);\\n\\n    float vignette = smoothstep(1.05, 0.18, radius);\\n    float strength = clamp(uIntensity * (0.72 + 0.28 * uEnergy), 0.0, 1.0);\\n    vec3 outRgb = mix(src.rgb, psychedelic, strength * (0.58 + 0.34 * vignette));\\n    return vec4(outRgb, src.a);\\n}","params":[{"label":"Kaleidoscope Symmetry","min":3,"max":12,"value":8},{"label":"Rotation Speed","min":0,"max":2,"value":0.62},{"label":"Fractal Depth","min":4,"max":18,"value":13},{"label":"Audio Response","min":0,"max":2,"value":1.35}],"slug":"psychedelic-fractal","prompt":"bold audio-reactive psychedelic fractal tunnel over the image with rotating kaleidoscopic symmetry, liquid radial distortion, rainbow cycling, recursive-looking geometry and glowing trails; bass expands, mids rotate and highs sparkle","provider":"codex","model":"hand-authored-v1"},{"name":"drifting-embers","notes":"Sparse, softly glowing motes rise slowly behind the scene with parallax layers, gentle sway and slow twinkle.","glsl":"vec3 emberLayer(vec2 uv, float aspect, float seed, float dens, float speed, float glowSize, float thresh) {\\n    vec2 st = uv * vec2(aspect, 1.0) * dens;\\n    st.x += sin(uTime * 0.043 + seed * 3.17) * 0.45;\\n    st.y += uTime * speed;\\n    vec2 cell = floor(st);\\n    vec2 f = st - cell;\\n    vec3 acc = vec3(0.0);\\n    for (int j = -1; j <= 1; j++) {\\n        for (int i = -1; i <= 1; i++) {\\n            vec2 g = vec2(float(i), float(j));\\n            vec2 id = cell + g;\\n            float r = hash21(id + vec2(seed * 17.3, seed * 5.1));\\n            if (r < thresh) continue;\\n            vec2 off = vec2(hash21(id + vec2(3.7, 1.9)), hash21(id + vec2(9.1, 5.3)));\\n            off.x += 0.14 * sin(uTime * 0.19 + r * 24.0);\\n            off.y += 0.06 * sin(uTime * 0.11 + r * 11.0);\\n            vec2 d2 = f - g - off;\\n            float d = length(d2);\\n            float sv = max(glowSize * (0.55 + 0.9 * hash21(id + vec2(2.2, 8.8))), 0.002);\\n            float core = exp(-(d * d) / (sv * sv) * 2.6);\\n            float halo = exp(-d / (sv * 3.0));\\n            float tw = 0.62 + 0.38 * sin(uTime * 0.33 + r * 31.0);\\n            vec3 col = mix(palette(5), palette(7), hash21(id + vec2(4.4, 6.6)));\\n            acc += col * (core + halo * 0.30) * tw;\\n        }\\n    }\\n    return acc;\\n}\\n\\nvec4 effect(vec2 uv, vec4 src) {\\n    float aspect = uResolution.x / max(uResolution.y, 1.0);\\n    float dens = max(uP0, 2.0);\\n    float spd = uP1;\\n    float gs = uP2;\\n\\n    vec3 g = vec3(0.0);\\n    g += emberLayer(uv, aspect, 1.0, dens, spd, gs, 0.80) * 1.00;\\n    g += emberLayer(uv, aspect, 2.0, dens * 1.63, spd * 0.62, gs * 0.72, 0.84) * 0.55;\\n    g += emberLayer(uv, aspect, 3.0, dens * 0.71, spd * 1.41, gs * 1.35, 0.88) * 0.35;\\n\\n    // soft vertical fade so motes appear and dissolve rather than pop at edges\\n    float fade = smoothstep(0.0, 0.22, uv.y) * smoothstep(1.0, 0.72, uv.y);\\n    float breath = 0.85 + 0.15 * sin(uTime * 0.07);\\n    float lift = 0.30 + 0.70 * uEnergy;\\n    float snd = 1.0 + 0.25 * audio(1);\\n\\n    g *= uP3 * uIntensity * fade * breath * lift * snd;\\n\\n    // mostly behind the scene, with a faint bleed through solid areas\\n    float behind = 1.0 - src.a * 0.85;\\n    return vec4(src.rgb + g * behind, src.a);\\n}","params":[{"label":"Density","min":3,"max":20,"value":8},{"label":"Drift Speed","min":0,"max":0.3,"value":0.055},{"label":"Glow Size","min":0.02,"max":0.35,"value":0.1},{"label":"Brightness","min":0,"max":1.5,"value":0.6}],"slug":"drifting-motes","prompt":"slow glowing particles drifting upward behind the scene, like embers or dust catching light, sparse and calm","provider":"anthropic","model":"claude-opus-5","elapsedMs":39829,"usage":{"input":1964,"output":3299}},{"name":"submerged-caustics","notes":"Slow layered caustic ripples with gentle refractive lensing and palette-tinted underwater light bands.","glsl":"float causticField(vec2 p, float t){\\n    float v = 0.0;\\n    float amp = 1.0;\\n    float sum = 0.0;\\n    for (int i = 0; i < 4; i++) {\\n        float fi = float(i);\\n        vec2 q = p * (1.0 + fi * 0.75);\\n        q += vec2(sin(t * 0.13 + fi * 1.7), cos(t * 0.11 + fi * 2.3)) * 0.7;\\n        float n = noise21(q + vec2(t * 0.06 * (1.0 + fi * 0.25), -t * 0.045 - fi * 3.1));\\n        v += amp * sin(6.2831853 * (n * 1.4 + t * 0.035 * (1.0 + fi * 0.3) + fi * 0.21));\\n        sum += amp;\\n        amp *= 0.55;\\n    }\\n    return v / max(sum, 0.0001);\\n}\\n\\nvec4 effect(vec2 uv, vec4 src) {\\n    float aspect = uResolution.x / max(uResolution.y, 1.0);\\n    float scale = mix(1.5, 9.0, clamp(uP0, 0.0, 1.0));\\n    float t = uTime * mix(0.15, 1.2, clamp(uP1, 0.0, 1.0));\\n\\n    vec2 p = vec2(uv.x * aspect, uv.y) * scale;\\n\\n    float e = 0.055;\\n    float c  = causticField(p, t);\\n    float cx = causticField(p + vec2(e, 0.0), t);\\n    float cy = causticField(p + vec2(0.0, e), t);\\n\\n    float amp = uIntensity * (0.35 + 0.65 * uEnergy);\\n\\n    // gentle lensing along the caustic gradient\\n    vec2 grad = vec2(cx - c, cy - c) / e;\\n    float lens = uP2 * 0.006 * amp;\\n    vec2 off = grad * lens;\\n    off += vec2(sin(t * 0.21 + uv.y * 3.1), cos(t * 0.17 + uv.x * 2.7)) * lens * 0.35;\\n\\n    vec2 uv2 = clamp(uv + off, vec2(0.001), vec2(0.999));\\n    vec4 bent = texture(uTexture, uv2);\\n\\n    // slight chromatic spread for a watery feel\\n    float ca = lens * 0.5;\\n    bent.r = texture(uTexture, clamp(uv + off * (1.0 + ca * 40.0), vec2(0.001), vec2(0.999))).r;\\n    bent.b = texture(uTexture, clamp(uv + off * (1.0 - ca * 40.0), vec2(0.001), vec2(0.999))).b;\\n\\n    vec4 col = mix(src, bent, clamp(uIntensity, 0.0, 1.0));\\n\\n    // caustic light bands: ridged, sharpened\\n    float ridge = 1.0 - abs(c);\\n    ridge = pow(clamp(ridge, 0.0, 1.0), mix(2.0, 9.0, clamp(uP3, 0.0, 1.0)));\\n\\n    float band = ridge * (0.55 + 0.45 * audio(2));\\n    vec3 lightCol = mix(palette(5), palette(7), 0.55 + 0.45 * ridge);\\n    vec3 shade = palette(2);\\n\\n    float glow = band * amp * 0.55;\\n    float dip = (1.0 - ridge) * amp * 0.05;\\n\\n    vec3 rgb = col.rgb + lightCol * glow * col.a + lightCol * glow * 0.25;\\n    rgb = mix(rgb, shade * col.a, dip);\\n\\n    return vec4(rgb, col.a);\\n}","params":[{"label":"Ripple Scale","min":0,"max":1,"value":0.42},{"label":"Drift Speed","min":0,"max":1,"value":0.3},{"label":"Lens Strength","min":0,"max":2,"value":0.8},{"label":"Caustic Sharpness","min":0,"max":1,"value":0.55}],"slug":"underwater-light","prompt":"make the background look like light refracting underwater: slow caustic ripples playing across everything, gentle lensing","provider":"anthropic","model":"claude-opus-5","elapsedMs":24181,"usage":{"input":1963,"output":2036}},{"name":"crt-phosphor-drift","notes":"Emulates an old CRT: slow rolling scanlines with a drifting bright band, radial chromatic fringing, soft phosphor bloom and a gentle vignette.","glsl":"vec3 tapRGB(vec2 p){ return texture(uTexture, clamp(p, vec2(0.0), vec2(1.0))).rgb; }\\n\\nvec3 phosphorGlow(vec2 uv, float rad){\\n    vec3 g = vec3(0.0);\\n    for(int i = 0; i < 12; i++){\\n        float a = float(i) * 0.5235988;\\n        float ring = (i < 6) ? 1.0 : 2.0;\\n        g += tapRGB(uv + vec2(cos(a), sin(a)) * rad * ring);\\n    }\\n    return g / 12.0;\\n}\\n\\nvec4 effect(vec2 uv, vec4 src){\\n    vec2 c = uv - 0.5;\\n    float r2 = dot(c, c);\\n    float amp = uIntensity * (0.35 + 0.65 * uEnergy);\\n\\n    // --- chromatic aberration, strongest toward the edges ---\\n    float ab = uP2 * 0.006 * (0.15 + r2 * 3.0) * uIntensity;\\n    vec3 col;\\n    col.r = tapRGB(uv + c * ab).r;\\n    col.g = src.g;\\n    col.b = tapRGB(uv - c * ab).b;\\n\\n    // --- soft phosphor bloom, tinted by the light end of the ramp ---\\n    float rad = 0.0015 + uP3 * 0.006;\\n    vec3 g = phosphorGlow(uv, rad);\\n    float lum = dot(g, vec3(0.299, 0.587, 0.114));\\n    vec3 tint = mix(palette(5), palette(7), 0.5 + 0.5 * lum);\\n    col += g * tint * uP3 * 0.55 * (0.6 + 0.4 * uEnergy) * uIntensity;\\n\\n    // --- rolling scanlines ---\\n    float lines = uResolution.y * 0.28;\\n    float roll = uTime * uP1 * 0.035;\\n    float scan = sin((uv.y - roll) * lines * 6.2831853);\\n    float depth = uP0 * 0.5 * amp;\\n    col *= 1.0 - depth * (0.5 + 0.5 * scan);\\n\\n    // --- slow drifting retrace band ---\\n    float bandPos = fract(uv.y * 0.5 - uTime * uP1 * 0.012);\\n    float band = exp(-pow((bandPos - 0.5) * 7.0, 2.0));\\n    col += palette(4) * band * 0.05 * amp;\\n    col *= 1.0 + band * 0.06 * amp;\\n\\n    // --- gentle vignette toward the darkest ramp step ---\\n    float vig = smoothstep(0.95, 0.18, r2 * 1.9);\\n    col = mix(palette(0) * src.a, col, mix(1.0, vig, 0.75 * uIntensity));\\n\\n    // faint interference shimmer, settles as energy drops\\n    float sh = (noise21(vec2(uv.y * 180.0, uTime * 1.7)) - 0.5) * 0.02 * amp;\\n    col += sh * src.a;\\n\\n    vec4 outc = vec4(col, src.a);\\n    return mix(src, outc, uIntensity);\\n}","params":[{"label":"Scanline Depth","min":0,"max":1,"value":0.35},{"label":"Roll Speed","min":0,"max":3,"value":0.8},{"label":"Edge Aberration","min":0,"max":2,"value":0.7},{"label":"Phosphor Glow","min":0,"max":1.5,"value":0.45}],"slug":"crt-phosphor","prompt":"old CRT monitor: rolling scanlines, slight chromatic aberration at the edges, soft phosphor glow and a gentle vignette","provider":"anthropic","model":"claude-opus-5","elapsedMs":27070,"usage":{"input":1976,"output":2159}},{"name":"high-window-lightshaft","notes":"A soft diagonal sun shaft with slowly turning dust motes drifting inside it, added over the scene without hiding it.","glsl":"float shaftFall(float t){\\n    return smoothstep(0.85, -0.75, t);\\n}\\n\\nvec4 effect(vec2 uv, vec4 src){\\n    float asp = uResolution.x / max(uResolution.y, 1.0);\\n    vec2 p = (uv - 0.5) * vec2(asp, 1.0);\\n\\n    // shaft orientation: falls downward, tilted by uP0 degrees\\n    float a = radians(uP0);\\n    vec2 dir = vec2(sin(a), -cos(a));\\n    vec2 nrm = vec2(cos(a), sin(a));\\n\\n    // very slow non-repeating sway of the beam\\n    float sway = sin(uTime * 0.033) * 0.055 + sin(uTime * 0.0187 + 1.7) * 0.032;\\n    float d = dot(p, nrm) + sway * (0.35 + 0.9 * uEnergy);\\n\\n    float w = max(uP1, 0.02);\\n    float core = exp(-(d * d) / (w * w));\\n    float halo = exp(-(d * d) / (w * w * 7.0)) * 0.45;\\n\\n    float t = dot(p, dir);\\n    float fall = shaftFall(t);\\n\\n    // gentle internal banding, barely visible\\n    float band = 1.0 + 0.10 * sin(d * 9.0 + uTime * 0.11) * fall;\\n\\n    float shaft = (core + halo) * fall * band;\\n    shaft *= 1.0 + 0.18 * audio(1) * uEnergy;\\n\\n    // drifting dust motes, only lit where the shaft is\\n    float dust = 0.0;\\n    for(int i = 0; i < 3; i++){\\n        float fi = float(i);\\n        float sc = 26.0 + fi * 17.0;\\n        vec2 drift = vec2(0.014 + 0.006 * fi, -0.007 - 0.004 * fi) * uTime * max(uP3, 0.0);\\n        vec2 q = (p + drift) * sc + fi * 13.7;\\n        vec2 cell = floor(q);\\n        vec2 f = fract(q) - 0.5;\\n        float r1 = hash21(cell + fi * 31.0);\\n        float r2 = hash21(cell + fi * 17.0 + 5.3);\\n        vec2 c = (vec2(r1, r2) - 0.5) * 0.72;\\n        float dd = length(f - c);\\n        float breath = 0.55 + 0.45 * sin(uTime * (0.25 + r1 * 0.45) + r2 * 6.2831);\\n        float m = smoothstep(0.17, 0.0, dd) * step(0.74, r1) * breath;\\n        dust += m * (1.0 - fi * 0.26);\\n    }\\n    dust *= max(uP2, 0.0);\\n\\n    vec3 glow = palette(5) * shaft * 0.26\\n              + palette(6) * shaft * 0.22\\n              + palette(7) * shaft * shaft * 0.20;\\n    glow += palette(7) * dust * shaft * 1.15;\\n\\n    float amp = uIntensity * (0.35 + 0.65 * uEnergy);\\n    return vec4(src.rgb + glow * amp, src.a);\\n}","params":[{"label":"Shaft Angle","min":-70,"max":70,"value":32},{"label":"Shaft Width","min":0.03,"max":0.5,"value":0.14},{"label":"Dust Amount","min":0,"max":1.5,"value":0.6},{"label":"Dust Drift","min":0,"max":2,"value":0.6}],"slug":"volumetric-shaft","prompt":"a soft shaft of light falling diagonally across the scene with slow dust turning inside it, like sun through a high window","provider":"anthropic","model":"claude-opus-5","elapsedMs":36520,"usage":{"input":1966,"output":3094}},{"name":"aurora-veil-curtains","notes":"Soft vertical aurora curtains breathe slowly across the upper part of the scene, tinted from the palette and added as gentle light.","glsl":"float auroraFbm(vec2 p){\\n    float s = 0.0;\\n    float a = 0.5;\\n    for (int i = 0; i < 4; i++) {\\n        s += a * noise21(p);\\n        p = p * 2.03 + vec2(1.7, -0.9);\\n        a *= 0.5;\\n    }\\n    return s;\\n}\\n\\nvec4 effect(vec2 uv, vec4 src) {\\n    float density = uP0;\\n    float speed   = uP1;\\n    float height  = uP2;\\n    float glowAmt = uP3;\\n\\n    float t = uTime * speed;\\n\\n    // slow lateral sway of the whole veil\\n    float sway = sin(t * 0.031 + uv.y * 1.4) * 0.12\\n               + sin(t * 0.017 - uv.y * 2.7) * 0.06;\\n\\n    // y strongly compressed -> features elongate into vertical curtains\\n    vec2 q = vec2(uv.x * density + sway, uv.y * 0.30 - t * 0.012);\\n    float n1 = auroraFbm(q);\\n    float n2 = auroraFbm(q * 1.83 + vec2(4.2, t * 0.019));\\n\\n    float curtain = max(n1 * 0.75 + n2 * 0.45 - 0.34, 0.0);\\n    curtain = pow(curtain, 1.7) * 2.2;\\n\\n    // fine filaments inside the curtains\\n    float fil = auroraFbm(vec2(uv.x * density * 3.1 + sway * 2.0, uv.y * 0.9 - t * 0.02));\\n    curtain *= 0.72 + 0.55 * fil;\\n\\n    // vertical placement: fade in from the horizon line, soften near the top\\n    float base = 1.0 - clamp(height, 0.05, 1.0);\\n    float mask = smoothstep(base, base + 0.28, uv.y);\\n    mask *= 1.0 - 0.45 * smoothstep(0.80, 1.0, uv.y);\\n\\n    // slow, non-repeating breath\\n    float breath = 0.62\\n                 + 0.24 * sin(uTime * 0.061)\\n                 + 0.14 * sin(uTime * 0.023 + 1.9);\\n\\n    float band = 0.85 + 0.30 * audio(1) + 0.18 * audio(4);\\n\\n    float g = curtain * mask * breath * band;\\n    g *= glowAmt * uIntensity * (0.30 + 0.70 * uEnergy);\\n    g = clamp(g, 0.0, 1.0);\\n\\n    // palette-derived cool veil colour, brighter in the dense cores\\n    vec3 col = mix(palette(3), palette(5), smoothstep(0.0, 0.55, curtain));\\n    col = mix(col, palette(7), smoothstep(0.60, 1.30, curtain) * 0.55);\\n    col = mix(col, palette(4), 0.25 * (1.0 - uv.y));\\n\\n    vec3 outRgb = src.rgb + col * g * 0.85;\\n    float outA = min(1.0, src.a + g * 0.5);\\n    return vec4(outRgb, outA);\\n}","params":[{"label":"Curtain Scale","min":1,"max":12,"value":4.5},{"label":"Drift Speed","min":0,"max":2.5,"value":0.8},{"label":"Veil Height","min":0.2,"max":1,"value":0.55},{"label":"Glow","min":0,"max":1.5,"value":0.6}],"slug":"aurora-veil","prompt":"a faint aurora veil breathing slowly across the upper half of the scene, soft vertical curtains, never harsh","provider":"anthropic","model":"claude-opus-5","elapsedMs":33285,"usage":{"input":1967,"output":2673}},{"name":"rain-streaked-glass","notes":"Droplets and slow-running trails on a pane of glass, refracting the scene through soft defocus with palette-tinted highlights.","glsl":"float dropsLayer(vec2 p, float t, float scale, float seed, float trailAmt){\\n    vec2 q = vec2(p.x*scale, p.y*scale*0.6);\\n    float col = floor(q.x);\\n    float cr = hash11(col*7.31 + seed*3.7);\\n    float yy = q.y + t*(0.35 + 0.85*cr);\\n    float row = floor(yy);\\n    float h = 0.0;\\n    for(int k=0;k<2;k++){\\n        float rw = row - float(k);\\n        float rr = hash21(vec2(col*1.7 + seed, rw*2.3));\\n        float rx = col + 0.5 + (rr - 0.5)*0.5;\\n        float ry = rw + 0.5 + (hash11(rr*31.7 + seed) - 0.5)*0.5;\\n        vec2 d = vec2(q.x - rx, yy - ry);\\n        float rad = 0.13 + 0.18*rr;\\n        float drop = smoothstep(rad, rad*0.2, length(d*vec2(1.0,1.3)));\\n        float wob = 0.03*sin(d.y*9.0 + rr*22.0 + t*1.1);\\n        float tw = 0.03 + 0.045*rr;\\n        float trail = smoothstep(tw, 0.0, abs(d.x + wob));\\n        trail *= smoothstep(1.15, 0.04, d.y) * step(0.0, d.y);\\n        trail *= 0.55 + 0.45*sin(d.y*14.0 - rr*11.0);\\n        h = max(h, max(drop, trail*trailAmt));\\n    }\\n    return h;\\n}\\n\\nfloat glassHeight(vec2 p, float t, float dens, float trailAmt){\\n    float h = dropsLayer(p, t, 7.0*dens, 0.0, trailAmt);\\n    h = max(h, dropsLayer(p, t*1.27, 11.0*dens, 4.7, trailAmt)*0.8);\\n    h = max(h, dropsLayer(p, t*0.81, 17.0*dens, 9.1, trailAmt)*0.55);\\n    return h;\\n}\\n\\nvec4 effect(vec2 uv, vec4 src){\\n    float amp = uIntensity*(0.35 + 0.65*uEnergy);\\n    float ar  = uResolution.x/max(uResolution.y, 1.0);\\n    vec2  p   = vec2(uv.x*ar, uv.y);\\n    float t   = uTime*uP0;\\n    float dens = max(uP1, 0.2);\\n\\n    float px = 1.4/max(uResolution.y, 1.0);\\n    float h  = glassHeight(p, t, dens, 0.8);\\n    float hx = glassHeight(p + vec2(px,0.0), t, dens, 0.8) - glassHeight(p - vec2(px,0.0), t, dens, 0.8);\\n    float hy = glassHeight(p + vec2(0.0,px), t, dens, 0.8) - glassHeight(p - vec2(0.0,px), t, dens, 0.8);\\n    vec2  g  = clamp(vec2(hx,hy)/(2.0*px), -60.0, 60.0);\\n\\n    // soft defocus between the droplets\\n    float br = uP3*0.011*(1.0 - 0.65*h);\\n    vec4 blur = vec4(0.0);\\n    for(int i=0;i<8;i++){\\n        float fi = float(i);\\n        float a  = fi*2.3999 + uTime*0.04;\\n        float r  = br*sqrt((fi + 0.5)/8.0);\\n        vec2 o   = vec2(cos(a)/ar, sin(a))*r;\\n        blur += texture(uTexture, clamp(uv + o, 0.002, 0.998));\\n    }\\n    blur /= 8.0;\\n\\n    vec4 base = mix(src, blur, clamp(uIntensity, 0.0, 1.0)*0.9);\\n\\n    // refraction through each bead\\n    vec2 ro = -g*uP2*0.0055*amp;\\n    ro.x /= ar;\\n    vec4 refr = texture(uTexture, clamp(uv + ro, 0.002, 0.998));\\n\\n    float m   = smoothstep(0.06, 0.45, h);\\n    float rim = clamp(length(g)*0.012, 0.0, 1.0)*smoothstep(0.04, 0.5, h);\\n\\n    vec4 col = mix(base, refr*1.04, clamp(m*amp, 0.0, 1.0));\\n    col.rgb += palette(7)*rim*0.09*amp;\\n    col.rgb += palette(6)*h*0.025*amp;\\n    col.rgb = mix(col.rgb, col.rgb*0.95 + palette(1)*0.05, uIntensity*0.45);\\n    col.a = src.a;\\n    return col;\\n}","params":[{"label":"Rain Speed","min":0,"max":0.5,"value":0.12},{"label":"Droplet Density","min":0.4,"max":2.5,"value":1.15},{"label":"Refraction","min":0,"max":2,"value":1},{"label":"Defocus","min":0,"max":2,"value":0.8}],"slug":"rain-on-glass","prompt":"looking through a rain-streaked window: droplets refracting the scene, slow trails running down, soft defocus between them","provider":"anthropic","model":"claude-opus-5","elapsedMs":74126,"usage":{"input":1966,"output":6449}}]'),Mt={effects:Lt},rt=`
#version 300 es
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
}
`.trim(),Ct=`
void main() {
  vec4 src = texture(uTexture, vUv);
  outColor = effect(vUv, src);
}
`.trim(),Dt=rt.split(`
`).length+1;function Ut(t){return`${rt}

${t.trim()}

${Ct}
`}const He=64,ze=4096;function It(t){return t.replace(/\\\r?\n/g,"").replace(/\/\*[\s\S]*?\*\//g," ").replace(/\/\/[^\n]*/g," ")}function je(t,n,e,o){let a=0;for(let r=n;r<t.length;r++)if(t[r]===e)a++;else if(t[r]===o&&--a===0)return r+1;return-1}const Ft=/^\s*int\s+([A-Za-z_]\w*)\s*=\s*(-?\d+)\s*;\s*\1\s*(<=?)\s*(-?\d+)\s*;\s*(?:\1\s*\+\+|\+\+\s*\1)\s*$/;function Nt(t){var r;const n=[],e=It(t);/vec4\s+effect\s*\(/.test(e)||n.push("Must define `vec4 effect(vec2 uv, vec4 src)`."),(/\bwhile\b/.test(e)||/\bdo\b/.test(e))&&n.push("`while` and `do` loops are not allowed: they can hang the GPU. Use `for (int i = 0; i < N; i++) { ... }`."),/\bvoid\s+main\s*\(/.test(e)&&n.push("Do not define main(): the harness provides it."),e.includes("#")&&n.push("Preprocessor directives (any line with #) are not allowed."),/\buniform\b/.test(e)&&n.push("Do not declare uniforms: use the ones the harness provides.");let o=1;const a=/\bfor\b/g;for(let s=a.exec(e);s;s=a.exec(e)){const l=e.indexOf("(",s.index),u=l>=0&&/^\s*$/.test(e.slice(s.index+3,l))?je(e,l,"(",")"):-1;if(u<0){n.push("A `for` loop has no readable header.");continue}const f=e.slice(l+1,u-1),i=`for (${f.trim()})`,d=Ft.exec(f);if(!d){n.push(`Loop \`${i}\` is not in the accepted form. Write it as \`for (int i = 0; i < N; i++) { ... }\` with whole numbers.`);continue}const[,h,v,w,x]=d,b=Number(x)-Number(v)+(w==="<="?1:0);b>He&&n.push(`Loop \`${i}\` takes ${b} steps; the cap is ${He}.`),o*=Math.max(1,b);const R=u+(((r=/^\s*/.exec(e.slice(u)))==null?void 0:r[0].length)??0),S=e[R]==="{"?je(e,R,"{","}"):-1;if(S<0){n.push(`Loop \`${i}\` needs braces around its body.`);continue}const U=e.slice(R,S);new RegExp(`(?:\\+\\+|--)\\s*${h}\\b|\\b${h}\\s*(?:\\+\\+|--|<<=|>>=|[-+*/%&|^]?=(?!=))`).test(U)&&n.push(`Loop \`${i}\` changes its counter \`${h}\` inside the body, so its length cannot be counted.`)}return o>ze&&n.push(`The loops multiply to ${o} steps; the budget is ${ze}. Loops in helper functions count as nested.`),{ok:n.length===0,errors:n}}const Ie=Mt.effects.map(t=>({name:t.name,glsl:t.glsl,params:t.params.map(n=>({label:n.label,min:n.min,max:n.max,value:n.value})),intensity:1,enabled:!1})),Gt={brightness:0,contrast:0};function it(t){return{slope:Math.pow(2,t.contrast*1.5),gamma:Math.pow(2,-t.brightness*3)}}function st(t){return!t||t.brightness===0&&t.contrast===0}function qe(t,n){if(st(n))return t;const{slope:e,gamma:o}=it(n),a=Math.pow(Math.min(1,Math.max(0,t)),o);return Math.min(1,Math.max(0,(a-.5)*e+.5))}function Bt(t,n){const e=n??Gt,o=Float32Array.from({length:256},(r,s)=>qe(s/255,e)*255),a=new Uint8ClampedArray(t.data.length);for(let r=0;r<t.data.length;r+=4){const s=t.data[r+3];for(let l=0;l<3;l++)a[r+l]=Math.round(s===255?o[t.data[r+l]]:qe(t.data[r+l]/255*(s/255),e)*255);a[r+3]=255}return{width:t.width,height:t.height,data:a}}function Fe(t,n,e){const o=t.createShader(n);if(!o)return{shader:null,log:"Could not create a shader (the graphics context may be lost)."};if(t.shaderSource(o,e),t.compileShader(o),!t.getShaderParameter(o,t.COMPILE_STATUS)){const a=t.getShaderInfoLog(o)??"Unknown compile error.";return t.deleteShader(o),{shader:null,log:a}}return{shader:o,log:""}}function Ot(t,n){const{shader:e,log:o}=Fe(t,t.FRAGMENT_SHADER,n);return e&&t.deleteShader(e),{ok:e!==null,log:o}}function Ee(t,n,e){const o=Fe(t,t.VERTEX_SHADER,n);if(!o.shader)throw new Error(`Vertex shader failed: ${o.log}`);const a=Fe(t,t.FRAGMENT_SHADER,e);if(!a.shader)throw t.deleteShader(o.shader),new Error(`Fragment shader failed: ${a.log}`);const r=t.createProgram();if(t.attachShader(r,o.shader),t.attachShader(r,a.shader),t.bindAttribLocation(r,0,"aPos"),t.linkProgram(r),t.deleteShader(o.shader),t.deleteShader(a.shader),!t.getProgramParameter(r,t.LINK_STATUS)){const u=t.getProgramInfoLog(r)??"Unknown link error.";throw t.deleteProgram(r),new Error(`Program failed to link: ${u}`)}const s={},l=t.getProgramParameter(r,t.ACTIVE_UNIFORMS);for(let u=0;u<l;u++){const f=t.getActiveUniform(r,u);if(!f)continue;const i=f.name.replace(/\[0\]$/,""),d=t.getUniformLocation(r,f.name);d&&(s[i]=d)}return{program:r,uniforms:s}}const Te=`#version 300 es
in vec2 aPos;
out vec2 vUv;
uniform float uFlipY;
void main() {
  vUv = aPos * 0.5 + 0.5;
  if (uFlipY > 0.5) vUv.y = 1.0 - vUv.y;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`,Ht=`#version 300 es
precision highp float;
in vec2 vUv;
out vec4 outColor;
uniform sampler2D uTexture;
uniform vec2 uCover;     // portion of the source visible on each axis
uniform int uMotion;     // 0 none, 1 drift, 2 flow
uniform float uAmount;
uniform float uSpeed;
uniform float uTime;
uniform int uToneOn;
uniform float uToneSlope;
uniform float uToneGamma;
void main() {
  vec2 p = vUv - 0.5;
  if (uMotion != 0) {
    // Zoom in by enough that the largest movement never shows an edge.
    p /= 1.0 + uAmount * 2.0;
    if (uMotion == 1) {
      p += vec2(sin(uTime * uSpeed) * uAmount, cos(uTime * uSpeed * 0.5) * uAmount * 0.55) / (1.0 + uAmount * 2.0);
    } else {
      p.x += sin(vUv.y * 18.85 + uTime * uSpeed) * uAmount * 0.5 / (1.0 + uAmount * 2.0);
    }
  }
  vec4 c = texture(uTexture, p * uCover + 0.5);
  vec3 rgb = c.rgb * c.a;
  // Mirrors tone.ts. Skipped entirely when neutral so untouched pictures stay bit-exact.
  if (uToneOn == 1) rgb = clamp((pow(clamp(rgb, 0.0, 1.0), vec3(uToneGamma)) - 0.5) * uToneSlope + 0.5, 0.0, 1.0);
  outColor = vec4(rgb, 1.0);
}
`,zt=`#version 300 es
precision highp float;
precision highp int;
in vec2 vUv;
out vec4 outColor;
uniform sampler2D uTexture;
uniform highp sampler2D uPattern;
uniform int uMode;          // 0 copy, 1 nearest colour, 2 pattern texture, 3 halftone
uniform int uPatSize;
uniform float uPatLevels;
uniform ivec2 uShift;       // tile shift of the animated pattern
uniform float uShiftCells;  // sideways halftone shift, in cells
uniform float uStrength;
uniform float uCell;
uniform vec2 uRot;          // cos, sin of the halftone angle
uniform vec3 uPal[16];
uniform vec3 uPalLin[16];
uniform vec3 uPalLab[16];
uniform int uPalCount;

vec3 toLinear(vec3 c) {
  return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(vec3(0.04045), c));
}
vec3 toOklab(vec3 lin) {
  float l = pow(0.4122214708 * lin.r + 0.5363325363 * lin.g + 0.0514459929 * lin.b, 1.0 / 3.0);
  float m = pow(0.2119034982 * lin.r + 0.6806995451 * lin.g + 0.1073969566 * lin.b, 1.0 / 3.0);
  float s = pow(0.0883024619 * lin.r + 0.2817188376 * lin.g + 0.6299787005 * lin.b, 1.0 / 3.0);
  return vec3(
    0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s);
}

float thresholdAt(ivec2 p) {
  if (uMode == 2) {
    ivec2 q = ivec2((p.x + uShift.x) % uPatSize, (p.y + uShift.y) % uPatSize);
    float rank = floor(texelFetch(uPattern, q, 0).r * 255.0 + 0.5);
    return (rank + 0.5) / uPatLevels;
  }
  if (uMode == 3) {
    float px = float(p.x) + uShiftCells * uCell;
    float py = float(p.y);
    vec2 r = vec2(px * uRot.x + py * uRot.y, -px * uRot.y + py * uRot.x) / uCell;
    vec2 f = r - floor(r) - 0.5;
    float d = length(f);
    float area = 3.14159265358979 * d * d;
    if (d > 0.5) area -= 4.0 * (d * d * acos(0.5 / d) - 0.5 * sqrt(d * d - 0.25));
    return min(0.9999, area);
  }
  return 0.5;
}

void main() {
  vec3 c = texture(uTexture, vUv).rgb;
  if (uMode == 0) { outColor = vec4(c, 1.0); return; }

  vec3 lin = toLinear(c);
  vec3 lab = toOklab(lin);
  // Closest colour, then the closest one that is actually a different colour.
  int i1 = 0;
  float d1 = 1e9;
  for (int i = 0; i < 16; i++) {
    if (i >= uPalCount) break;
    vec3 e = lab - uPalLab[i];
    float d = dot(e, e);
    if (d < d1) { d1 = d; i1 = i; }
  }
  int i2 = i1;
  float d2 = 1e9;
  for (int i = 0; i < 16; i++) {
    if (i >= uPalCount) break;
    vec3 away = uPalLin[i] - uPalLin[i1];
    if (dot(away, away) == 0.0) continue;
    vec3 e = lab - uPalLab[i];
    float d = dot(e, e);
    if (d < d2) { d2 = d; i2 = i; }
  }
  // Order the pair dark to light so dots keep one polarity across the tonal range.
  const vec3 W = vec3(0.2126, 0.7152, 0.0722);
  bool nearestIsDark = dot(W, uPalLin[i2]) >= dot(W, uPalLin[i1]);
  int dark = nearestIsDark ? i1 : i2;
  int light = nearestIsDark ? i2 : i1;
  vec3 a = uPalLin[dark];
  vec3 edge = uPalLin[light] - a;
  float len2 = dot(W * edge, edge);
  float q = len2 > 0.0 ? clamp(dot(W * (lin - a), edge) / len2, 0.0, 1.0) : 0.0;
  float qEff = nearestIsDark ? q * uStrength : 1.0 - (1.0 - q) * uStrength;
  float t = uMode == 1 ? 0.5 : thresholdAt(ivec2(gl_FragCoord.xy));
  outColor = vec4(t < qEff ? uPal[light] : uPal[dark], 1.0);
}
`,jt=`#version 300 es
precision highp float;
in vec2 vUv;
out vec4 outColor;
uniform sampler2D uTexture;
void main() {
  outColor = vec4(texture(uTexture, vUv).rgb, 1.0);
}
`,lt={"webgl2-unavailable":"This browser does not support WebGL2, which Vibe Curator needs to render.","context-lost":"The graphics context was lost. Rendering resumes when the browser restores it."};class qt extends Error{constructor(e){super(lt[e]);Be(this,"code");this.name="EngineError",this.code=e}}const Xe=4096;function Xt(t,n,e){const o=Math.max(1,Math.min(t,n));return{width:o,height:Math.max(1,Math.round(o*e/n))}}function Vt(t,n,e){const o=Math.max(t,n);if(o<=e)return{width:t,height:n};const a=e/o;return{width:Math.max(1,Math.round(t*a)),height:Math.max(1,Math.round(n*a))}}function Wt(t){return Math.max(1,Math.ceil(1600/t))}function Yt(t){return .5+.25*Math.sin(t*.0524)}function Ve(t){return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?{width:t.videoWidth,height:t.videoHeight}:typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement?{width:t.naturalWidth,height:t.naturalHeight}:{width:t.width,height:t.height}}function ke(t,n){const e=document.createElement("canvas");return e.width=t,e.height=n,e}function $t(t){return t.replace(/(ERROR|WARNING): (\d+):(\d+)/g,(n,e,o,a)=>`${e}: ${o}:${Math.max(1,Number(a)-Dt)}`)}function ut(t){const n=t.getContext("webgl2",{alpha:!1,antialias:!1,premultipliedAlpha:!1});if(!n)throw new qt("webgl2-unavailable");const e=n;let o=Ge({kind:"image",ref:""}),a=we(o.palette),r=null,s=!1,l=!1,u={width:1,height:1},f=!1,i=!1,d=null,h=0,v=0,w=null,x=null,b,R,S,U,I,H,F,X,N=null,K=null,C=null,Y=Xe;function D(p){const g=e.createTexture();return e.bindTexture(e.TEXTURE_2D,g),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,p),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,p),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),g}function _(p,g,T){const c=D(T);e.texImage2D(e.TEXTURE_2D,0,e.RGBA8,p,g,0,e.RGBA,e.UNSIGNED_BYTE,null);const E=e.createFramebuffer();return e.bindFramebuffer(e.FRAMEBUFFER,E),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,c,0),e.bindFramebuffer(e.FRAMEBUFFER,null),{texture:c,framebuffer:E,width:p,height:g}}function ee(p){p&&(e.deleteTexture(p.texture),e.deleteFramebuffer(p.framebuffer))}function V(p,g,T){const c=D(e.NEAREST);return e.pixelStorei(e.UNPACK_ALIGNMENT,1),e.texImage2D(e.TEXTURE_2D,0,e.R8,g,g,0,e.RED,e.UNSIGNED_BYTE,p),e.pixelStorei(e.UNPACK_ALIGNMENT,4),{texture:c,size:g,levels:T}}function ae(){Y=Math.min(Xe,e.getParameter(e.MAX_TEXTURE_SIZE)),b=e.createVertexArray(),e.bindVertexArray(b);const p=e.createBuffer();e.bindBuffer(e.ARRAY_BUFFER,p),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),e.STATIC_DRAW),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,2,e.FLOAT,!1,0,0),R=Ee(e,Te,Ht),S=Ee(e,Te,zt),U=Ee(e,Te,jt),X=new Map,I=D(e.LINEAR),H=D(e.NEAREST);const g=T=>Uint8Array.from(Ze(T),c=>Math.round(c*T*T-.5));F={bayer2:V(g(2),2,4),bayer4:V(g(4),4,16),bayer8:V(g(8),8,64),"blue-noise":V(_e,64,256)},N=K=C=null,l=!1,i=!1,w=null}function xe(){const p=t.width,g=t.height;(!N||N.width!==p||N.height!==g)&&(ee(N),ee(K),N=_(p,g,e.LINEAR),K=_(p,g,e.LINEAR));const T=Xt(o.dither.grid,p,g);(!C||C.width!==T.width||C.height!==T.height)&&(ee(C),C=_(T.width,T.height,e.NEAREST),d=null)}function m(){if(!r)return!1;const p=Ve(r);if(!p.width||!p.height)return!1;const g=Vt(p.width,p.height,Y);let T=r;if(g.width!==p.width||g.height!==p.height){const c=ke(g.width,g.height);c.getContext("2d").drawImage(r,0,0,g.width,g.height),T=c}return e.bindTexture(e.TEXTURE_2D,I),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,T),u=g,l=!0,!0}function y(p){if(!r)return;const g=Ve(r);if(!g.width||!g.height)return;const T=Math.min(p,g.width),c=Math.max(1,Math.round(T*g.height/g.width)),E=ke(T,c).getContext("2d",{willReadFrequently:!0});return E.drawImage(r,0,0,T,c),{width:T,height:c,data:E.getImageData(0,0,T,c).data}}function A(){if(o.palette.kind!=="auto"){a=we(o.palette),x=null;return}const p=o.tone??{brightness:0,contrast:0},g=`${h}:${o.palette.count}:${p.brightness}:${p.contrast}`;if(g===x)return;const T=y(128),c=T&&Bt(T,o.tone);a=we(o.palette,c),x=c?g:null,v++}function G(p){const g=X.get(p);if(g)return{program:g,log:""};const T=Nt(p);if(!T.ok)return{log:T.errors.join(`
`)};const c=Ut(p),E=Ot(e,c);if(!E.ok)return{log:$t(E.log)};try{const k=Ee(e,Te,c);return X.set(p,k),{program:k,log:""}}catch(k){return{log:k instanceof Error?k.message:String(k)}}}function z(p,g,T){e.bindFramebuffer(e.FRAMEBUFFER,p?p.framebuffer:null),e.viewport(0,0,g,T),e.drawArrays(e.TRIANGLES,0,3)}function O(p,g){e.useProgram(p.program),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,g);const T=p.uniforms;T.uTexture&&e.uniform1i(T.uTexture,0),T.uFlipY&&e.uniform1f(T.uFlipY,0)}function j(p,g,T,c,E){var q;O(g,T.texture);const k=g.uniforms;k.uTime&&e.uniform1f(k.uTime,E),k.uResolution&&e.uniform2f(k.uResolution,c.width,c.height),k.uEnergy&&e.uniform1f(k.uEnergy,Yt(E)),k.uIntensity&&e.uniform1f(k.uIntensity,p.intensity);for(let L=0;L<4;L++){const $=k[`uP${L}`];$&&e.uniform1f($,((q=p.params[L])==null?void 0:q.value)??0)}const B=wt(a),M=L=>{const $=new Float32Array(16);return L.forEach((Q,le)=>$.set([Q[0]/255,Q[1]/255,Q[2]/255,1],le*4)),$};k.uPaletteLo&&e.uniformMatrix4fv(k.uPaletteLo,!1,M(B.slice(0,4))),k.uPaletteHi&&e.uniformMatrix4fv(k.uPaletteHi,!1,M(B.slice(4,8))),k.uAudioLo&&e.uniform4f(k.uAudioLo,0,0,0,0),k.uAudioHi&&e.uniform4f(k.uAudioHi,0,0,0,0),z(c,c.width,c.height)}function re(p,g){const T=o.dither,c=S.uniforms,E=T.mode==="floyd-steinberg"||T.mode==="atkinson",k=F[T.mode];O(S,p.texture),e.generateMipmap(e.TEXTURE_2D),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR),e.activeTexture(e.TEXTURE1),e.bindTexture(e.TEXTURE_2D,(k??F.bayer2).texture),e.activeTexture(e.TEXTURE0),e.uniform1i(c.uPattern,1),e.uniform1i(c.uMode,E?0:T.mode==="none"?1:T.mode==="halftone"?3:2),e.uniform1i(c.uPatSize,(k==null?void 0:k.size)??2),e.uniform1f(c.uPatLevels,(k==null?void 0:k.levels)??4);const B=et(De(g,T.animate));e.uniform2i(c.uShift,B.x,B.y),e.uniform1f(c.uShiftCells,B.cells),e.uniform1f(c.uStrength,T.strength),e.uniform1f(c.uCell,T.cell);const M=T.angle*Math.PI/180;e.uniform2f(c.uRot,Math.cos(M),Math.sin(M));const q=L=>{const $=new Float32Array(48);return L.forEach((Q,le)=>$.set(Q,le*3)),$};if(e.uniform3fv(c.uPal,q(a.map(L=>[L[0]/255,L[1]/255,L[2]/255]))),e.uniform3fv(c.uPalLin,q(a.map(L=>L.map($=>oe($/255))))),e.uniform3fv(c.uPalLab,q(a.map(L=>ge(L)))),e.uniform1i(c.uPalCount,a.length),z(C,C.width,C.height),e.bindTexture(e.TEXTURE_2D,p.texture),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),E){const L=fe(C);d=At(L,a,T.mode,T.strength),e.bindTexture(e.TEXTURE_2D,H),e.texImage2D(e.TEXTURE_2D,0,e.RGBA8,d.width,d.height,0,e.RGBA,e.UNSIGNED_BYTE,d.data)}else d=null}function fe(p){const g=new Uint8ClampedArray(p.width*p.height*4);return e.bindFramebuffer(e.FRAMEBUFFER,p.framebuffer),e.readPixels(0,0,p.width,p.height,e.RGBA,e.UNSIGNED_BYTE,g),e.bindFramebuffer(e.FRAMEBUFFER,null),{width:p.width,height:p.height,data:g}}function ie(p){if(f||!t.width||!t.height||(s||!l)&&!m()&&!l)return!1;o.palette.kind==="auto"&&x===null&&A();const g=o.dither,T=g.mode!=="none"&&g.mode!=="floyd-steinberg"&&g.mode!=="atkinson",E=s||o.motion.kind!=="none"||o.effects.some(Q=>Q.enabled)?null:`${v}|${h}|${t.width}x${t.height}|${T?De(p,g.animate):0}`;if(E!==null&&E===w&&i)return!1;w=E,xe(),e.bindVertexArray(b),e.disable(e.BLEND),O(R,I);const k=R.uniforms,B=t.width/t.height,M=u.width/u.height;e.uniform2f(k.uCover,M>B?B/M:1,M>B?1:M/B),e.uniform1i(k.uMotion,o.motion.kind==="drift"?1:o.motion.kind==="flow"?2:0),e.uniform1f(k.uAmount,o.motion.amount),e.uniform1f(k.uSpeed,o.motion.speed),e.uniform1f(k.uTime,p);const q=!st(o.tone);if(e.uniform1i(k.uToneOn,q?1:0),q){const{slope:Q,gamma:le}=it(o.tone);e.uniform1f(k.uToneSlope,Q),e.uniform1f(k.uToneGamma,le)}z(N,N.width,N.height);let L=N,$=K;for(const Q of o.effects){if(!Q.enabled)continue;const{program:le}=G(Q.glsl);le&&(j(Q,le,L,$,p),[L,$]=[$,L])}return re(L,p),O(U,d?H:C.texture),e.uniform1f(U.uniforms.uFlipY,1),z(null,t.width,t.height),i=!0,!0}const se=p=>{p.preventDefault(),f=!0},ve=()=>{f=!1,ae()};return t.addEventListener("webglcontextlost",se),t.addEventListener("webglcontextrestored",ve),ae(),{setSource(p){r=p,s=typeof HTMLVideoElement<"u"&&p instanceof HTMLVideoElement,l=!1,h++,f||m(),A()},setScene(p){const g=Je(p);if(!g.ok)return g;if(!f){const T=[];if(g.scene.effects.forEach((c,E)=>{if(!c.enabled)return;const{program:k,log:B}=G(c.glsl);k||T.push(`effects[${E}]: ${B}`)}),T.length)return{ok:!1,errors:T}}return o=structuredClone(g.scene),v++,A(),{ok:!0}},checkEffect(p){if(f)return{ok:!1,log:lt["context-lost"]};const{program:g,log:T}=G(p);return{ok:!!g,log:T}},render:ie,readGrid(){return!i||!C||f?{width:1,height:1,data:new Uint8ClampedArray(4)}:d?{width:d.width,height:d.height,data:new Uint8ClampedArray(d.data)}:fe(C)},palette:()=>a.map(p=>[...p]),scene:()=>structuredClone(o),toPNG(p){const g=this.readGrid(),T=Math.max(1,Math.floor(p??Wt(g.width))),c=ke(g.width,g.height);c.getContext("2d").putImageData(new ImageData(new Uint8ClampedArray(g.data),g.width,g.height),0,0);const E=ke(g.width*T,g.height*T),k=E.getContext("2d");return k.imageSmoothingEnabled=!1,k.drawImage(c,0,0,E.width,E.height),new Promise((B,M)=>{E.toBlob(q=>q?B(q):M(new Error("The browser could not encode the PNG.")),"image/png")})},resize(p,g){t.width=Math.max(1,Math.round(p)),t.height=Math.max(1,Math.round(g))},dispose(){var p;t.removeEventListener("webglcontextlost",se),t.removeEventListener("webglcontextrestored",ve),(p=e.getExtension("WEBGL_lose_context"))==null||p.loseContext()}}}const W=256,J=144;function Re(t){const n=document.createElement("canvas");return n.width=W,n.height=J,t(n.getContext("2d",{willReadFrequently:!0})),n}function Qt(){return Re(t=>{const n=t.createImageData(W,J);for(let e=0;e<J;e++)for(let o=0;o<W;o++){const a=o,r=e/(J-1);n.data.set([Math.round(a*(1-.3*r)),Math.round(a*.7),Math.round(a*(.7+.3*r)),255],(e*W+o)*4)}t.putImageData(n,0,0)})}function Jt(t){return{width:W,height:J,data:t.getContext("2d").getImageData(0,0,W,J).data}}function de(t,n){const e=Ge({kind:"image",ref:"selftest"});return e.dither={...e.dither,mode:t,grid:W,cell:6,angle:30},e.palette={kind:"preset",name:n},e}async function Kt(){const t=[],n=document.createElement("canvas");n.width=W,n.height=J;const e=ut(n),o=(l,u)=>{try{t.push({name:l,...u()})}catch(f){t.push({name:l,ok:!1,detail:`threw: ${f instanceof Error?f.message:String(f)}`})}},a=Qt(),r=Jt(a);e.setSource(a);for(const l of["bayer2","bayer4","bayer8","blue-noise","halftone"])for(const u of["mono","dusk8"])o(`${l} / ${u}: GPU matches reference`,()=>{const f=de(l,u),i=e.setScene(f);if(!i.ok)return{ok:!1,detail:i.errors.join("; ")};e.render(0);const d=e.readGrid(),h=St(r,we(f.palette),Tt(f.dither,0),f.dither.strength);if(d.width!==W||d.height!==J)return{ok:!1,detail:`grid was ${d.width}x${d.height}`};let v=0;for(let x=0;x<W*J;x++)(d.data[x*4]!==h.data[x*4]||d.data[x*4+1]!==h.data[x*4+1]||d.data[x*4+2]!==h.data[x*4+2])&&v++;const w=v/(W*J)*100;return{ok:w<=1,detail:`${v} of ${W*J} pixels differ (${w.toFixed(2)}%)`}});for(const l of Ie)o(`built-in effect compiles: ${l.name}`,()=>{const u=e.checkEffect(l.glsl);return{ok:u.ok,detail:u.ok?"ok":u.log}});for(const l of["floyd-steinberg","atkinson"])o(`${l} / dusk8: only palette colours`,()=>{const u=de(l,"dusk8"),f=e.setScene(u);if(!f.ok)return{ok:!1,detail:f.errors.join("; ")};e.render(0);const i=e.readGrid(),d=new Set(we(u.palette).map(be)),h=new Set;for(let w=0;w<i.width*i.height;w++)h.add(be([i.data[w*4],i.data[w*4+1],i.data[w*4+2]]));const v=[...h].filter(w=>!d.has(w));return{ok:v.length===0&&h.size>2,detail:v.length?`stray colours: ${v.slice(0,4).join(", ")}`:`${h.size} palette colours used`}});o("transparent source renders as the darkest colour",()=>{e.setSource(Re(()=>{}));const l=de("bayer4","dusk8");e.setScene(l),e.render(0);const u=e.readGrid(),f=new Set;for(let i=0;i<u.width*u.height;i++)f.add(be([u.data[i*4],u.data[i*4+1],u.data[i*4+2]]));return{ok:f.size===1&&f.has("#0d0b1e"),detail:[...f].slice(0,4).join(", ")}}),o("broken effect is refused with a log",()=>{const l="vec4 effect(vec2 uv, vec4 src){ return nope; }",u=e.checkEffect(l),f=de("bayer4","mono");f.effects=[{name:"broken",glsl:l,params:[],intensity:1,enabled:!0}];const i=e.setScene(f);return{ok:!u.ok&&u.log.length>0&&!i.ok&&i.errors[0].startsWith("effects[0]:"),detail:u.log.trim().split(`
`)[0]||"no log"}});const s=()=>{const l=e.readGrid(),u=new Set;for(let f=0;f<l.width*l.height;f++)u.add(be([l.data[f*4],l.data[f*4+1],l.data[f*4+2]]));return u};return o("own colours: a logo on a transparent background keeps its black backdrop",()=>{e.setSource(Re(f=>{f.fillStyle="#101040",f.fillRect(64,36,128,72)}));const l=de("bayer4","mono");l.palette={kind:"auto",count:2},e.setScene(l),e.render(0);const u=s();return{ok:u.has("#000000")&&u.has("#101040"),detail:[...u].join(", ")}}),o("own colours are picked once per source, not on every scene change",()=>{const l=Re(h=>{h.fillStyle="#204080",h.fillRect(0,0,W,J),h.fillStyle="#e0e0e0",h.fillRect(0,0,W/2,J)});e.setSource(l);const u=de("bayer4","mono");u.palette={kind:"auto",count:2},e.setScene(u),e.render(0);const f=[...s()].sort().join(","),i=l.getContext("2d");i.fillStyle="#ff0000",i.fillRect(0,0,W,J),u.dither.strength=.9,e.setScene(u),u.dither.strength=1,e.setScene(u),e.render(0);const d=[...s()].sort().join(",");return{ok:f===d&&!d.includes("#ff0000"),detail:`${f} -> ${d}`}}),o("a still scene is drawn once, then skipped until something changes",()=>{e.setSource(a);const l=de("atkinson","mono");e.setScene(l);const u=e.render(0),f=e.render(1);l.dither.grid=128,e.setScene(l);const i=e.render(2);l.dither.mode="bayer4",l.dither.animate=1,e.setScene(l);const d=[e.render(3),e.render(3.5)];return{ok:u===!0&&f===!1&&i===!0&&d.every(h=>h===!0),detail:`${u}, ${f}, ${i}, ${d.join(", ")}`}}),e.dispose(),t}function ct(t,n){if(typeof n!="object"||n===null||Array.isArray(n))return structuredClone(n);const e=typeof t=="object"&&t!==null&&!Array.isArray(t)?t:{},o=n,a="kind"in o&&o.kind!==e.kind?{}:{...e};for(const[r,s]of Object.entries(n))s===null?delete a[r]:a[r]=ct(a[r],s);return a}function _t(t,n,e){const o=new Map;n.forEach((u,f)=>{const i=u[0]<<16|u[1]<<8|u[2];o.has(i)||o.set(i,f)});const{width:a,height:r,data:s}=t,l=new Uint8Array(a*e*r*e);for(let u=0;u<r;u++){const f=u*e*a*e;for(let i=0;i<a;i++){const d=(u*a+i)*4,h=o.get(s[d]<<16|s[d+1]<<8|s[d+2])??0;l.fill(h,f+i*e,f+(i+1)*e)}for(let i=1;i<e;i++)l.copyWithin(f+i*a*e,f,f+a*e)}return l}function Zt(t,n,e){const o=1<<n,a=o+1;let r=n+1,s=a+1,l=new Map,u=0,f=0;const i=[],d=()=>{i.length&&(e.push(i.length,...i),i.length=0)},h=w=>{for(u|=w<<f,f+=r;f>=8;)i.push(u&255),i.length===255&&d(),u>>>=8,f-=8};h(o);let v=t[0];for(let w=1;w<t.length;w++){const x=t[w],b=v<<8|x,R=l.get(b);if(R!==void 0){v=R;continue}h(v),s===4096?(h(o),s=a+1,r=n+1,l=new Map):(s>=1<<r&&r++,l.set(b,s++)),v=x}h(v),h(a),f>0&&i.push(u&255),d(),e.push(0)}function en(t,n,e,o,a){const r=Math.max(1,Math.ceil(Math.log2(Math.max(2,o.length)))),s=[],l=u=>s.push(u&255,u>>8&255);s.push(...[..."GIF89a"].map(u=>u.charCodeAt(0))),l(n),l(e),s.push(128|r-1<<4|r-1,0,0);for(let u=0;u<1<<r;u++)s.push(...o[u]??[0,0,0]);s.push(33,255,11,...[..."NETSCAPE2.0"].map(u=>u.charCodeAt(0)),3,1,0,0,0);for(const u of t){s.push(33,249,4,0),l(a),s.push(0,0),s.push(44),l(0),l(0),l(n),l(e),s.push(0);const f=Math.max(2,r);s.push(f),Zt(u,f,s)}return s.push(59),Uint8Array.from(s)}function ft(t,n,e){const o=t.readGrid(),a=Math.min(60,Math.max(1,n.fps??e)),r=Math.min(20,Math.max(.1,n.seconds??Ke(t.scene()))),s=Math.max(1,Math.floor(n.scale??Math.ceil(640/o.width)));return{fps:a,seconds:r,scale:s,frames:Math.max(1,Math.round(r*a))}}function tn(t,n={}){t.render(0);const{fps:e,scale:o,frames:a}=ft(t,n,12),r=t.palette(),s=[];let l={width:1,height:1};for(let f=0;f<a;f++){t.render(f/e);const i=t.readGrid();l={width:i.width*o,height:i.height*o},s.push(_t(i,r,o))}const u=en(s,l.width,l.height,r,Math.max(2,Math.round(100/e)));return new Blob([u.buffer],{type:"image/gif"})}async function nn(t,n={}){var x;if(typeof MediaRecorder>"u")throw new Error("This browser cannot record video.");t.render(0);const{fps:e,scale:o,frames:a}=ft(t,n,30),r=t.readGrid(),s=document.createElement("canvas");s.width=r.width,s.height=r.height;const l=document.createElement("canvas");l.width=r.width*o,l.height=r.height*o;const u=l.getContext("2d");u.imageSmoothingEnabled=!1;const f=["video/webm;codecs=vp9","video/webm","video/mp4"].find(b=>MediaRecorder.isTypeSupported(b));if(!f)throw new Error("This browser has no video format it can record.");const i=l.captureStream(0),d=i.getVideoTracks()[0],h=new MediaRecorder(i,{mimeType:f,videoBitsPerSecond:12e6}),v=[];h.ondataavailable=b=>{b.data.size&&v.push(b.data)};const w=new Promise(b=>{h.onstop=()=>b()});h.start();for(let b=0;b<a;b++){t.render(b/e);const R=t.readGrid();s.getContext("2d").putImageData(new ImageData(new Uint8ClampedArray(R.data),R.width,R.height),0,0),u.drawImage(s,0,0,l.width,l.height),(x=d.requestFrame)==null||x.call(d),await new Promise(S=>setTimeout(S,1e3/e))}return h.stop(),await w,d.stop(),new Blob(v,{type:f.split(";")[0]})}function on(t,n){const e=JSON.stringify(t).replace(/</g,"\\u003c"),o=n.replace(/<\/script/gi,"<\\/script");return["<!doctype html>",'<html lang="en"><head><meta charset="utf-8">','<meta name="viewport" content="width=device-width, initial-scale=1">',"<title>Vibe Curator scene</title>","<style>html,body{margin:0;height:100%;background:#000;overflow:hidden}#vibe{position:fixed;inset:0}canvas{display:block;image-rendering:pixelated}</style>",'</head><body><div id="vibe"></div>',`<script type="application/json" id="vibe-bundle">${e}<\/script>`,`<script>${o}<\/script>`,'<script>VibePlayer.start(document.getElementById("vibe"), JSON.parse(document.getElementById("vibe-bundle").textContent));<\/script>',"</body></html>"].join(`
`)}async function We(t){const n=new Uint8Array(await t.arrayBuffer());let e="";for(let o=0;o<n.length;o+=32768)e+=String.fromCharCode(...n.subarray(o,o+32768));return btoa(e)}async function an(t,n,e){switch(n.type){case"load":{const o=await fetch(String(n.fileUrl),{headers:{"X-Vibe-Token":e}});if(!o.ok)throw new Error(`The local server could not hand over the file (${o.status}).`);return t.loadBlob(await o.blob(),n.kind,String(n.name),n.look,String(n.ref??n.name))}case"open_bundle":return t.openBundle(n.bundle);case"get_scene":return t.getScene();case"set_scene":return t.setScene(n.scene);case"patch":return t.patchScene(n.patch);case"add_effect":return t.addEffect(n.effect);case"describe":return t.describe();case"screenshot":{const o=await t.screenshot();return{mime:o.type,base64:await We(o)}}case"export":{const o=await t.exportAs(String(n.format),n.options);return{mime:o.type,base64:await We(o)}}default:throw new Error(`Unknown command: ${n.type}`)}}const rn=t=>new Promise(n=>setTimeout(n,t));function sn(t,n,e){const o={"X-Vibe-Token":t,"Content-Type":"application/json"};window.addEventListener("hashchange",()=>location.reload()),(async()=>{for(;;){let r=null;try{const l=await fetch("/agent/next",{method:"POST",headers:o});if(l.status===403){e("This tab belongs to an earlier run of your agent. Use the new tab it opened.");return}e("Connected to your agent"),l.status===200&&(r=await l.json())}catch{e("Waiting for your agent to come back…"),await rn(2e3);continue}if(!r)continue;let s;try{s={id:r.id,ok:!0,data:await an(n,r,t)}}catch(l){s={id:r.id,ok:!1,error:l instanceof Error?l.message:String(l)}}try{await fetch("/agent/result",{method:"POST",headers:o,body:JSON.stringify(s)})}catch{}}})()}const ln=`"use strict";(()=>{var et=["none","bayer2","bayer4","bayer8","blue-noise","halftone","floyd-steinberg","atkinson"],tt=["mono","ink-paper","greys4","moss4","ember4","dusk8"],nt=/^#[0-9a-fA-F]{6}$/;function V(t){return typeof t=="object"&&t!==null&&!Array.isArray(t)}function z(t){return typeof t=="string"?JSON.stringify(t):String(t)}function ke(t){let n=[];if(!V(t))return{ok:!1,errors:["scene must be an object"]};let e=(a,s,f,h)=>{(typeof a!="number"||!Number.isFinite(a)||a<f||a>h)&&n.push(\`\${s} must be a number from \${f} to \${h} (got \${z(a)})\`)},r=(a,s,f,h)=>{(typeof a!="number"||!Number.isInteger(a)||a<f||a>h)&&n.push(\`\${s} must be a whole number from \${f} to \${h} (got \${z(a)})\`)},o=(a,s,f)=>{(typeof a!="string"||!f.includes(a))&&n.push(\`\${s} must be one of \${f.join(", ")} (got \${z(a)})\`)};t.version!==1&&n.push(\`version must be 1 (got \${z(t.version)})\`);let i=t.source;V(i)?(o(i.kind,"source.kind",["image","video"]),typeof i.ref!="string"&&n.push(\`source.ref must be text (got \${z(i.ref)})\`)):n.push("source must be an object");let c=t.motion;V(c)?(o(c.kind,"motion.kind",["none","drift","flow"]),e(c.amount,"motion.amount",0,.2),e(c.speed,"motion.speed",0,4)):n.push("motion must be an object");let p=t.effects;Array.isArray(p)?(p.length>8&&n.push(\`effects can hold at most 8 entries (got \${p.length})\`),p.forEach((a,s)=>{let f=\`effects[\${s}]\`;if(!V(a)){n.push(\`\${f} must be an object\`);return}if(typeof a.name!="string"&&n.push(\`\${f}.name must be text (got \${z(a.name)})\`),typeof a.glsl!="string"&&n.push(\`\${f}.glsl must be text (got \${z(a.glsl)})\`),typeof a.enabled!="boolean"&&n.push(\`\${f}.enabled must be true or false (got \${z(a.enabled)})\`),e(a.intensity,\`\${f}.intensity\`,0,1),!Array.isArray(a.params)){n.push(\`\${f}.params must be a list\`);return}a.params.length>4&&n.push(\`\${f}.params can hold at most 4 entries (got \${a.params.length})\`),a.params.forEach((h,v)=>{let y=\`\${f}.params[\${v}]\`;if(!V(h)){n.push(\`\${y} must be an object\`);return}typeof h.label!="string"&&n.push(\`\${y}.label must be text (got \${z(h.label)})\`);let{min:w,max:E,value:T}=h;typeof w!="number"||typeof E!="number"||typeof T!="number"||!Number.isFinite(w)||!Number.isFinite(E)||!Number.isFinite(T)?n.push(\`\${y} needs numeric min, max and value\`):(w>E||T<w||T>E)&&n.push(\`\${y}.value must be between its min \${w} and max \${E} (got \${T})\`)})})):n.push("effects must be a list");let m=t.dither;V(m)?(o(m.mode,"dither.mode",et),r(m.grid,"dither.grid",16,1024),e(m.strength,"dither.strength",0,1),e(m.animate,"dither.animate",0,1),e(m.cell,"dither.cell",2,32),e(m.angle,"dither.angle",0,180)):n.push("dither must be an object");let g=t.palette;if(!V(g))n.push("palette must be an object");else if(g.kind==="preset")o(g.name,"palette.name",tt);else if(g.kind==="custom"){let a=g.colors;Array.isArray(a)?((a.length<2||a.length>16)&&n.push(\`palette.colors needs 2 to 16 colours (got \${a.length})\`),a.forEach((s,f)=>{(typeof s!="string"||!nt.test(s))&&n.push(\`palette.colors[\${f}] must look like #rrggbb (got \${z(s)})\`)})):n.push("palette.colors must be a list")}else g.kind==="auto"?r(g.count,"palette.count",2,16):n.push(\`palette.kind must be one of preset, custom, auto (got \${z(g.kind)})\`);if(t.tone!==void 0){let a=t.tone;V(a)?(e(a.brightness,"tone.brightness",-1,1),e(a.contrast,"tone.contrast",-1,1)):n.push("tone must be an object")}return n.length?{ok:!1,errors:n}:{ok:!0,scene:t}}function ce(t){return{version:1,source:t,motion:{kind:"none",amount:.03,speed:.75},effects:[],dither:{mode:"bayer4",grid:320,strength:1,animate:0,cell:6,angle:45},palette:{kind:"preset",name:"mono"},tone:{brightness:0,contrast:0}}}function ne(t){if(!/^#[0-9a-fA-F]{6}$/.test(t))throw new Error(\`Not a #rrggbb colour: \${t}\`);let n=parseInt(t.slice(1),16);return[n>>16&255,n>>8&255,n&255]}function fe(t){return"#"+t.map(n=>Math.max(0,Math.min(255,Math.round(n))).toString(16).padStart(2,"0")).join("")}function I(t){return t<=.04045?t/12.92:Math.pow((t+.055)/1.055,2.4)}function rt(t,n,e){return ot(I(t),I(n),I(e))}function ot(t,n,e){let r=Math.cbrt(.4122214708*t+.5363325363*n+.0514459929*e),o=Math.cbrt(.2119034982*t+.6806995451*n+.1073969566*e),i=Math.cbrt(.0883024619*t+.2817188376*n+.6299787005*e);return[.2104542553*r+.793617785*o-.0040720468*i,1.9779984951*r-2.428592205*o+.4505937099*i,.0259040371*r+.7827717662*o-.808675766*i]}function X(t){return rt(t[0]/255,t[1]/255,t[2]/255)}var de={mono:["#000000","#ffffff"],"ink-paper":["#1b1a17","#f2ead8"],greys4:["#000000","#555555","#aaaaaa","#ffffff"],moss4:["#0f2a1d","#2f5d3a","#7fa650","#d7e8a0"],ember4:["#1a0f1f","#7a1f3d","#e2622b","#ffd9a0"],dusk8:["#0d0b1e","#2a1f4e","#5a2d82","#b0408c","#f26a5b","#f9b26a","#fde9b8","#ffffff"]},at=16384;function Se(t,n){let e=X(t),r=X(n);return(e[0]-r[0])**2+(e[1]-r[1])**2+(e[2]-r[2])**2}function it(t,n){let e=t.width*t.height,r=Math.max(1,Math.ceil(e/at)),o=[];for(let s=0;s<e;s+=r){let f=s*4,h=t.data[f+3]/255;o.push([Math.round(t.data[f]*h),Math.round(t.data[f+1]*h),Math.round(t.data[f+2]*h)])}let i=s=>{let f=0,h=0;for(let v=0;v<3;v++){let y=255,w=0;for(let E of s)E[v]<y&&(y=E[v]),E[v]>w&&(w=E[v]);w-y>f&&(f=w-y,h=v)}return{widest:f,channel:h}},c=o.length?[o]:[];for(;c.length&&c.length<n;){let s=-1,f={widest:0,channel:0};if(c.forEach((w,E)=>{let T=i(w);T.widest>f.widest&&(s=E,f=T)}),s<0)break;let h=c[s],v=f.channel;h.sort((w,E)=>w[v]-E[v]);let y=h.length>>1;for(;y>1&&h[y][v]===h[y-1][v]&&h[y][v]!==h[0][v];)y--;h[y][v]===h[0][v]&&(y=h.findIndex(w=>w[v]!==h[0][v])),c.splice(s,1,h.slice(0,y),h.slice(y))}let p=new Set,m=[];for(let s of c){let f=[0,0,0];for(let y of s)f[0]+=y[0],f[1]+=y[1],f[2]+=y[2];let h=[Math.round(f[0]/s.length),Math.round(f[1]/s.length),Math.round(f[2]/s.length)],v=fe(h);p.has(v)||(p.add(v),m.push(h))}let g=[0,0,0],a=[255,255,255];return m.length===0?[g,a]:(m.length===1&&m.push(Se(m[0],g)>=Se(m[0],a)?g:a),m)}function Q(t,n){return t.kind==="custom"?t.colors.map(ne):t.kind==="auto"?n?it(n,t.count):de.mono.map(ne):(de[t.name]??de.mono).map(ne)}function Pe(t){let n=[...t].sort((e,r)=>X(e)[0]-X(r)[0]);return Array.from({length:8},(e,r)=>n[Math.round(r*(n.length-1)/7)])}var st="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",re=Uint8Array.from(atob(st),t=>t.charCodeAt(0));function Ae(t){let n=2,e=[0,2,3,1];for(;n<t;){let r=new Array(n*n*4),o=n*2;for(let i=0;i<n;i++)for(let c=0;c<n;c++){let p=4*e[i*n+c];r[i*o+c]=p,r[i*o+c+n]=p+2,r[(i+n)*o+c]=p+3,r[(i+n)*o+c+n]=p+1}e=r,n=o}return Float32Array.from(e,r=>(r+.5)/(t*t))}function me(t,n){return Math.floor(t*24*n)}function Me(t){let n=(e,r)=>(e%r+r)%r;return{x:n(7*n(t,64),64),y:n(13*n(t,64),64),cells:.37*n(t,4096)}}var oe=.2126,ae=.7152,ie=.0722,lt=t=>t<0?0:t>1?1:t,he=Float32Array.from({length:256},(t,n)=>I(n/255));function ut(t,n){let e=t.width*t.height,r=new Float32Array(e*3),o=t.data;for(let a=0;a<e;a++){let s=a*4;if(o[s+3]===255)r[a*3]=he[o[s]],r[a*3+1]=he[o[s+1]],r[a*3+2]=he[o[s+2]];else{let f=o[s+3]/255;r[a*3]=I(o[s]/255*f),r[a*3+1]=I(o[s+1]/255*f),r[a*3+2]=I(o[s+2]/255*f)}}let i=n.length,c=new Float32Array(i*3),p=new Float32Array(i*3),m=new Float32Array(i);n.forEach((a,s)=>{let f=I(a[0]/255),h=I(a[1]/255),v=I(a[2]/255);c.set([f,h,v],s*3),p.set(X(a),s*3),m[s]=oe*f+ae*h+ie*v});let g={width:t.width,height:t.height,data:new Uint8ClampedArray(e*4)};return{n:e,lin:r,count:i,palLin:c,palLab:p,palLum:m,out:g}}function ct(t,n,e){t.data[n*4]=e[0],t.data[n*4+1]=e[1],t.data[n*4+2]=e[2],t.data[n*4+3]=255}var _={dark:0,light:0,q:0,nearestIsDark:!0};function ft(t,n,e,r){let{palLab:o,palLin:i,palLum:c,count:p}=t,m=0,g=0;if(p===2&&c[0]!==c[1]){dt(t,n,e,r);return}let a=Math.cbrt(.4122214708*n+.5363325363*e+.0514459929*r),s=Math.cbrt(.2119034982*n+.6806995451*e+.1073969566*r),f=Math.cbrt(.0883024619*n+.2817188376*e+.6299787005*r),h=.2104542553*a+.793617785*s-.0040720468*f,v=1.9779984951*a-2.428592205*s+.4505937099*f,y=.0259040371*a+.7827717662*s-.808675766*f,w=1/0;for(let T=0;T<p;T++){let G=h-o[T*3],D=v-o[T*3+1],B=y-o[T*3+2],C=G*G+D*D+B*B;C<w&&(w=C,m=T)}g=m;let E=1/0;for(let T=0;T<p;T++){let G=i[T*3]-i[m*3],D=i[T*3+1]-i[m*3+1],B=i[T*3+2]-i[m*3+2];if(G*G+D*D+B*B===0)continue;let C=h-o[T*3],U=v-o[T*3+1],P=y-o[T*3+2],q=C*C+U*U+P*P;q<E&&(E=q,g=T)}pe(t,m,g,n,e,r)}function pe(t,n,e,r,o,i){let{palLin:c,palLum:p}=t,m=p[e]>=p[n],g=m?n:e,a=m?e:n,s=c[g*3],f=c[g*3+1],h=c[g*3+2],v=c[a*3]-s,y=c[a*3+1]-f,w=c[a*3+2]-h,E=oe*v*v+ae*y*y+ie*w*w;_.dark=g,_.light=a,_.nearestIsDark=m,_.q=E>0?lt((oe*(r-s)*v+ae*(o-f)*y+ie*(i-h)*w)/E):0}function dt(t,n,e,r){let{palLab:o}=t,i=Math.cbrt(.4122214708*n+.5363325363*e+.0514459929*r),c=Math.cbrt(.2119034982*n+.6806995451*e+.1073969566*r),p=Math.cbrt(.0883024619*n+.2817188376*e+.6299787005*r),m=.2104542553*i+.793617785*c-.0040720468*p,g=1.9779984951*i-2.428592205*c+.4505937099*p,a=.0259040371*i+.7827717662*c-.808675766*p,s=(m-o[0])**2+(g-o[1])**2+(a-o[2])**2;(m-o[3])**2+(g-o[4])**2+(a-o[5])**2<s?pe(t,1,0,n,e,r):pe(t,0,1,n,e,r)}var mt={"floyd-steinberg":[1,0,7/16,-1,1,3/16,0,1,5/16,1,1,1/16],atkinson:[1,0,1/8,2,0,1/8,-1,1,1/8,0,1,1/8,1,1,1/8,0,2,1/8]};function Le(t,n,e,r){let o=ut(t,n),{lin:i,palLin:c,count:p,out:m,n:g}=o,a=mt[e],s=new Float32Array(g*3),f=t.width,h=t.height;for(let v=0;v<h;v++)for(let y=0;y<f;y++){let w=v*f+y;ft(o,i[w*3],i[w*3+1],i[w*3+2]);let E=_.dark*3,T=_.light*3,G=_.q,D=c[E]+G*(c[T]-c[E])+s[w*3],B=c[E+1]+G*(c[T+1]-c[E+1])+s[w*3+1],C=c[E+2]+G*(c[T+2]-c[E+2])+s[w*3+2],U=0,P=1/0;for(let S=0;S<p;S++){let W=D-c[S*3],j=B-c[S*3+1],H=C-c[S*3+2],Y=oe*W*W+ae*j*j+ie*H*H;Y<P&&(P=Y,U=S)}ct(m,w,n[U]);let q=(D-c[U*3])*r,M=(B-c[U*3+1])*r,Z=(C-c[U*3+2])*r;for(let S=0;S<a.length;S+=3){let W=y+a[S],j=v+a[S+1];if(W<0||W>=f||j>=h)continue;let H=(j*f+W)*3;s[H]+=q*a[S+2],s[H+1]+=M*a[S+2],s[H+2]+=Z*a[S+2]}}return m}var Ct=["You write GLSL ES 3.0-syntax fragment-shader effects for an ambient desktop-background renderer.","The user describes an effect in plain language; you return the code.","","You write exactly one function, plus any helpers it needs:","","    vec4 effect(vec2 uv, vec4 src)","","- uv is the texture coordinate, 0..1.","- src is the already-composited scene colour at uv (premultiplied alpha).","- Return the modified colour, also premultiplied.","","You may NOT define main(), declare uniforms, or use preprocessor directives.","The harness supplies all of that and inserts your code into it verbatim.","","The harness already declares these, ready to use:","","    uniform sampler2D uTexture;   // the scene; prefer the src argument","    uniform float uTime;          // seconds since session start, always rising","    uniform vec2  uResolution;    // render size in pixels","    uniform float uEnergy;        // session arc energy, 0..1","    uniform float uIntensity;     // the user's Intensity slider, 0..1","    uniform float uP0, uP1, uP2, uP3;  // your own tunable knobs","    uniform mat4  uPaletteLo/Hi;  // scene colour ramp \\u2014 use palette(), not these","    uniform vec4  uAudioLo/Hi;    // spectrum \\u2014 use audio(), not these","","    vec3  palette(int i)   // ramp colour, index 0..7 (dark -> light)","    float audio(int i)     // spectrum band, index 0..7, 0..1","    // audio() currently returns 0; do not depend on it for visible motion.","    float hash11(float), hash21(vec2), noise21(vec2)","","HARD CONSTRAINTS \\u2014 violating these gets your code rejected before it compiles:","- No while loops and no do loops. GPU hangs take the whole tab down.","- Write every loop exactly as: for (int i = 0; i < N; i++) { ... } with N a whole number, at most 64 steps,","  braces around the body, and the counter never changed inside it. Float loops are not accepted.","- All loop counts in the effect multiplied together must not exceed 4096.","- No uniform declarations, no main(), and no line starting with # of any kind.","","STYLE:","- This runs behind someone working, for hours. Subtle beats spectacular.","  Prefer low-amplitude, slow, non-repeating motion over strobing or fast cycles.","- Explicit intent overrides that ambient default. If the user asks for bold,","  psychedelic, kaleidoscopic, fractal, acid, trippy, or full-screen motion,","  make the transformation clearly visible while still avoiding rapid flashes.","- Drive motion from uTime and scale amplitude by uEnergy so the effect settles","  as the session does.","- Take colour from palette() rather than inventing hex values. That is what","  keeps a generated effect looking like it belongs to the scene it lands on.","- Never fully replace src unless the user explicitly asks for that; an effect","  that erases the scene underneath is almost never what was wanted.","","MAKE IT TUNABLE \\u2014 this is what turns a one-off generation into a usable tool:","- Multiply your overall effect strength by uIntensity so the global Intensity","  slider works without you doing anything special.","- Expose 2 to 4 of the effect's most expressive qualities as uP0..uP3, and",'  describe each in the params list with a human label ("Drift Speed", "Ripple','  Scale", "Bloom"), a sensible min/max, and a good default in value.',"- Use them in the shader. A declared-but-unused knob is a dead slider.",'- Pick qualities someone would actually want to change. Not "constant 3".',"","Return the function in the glsl field. Put a one-line human description in","notes, and a short kebab-case identifier in name."].join(\`
\`);var Ge={generatedAt:"2026-08-10T20:50:50.551Z",effects:[{name:"psychedelic-fractal-vortex",notes:"A bold kaleidoscopic fractal vortex bends the source into rotating color symmetry, with bass expansion, midrange rotation and high-frequency sparkles.",glsl:\`mat2 psyRotate(float a) {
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
}\`,params:[{label:"Kaleidoscope Symmetry",min:3,max:12,value:8},{label:"Rotation Speed",min:0,max:2,value:.62},{label:"Fractal Depth",min:4,max:18,value:13},{label:"Audio Response",min:0,max:2,value:1.35}],slug:"psychedelic-fractal",prompt:"bold audio-reactive psychedelic fractal tunnel over the image with rotating kaleidoscopic symmetry, liquid radial distortion, rainbow cycling, recursive-looking geometry and glowing trails; bass expands, mids rotate and highs sparkle",provider:"codex",model:"hand-authored-v1"},{name:"drifting-embers",notes:"Sparse, softly glowing motes rise slowly behind the scene with parallax layers, gentle sway and slow twinkle.",glsl:\`vec3 emberLayer(vec2 uv, float aspect, float seed, float dens, float speed, float glowSize, float thresh) {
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
}\`,params:[{label:"Density",min:3,max:20,value:8},{label:"Drift Speed",min:0,max:.3,value:.055},{label:"Glow Size",min:.02,max:.35,value:.1},{label:"Brightness",min:0,max:1.5,value:.6}],slug:"drifting-motes",prompt:"slow glowing particles drifting upward behind the scene, like embers or dust catching light, sparse and calm",provider:"anthropic",model:"claude-opus-5",elapsedMs:39829,usage:{input:1964,output:3299}},{name:"submerged-caustics",notes:"Slow layered caustic ripples with gentle refractive lensing and palette-tinted underwater light bands.",glsl:\`float causticField(vec2 p, float t){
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
}\`,params:[{label:"Ripple Scale",min:0,max:1,value:.42},{label:"Drift Speed",min:0,max:1,value:.3},{label:"Lens Strength",min:0,max:2,value:.8},{label:"Caustic Sharpness",min:0,max:1,value:.55}],slug:"underwater-light",prompt:"make the background look like light refracting underwater: slow caustic ripples playing across everything, gentle lensing",provider:"anthropic",model:"claude-opus-5",elapsedMs:24181,usage:{input:1963,output:2036}},{name:"crt-phosphor-drift",notes:"Emulates an old CRT: slow rolling scanlines with a drifting bright band, radial chromatic fringing, soft phosphor bloom and a gentle vignette.",glsl:\`vec3 tapRGB(vec2 p){ return texture(uTexture, clamp(p, vec2(0.0), vec2(1.0))).rgb; }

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
}\`,params:[{label:"Scanline Depth",min:0,max:1,value:.35},{label:"Roll Speed",min:0,max:3,value:.8},{label:"Edge Aberration",min:0,max:2,value:.7},{label:"Phosphor Glow",min:0,max:1.5,value:.45}],slug:"crt-phosphor",prompt:"old CRT monitor: rolling scanlines, slight chromatic aberration at the edges, soft phosphor glow and a gentle vignette",provider:"anthropic",model:"claude-opus-5",elapsedMs:27070,usage:{input:1976,output:2159}},{name:"high-window-lightshaft",notes:"A soft diagonal sun shaft with slowly turning dust motes drifting inside it, added over the scene without hiding it.",glsl:\`float shaftFall(float t){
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
}\`,params:[{label:"Shaft Angle",min:-70,max:70,value:32},{label:"Shaft Width",min:.03,max:.5,value:.14},{label:"Dust Amount",min:0,max:1.5,value:.6},{label:"Dust Drift",min:0,max:2,value:.6}],slug:"volumetric-shaft",prompt:"a soft shaft of light falling diagonally across the scene with slow dust turning inside it, like sun through a high window",provider:"anthropic",model:"claude-opus-5",elapsedMs:36520,usage:{input:1966,output:3094}},{name:"aurora-veil-curtains",notes:"Soft vertical aurora curtains breathe slowly across the upper part of the scene, tinted from the palette and added as gentle light.",glsl:\`float auroraFbm(vec2 p){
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
}\`,params:[{label:"Curtain Scale",min:1,max:12,value:4.5},{label:"Drift Speed",min:0,max:2.5,value:.8},{label:"Veil Height",min:.2,max:1,value:.55},{label:"Glow",min:0,max:1.5,value:.6}],slug:"aurora-veil",prompt:"a faint aurora veil breathing slowly across the upper half of the scene, soft vertical curtains, never harsh",provider:"anthropic",model:"claude-opus-5",elapsedMs:33285,usage:{input:1967,output:2673}},{name:"rain-streaked-glass",notes:"Droplets and slow-running trails on a pane of glass, refracting the scene through soft defocus with palette-tinted highlights.",glsl:\`float dropsLayer(vec2 p, float t, float scale, float seed, float trailAmt){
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
}\`,params:[{label:"Rain Speed",min:0,max:.5,value:.12},{label:"Droplet Density",min:.4,max:2.5,value:1.15},{label:"Refraction",min:0,max:2,value:1},{label:"Defocus",min:0,max:2,value:.8}],slug:"rain-on-glass",prompt:"looking through a rain-streaked window: droplets refracting the scene, slow trails running down, soft defocus between them",provider:"anthropic",model:"claude-opus-5",elapsedMs:74126,usage:{input:1966,output:6449}}]};var Ce=\`
#version 300 es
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
}
\`.trim(),pt=\`
void main() {
  vec4 src = texture(uTexture, vUv);
  outColor = effect(vUv, src);
}
\`.trim(),Ue=Ce.split(\`
\`).length+1;function Fe(t){return\`\${Ce}

\${t.trim()}

\${pt}
\`}var Ie=64,De=4096;function gt(t){return t.replace(/\\\\\\r?\\n/g,"").replace(/\\/\\*[\\s\\S]*?\\*\\//g," ").replace(/\\/\\/[^\\n]*/g," ")}function Be(t,n,e,r){let o=0;for(let i=n;i<t.length;i++)if(t[i]===e)o++;else if(t[i]===r&&--o===0)return i+1;return-1}var bt=/^\\s*int\\s+([A-Za-z_]\\w*)\\s*=\\s*(-?\\d+)\\s*;\\s*\\1\\s*(<=?)\\s*(-?\\d+)\\s*;\\s*(?:\\1\\s*\\+\\+|\\+\\+\\s*\\1)\\s*$/;function Ne(t){let n=[],e=gt(t);/vec4\\s+effect\\s*\\(/.test(e)||n.push("Must define \`vec4 effect(vec2 uv, vec4 src)\`."),(/\\bwhile\\b/.test(e)||/\\bdo\\b/.test(e))&&n.push("\`while\` and \`do\` loops are not allowed: they can hang the GPU. Use \`for (int i = 0; i < N; i++) { ... }\`."),/\\bvoid\\s+main\\s*\\(/.test(e)&&n.push("Do not define main(): the harness provides it."),e.includes("#")&&n.push("Preprocessor directives (any line with #) are not allowed."),/\\buniform\\b/.test(e)&&n.push("Do not declare uniforms: use the ones the harness provides.");let r=1,o=/\\bfor\\b/g;for(let i=o.exec(e);i;i=o.exec(e)){let c=e.indexOf("(",i.index),p=c>=0&&/^\\s*$/.test(e.slice(i.index+3,c))?Be(e,c,"(",")"):-1;if(p<0){n.push("A \`for\` loop has no readable header.");continue}let m=e.slice(c+1,p-1),g=\`for (\${m.trim()})\`,a=bt.exec(m);if(!a){n.push(\`Loop \\\`\${g}\\\` is not in the accepted form. Write it as \\\`for (int i = 0; i < N; i++) { ... }\\\` with whole numbers.\`);continue}let[,s,f,h,v]=a,y=Number(v)-Number(f)+(h==="<="?1:0);y>Ie&&n.push(\`Loop \\\`\${g}\\\` takes \${y} steps; the cap is \${Ie}.\`),r*=Math.max(1,y);let w=p+(/^\\s*/.exec(e.slice(p))?.[0].length??0),E=e[w]==="{"?Be(e,w,"{","}"):-1;if(E<0){n.push(\`Loop \\\`\${g}\\\` needs braces around its body.\`);continue}let T=e.slice(w,E);new RegExp(\`(?:\\\\+\\\\+|--)\\\\s*\${s}\\\\b|\\\\b\${s}\\\\s*(?:\\\\+\\\\+|--|<<=|>>=|[-+*/%&|^]?=(?!=))\`).test(T)&&n.push(\`Loop \\\`\${g}\\\` changes its counter \\\`\${s}\\\` inside the body, so its length cannot be counted.\`)}return r>De&&n.push(\`The loops multiply to \${r} steps; the budget is \${De}. Loops in helper functions count as nested.\`),{ok:n.length===0,errors:n}}var vt=Ge.effects.map(t=>({name:t.name,glsl:t.glsl,params:t.params.map(n=>({label:n.label,min:n.min,max:n.max,value:n.value})),intensity:1,enabled:!1}));var yt={brightness:0,contrast:0};function ge(t){return{slope:Math.pow(2,t.contrast*1.5),gamma:Math.pow(2,-t.brightness*3)}}function be(t){return!t||t.brightness===0&&t.contrast===0}function Oe(t,n){if(be(n))return t;let{slope:e,gamma:r}=ge(n),o=Math.pow(Math.min(1,Math.max(0,t)),r);return Math.min(1,Math.max(0,(o-.5)*e+.5))}function He(t,n){let e=n??yt,r=Float32Array.from({length:256},(i,c)=>Oe(c/255,e)*255),o=new Uint8ClampedArray(t.data.length);for(let i=0;i<t.data.length;i+=4){let c=t.data[i+3];for(let p=0;p<3;p++)o[i+p]=Math.round(c===255?r[t.data[i+p]]:Oe(t.data[i+p]/255*(c/255),e)*255);o[i+3]=255}return{width:t.width,height:t.height,data:o}}function ve(t,n,e){let r=t.createShader(n);if(!r)return{shader:null,log:"Could not create a shader (the graphics context may be lost)."};if(t.shaderSource(r,e),t.compileShader(r),!t.getShaderParameter(r,t.COMPILE_STATUS)){let o=t.getShaderInfoLog(r)??"Unknown compile error.";return t.deleteShader(r),{shader:null,log:o}}return{shader:r,log:""}}function ze(t,n){let{shader:e,log:r}=ve(t,t.FRAGMENT_SHADER,n);return e&&t.deleteShader(e),{ok:e!==null,log:r}}function K(t,n,e){let r=ve(t,t.VERTEX_SHADER,n);if(!r.shader)throw new Error(\`Vertex shader failed: \${r.log}\`);let o=ve(t,t.FRAGMENT_SHADER,e);if(!o.shader)throw t.deleteShader(r.shader),new Error(\`Fragment shader failed: \${o.log}\`);let i=t.createProgram();if(t.attachShader(i,r.shader),t.attachShader(i,o.shader),t.bindAttribLocation(i,0,"aPos"),t.linkProgram(i),t.deleteShader(r.shader),t.deleteShader(o.shader),!t.getProgramParameter(i,t.LINK_STATUS)){let m=t.getProgramInfoLog(i)??"Unknown link error.";throw t.deleteProgram(i),new Error(\`Program failed to link: \${m}\`)}let c={},p=t.getProgramParameter(i,t.ACTIVE_UNIFORMS);for(let m=0;m<p;m++){let g=t.getActiveUniform(i,m);if(!g)continue;let a=g.name.replace(/\\[0\\]$/,""),s=t.getUniformLocation(i,g.name);s&&(c[a]=s)}return{program:i,uniforms:c}}var J=\`#version 300 es
in vec2 aPos;
out vec2 vUv;
uniform float uFlipY;
void main() {
  vUv = aPos * 0.5 + 0.5;
  if (uFlipY > 0.5) vUv.y = 1.0 - vUv.y;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
\`,We=\`#version 300 es
precision highp float;
in vec2 vUv;
out vec4 outColor;
uniform sampler2D uTexture;
uniform vec2 uCover;     // portion of the source visible on each axis
uniform int uMotion;     // 0 none, 1 drift, 2 flow
uniform float uAmount;
uniform float uSpeed;
uniform float uTime;
uniform int uToneOn;
uniform float uToneSlope;
uniform float uToneGamma;
void main() {
  vec2 p = vUv - 0.5;
  if (uMotion != 0) {
    // Zoom in by enough that the largest movement never shows an edge.
    p /= 1.0 + uAmount * 2.0;
    if (uMotion == 1) {
      p += vec2(sin(uTime * uSpeed) * uAmount, cos(uTime * uSpeed * 0.5) * uAmount * 0.55) / (1.0 + uAmount * 2.0);
    } else {
      p.x += sin(vUv.y * 18.85 + uTime * uSpeed) * uAmount * 0.5 / (1.0 + uAmount * 2.0);
    }
  }
  vec4 c = texture(uTexture, p * uCover + 0.5);
  vec3 rgb = c.rgb * c.a;
  // Mirrors tone.ts. Skipped entirely when neutral so untouched pictures stay bit-exact.
  if (uToneOn == 1) rgb = clamp((pow(clamp(rgb, 0.0, 1.0), vec3(uToneGamma)) - 0.5) * uToneSlope + 0.5, 0.0, 1.0);
  outColor = vec4(rgb, 1.0);
}
\`,qe=\`#version 300 es
precision highp float;
precision highp int;
in vec2 vUv;
out vec4 outColor;
uniform sampler2D uTexture;
uniform highp sampler2D uPattern;
uniform int uMode;          // 0 copy, 1 nearest colour, 2 pattern texture, 3 halftone
uniform int uPatSize;
uniform float uPatLevels;
uniform ivec2 uShift;       // tile shift of the animated pattern
uniform float uShiftCells;  // sideways halftone shift, in cells
uniform float uStrength;
uniform float uCell;
uniform vec2 uRot;          // cos, sin of the halftone angle
uniform vec3 uPal[16];
uniform vec3 uPalLin[16];
uniform vec3 uPalLab[16];
uniform int uPalCount;

vec3 toLinear(vec3 c) {
  return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(vec3(0.04045), c));
}
vec3 toOklab(vec3 lin) {
  float l = pow(0.4122214708 * lin.r + 0.5363325363 * lin.g + 0.0514459929 * lin.b, 1.0 / 3.0);
  float m = pow(0.2119034982 * lin.r + 0.6806995451 * lin.g + 0.1073969566 * lin.b, 1.0 / 3.0);
  float s = pow(0.0883024619 * lin.r + 0.2817188376 * lin.g + 0.6299787005 * lin.b, 1.0 / 3.0);
  return vec3(
    0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s);
}

float thresholdAt(ivec2 p) {
  if (uMode == 2) {
    ivec2 q = ivec2((p.x + uShift.x) % uPatSize, (p.y + uShift.y) % uPatSize);
    float rank = floor(texelFetch(uPattern, q, 0).r * 255.0 + 0.5);
    return (rank + 0.5) / uPatLevels;
  }
  if (uMode == 3) {
    float px = float(p.x) + uShiftCells * uCell;
    float py = float(p.y);
    vec2 r = vec2(px * uRot.x + py * uRot.y, -px * uRot.y + py * uRot.x) / uCell;
    vec2 f = r - floor(r) - 0.5;
    float d = length(f);
    float area = 3.14159265358979 * d * d;
    if (d > 0.5) area -= 4.0 * (d * d * acos(0.5 / d) - 0.5 * sqrt(d * d - 0.25));
    return min(0.9999, area);
  }
  return 0.5;
}

void main() {
  vec3 c = texture(uTexture, vUv).rgb;
  if (uMode == 0) { outColor = vec4(c, 1.0); return; }

  vec3 lin = toLinear(c);
  vec3 lab = toOklab(lin);
  // Closest colour, then the closest one that is actually a different colour.
  int i1 = 0;
  float d1 = 1e9;
  for (int i = 0; i < 16; i++) {
    if (i >= uPalCount) break;
    vec3 e = lab - uPalLab[i];
    float d = dot(e, e);
    if (d < d1) { d1 = d; i1 = i; }
  }
  int i2 = i1;
  float d2 = 1e9;
  for (int i = 0; i < 16; i++) {
    if (i >= uPalCount) break;
    vec3 away = uPalLin[i] - uPalLin[i1];
    if (dot(away, away) == 0.0) continue;
    vec3 e = lab - uPalLab[i];
    float d = dot(e, e);
    if (d < d2) { d2 = d; i2 = i; }
  }
  // Order the pair dark to light so dots keep one polarity across the tonal range.
  const vec3 W = vec3(0.2126, 0.7152, 0.0722);
  bool nearestIsDark = dot(W, uPalLin[i2]) >= dot(W, uPalLin[i1]);
  int dark = nearestIsDark ? i1 : i2;
  int light = nearestIsDark ? i2 : i1;
  vec3 a = uPalLin[dark];
  vec3 edge = uPalLin[light] - a;
  float len2 = dot(W * edge, edge);
  float q = len2 > 0.0 ? clamp(dot(W * (lin - a), edge) / len2, 0.0, 1.0) : 0.0;
  float qEff = nearestIsDark ? q * uStrength : 1.0 - (1.0 - q) * uStrength;
  float t = uMode == 1 ? 0.5 : thresholdAt(ivec2(gl_FragCoord.xy));
  outColor = vec4(t < qEff ? uPal[light] : uPal[dark], 1.0);
}
\`,je=\`#version 300 es
precision highp float;
in vec2 vUv;
out vec4 outColor;
uniform sampler2D uTexture;
void main() {
  outColor = vec4(texture(uTexture, vUv).rgb, 1.0);
}
\`;var _e={"webgl2-unavailable":"This browser does not support WebGL2, which Vibe Curator needs to render.","context-lost":"The graphics context was lost. Rendering resumes when the browser restores it."},ye=class extends Error{code;constructor(n){super(_e[n]),this.name="EngineError",this.code=n}},Xe=4096;function xt(t,n,e){let r=Math.max(1,Math.min(t,n));return{width:r,height:Math.max(1,Math.round(r*e/n))}}function wt(t,n,e){let r=Math.max(t,n);if(r<=e)return{width:t,height:n};let o=e/r;return{width:Math.max(1,Math.round(t*o)),height:Math.max(1,Math.round(n*o))}}function Tt(t){return Math.max(1,Math.ceil(1600/t))}function Et(t){return .5+.25*Math.sin(t*.0524)}function Ve(t){return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?{width:t.videoWidth,height:t.videoHeight}:typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement?{width:t.naturalWidth,height:t.naturalHeight}:{width:t.width,height:t.height}}function se(t,n){let e=document.createElement("canvas");return e.width=t,e.height=n,e}function Rt(t){return t.replace(/(ERROR|WARNING): (\\d+):(\\d+)/g,(n,e,r,o)=>\`\${e}: \${r}:\${Math.max(1,Number(o)-Ue)}\`)}function xe(t){let n=t.getContext("webgl2",{alpha:!1,antialias:!1,premultipliedAlpha:!1});if(!n)throw new ye("webgl2-unavailable");let e=n,r=ce({kind:"image",ref:""}),o=Q(r.palette),i=null,c=!1,p=!1,m={width:1,height:1},g=!1,a=!1,s=null,f=0,h=0,v=null,y=null,w,E,T,G,D,B,C,U,P=null,q=null,M=null,Z=Xe;function S(l){let u=e.createTexture();return e.bindTexture(e.TEXTURE_2D,u),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,l),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,l),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),u}function W(l,u,d){let b=S(d);e.texImage2D(e.TEXTURE_2D,0,e.RGBA8,l,u,0,e.RGBA,e.UNSIGNED_BYTE,null);let R=e.createFramebuffer();return e.bindFramebuffer(e.FRAMEBUFFER,R),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,b,0),e.bindFramebuffer(e.FRAMEBUFFER,null),{texture:b,framebuffer:R,width:l,height:u}}function j(l){l&&(e.deleteTexture(l.texture),e.deleteFramebuffer(l.framebuffer))}function H(l,u,d){let b=S(e.NEAREST);return e.pixelStorei(e.UNPACK_ALIGNMENT,1),e.texImage2D(e.TEXTURE_2D,0,e.R8,u,u,0,e.RED,e.UNSIGNED_BYTE,l),e.pixelStorei(e.UNPACK_ALIGNMENT,4),{texture:b,size:u,levels:d}}function Y(){Z=Math.min(Xe,e.getParameter(e.MAX_TEXTURE_SIZE)),w=e.createVertexArray(),e.bindVertexArray(w);let l=e.createBuffer();e.bindBuffer(e.ARRAY_BUFFER,l),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),e.STATIC_DRAW),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,2,e.FLOAT,!1,0,0),E=K(e,J,We),T=K(e,J,qe),G=K(e,J,je),U=new Map,D=S(e.LINEAR),B=S(e.NEAREST);let u=d=>Uint8Array.from(Ae(d),b=>Math.round(b*d*d-.5));C={bayer2:H(u(2),2,4),bayer4:H(u(4),4,16),bayer8:H(u(8),8,64),"blue-noise":H(re,64,256)},P=q=M=null,p=!1,a=!1,v=null}function Ye(){let l=t.width,u=t.height;(!P||P.width!==l||P.height!==u)&&(j(P),j(q),P=W(l,u,e.LINEAR),q=W(l,u,e.LINEAR));let d=xt(r.dither.grid,l,u);(!M||M.width!==d.width||M.height!==d.height)&&(j(M),M=W(d.width,d.height,e.NEAREST),s=null)}function we(){if(!i)return!1;let l=Ve(i);if(!l.width||!l.height)return!1;let u=wt(l.width,l.height,Z),d=i;if(u.width!==l.width||u.height!==l.height){let b=se(u.width,u.height);b.getContext("2d").drawImage(i,0,0,u.width,u.height),d=b}return e.bindTexture(e.TEXTURE_2D,D),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,d),m=u,p=!0,!0}function Qe(l){if(!i)return;let u=Ve(i);if(!u.width||!u.height)return;let d=Math.min(l,u.width),b=Math.max(1,Math.round(d*u.height/u.width)),R=se(d,b).getContext("2d",{willReadFrequently:!0});return R.drawImage(i,0,0,d,b),{width:d,height:b,data:R.getImageData(0,0,d,b).data}}function le(){if(r.palette.kind!=="auto"){o=Q(r.palette),y=null;return}let l=r.tone??{brightness:0,contrast:0},u=\`\${f}:\${r.palette.count}:\${l.brightness}:\${l.contrast}\`;if(u===y)return;let d=Qe(128),b=d&&He(d,r.tone);o=Q(r.palette,b),y=b?u:null,h++}function ue(l){let u=U.get(l);if(u)return{program:u,log:""};let d=Ne(l);if(!d.ok)return{log:d.errors.join(\`
\`)};let b=Fe(l),R=ze(e,b);if(!R.ok)return{log:Rt(R.log)};try{let x=K(e,J,b);return U.set(l,x),{program:x,log:""}}catch(x){return{log:x instanceof Error?x.message:String(x)}}}function ee(l,u,d){e.bindFramebuffer(e.FRAMEBUFFER,l?l.framebuffer:null),e.viewport(0,0,u,d),e.drawArrays(e.TRIANGLES,0,3)}function te(l,u){e.useProgram(l.program),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,u);let d=l.uniforms;d.uTexture&&e.uniform1i(d.uTexture,0),d.uFlipY&&e.uniform1f(d.uFlipY,0)}function Ke(l,u,d,b,R){te(u,d.texture);let x=u.uniforms;x.uTime&&e.uniform1f(x.uTime,R),x.uResolution&&e.uniform2f(x.uResolution,b.width,b.height),x.uEnergy&&e.uniform1f(x.uEnergy,Et(R)),x.uIntensity&&e.uniform1f(x.uIntensity,l.intensity);for(let A=0;A<4;A++){let k=x[\`uP\${A}\`];k&&e.uniform1f(k,l.params[A]?.value??0)}let L=Pe(o),F=A=>{let k=new Float32Array(16);return A.forEach((N,O)=>k.set([N[0]/255,N[1]/255,N[2]/255,1],O*4)),k};x.uPaletteLo&&e.uniformMatrix4fv(x.uPaletteLo,!1,F(L.slice(0,4))),x.uPaletteHi&&e.uniformMatrix4fv(x.uPaletteHi,!1,F(L.slice(4,8))),x.uAudioLo&&e.uniform4f(x.uAudioLo,0,0,0,0),x.uAudioHi&&e.uniform4f(x.uAudioHi,0,0,0,0),ee(b,b.width,b.height)}function Je(l,u){let d=r.dither,b=T.uniforms,R=d.mode==="floyd-steinberg"||d.mode==="atkinson",x=C[d.mode];te(T,l.texture),e.generateMipmap(e.TEXTURE_2D),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR),e.activeTexture(e.TEXTURE1),e.bindTexture(e.TEXTURE_2D,(x??C.bayer2).texture),e.activeTexture(e.TEXTURE0),e.uniform1i(b.uPattern,1),e.uniform1i(b.uMode,R?0:d.mode==="none"?1:d.mode==="halftone"?3:2),e.uniform1i(b.uPatSize,x?.size??2),e.uniform1f(b.uPatLevels,x?.levels??4);let L=Me(me(u,d.animate));e.uniform2i(b.uShift,L.x,L.y),e.uniform1f(b.uShiftCells,L.cells),e.uniform1f(b.uStrength,d.strength),e.uniform1f(b.uCell,d.cell);let F=d.angle*Math.PI/180;e.uniform2f(b.uRot,Math.cos(F),Math.sin(F));let A=k=>{let N=new Float32Array(48);return k.forEach((O,$)=>N.set(O,$*3)),N};if(e.uniform3fv(b.uPal,A(o.map(k=>[k[0]/255,k[1]/255,k[2]/255]))),e.uniform3fv(b.uPalLin,A(o.map(k=>k.map(N=>I(N/255))))),e.uniform3fv(b.uPalLab,A(o.map(k=>X(k)))),e.uniform1i(b.uPalCount,o.length),ee(M,M.width,M.height),e.bindTexture(e.TEXTURE_2D,l.texture),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),R){let k=Te(M);s=Le(k,o,d.mode,d.strength),e.bindTexture(e.TEXTURE_2D,B),e.texImage2D(e.TEXTURE_2D,0,e.RGBA8,s.width,s.height,0,e.RGBA,e.UNSIGNED_BYTE,s.data)}else s=null}function Te(l){let u=new Uint8ClampedArray(l.width*l.height*4);return e.bindFramebuffer(e.FRAMEBUFFER,l.framebuffer),e.readPixels(0,0,l.width,l.height,e.RGBA,e.UNSIGNED_BYTE,u),e.bindFramebuffer(e.FRAMEBUFFER,null),{width:l.width,height:l.height,data:u}}function Ze(l){if(g||!t.width||!t.height||(c||!p)&&!we()&&!p)return!1;r.palette.kind==="auto"&&y===null&&le();let u=r.dither,d=u.mode!=="none"&&u.mode!=="floyd-steinberg"&&u.mode!=="atkinson",R=c||r.motion.kind!=="none"||r.effects.some(O=>O.enabled)?null:\`\${h}|\${f}|\${t.width}x\${t.height}|\${d?me(l,u.animate):0}\`;if(R!==null&&R===v&&a)return!1;v=R,Ye(),e.bindVertexArray(w),e.disable(e.BLEND),te(E,D);let x=E.uniforms,L=t.width/t.height,F=m.width/m.height;e.uniform2f(x.uCover,F>L?L/F:1,F>L?1:F/L),e.uniform1i(x.uMotion,r.motion.kind==="drift"?1:r.motion.kind==="flow"?2:0),e.uniform1f(x.uAmount,r.motion.amount),e.uniform1f(x.uSpeed,r.motion.speed),e.uniform1f(x.uTime,l);let A=!be(r.tone);if(e.uniform1i(x.uToneOn,A?1:0),A){let{slope:O,gamma:$}=ge(r.tone);e.uniform1f(x.uToneSlope,O),e.uniform1f(x.uToneGamma,$)}ee(P,P.width,P.height);let k=P,N=q;for(let O of r.effects){if(!O.enabled)continue;let{program:$}=ue(O.glsl);$&&(Ke(O,$,k,N,l),[k,N]=[N,k])}return Je(k,l),te(G,s?B:M.texture),e.uniform1f(G.uniforms.uFlipY,1),ee(null,t.width,t.height),a=!0,!0}let Ee=l=>{l.preventDefault(),g=!0},Re=()=>{g=!1,Y()};return t.addEventListener("webglcontextlost",Ee),t.addEventListener("webglcontextrestored",Re),Y(),{setSource(l){i=l,c=typeof HTMLVideoElement<"u"&&l instanceof HTMLVideoElement,p=!1,f++,g||we(),le()},setScene(l){let u=ke(l);if(!u.ok)return u;if(!g){let d=[];if(u.scene.effects.forEach((b,R)=>{if(!b.enabled)return;let{program:x,log:L}=ue(b.glsl);x||d.push(\`effects[\${R}]: \${L}\`)}),d.length)return{ok:!1,errors:d}}return r=structuredClone(u.scene),h++,le(),{ok:!0}},checkEffect(l){if(g)return{ok:!1,log:_e["context-lost"]};let{program:u,log:d}=ue(l);return{ok:!!u,log:d}},render:Ze,readGrid(){return!a||!M||g?{width:1,height:1,data:new Uint8ClampedArray(4)}:s?{width:s.width,height:s.height,data:new Uint8ClampedArray(s.data)}:Te(M)},palette:()=>o.map(l=>[...l]),scene:()=>structuredClone(r),toPNG(l){let u=this.readGrid(),d=Math.max(1,Math.floor(l??Tt(u.width))),b=se(u.width,u.height);b.getContext("2d").putImageData(new ImageData(new Uint8ClampedArray(u.data),u.width,u.height),0,0);let R=se(u.width*d,u.height*d),x=R.getContext("2d");return x.imageSmoothingEnabled=!1,x.drawImage(b,0,0,R.width,R.height),new Promise((L,F)=>{R.toBlob(A=>A?L(A):F(new Error("The browser could not encode the PNG.")),"image/png")})},resize(l,u){t.width=Math.max(1,Math.round(l)),t.height=Math.max(1,Math.round(u))},dispose(){t.removeEventListener("webglcontextlost",Ee),t.removeEventListener("webglcontextrestored",Re),e.getExtension("WEBGL_lose_context")?.loseContext()}}}function kt(t){return new Promise((n,e)=>{if(t.kind==="image"){let o=new Image;o.onload=()=>n(o),o.onerror=()=>e(new Error("The scene's picture could not be read.")),o.src=t.dataUrl;return}let r=document.createElement("video");r.muted=!0,r.loop=!0,r.playsInline=!0,r.preload="auto",r.onloadeddata=()=>{r.play().catch(()=>{}),n(r)},r.onerror=()=>e(new Error("The scene's video could not be played by this browser.")),r.src=t.dataUrl})}async function $e(t,n){let e=document.createElement("canvas");e.style.width="100%",e.style.height="100%",t.replaceChildren(e);let r=o=>{let i=document.createElement("p");i.textContent=o,i.style.cssText="color:#f2a77c;font:16px system-ui;padding:24px;margin:0",t.replaceChildren(i)};try{let o=xe(e);o.setSource(await kt(n.source));let i=o.setScene(n.scene);if(!i.ok)throw new Error(\`This scene could not be opened: \${i.errors.join("; ")}\`);let c=()=>{let a=t.getBoundingClientRect(),s=Math.min(2,window.devicePixelRatio||1);o.resize(a.width*s,a.height*s)},p=new ResizeObserver(c);p.observe(t),c();let m=!0,g=a=>{m&&(o.render(a/1e3),requestAnimationFrame(g))};return requestAnimationFrame(g),{stop(){m=!1,p.disconnect(),o.dispose()}}}catch(o){return r(o instanceof Error?o.message:String(o)),{stop(){}}}}window.VibePlayer={start:$e};})();
`;function he(t,n,e,o){return{id:t,label:n,apply:a=>({...structuredClone(a),dither:{...a.dither,...e},palette:structuredClone(o)})}}const pe=[he("bayer-1bit","1-bit Bayer",{mode:"bayer4",grid:320},{kind:"preset",name:"mono"}),he("blue-mono","Blue noise",{mode:"blue-noise",grid:480},{kind:"preset",name:"mono"}),he("newsprint","Newsprint dots",{mode:"halftone",grid:640,cell:6,angle:45},{kind:"preset",name:"ink-paper"}),he("atkinson","Atkinson",{mode:"atkinson",grid:320},{kind:"preset",name:"mono"}),he("dusk","Dusk, 8 colours",{mode:"bayer8",grid:320},{kind:"preset",name:"dusk8"}),he("moss","Moss handheld",{mode:"bayer4",grid:240},{kind:"preset",name:"moss4"}),he("auto","Own colours",{mode:"blue-noise",grid:400},{kind:"auto",count:8})];function un(t){return["Write one visual effect for the Vibe Curator scene below.","",at,"","Current scene:",JSON.stringify(t,null,2),"","Reply with the effect function, a kebab-case name, one line of notes, and up to four labelled params (label, min, max, value)."].join(`
`)}const cn="That file type is not supported. Use an image, a video, or a .vibe.json scene file.";function fn(t,n=""){return t.startsWith("image/")?"image":t.startsWith("video/")?"video":t==="application/json"||n.toLowerCase().endsWith(".json")?"scene":"unsupported"}function Ye(t){return t.split(/[\s,]+/).filter(Boolean)}function dn(t){const n=t.trim().replace(/^```[a-z]*\s*\n?/i,"").replace(/\n?```\s*$/,"").trim();if(!n)throw new Error("Paste an effect first.");if(n.startsWith("{")){let e;try{e=JSON.parse(n)}catch{throw new Error("That looks like JSON but could not be read. Paste the whole reply, or just the shader code.")}if(typeof e.glsl!="string")throw new Error('The pasted JSON has no "glsl" field.');return{name:typeof e.name=="string"?e.name:"pasted-effect",glsl:e.glsl,params:Array.isArray(e.params)?e.params:[],intensity:typeof e.intensity=="number"?e.intensity:1,enabled:!0}}return{name:"pasted-effect",glsl:n,params:[],intensity:1,enabled:!0}}function hn(t,n,e,o){if(!e||!o)return{width:t,height:n};const a=Math.min(t/e,n/o);return{width:Math.round(e*a),height:Math.round(o*a)}}function mn(){let t=0,n=null;return{begin(){return++t},accept(e,o){return e!==t?(o.release(),!1):(n==null||n.release(),n=o,!0)},isLatest(e){return e===t},current(){return n}}}function pn(t){return new Promise((n,e)=>{const o=new Image;o.onload=()=>o.naturalWidth?n(o):e(new Error("That image has no size of its own, so it cannot be shown.")),o.onerror=()=>e(new Error("That image could not be read.")),o.src=t})}function gn(t){return new Promise((n,e)=>{const o=document.createElement("video");o.muted=!0,o.loop=!0,o.playsInline=!0,o.preload="auto";const a=setTimeout(()=>e(new Error("That video took too long to start.")),15e3);o.onloadeddata=()=>{if(clearTimeout(a),!o.videoWidth){e(new Error("That file has no picture track."));return}o.play().catch(()=>{}),n(o)},o.onerror=()=>{clearTimeout(a),e(new Error("That video could not be played by this browser."))},o.src=t})}async function $e(t,n){const e=URL.createObjectURL(t);try{if(n==="image")return{kind:n,element:await pn(e),blob:t,release:()=>URL.revokeObjectURL(e)};const o=await gn(e);return{kind:n,element:o,blob:t,release:()=>{o.pause(),o.removeAttribute("src"),o.load(),URL.revokeObjectURL(e)}}}catch(o){throw URL.revokeObjectURL(e),o}}function vn(t){return new Promise((n,e)=>{const o=new FileReader;o.onload=()=>n(o.result),o.onerror=()=>e(new Error("The file could not be read.")),o.readAsDataURL(t)})}async function bn(t){return(await fetch(t)).blob()}function P(t,n={},e=[]){const o=document.createElement(t),{class:a,...r}=n;return a&&(o.className=a),Object.assign(o,r),o.append(...e),o}function me(t,n){return P("section",{},[P("h2",{textContent:t}),...n])}function ne(t,n,e){const o=n.format??(s=>String(s)),a=P("span",{class:"readout",textContent:o(n.value)}),r=P("input",{type:"range",min:String(n.min),max:String(n.max),step:String(n.step),value:String(n.value)});return r.addEventListener("input",()=>{const s=Number(r.value);a.textContent=o(s),e(s)}),P("label",{class:"field"},[P("span",{class:"field-head"},[t,a]),r])}function Ce(t,n,e,o){const a=P("select",{},n.map(r=>P("option",{value:r.value,textContent:r.label,selected:r.value===e})));return a.addEventListener("change",()=>o(a.value)),P("label",{class:"field"},[P("span",{class:"field-head"},[t]),a])}function ce(t,n,e=""){const o=P("button",{type:"button",textContent:t,class:e});return o.addEventListener("click",n),o}function yn(t,n){const e=URL.createObjectURL(t),o=P("a",{href:e,download:n});document.body.append(o),o.click(),o.remove(),setTimeout(()=>URL.revokeObjectURL(e),1e3)}const Ne=document.getElementById("app");async function wn(){try{const t=await Kt(),n=t.every(o=>o.ok);window.__selftest=t,document.title=n?"selftest: pass":"selftest: fail";const e=P("table",{class:"selftest"});for(const o of t){const a=e.insertRow();a.insertCell().textContent=o.ok?"ok":"FAIL",a.insertCell().textContent=o.name,a.insertCell().textContent=o.detail}Ne.replaceChildren(e)}catch(t){document.title="selftest: fail",Ne.textContent=t instanceof Error?t.message:String(t)}}const xn=[{value:"bayer2",label:"Bayer 2×2"},{value:"bayer4",label:"Bayer 4×4"},{value:"bayer8",label:"Bayer 8×8"},{value:"blue-noise",label:"Blue noise"},{value:"halftone",label:"Halftone dots"},{value:"floyd-steinberg",label:"Floyd-Steinberg"},{value:"atkinson",label:"Atkinson"},{value:"none",label:"No pattern"}],En={mono:"Black and white","ink-paper":"Ink on paper",greys4:"Four greys",moss4:"Moss, 4 colours",ember4:"Ember, 4 colours",dusk8:"Dusk, 8 colours"};function Tn(){const t=P("canvas"),n=P("main",{class:"stage"},[t]),e=P("aside",{class:"panel"}),o=P("div",{class:"errors"});o.setAttribute("role","status"),Ne.replaceChildren(e,n);let a;try{a=ut(t)}catch(m){n.replaceChildren(P("p",{class:"fatal",textContent:m instanceof Error?m.message:String(m)}));return}let r={...Ge({kind:"image",ref:""}),effects:structuredClone(Ie)},s="#0d0b1e, #5a2d82, #f26a5b, #fde9b8",l=!1,u=[];const f=P("p",{class:"agent-status"});let i={width:0,height:0},d=pe[0].id,h="mono";const v=m=>m.kind==="preset"?m.name:m.kind,w=mn();function x(m){const y=a.setScene(m);return y.ok?(r=m,o.replaceChildren(),!0):(u=y.errors,o.replaceChildren(...y.errors.map(A=>P("p",{textContent:A}))),!1)}function b(m,y=!1){const A=structuredClone(r);m(A),x(A),y&&U()}function R(m,y){const A=m.textContent;m.textContent=y,setTimeout(()=>{m.textContent=A},1200)}async function S(m,y){try{await navigator.clipboard.writeText(y),R(m,"Copied")}catch{R(m,"Copy was blocked")}}function U(){const m=r.dither,y=r.motion,A=P("div",{class:"looks"},pe.map(c=>ce(c.label,()=>{d=c.id,x(c.apply(r))&&(h=v(r.palette)),U()},c.id===d?"look active":"look"))),G=[Ce("Pattern",xn,m.mode,c=>b(E=>{E.dither.mode=c},!0)),ne("Pixel size",{min:64,max:1024,step:1,value:m.grid,format:c=>`${c} wide`},c=>b(E=>{E.dither.grid=c})),ne("Strength",{min:0,max:1,step:.01,value:m.strength,format:c=>c.toFixed(2)},c=>b(E=>{E.dither.strength=c})),ne("Grain motion",{min:0,max:1,step:.01,value:m.animate,format:c=>c.toFixed(2)},c=>b(E=>{E.dither.animate=c}))];m.mode==="halftone"&&G.push(ne("Dot size",{min:2,max:32,step:.5,value:m.cell,format:c=>c.toFixed(1)},c=>b(E=>{E.dither.cell=c})),ne("Dot angle",{min:0,max:180,step:1,value:m.angle,format:c=>`${c}°`},c=>b(E=>{E.dither.angle=c})));const z=[Ce("Colours",[...Object.keys(ye).map(c=>({value:c,label:En[c]??c})),{value:"auto",label:"Own colours, from the picture"},{value:"custom",label:"Custom"}],h,c=>{h=c,b(E=>{c==="auto"?E.palette={kind:"auto",count:8}:c==="custom"?E.palette={kind:"custom",colors:Ye(s)}:E.palette={kind:"preset",name:c}},!0)})];if(r.palette.kind==="auto"&&z.push(ne("How many",{min:2,max:16,step:1,value:r.palette.count},c=>b(E=>{E.palette={kind:"auto",count:c}}))),h==="custom"){const c=P("input",{type:"text",value:s,spellcheck:!1});c.setAttribute("aria-label","Custom colours, as #rrggbb separated by commas"),c.addEventListener("input",()=>{s=c.value,b(E=>{E.palette={kind:"custom",colors:Ye(s)}})}),z.push(P("label",{class:"field"},[P("span",{class:"field-head"},["2 to 16 colours, like #1a2b3c"]),c]))}const O=[Ce("Movement",[{value:"none",label:"Still"},{value:"drift",label:"Drift"},{value:"flow",label:"Flow"}],y.kind,c=>b(E=>{E.motion.kind=c},!0))];y.kind!=="none"&&O.push(ne("Amount",{min:0,max:.2,step:.005,value:y.amount,format:c=>c.toFixed(3)},c=>b(E=>{E.motion.amount=c})),ne("Speed",{min:0,max:4,step:.05,value:y.speed,format:c=>c.toFixed(2)},c=>b(E=>{E.motion.speed=c})));const j=r.tone??{brightness:0,contrast:0},re=[ne("Brightness",{min:-1,max:1,step:.01,value:j.brightness,format:c=>c.toFixed(2)},c=>b(E=>{E.tone={...E.tone??j,brightness:c}})),ne("Contrast",{min:-1,max:1,step:.01,value:j.contrast,format:c=>c.toFixed(2)},c=>b(E=>{E.tone={...E.tone??j,contrast:c}}))],fe=r.effects.flatMap((c,E)=>{const k=P("input",{type:"checkbox",checked:c.enabled});k.addEventListener("change",()=>b(M=>{M.effects[E].enabled=k.checked},!0));const B=[P("label",{class:"check"},[k,c.name.replace(/-/g," ")])];return c.enabled&&B.push(ne("Intensity",{min:0,max:1,step:.01,value:c.intensity,format:M=>M.toFixed(2)},M=>b(q=>{q.effects[E].intensity=M}))),B}),ie=P("textarea",{rows:3,spellcheck:!1,placeholder:"Paste the effect your agent wrote"});ie.setAttribute("aria-label","Effect from your agent");const se=ce("Add this effect",()=>{try{Y.addEffect(dn(ie.value)).ok&&U()}catch(c){o.replaceChildren(P("p",{textContent:c instanceof Error?c.message:String(c)}))}}),ve=ce("Copy prompt for your agent",()=>S(ve,un(r))),p=(c,E,k,B="Working…")=>{const M=ce(c,async()=>{M.disabled=!0;const q=M.textContent;M.textContent=B;try{yn(await Y.exportAs(E),k)}catch(L){o.replaceChildren(P("p",{textContent:L instanceof Error?L.message:String(L)}))}finally{M.textContent=q,M.disabled=!l}},E==="png"?"primary":"");return M.disabled=!l,M},g=(r.source.ref.split(/[\\/]/).pop()??"").replace(/\.[^.]+$/,"")||"vibe-curator",T=ce("Copy scene",()=>S(T,JSON.stringify(r,null,2)));e.replaceChildren(P("header",{},[P("h1",{textContent:"Vibe Curator"}),P("p",{class:"sub",textContent:"Turn any picture or clip into a living, dithered scene. Everything runs in this tab."}),f]),me("Look",[A]),me("Tone",re),me("Dither",G),me("Colours",z),me("Motion",O),me("Effects",[...fe,ve,ie,se]),o,me("Save",[P("div",{class:"actions"},[p("Save PNG","png",`${g}.png`),p("Save GIF loop","gif",`${g}.gif`),p("Save video loop","video",`${g}.webm`,"Recording…"),p("Save as a web page","html",`${g}.html`),p("Save scene file","scene",`${g}.vibe.json`),T,ce("Use another file",()=>I.click())])]))}const I=P("input",{type:"file",accept:"image/*,video/*,.json,application/json",hidden:!0}),H=P("p",{class:"notice"});H.setAttribute("role","alert");const F=P("div",{class:"drop"},[P("p",{class:"drop-title",textContent:"Drop an image or video"}),P("p",{class:"sub",textContent:"or a .vibe.json scene file"}),P("div",{class:"drop-actions"},[ce("Try the sample",()=>void ee(),"primary"),ce("Choose a file",()=>I.click())]),H]);n.append(F,I);function X(m){a.setSource(m.element);const y=m.element;i=y instanceof HTMLVideoElement?{width:y.videoWidth,height:y.videoHeight}:{width:y.naturalWidth,height:y.naturalHeight},l=!0,F.hidden=!0,H.textContent="",V()}function N(m){H.textContent=m,F.hidden=!1,F.classList.toggle("over-picture",l)}const K=()=>({ok:!0,scene:structuredClone(r)}),C=m=>({ok:!1,errors:m}),Y={async loadBlob(m,y,A,G,z){const O=pe.find(se=>se.id===G);if(G&&!O)return C([`There is no look called "${G}". Use one of: ${pe.map(se=>se.id).join(", ")}.`]);const j=w.begin(),re=await $e(m,y);if(!w.accept(j,re))return C(["Another file was opened before this one finished loading."]);X(re);const fe=structuredClone(O?O.apply(r):r);fe.source={kind:y,ref:z??A},O&&(d=O.id);const ie=x(fe);return ie&&(h=v(r.palette)),U(),ie?K():C(u)},async openBundle(m){var j;const y=m;if(!y||y.version!==1||!((j=y.source)!=null&&j.dataUrl)||!y.scene)return C(["That file is not a Vibe Curator scene file."]);const A=Je(y.scene);if(!A.ok)return A;const G=y.source.kind==="video"?"video":"image",z=w.begin(),O=await $e(await bn(y.source.dataUrl),G);return w.accept(z,O)?(X(O),Y.setScene(A.scene)):C(["Another file was opened before this one finished loading."])},getScene:K,setScene(m){const y=x(m);return y&&(h=v(r.palette)),U(),y?K():C(u)},patchScene(m){return Y.setScene(ct(r,m))},addEffect(m){const y=m,A=a.checkEffect(String((y==null?void 0:y.glsl)??""));if(!A.ok){const j=[`The effect did not compile:
${A.log}`];return o.replaceChildren(...j.map(re=>P("p",{textContent:re}))),C(j)}const G=structuredClone(r),z={name:y.name||"effect",glsl:y.glsl,params:y.params??[],intensity:y.intensity??1,enabled:!0},O=G.effects.findIndex(j=>j.name===z.name);return O>=0?G.effects[O]=z:G.effects.push(z),Y.setScene(G)},async screenshot(){if(!l)throw new Error("There is no picture yet. Create a scene first.");return a.render(performance.now()/1e3),a.toPNG(Math.max(1,Math.floor(1024/a.readGrid().width)))},async exportAs(m,y){if(!l)throw new Error("There is no picture yet. Create a scene first.");if(a.render(performance.now()/1e3),m==="png")return a.toPNG(y==null?void 0:y.scale);if(m==="gif")return tn(a,y);if(m==="video"||m==="webm"||m==="mp4")return nn(a,y);const A=w.current();if(!A)throw new Error("There is no picture yet. Create a scene first.");const G={version:1,scene:structuredClone(r),source:{kind:A.kind,dataUrl:await vn(A.blob)}};if(m==="html")return new Blob([on(G,ln)],{type:"text/html"});if(m==="scene")return new Blob([JSON.stringify(G)],{type:"application/json"});throw new Error(`Unknown format "${m}". Use png, gif, video, html or scene.`)},describe(){return{looks:pe.map(m=>({id:m.id,label:m.label})),ditherModes:Qe,palettes:ye,builtInEffects:Ie.map(m=>({name:m.name,params:m.params})),loopSeconds:Ke(r),effectContract:at,sceneFields:{"motion.kind":"none | drift | flow","motion.amount":"0 to 0.2","motion.speed":"0 to 4","dither.grid":"whole number 16 to 1024 (pixels across)","dither.strength":"0 to 1","dither.animate":"0 to 1","dither.cell":"2 to 32 (halftone dot size)","dither.angle":"0 to 180 (halftone)",palette:'{kind:"preset",name} | {kind:"custom",colors:["#rrggbb",...2 to 16]} | {kind:"auto",count:2 to 16}',"tone.brightness":"-1 to 1","tone.contrast":"-1 to 1","effects[]":"{name, glsl, params:[{label,min,max,value}] up to 4, intensity 0 to 1, enabled}; at most 8"}}}};async function D(m){try{const y=await m();y.ok||N(y.errors.join(" "))}catch(y){N(y instanceof Error?y.message:String(y))}}async function _(m){const y=fn(m.type,m.name);if(y==="unsupported"){N(cn);return}if(y==="scene"){await D(async()=>{let A;try{A=JSON.parse(await m.text())}catch{return C(["That file is not a Vibe Curator scene file."])}return Y.openBundle(A)});return}await D(()=>Y.loadBlob(m,y,m.name))}async function ee(){await D(async()=>Y.loadBlob(await(await fetch("./sample.jpg")).blob(),"image","sample.jpg"))}I.addEventListener("change",()=>{var y;const m=(y=I.files)==null?void 0:y[0];m&&_(m),I.value=""}),window.addEventListener("dragover",m=>{m.preventDefault(),n.classList.add("dragging")}),window.addEventListener("dragleave",()=>n.classList.remove("dragging")),window.addEventListener("drop",m=>{var A;m.preventDefault(),n.classList.remove("dragging");const y=(A=m.dataTransfer)==null?void 0:A.files[0];y&&_(y)}),F.addEventListener("click",m=>{l&&m.target===F&&(F.hidden=!0)});function V(){const m=Math.min(2,window.devicePixelRatio||1),y=n.getBoundingClientRect(),A=hn(y.width,y.height,i.width,i.height);t.style.width=`${A.width}px`,t.style.height=`${A.height}px`,a.resize(A.width*m,A.height*m)}new ResizeObserver(V).observe(n),V();const ae=m=>{l&&a.render(m/1e3),requestAnimationFrame(ae)};requestAnimationFrame(ae),x(pe[0].apply(r)),U();const xe=new URLSearchParams(location.hash.slice(1)).get("agent");xe&&sn(xe,Y,m=>{f.textContent=m})}new URLSearchParams(location.search).has("selftest")?wn():Tn();
