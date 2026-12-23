var Oa=Object.defineProperty;var Ba=(e,n,t)=>n in e?Oa(e,n,{enumerable:!0,configurable:!0,writable:!0,value:t}):e[n]=t;var co=(e,n,t)=>Ba(e,typeof n!="symbol"?n+"":n,t);(function(){const n=document.createElement("link").relList;if(n&&n.supports&&n.supports("modulepreload"))return;for(const a of document.querySelectorAll('link[rel="modulepreload"]'))o(a);new MutationObserver(a=>{for(const s of a)if(s.type==="childList")for(const i of s.addedNodes)i.tagName==="LINK"&&i.rel==="modulepreload"&&o(i)}).observe(document,{childList:!0,subtree:!0});function t(a){const s={};return a.integrity&&(s.integrity=a.integrity),a.referrerPolicy&&(s.referrerPolicy=a.referrerPolicy),a.crossOrigin==="use-credentials"?s.credentials="include":a.crossOrigin==="anonymous"?s.credentials="omit":s.credentials="same-origin",s}function o(a){if(a.ep)return;a.ep=!0;const s=t(a);fetch(a.href,s)}})();const Vo=["none","bayer2","bayer4","bayer8","blue-noise","halftone","floyd-steinberg","atkinson"],yn=["motion-cells","edge-echo","tracked-grid"],At=["rain","fire","light-flicker"],Xo=["mood","motion","depth","glow","atmosphere","intensity"],Jt={mood:.5,motion:.5,depth:.25,glow:.3,atmosphere:.2,intensity:.6},Qe={ambience:{kind:"none",gain:.4},music:{gain:.65},master:{gain:.8}},_t=["living-koi","drifting-cloud","blooming-flower"],uo=4e4,Ga=["light","balanced","full"],ja=["mono","ink-paper","greys4","moss4","ember4","dusk8"],fo=/^#[0-9a-fA-F]{6}$/;function Te(e){return typeof e=="object"&&e!==null&&!Array.isArray(e)}function $e(e){return typeof e=="string"?JSON.stringify(e):String(e)}function xn(e){const n=[];if(!Te(e))return{ok:!1,errors:["scene must be an object"]};const t=(m,w,k,B)=>{(typeof m!="number"||!Number.isFinite(m)||m<k||m>B)&&n.push(`${w} must be a number from ${k} to ${B} (got ${$e(m)})`)},o=(m,w,k,B)=>{(typeof m!="number"||!Number.isInteger(m)||m<k||m>B)&&n.push(`${w} must be a whole number from ${k} to ${B} (got ${$e(m)})`)},a=(m,w,k)=>{(typeof m!="string"||!k.includes(m))&&n.push(`${w} must be one of ${k.join(", ")} (got ${$e(m)})`)};e.version!==1&&n.push(`version must be 1 (got ${$e(e.version)})`);const s=e.source;Te(s)?(a(s.kind,"source.kind",["image","video","procedural","generated"]),s.kind==="procedural"&&a(s.ref,"source.ref",_t),typeof s.ref!="string"&&n.push(`source.ref must be text (got ${$e(s.ref)})`)):n.push("source must be an object");const i=(m,w)=>{if(!Te(m)){n.push(`${w} must be an object`);return}typeof m.label!="string"&&n.push(`${w}.label must be text (got ${$e(m.label)})`);const{min:k,max:B,value:Y}=m;typeof k!="number"||typeof B!="number"||typeof Y!="number"||!Number.isFinite(k)||!Number.isFinite(B)||!Number.isFinite(Y)?n.push(`${w} needs numeric min, max and value`):(k>B||Y<k||Y>B)&&n.push(`${w}.value must be between its min ${k} and max ${B} (got ${Y})`)},r=e.motion;Te(r)?(a(r.kind,"motion.kind",["none","drift","flow"]),t(r.amount,"motion.amount",0,.2),t(r.speed,"motion.speed",0,4)):n.push("motion must be an object");const l=e.effects;Array.isArray(l)?(l.length>16&&n.push(`effects can hold at most 16 entries (got ${l.length})`),l.forEach((m,w)=>{const k=`effects[${w}]`;if(!Te(m)){n.push(`${k} must be an object`);return}if(typeof m.name!="string"&&n.push(`${k}.name must be text (got ${$e(m.name)})`),typeof m.glsl!="string"&&n.push(`${k}.glsl must be text (got ${$e(m.glsl)})`),typeof m.enabled!="boolean"&&n.push(`${k}.enabled must be true or false (got ${$e(m.enabled)})`),t(m.intensity,`${k}.intensity`,0,1),!Array.isArray(m.params)){n.push(`${k}.params must be a list`);return}m.params.length>4&&n.push(`${k}.params can hold at most 4 entries (got ${m.params.length})`),m.params.forEach((B,Y)=>i(B,`${k}.params[${Y}]`))})):n.push("effects must be a list");const f=Te(s)&&s.kind==="generated",u=e.generator;if(f){Te(u)?(typeof u.glsl!="string"?n.push(`generator.glsl must be text (got ${$e(u.glsl)})`):u.glsl.length>uo&&n.push(`generator.glsl can be at most ${uo} characters (got ${u.glsl.length})`),Array.isArray(u.params)?(u.params.length>4&&n.push(`generator.params can hold at most 4 entries (got ${u.params.length})`),u.params.forEach((w,k)=>i(w,`generator.params[${k}]`))):n.push("generator.params must be a list")):n.push('generator must be an object with glsl and params when source.kind is "generated"');const m=w=>Array.isArray(w)&&w.some(k=>Te(k)&&k.enabled===!0);m(e.treatments)&&n.push("treatments need a picture, clip or built-in scene; a generated scene draws its own movement"),m(e.living)&&n.push("living effects need a picture, clip or built-in scene; a generated scene draws its own movement")}else u!==void 0&&n.push('generator is only used when source.kind is "generated"');const d=e.dither;Te(d)?(a(d.mode,"dither.mode",Vo),o(d.grid,"dither.grid",16,1024),t(d.strength,"dither.strength",0,1),t(d.animate,"dither.animate",0,1),t(d.cell,"dither.cell",2,32),t(d.angle,"dither.angle",0,180)):n.push("dither must be an object");const p=e.palette;if(!Te(p))n.push("palette must be an object");else if(p.kind==="preset")a(p.name,"palette.name",ja);else if(p.kind==="custom"){const m=p.colors;Array.isArray(m)?((m.length<2||m.length>16)&&n.push(`palette.colors needs 2 to 16 colours (got ${m.length})`),m.forEach((w,k)=>{(typeof w!="string"||!fo.test(w))&&n.push(`palette.colors[${k}] must look like #rrggbb (got ${$e(w)})`)})):n.push("palette.colors must be a list")}else p.kind==="auto"?o(p.count,"palette.count",2,16):n.push(`palette.kind must be one of preset, custom, auto (got ${$e(p.kind)})`);const g=(m,w)=>{(typeof m!="string"||!fo.test(m))&&n.push(`${w} must be a colour like "#a1b2c3" (got ${$e(m)})`)},x=(m,w)=>{typeof m!="boolean"&&n.push(`${w} must be true or false (got ${$e(m)})`)},y=(m,w,k,B)=>{if(m!==void 0){if(!Array.isArray(m)){n.push(`${w} must be a list`);return}m.length>k&&n.push(`${w} can hold at most ${k} entries (got ${m.length})`),m.forEach((Y,T)=>Te(Y)?B(Y,`${w}[${T}]`):n.push(`${w}[${T}] must be an object`))}};if(y(e.treatments,"treatments",4,(m,w)=>{a(m.kind,`${w}.kind`,yn),x(m.enabled,`${w}.enabled`),t(m.cellSize,`${w}.cellSize`,4,48),t(m.trail,`${w}.trail`,.05,4),t(m.glow,`${w}.glow`,0,1),t(m.density,`${w}.density`,0,1),t(m.response,`${w}.response`,0,3),g(m.color,`${w}.color`),t(m.sourceVisibility,`${w}.sourceVisibility`,0,1)}),y(e.living,"living",8,(m,w)=>{if(a(m.kind,`${w}.kind`,At),x(m.enabled,`${w}.enabled`),t(m.intensity,`${w}.intensity`,0,1),t(m.speed,`${w}.speed`,0,4),m.color!==void 0&&g(m.color,`${w}.color`),!Te(m.region))n.push(`${w}.region must be an object with x, y, width and height`);else for(const k of["x","y","width","height"])t(m.region[k],`${w}.region.${k}`,0,1);m.mask!==void 0&&(!Array.isArray(m.mask)||m.mask.length<3||m.mask.length>64?n.push(`${w}.mask must be a list of 3 to 64 points`):m.mask.forEach((k,B)=>{Te(k)?(t(k.x,`${w}.mask[${B}].x`,0,1),t(k.y,`${w}.mask[${B}].y`,0,1)):n.push(`${w}.mask[${B}] must be an object with x and y`)}))}),e.feel!==void 0){const m=e.feel;if(!Te(m))n.push("feel must be an object");else for(const w of Xo)t(m[w],`feel.${w}`,0,1)}if(e.audio!==void 0){const m=e.audio;!Te(m)||!Te(m.ambience)||!Te(m.music)||!Te(m.master)?n.push("audio must be an object with ambience, music and master"):(a(m.ambience.kind,"audio.ambience.kind",["none","rain","wind","fire","room","water"]),t(m.ambience.gain,"audio.ambience.gain",0,1),t(m.music.gain,"audio.music.gain",0,1),t(m.master.gain,"audio.master.gain",0,1))}if(e.quality!==void 0&&a(e.quality,"quality",Ga),e.tone!==void 0){const m=e.tone;Te(m)?(t(m.brightness,"tone.brightness",-1,1),t(m.contrast,"tone.contrast",-1,1)):n.push("tone must be an object")}return n.length?{ok:!1,errors:n}:{ok:!0,scene:e}}function Ye(e){return{version:1,source:e,motion:{kind:"none",amount:.03,speed:.75},effects:[],dither:{mode:"bayer4",grid:320,strength:1,animate:0,cell:6,angle:45},palette:{kind:"preset",name:"mono"},tone:{brightness:0,contrast:0}}}function wn(e){const{kind:n,speed:t}=e.motion;if(n==="none"||t<=0)return 4;const o=(n==="flow"?2*Math.PI:4*Math.PI)/t;return Math.min(8,o)}function un(e){if(!/^#[0-9a-fA-F]{6}$/.test(e))throw new Error(`Not a #rrggbb colour: ${e}`);const n=parseInt(e.slice(1),16);return[n>>16&255,n>>8&255,n&255]}function gt(e){return"#"+e.map(n=>Math.max(0,Math.min(255,Math.round(n))).toString(16).padStart(2,"0")).join("")}function _e(e){return e<=.04045?e/12.92:Math.pow((e+.055)/1.055,2.4)}function za(e,n,t){return Ha(_e(e),_e(n),_e(t))}function Ha(e,n,t){const o=Math.cbrt(.4122214708*e+.5363325363*n+.0514459929*t),a=Math.cbrt(.2119034982*e+.6806995451*n+.1073969566*t),s=Math.cbrt(.0883024619*e+.2817188376*n+.6299787005*t);return[.2104542553*o+.793617785*a-.0040720468*s,1.9779984951*o-2.428592205*a+.4505937099*s,.0259040371*o+.7827717662*a-.808675766*s]}function yt(e){return za(e[0]/255,e[1]/255,e[2]/255)}const vt={mono:["#000000","#ffffff"],"ink-paper":["#1b1a17","#f2ead8"],greys4:["#000000","#555555","#aaaaaa","#ffffff"],moss4:["#0f2a1d","#2f5d3a","#7fa650","#d7e8a0"],ember4:["#1a0f1f","#7a1f3d","#e2622b","#ffd9a0"],dusk8:["#0d0b1e","#2a1f4e","#5a2d82","#b0408c","#f26a5b","#f9b26a","#fde9b8","#ffffff"]},Wa=16384;function Qt(e,n){const t=yt(e),o=yt(n);return(t[0]-o[0])**2+(t[1]-o[1])**2+(t[2]-o[2])**2}function ho(e,n){const t=(e[0]+e[1]+e[2])/3,o=(n[0]+n[1]+n[2])/3;let a=0;for(let s=0;s<3;s++)a+=(e[s]-t-(n[s]-o))**2;return a}function _a(e,n){const t=e.slice(),o=28**2,a=20**2,s=Math.max(2,n.length*.003),i=[];for(let r=Math.floor(e.length/4);r>0;r--){const l=n.map(g=>({p:g,d:Math.min(...t.map(x=>ho(g,x)))})).filter(g=>g.d>o).sort((g,x)=>x.d-g.d);let f=[];for(let g=0;g<Math.min(l.length,400)&&(f=l.filter(x=>ho(x.p,l[g].p)<a&&Qt(x.p,l[g].p)<60**2).map(x=>x.p),!(f.length>=s));g+=Math.max(1,Math.floor(Math.min(l.length,400)/24)))f=[];if(!f.length)break;let u=-1,d=1/0;for(let g=0;g<t.length;g++)for(let x=g+1;x<t.length;x++){if(i.includes(t[g])||i.includes(t[x]))continue;const y=Qt(t[g],t[x]);y<d&&(d=y,u=x)}if(u<0)break;const p=[0,1,2].map(g=>Math.round(f.reduce((x,y)=>x+y[g],0)/f.length));t.splice(u,1,p),i.push(p)}return t}function Va(e,n){const t=e.width*e.height,o=Math.max(1,Math.ceil(t/Wa)),a=[];for(let d=0;d<t;d+=o){const p=d*4,g=e.data[p+3]/255;a.push([Math.round(e.data[p]*g),Math.round(e.data[p+1]*g),Math.round(e.data[p+2]*g)])}const s=d=>{let p=0,g=0;for(let x=0;x<3;x++){let y=255,m=0;for(const w of d)w[x]<y&&(y=w[x]),w[x]>m&&(m=w[x]);m-y>p&&(p=m-y,g=x)}return{widest:p,channel:g}},i=a.length?[a]:[];for(;i.length&&i.length<n;){let d=-1,p={widest:0,channel:0};if(i.forEach((m,w)=>{const k=s(m);k.widest>p.widest&&(d=w,p=k)}),d<0)break;const g=i[d],x=p.channel;g.sort((m,w)=>m[x]-w[x]);let y=g.length>>1;for(;y>1&&g[y][x]===g[y-1][x]&&g[y][x]!==g[0][x];)y--;g[y][x]===g[0][x]&&(y=g.findIndex(m=>m[x]!==g[0][x])),i.splice(d,1,g.slice(0,y),g.slice(y))}const r=new Set,l=[];for(const d of i){const p=[0,0,0];for(const y of d)p[0]+=y[0],p[1]+=y[1],p[2]+=y[2];const g=[Math.round(p[0]/d.length),Math.round(p[1]/d.length),Math.round(p[2]/d.length)],x=gt(g);r.has(x)||(r.add(x),l.push(g))}const f=[0,0,0],u=[255,255,255];return l.length===0?[f,u]:(l.length===1&&l.push(Qt(l[0],f)>=Qt(l[0],u)?f:u),l.length>=6?_a(l,a):l)}function bt(e,n){return e.kind==="custom"?e.colors.map(un):e.kind==="auto"?n?Va(n,e.count):vt.mono.map(un):(vt[e.name]??vt.mono).map(un)}function Xa(e){const n=[...e].sort((t,o)=>yt(t)[0]-yt(o)[0]);return Array.from({length:8},(t,o)=>n[Math.round(o*(n.length-1)/7)])}const Ya="vu4STdC7Wim0BqN/O26qyDdnzJTrtUyaezv4mDXlQxrSO/qezjxuD4fhOXr6Wa4HZLo3HJFhv/tWj2bx0rRhGXU9suAEPf+ITeJmG9D8EHsi9wxAXgHYKL1oHoDRY6t3ik+uLBe89y/OHbyeDzCF7SR726zyMEmmKeSjIVQBiOOgKIVkm3GpFcI277BKlGDns1CAweJ1ilbuCNyxTQn+K8EF11+BolSWd1zrSdRw3E7AlwxZdMkDd9UTRHqsMNZIDPnFHOsu012ZdSaJAcEvQ43WH6EssRjNnUSQL3a9lVjrcJDzQeQB3D6oB4q2HKY5bP5Dixnrlrhfi8Pc/pltuV+TQVe0kEb0CtrJVPR33qcIbPNYkEL/MW64XPUU3z4XojoSwyJpsCfA/mszWPaOAssgtd+iOlEk9zhuCFs/HOYv03bbEHkit4Q6Z6winBVazDS0E+Zkv4IN6CPJnmB/0GXjr1J7049Ofxmc4r8pYuecUngtZNWA5BGcsyyRza2AvwSmKfvJZt9QoQ/nQmq4+H6YSNN7BZ9R0aiJSzG08ybAgi6b6g0272PXQ4ULerBFg9oN9cMGrmjKVdX0dw/vRlbzaYo4mAKpKPJ3vpHcLkwf4XMppsol9DxlEnjXDlGUA0z9Fl+8o8sHsSXIT+/MEDC9qFmRRyuVPIQdS6ReJZ56ILVOwFrtQ4zGGzVcCYbHowO+Ve0/Yo0a4738jGipNt+2ccmEQiN1i1j1p2w3j135bEAheuK6/Qmr5zTC4IrXxz/qCuJ8GLluWNaf/a5y5mFA/IgXl9q5c6BTOSHix3xinD4g2Zb6SuMwkxDbH6PiGpbM8KQSV3PZYHmSAm47EGGlknEloNgw9gaDSSPPOhaVtWwyxXcISi7UAJW4RQr3KRHxrlkEa7YXxmNGg8JyQ7d9B2I10oshQ8cVtu1Trvx/GNg1ykpjka0/4LhmkFTxK9sNqetZ4qj4gF7ub6FbibnRT3rpoDfco3zqr/0xANFWKd+ev0vstJov+Ugj0JgtSO1YsYf/DcwicpgY7QGqwYBYjUginTlrHcAryxPmL9pCapExHMyGDFU9JwubXeaMqftIhhx1AmffflykiHMJw5C7AmkdpzuB6U/HNH7WbkURz/K5esgP0JVEsItPfqsdmwLlqb1IY+yZ1b11SLV4OhVsuTDP96g7HboL2DTqXt4geD7xwXXdW7oP9V6jPiX5n3E3AmH6h1PsdAf1OtNj/HvLWRRw/ia2G2eN3RjOJO2X1AtlmleJyVLvjWq9G7E4+6rSmC1OB50tqYkfweaMu1IorNyTQiq6GNlZoyK5CU21OPKIPJfRfET5MFfwhmPBT4LvQN4VK+ZyqyRG+FSdaolRDl/litDzakTadU4IYhrhh8hNG6XjaKsykM1pheEra58kw90FVqcRya8EnUCsBzKlIrF/v0udCTjHlAB91xHkLL5/F649HoLMDPyYstJ2pwll6HfDBoJG/3kU8EWXyO4LgEurdi/pj1CDbcUg33L6WsltBf5o0ob1XtmpLcNBdJbXROxvw16ZtjFnPyDxL0f/O5kt9Vadyw62US2tEHlXsehiG/a5adUj5Dj3fkvMjxPlSZk0rR9CuRRwSvFhtPQFaKgkkwL4SRbmpst+VpTFfboSsm053SVikuDFYNs+IY011plGiA08obgVXrEOpDt6oCfdg1jqeqIo6IQQkh9XyTf9Vd01qNJ7WooD468QZyDaXo7PDIut7zp0HIOi+bnPbAG+J8xf/XdOz4Yv62gh9MJftxfEB9VPkb87z6g1hbOcEojLeGQn7Ty8K29D0eydT/YiRexzTsQApfQ0CWhNFaXyVHTkqyGSA/GcxFTTs0YBcjn3lG82+mUE4lBu2+4eSnC1Qgy9kA+i3VT1oieCOwGqesGfGC+EXM5HupfZhzndgTGRCUPB22ZBI3MHkHzcluyJUSanxxezeZ4kuQlhfOfSLOWf803GaxiYfAy/V7bUZjHkWrv82Zshbd9VJsaeXR22+Z9ZfjOo5rVM/zgaXC7OD7DlYIdJ6jJa/4lAxy6jA2CCGl0yf/5HzTXabPyPFvGXCD6PZws/6owOfP0Ec+lJ0WMXzuoOixx92Jqu7b+hTG3GPgrYI5HTrRTXnfZTuo37SdevzgCmJbRekxtGK3NOuIHRH695xliyMqZFty+oEoY3qytquFHPXxAqZ0N3Fukqf5r5dLpkDYFNcRuFEG05w5socpLoY4ngBu6lwuCfzCNg4VL0K6IU89Jl4onWavW+c++ORPubOum8ic0I2oezWdwbUjGl9D7J7jKxQ+bWIXkK5EMWUzW9cE2DOFt8BT/rpxKXQs6IcEwjmRJaHD2TBVDUGcgAdiWjcUv2mF8x+wanv4vQAFabIZBfxSePpVrwsmPC+KrUEfojr8oU97VpjDZ1u2UC3Ta9fclA96DOXeEloGOBst1Y8g00rBzGR5J0PGTvR4Hjb7jgBXjzTQzMPpQui3YhmHtCktpmLpBK3Q78yiXrslr+kQvlcbh/Kat4tzjmTi6QGsSF0lV36LcezuUoEbQtxRU4T6nQn2u6gxveUATbPVrrwFcJ6qHVHX2vXEmReT0ZoSpTpzEGTuwQSP6GEsD3bK09YeYpjQBqn1GDpG6S/VukiPdjGT7dMPpwobz0Z7TQDi+qgT91U8QzlyDZDKnNhGrH7GXUk8Rn2ZYczGabB0namAi3of9C1zTzCsjeUBp21Am+LITFAVusRxN/LJUafqBszPQluwH2Z+a8b/YsTu+tGEGCHvs8h7MzcVLeOrl9KPNwTRplwIUWs19CL76fO+ZMcZrsbrSWJdDlXcZK2Dj/TRWVXOCOpUQRgzueYtgON9ybvE+pFlgD8r6lJovoWssUiOPPLZtV3XSZ+IAD7ocfqcoRRYge8miNOqoI7m2sA4vbNK4cbyrPs1XUA8B/llZzAPAqbuKa0n5EDvhyGa8zoL44gK4L7zwlxRlmrlfQaTP7W+E11lDED/x3mCOFWOe5ZHrHTu2GYf0ijvBEH7T7xI1e1oC1MGYhntVhxUuP/WZQBfVEbseKsEzXlt9BD7OSfSSnvAl4QLAtVNu3MsobRSfwnBPXOQahcDSqeN9oLEcZsD4J9knE6FWKN6sB0nYX3qNg1ZMVXukIhTUge/HFTgPNZJPwo96KaccVSPeRcqPTBkByr5LFSti7FVScDc2E5ZrKWYwWd68I8R9/7UAplcV9HLoq+jZ2p1j+vaJhLdyg9ERvKloavQLpfqJkCuVSfraN+lYn6nsNYOfIOeupYjRxJ+qk0yySQr5s2Jtes+lGMu9TebSa3CLLbARGixlyNoUWq+GDNvhQlzrQJazDMfRfLcoUaLU99ZWCJHKMTQb4wBB5PWf/W96hMFETy4MMa6uQAuNBDFK3Ppjo06r5vlzlxgVBzZxvrh5041WHQhGdHuRDn9yLHKQvSbL/G9m2nkuP2rMCwB58EPm3dCX3T9ohymSi0W6K7Q9/Jlk4gQmmJ1P+t2AM1S3wwge1/3feyGuGu3gDT9RcyuEBWMRrPB9m8DBVgp1J0WSSQd2nN5S6fP8zhR72KmLVsGjHF99K0nqacIwk6kiIZUySNhxjkUysDVfpNvx1uBNqiaYxl/OCy6QXxuk387ArwwOIWsYIYEETWcJJqMiTGkX6jLZtkx3sNRZOyHSfvhDebaDUvQAw7NMnpsORI0CZ8iTWdRRV3wRDYowjcgmFUehr9Bl77qXhjq/pDXg5VOigMQZR8jyxYb+V8ag4Hfs/rCbrWT/1nmlAjW4XYKjkfFG8QezGqCm6eta04Fyo3BuYOK5O1DEec8sqa5nXvACBzXLknSnNhArXLGUA435dkMl8FIqwIH+4E/jNSO4G0DIOoV8IhklqkfwzC0qWyD14us8njqFnu08D9z1WIP1osCRbu30Wp1XnRbmCzVCy2Qgz9EvNatlR5FyiLYW4clfB+YTbtTP10A9WoXHxFCn9VA5j4AX7PonaoIKs3o00nEfwDzrbZvwxdKBZ+hiTJkV2uWWnBTeZEDLGdQ3WOpsoj2k8IW+ZF6VA5CaxhLtnjqvqhkd5vhPrLF8dwgp2uBTTjMSYSrUHkMQR2z+nb7/2nuQjjuh2/bOLRvCVU/wa4rER5sdS335dv3jYXjnlR9ggNqHKKVurS8l58EVl7VDhYCxt9R6BzkfuJq97LtUKYTkVVtZEwB1i4AStI2apf89IW6aNA7ss6h2XAMUenQd9wm8K8Y7kc5cGtDGa0SiJPauADK1d6DepaYkEXepMjt+DzLNwK6JQgSrCbefHRAFtK+97NP9Iqms98VKP+WvRVvZDtlUYNtQg+lnagxGlwQb7ylLhLp10F1LR+JjDFbgmSJoN+YcK7dWdSoU0EZLywou3DWnOlhOH1bEte0a1KKQYlNyBpcFmRYqoGUpu8lR3JppBisYF1vC8NEYfgWr/qnjtZT+sxmg8FPqmXN6uVDkZ1UatIVvtvApcossL6DuEwGEkPP0PnOd1NMblti+U2mLnErdrTYQok3bJ4aU8WwA1uhzXVzKUt3HJGtFwKIHgn133hN11MkyA/BvfX5dv1QLvec5sUyq6CPRkjAFDzhmuM3zTHf6vXBKyCFQq2JTL41GXeucf9gBTjjBHm/0TvHQnkzgVv57RJJlwM7IW+EetMpoLrOJ+00KZIFCj+miHTPOgWzCaP8/sZ4f2eLEThmwlxweiYs983a/vfQeyYz3uBMiwV/UCaudAyIpMwyaAXedQw0WOElyqccDgfSfBDLlvBNuG4xd7Lp89vBpL8Teq+4I6tkiMK0ERYMHWUY/NpE9t4n1EjrVWpw7zZJPgpBLShx32M7fwLdkNOrJa6pY3yimyR27CpE/UZJbncMRgDEzTZ/IVwqTldJofOekqFn7aLhKhI+szGd98KtEFOXK9KGulX891GYVMlfVvEEbSd1P3lRHuWgD5Ht4LNY8k3Jy9G5Yu2WxWIr3zWISmcfhAlMD+Wc9xw2KVu0J2sf5Lj/E64wGVR6Tjyl0kxIamIuQUf2HONY28gK9No85XsH0/celSroAE/ohLDrDeA8hbrQplNoOtCor7SgvZnlsiyQtVs3PBKv9mNQR5oNgz/miRrcI/oiDYQmsoiP15F+MC9iuMC+E/y6s215UsZTyWH+B6tuwbSeE7IaZs8xiE6Wqc2RqLTdcPu46s8kQYV7sCSy/bB/x7qQ7uxQVjQb6UT8ytYcF0nV0easB4+rt+7k7EKUWQ055dstuByzdQvjOqQX35MqNegutTH79p5pd6zfBec5RKZOJXnDuq2SLyMmmfE0H5MBPojO8GRhhT1g6kh2LlBXMr8m0BVSazk+IE1CBgxQbptD4Wc94uhgqyPiabtx7osCzCGHbQUo5tpoMd53nUj1TYuChRnOCJrCdwNvsWzKpTvxSIxJvsaRJ2WI3rsUuZaSLIlNBFnvhS0m/hD4A7yguCQJL4Lg==",Yo=Uint8Array.from(atob(Ya),e=>e.charCodeAt(0));function Ko(e){let n=2,t=[0,2,3,1];for(;n<e;){const o=new Array(n*n*4),a=n*2;for(let s=0;s<n;s++)for(let i=0;i<n;i++){const r=4*t[s*n+i];o[s*a+i]=r,o[s*a+i+n]=r+2,o[(s+n)*a+i]=r+3,o[(s+n)*a+i+n]=r+1}t=o,n=a}return Float32Array.from(t,o=>(o+.5)/(e*e))}function kn(e,n){return Math.floor(e*24*n)}function Ka(e){let n=Math.PI*e*e;return e>.5&&(n-=4*(e*e*Math.acos(.5/e)-.5*Math.sqrt(e*e-.25))),Math.min(.9999,n)}function Jo(e){const n=(t,o)=>(t%o+o)%o;return{x:n(7*n(e,64),64),y:n(13*n(e,64),64),cells:.37*n(e,4096)}}function Ja(e,n){const t=Jo(kn(n,e.animate));if(e.mode==="bayer2"||e.mode==="bayer4"||e.mode==="bayer8"){const o=e.mode==="bayer2"?2:e.mode==="bayer4"?4:8,a=Ko(o);return(s,i)=>a[(i+t.y)%o*o+(s+t.x)%o]}if(e.mode==="blue-noise")return(o,a)=>(Yo[(a+t.y)%64*64+(o+t.x)%64]+.5)/256;if(e.mode==="halftone"){const o=e.angle*Math.PI/180,a=Math.cos(o),s=Math.sin(o),i=t.cells*e.cell;return(r,l)=>{const f=r+i,u=(f*a+l*s)/e.cell,d=(-f*s+l*a)/e.cell,p=u-Math.floor(u)-.5,g=d-Math.floor(d)-.5;return Ka(Math.sqrt(p*p+g*g))}}return()=>.5}const Zt=.2126,en=.7152,tn=.0722,Qa=e=>e<0?0:e>1?1:e,fn=Float32Array.from({length:256},(e,n)=>_e(n/255));function Qo(e,n){const t=e.width*e.height,o=new Float32Array(t*3),a=e.data;for(let u=0;u<t;u++){const d=u*4;if(a[d+3]===255)o[u*3]=fn[a[d]],o[u*3+1]=fn[a[d+1]],o[u*3+2]=fn[a[d+2]];else{const p=a[d+3]/255;o[u*3]=_e(a[d]/255*p),o[u*3+1]=_e(a[d+1]/255*p),o[u*3+2]=_e(a[d+2]/255*p)}}const s=n.length,i=new Float32Array(s*3),r=new Float32Array(s*3),l=new Float32Array(s);n.forEach((u,d)=>{const p=_e(u[0]/255),g=_e(u[1]/255),x=_e(u[2]/255);i.set([p,g,x],d*3),r.set(yt(u),d*3),l[d]=Zt*p+en*g+tn*x});const f={width:e.width,height:e.height,data:new Uint8ClampedArray(t*4)};return{n:t,lin:o,count:s,palLin:i,palLab:r,palLum:l,out:f}}function Zo(e,n,t){e.data[n*4]=t[0],e.data[n*4+1]=t[1],e.data[n*4+2]=t[2],e.data[n*4+3]=255}const ze={dark:0,light:0,q:0,nearestIsDark:!0};function ea(e,n,t,o){const{palLab:a,palLin:s,palLum:i,count:r}=e;let l=0,f=0;if(r===2&&i[0]!==i[1]){Za(e,n,t,o);return}const u=Math.cbrt(.4122214708*n+.5363325363*t+.0514459929*o),d=Math.cbrt(.2119034982*n+.6806995451*t+.1073969566*o),p=Math.cbrt(.0883024619*n+.2817188376*t+.6299787005*o),g=.2104542553*u+.793617785*d-.0040720468*p,x=1.9779984951*u-2.428592205*d+.4505937099*p,y=.0259040371*u+.7827717662*d-.808675766*p;let m=1/0;for(let k=0;k<r;k++){const B=g-a[k*3],Y=x-a[k*3+1],T=y-a[k*3+2],H=B*B+Y*Y+T*T;H<m&&(m=H,l=k)}f=l;let w=1/0;for(let k=0;k<r;k++){const B=s[k*3]-s[l*3],Y=s[k*3+1]-s[l*3+1],T=s[k*3+2]-s[l*3+2];if(B*B+Y*Y+T*T===0)continue;const H=g-a[k*3],ee=x-a[k*3+1],L=y-a[k*3+2],G=H*H+ee*ee+L*L;G<w&&(w=G,f=k)}En(e,l,f,n,t,o)}function En(e,n,t,o,a,s){const{palLin:i,palLum:r}=e,l=r[t]>=r[n],f=l?n:t,u=l?t:n,d=i[f*3],p=i[f*3+1],g=i[f*3+2],x=i[u*3]-d,y=i[u*3+1]-p,m=i[u*3+2]-g,w=Zt*x*x+en*y*y+tn*m*m;ze.dark=f,ze.light=u,ze.nearestIsDark=l,ze.q=w>0?Qa((Zt*(o-d)*x+en*(a-p)*y+tn*(s-g)*m)/w):0}function Za(e,n,t,o){const{palLab:a}=e,s=Math.cbrt(.4122214708*n+.5363325363*t+.0514459929*o),i=Math.cbrt(.2119034982*n+.6806995451*t+.1073969566*o),r=Math.cbrt(.0883024619*n+.2817188376*t+.6299787005*o),l=.2104542553*s+.793617785*i-.0040720468*r,f=1.9779984951*s-2.428592205*i+.4505937099*r,u=.0259040371*s+.7827717662*i-.808675766*r,d=(l-a[0])**2+(f-a[1])**2+(u-a[2])**2;(l-a[3])**2+(f-a[4])**2+(u-a[5])**2<d?En(e,1,0,n,t,o):En(e,0,1,n,t,o)}function es(e,n,t,o){const a=Qo(e,n),{lin:s,out:i}=a;for(let r=0;r<e.height;r++)for(let l=0;l<e.width;l++){const f=r*e.width+l;ea(a,s[f*3],s[f*3+1],s[f*3+2]);const u=ze.nearestIsDark?ze.q*o:1-(1-ze.q)*o;Zo(i,f,n[t(l,r)<u?ze.light:ze.dark])}return i}const ts={"floyd-steinberg":[1,0,7/16,-1,1,3/16,0,1,5/16,1,1,1/16],atkinson:[1,0,1/8,2,0,1/8,-1,1,1/8,0,1,1/8,1,1,1/8,0,2,1/8]};function ns(e,n,t,o){const a=Qo(e,n),{lin:s,palLin:i,count:r,out:l,n:f}=a,u=ts[t],d=new Float32Array(f*3),p=e.width,g=e.height;for(let x=0;x<g;x++)for(let y=0;y<p;y++){const m=x*p+y;ea(a,s[m*3],s[m*3+1],s[m*3+2]);const w=ze.dark*3,k=ze.light*3,B=ze.q,Y=i[w]+B*(i[k]-i[w])+d[m*3],T=i[w+1]+B*(i[k+1]-i[w+1])+d[m*3+1],H=i[w+2]+B*(i[k+2]-i[w+2])+d[m*3+2];let ee=0,L=1/0;for(let O=0;O<r;O++){const Q=Y-i[O*3],ue=T-i[O*3+1],E=H-i[O*3+2],A=Zt*Q*Q+en*ue*ue+tn*E*E;A<L&&(L=A,ee=O)}Zo(l,m,n[ee]);const G=(Y-i[ee*3])*o,K=(T-i[ee*3+1])*o,Z=(H-i[ee*3+2])*o;for(let O=0;O<u.length;O+=3){const Q=y+u[O],ue=x+u[O+1];if(Q<0||Q>=p||ue>=g)continue;const E=(ue*p+Q)*3;d[E]+=G*u[O+2],d[E+1]+=K*u[O+2],d[E+2]+=Z*u[O+2]}}return l}const qn=["You write GLSL ES 3.0-syntax fragment-shader effects for an ambient desktop-background renderer.","The user describes an effect in plain language; you return the code.","","You write exactly one function, plus any helpers it needs:","","    vec4 effect(vec2 uv, vec4 src)","","- uv is the texture coordinate, 0..1, and uv.y = 0 is the TOP. It is a place on the screen, so to","  attach something to a spot in a photo, set motion.kind to none; drift moves the photo under it.","- src is the already-composited scene colour at uv (premultiplied alpha).","- Return the modified colour, also premultiplied.","","You may NOT define main(), declare uniforms, or use preprocessor directives.","The harness supplies all of that and inserts your code into it verbatim.","","The harness already declares these, ready to use:","","    uniform sampler2D uTexture;   // the scene; prefer the src argument","    uniform float uTime;          // seconds since session start, always rising","    uniform vec2  uResolution;    // render size in pixels","    uniform float uEnergy;        // session arc energy, 0..1","    uniform float uIntensity;     // the user's Intensity slider, 0..1","    uniform float uP0, uP1, uP2, uP3;  // your own tunable knobs","    uniform mat4  uPaletteLo/Hi;  // scene colour ramp — use palette(), not these","    uniform vec4  uAudioLo/Hi;    // spectrum — use audio(), not these","","    vec3  palette(int i)   // ramp colour, index 0..7 (dark -> light)","    float audio(int i)     // spectrum band, index 0..7, 0..1","    // audio() is live once the scene's sound is started (0 = bass .. 7 = treble) and 0 before,","    // so add it on top of motion driven by uTime; never make it the only thing that moves.","    float hash11(float), hash21(vec2), noise21(vec2)","","HARD CONSTRAINTS — violating these gets your code rejected before it compiles:","- No while loops and no do loops. GPU hangs take the whole tab down.","- Write every loop exactly as: for (int i = 0; i < N; i++) { ... } with N a whole number, at most 64 steps,","  braces around the body, and the counter never changed inside it. Float loops are not accepted.","- All loop counts in the effect multiplied together must not exceed 4096.","- No uniform declarations, no main(), and no line starting with # of any kind.","","STYLE:","- This runs behind someone working, for hours. Subtle beats spectacular.","  Prefer low-amplitude, slow, non-repeating motion over strobing or fast cycles.","- Explicit intent overrides that ambient default. If the user asks for bold,","  psychedelic, kaleidoscopic, fractal, acid, trippy, or full-screen motion,","  make the transformation clearly visible while still avoiding rapid flashes.","- Drive motion from uTime and scale amplitude by uEnergy so the effect settles","  as the session does.","- Take colour from palette() rather than inventing hex values. That is what","  keeps a generated effect looking like it belongs to the scene it lands on.","- Never fully replace src unless the user explicitly asks for that; an effect","  that erases the scene underneath is almost never what was wanted.","","MAKE IT TUNABLE — this is what turns a one-off generation into a usable tool:","- Multiply your overall effect strength by uIntensity so the global Intensity","  slider works without you doing anything special.","- Expose 2 to 4 of the effect's most expressive qualities as uP0..uP3, and",'  describe each in the params list with a human label ("Drift Speed", "Ripple','  Scale", "Bloom"), a sensible min/max, and a good default in value.',"- Use them in the shader. A declared-but-unused knob is a dead slider.",'- Pick qualities someone would actually want to change. Not "constant 3".',"","Return the function in the glsl field. Put a one-line human description in","notes, and a short kebab-case identifier in name."].join(`
`),os=["CHECK THE PHYSICS. These are the mistakes that make a scene look wrong at a glance:","- Gravity. Rain, snow, leaves and ash fall DOWN: p.y of a drop gets smaller as uTime grows. For a","  repeating falling pattern that is fract(p.y * k + uTime * speed), PLUS time. Smoke, sparks,","  bubbles and lanterns rise: MINUS time. Before you return, follow one drop through your own maths.","- Water reflects by mirror, and only by mirror. Write everything above the waterline as a function","  vec3 world(vec2 q). For a pixel at depth d below the line, the colour is world() at the point","  the same distance ABOVE the line (q.y = line + d * 1.0 to 1.6), with q.x nudged by small ripples","  that grow with d, then dimmed and tinted by the water. So the reflection of a light sits directly","  below that light as a broken vertical streak. Never paint a glow, beam or shape onto water by","  hand at the place it has in the sky.","- Draw whatever is in front of the water (rain, birds, a boat, rocks in the foreground) AFTER the","  reflection and in screen coordinates p, or it gets mirrored too and runs backwards down there.","- One light. Decide where it is and keep to it: faces toward it are lighter, shadows fall away from","  it, glow fades with distance from it. A beam starts at its source and widens away from it.","- Depth. Far things are smaller, slower, paler and lower in contrast. Near things are larger,","  faster and darker or sharper. Nothing changes size while crossing unless it comes nearer.","- Edges. Anything that travels enters and leaves outside the picture and wraps where nobody can","  see. Nothing pops into view, and no seam or straight cut line shows where two parts meet.","- The subject stays. Whatever the person asked for is in the picture at every moment, for hours.","  If it travels, have it circle, turn back, or be followed by the next one before it has gone;","  a train, whale or bird that crosses and leaves an empty scene for half a minute is a fault.","- Fill the frame. The subject takes a third of the picture or more, no large area is flat and","  empty, and it is never so dark that the subject is lost. Night scenes still need light."].join(`
`),as=`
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
`.trim(),Ct=["You write a complete animated picture as one GLSL ES 3.0 function. There is no photo underneath:","every pixel is yours. The result is then dithered into a small grid of pixels in a short palette,","so you are making living pixel art, not a film frame.","","    vec4 scene(vec2 uv)","","- uv is 0..1 across the picture, and uv.y = 0 is the TOP, which is upside down from what shader","  code usually assumes. So make this the FIRST line of scene() and draw everything with p:","      vec2 p = vec2((uv.x - 0.5) * uResolution.x / uResolution.y, 0.5 - uv.y);","  Now p.y is UP, like a graph: the top edge is +0.5, the bottom -0.5, the centre (0, 0), and p.x","  runs from -aspect/2 to +aspect/2. Every formula you know from other shaders works unchanged.","- Return the colour, alpha 1.0.","","The harness already declares these. Do not declare uniforms, main(), or any line with #.","","    uniform float uTime;          // seconds, always rising","    uniform vec2  uResolution;    // size in pixels of the picture you are drawing","    uniform float uEnergy;        // slow 0..1 swell; follows the sound once it is started","    uniform float uP0, uP1, uP2, uP3;  // your sliders, described in params","    vec3  palette(int i)   // the palette the picture is reduced to. Rarely useful here; see Colour","    float audio(int i)     // sound spectrum band 0..7, each 0..1; all 0 until sound is started","    float hash11(float), hash21(vec2), noise21(vec2)   // value noise, 0..1","","HARD LIMITS, checked before your code compiles:","- No while or do loops. Every loop is exactly: for (int i = 0; i < N; i++) { ... } with N a whole","  number of at most 64, braces around the body, and the counter never changed inside it.","- Every loop count in your code multiplied together must not exceed 4096, nested or not. A 4-step","  noise, 7 fish, 6 tentacles each and 16 specks is 4 x 7 x 6 x 16 = 2688. Keep loops few and short.","- GLSL keeps many ordinary words for itself. Do not name anything patch, sample, filter, input,","  output, active, common, half, flat, smooth, fixed, layout, resource, partition, cast or packed.","","WHAT MAKES ONE GOOD. Most first attempts are a blob on a gradient. Do better:","- Draw things, not noise. Build each subject from signed distances (circle, capsule, tapered","  segment, smooth union with smin) so it has a readable silhouette: a fish is a tapered body, a","  forked tail that swings, two fins and an eye. A flower is petals laid out by angle around a","  centre, each one a shaped distance, opening as a 0..1 bloom value rises.","- Animate the anatomy, not just the position. A fish bends: offset the body sideways by a sine","  wave that travels from head to tail and is larger at the tail. A petal unfolds from its base.","  Clouds change shape as they drift. Something that only slides looks like a sticker.","- Give each of many things its own life from a hash of its index: its own speed, phase, size,","  depth and colour. Never let two move in step.","- Layer for depth: a far layer (slow, dim, small), a middle layer with the subject, and a near","  layer (fast, large, soft or dark). Three layers read as a place; one reads as a diagram.","- Light it. Pick a light direction and keep to it: a lighter top edge, a darker belly, a soft","  shadow under things, a glow around what is bright. Use the distance field for an edge highlight.","- Edges: smoothstep across about one pixel (1.5 / uResolution.y), never a hard step.","- Design for the dither. Large shapes and strong differences in brightness survive any grid and","  palette, down to 200 pixels and four colours; hairlines, tiny text and subtle gradients turn to mud. Aim for a clear","  dark, a clear light and one or two tones between. Check the screenshot at the real grid.","- Colour: Return real colours of your own, chosen like a painter: a dark, a light, two or three","  related hues and one accent. Do NOT build the picture from palette(): by default the palette is","  picked FROM your picture, so a picture made of palette() comes out grey. Not a rainbow either.","  If the colours that matter still come out dull, or you recolour a light later, set your own with","  update_scene: palette {kind: custom, colors: 8 to 16 hex}, darks to lights plus each accent.","- Motion is for hours of looking. Slow, continuous, never repeating on a short obvious cycle:","  mix two or three sine waves with unrelated periods, or drive paths with noise21 of time.","  No flashing, no fast strobing.","- Something should always be moving, and nothing should ever jump. When a cycle restarts (a","  flower that blooms again), fade or reverse into it.",'- Expose two to four sliders people will actually want ("Fish", "Current", "Bloom speed",','  "Depth of water") and use every one of them. Use uEnergy and audio() only to add to motion',"  that already exists.","- Name your numbers. Every size, speed, count, brightness and position a person might want to","  change later goes at the top, one per line, with a comment saying what it is:","      const float GLOW_SIZE = 0.03; // how wide each firefly's glow is","  and the code uses the name. The page turns each one into a slider and each vec3(r, g, b)","  colour into a swatch, so a person can adjust the scene without anything being rewritten.","  Six to twelve named numbers is right. Write colours as plain vec3 literals, 0 to 1.","",...os.split(`
`),"","A WORKED EXAMPLE, to show the level expected: not to copy. Note the body that bends, the shadow","drawn before the fish, the light that never repeats, and that every slider is used.","",...as.split(`
`).map(e=>`    ${e}`),"    // end of example","","Return the code in glsl, the sliders in params (label, min, max, value), and a short name."].join(`
`),ss=`// Rebuilds the picture from characters. Each character is a 5x5 bitmap packed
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
}`,is=`// Traces the picture's edges in light on a dark ground.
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
}`,rs=`// Breathes with the scene's sound: bass swells the light, treble adds sparkle.
// With sound off it follows the slow built-in swell instead.
vec4 effect(vec2 uv, vec4 src) {
  float bass = max(audio(0), audio(1));
  float air = max(audio(5), audio(6));
  float r = length(uv - 0.5);
  float swell = (bass * uP0 + (uEnergy - 0.5) * 0.3) * smoothstep(0.9, 0.1, r);
  float spark = step(0.985 - air * 0.05 * uP1, hash21(floor(uv * 180.0) + floor(uTime * 12.0))) * air * uP1;
  vec3 c = src.rgb * (1.0 + swell) + spark;
  return vec4(mix(src.rgb, clamp(c, 0.0, 1.0), uIntensity), src.a);
}`,ls=[{name:"text mosaic",glsl:ss,intensity:1,enabled:!1,params:[{label:"Columns",min:40,max:120,value:80},{label:"Lift shadows",min:0,max:1,value:.5},{label:"Colour",min:0,max:1,value:0},{label:"Light in the letters",min:0,max:1,value:1}]},{name:"neon edges",glsl:is,intensity:1,enabled:!1,params:[{label:"Sensitivity",min:.5,max:8,value:3},{label:"Line width",min:.5,max:4,value:1.5},{label:"Picture underneath",min:0,max:1,value:.12}]},{name:"sound pulse",glsl:rs,intensity:1,enabled:!1,params:[{label:"Bass swell",min:0,max:2,value:1},{label:"Sparkle",min:0,max:1,value:.5}]}],cs=JSON.parse('[{"name":"psychedelic-fractal-vortex","notes":"A bold kaleidoscopic fractal vortex bends the source into rotating color symmetry, with bass expansion, midrange rotation and high-frequency sparkles.","glsl":"mat2 psyRotate(float a) {\\n    float c = cos(a);\\n    float s = sin(a);\\n    return mat2(c, -s, s, c);\\n}\\n\\nvec3 psySpectrum(float h) {\\n    vec3 wheel = 0.54 + 0.46 * cos(6.2831853 * (h + vec3(0.00, 0.67, 0.33)));\\n    vec3 ramp = mix(palette(4), palette(6), 0.5 + 0.5 * sin(h * 6.2831853));\\n    ramp = mix(ramp, palette(7), 0.22 + 0.18 * cos(h * 12.5663706));\\n    return mix(ramp, wheel, 0.58);\\n}\\n\\nvec4 effect(vec2 uv, vec4 src) {\\n    float aspect = uResolution.x / max(uResolution.y, 1.0);\\n    float bass = 0.65 * audio(0) + 0.35 * audio(1);\\n    float mids = 0.55 * audio(3) + 0.45 * audio(4);\\n    float highs = 0.55 * audio(6) + 0.45 * audio(7);\\n    float response = uP3;\\n    float t = uTime * (0.10 + uP1 * 0.28) + mids * response * 0.55;\\n\\n    vec2 p = (uv - 0.5) * vec2(aspect, 1.0);\\n    float radius = length(p);\\n    float symmetry = max(3.0, floor(uP0 + 0.5));\\n    float sector = 6.2831853 / symmetry;\\n    float angle = atan(p.y, p.x) + t;\\n    angle = abs(mod(angle + sector * 0.5, sector) - sector * 0.5);\\n    float pulse = 1.0 + bass * response * 0.16;\\n    vec2 fold = vec2(cos(angle), sin(angle)) * radius * pulse;\\n\\n    vec2 z = fold * (2.25 + 0.22 * sin(t * 0.7));\\n    vec2 constant = vec2(-0.48 + 0.08 * sin(t * 0.31), 0.56 + 0.08 * cos(t * 0.23));\\n    float trap = 10.0;\\n    float escaped = 0.0;\\n    float depth = clamp(uP2, 4.0, 18.0);\\n    for (int i = 0; i < 18; i++) {\\n        if (float(i) < depth && escaped < 0.5) {\\n            z = vec2(z.x * z.x - z.y * z.y, 2.0 * z.x * z.y) + constant;\\n            trap = min(trap, abs(length(z) - 0.72));\\n            if (dot(z, z) > 9.0) escaped = 1.0;\\n        }\\n    }\\n\\n    float filaments = exp(-trap * (18.0 + depth * 0.8));\\n    float tunnel = 0.5 + 0.5 * sin(22.0 * log(radius + 0.055) - t * 5.0 + filaments * 4.0);\\n    float spokes = 0.5 + 0.5 * cos(angle * symmetry * 2.0 + t * 1.7);\\n    float pattern = clamp(filaments * 1.15 + tunnel * 0.32 + spokes * 0.18, 0.0, 1.0);\\n\\n    vec2 warp = vec2(cos(angle), sin(angle)) * (0.025 + 0.035 * pattern);\\n    warp *= uIntensity * (0.55 + 0.45 * uEnergy);\\n    vec2 sampleUv = clamp(uv + warp * psyRotate(t * 0.25), vec2(0.002), vec2(0.998));\\n    float split = (0.0015 + highs * response * 0.006) * uIntensity;\\n    vec3 bent;\\n    bent.r = texture(uTexture, clamp(sampleUv + warp * split * 18.0, vec2(0.002), vec2(0.998))).r;\\n    bent.g = texture(uTexture, sampleUv).g;\\n    bent.b = texture(uTexture, clamp(sampleUv - warp * split * 18.0, vec2(0.002), vec2(0.998))).b;\\n\\n    float hue = fract(radius * 1.85 - t * 0.12 + pattern * 0.48 + mids * 0.18);\\n    vec3 color = psySpectrum(hue);\\n    float sparkle = pow(max(0.0, sin((angle + radius * 9.0) * symmetry + t * 3.0)), 18.0);\\n    sparkle *= highs * response;\\n    vec3 psychedelic = mix(bent, color * (0.52 + pattern * 0.92), 0.35 + pattern * 0.48);\\n    psychedelic += palette(7) * sparkle * 0.75;\\n    psychedelic += color * filaments * (0.20 + bass * response * 0.32);\\n\\n    float vignette = smoothstep(1.05, 0.18, radius);\\n    float strength = clamp(uIntensity * (0.72 + 0.28 * uEnergy), 0.0, 1.0);\\n    vec3 outRgb = mix(src.rgb, psychedelic, strength * (0.58 + 0.34 * vignette));\\n    return vec4(outRgb, src.a);\\n}","params":[{"label":"Kaleidoscope Symmetry","min":3,"max":12,"value":8},{"label":"Rotation Speed","min":0,"max":2,"value":0.62},{"label":"Fractal Depth","min":4,"max":18,"value":13},{"label":"Audio Response","min":0,"max":2,"value":1.35}],"slug":"psychedelic-fractal","prompt":"bold audio-reactive psychedelic fractal tunnel over the image with rotating kaleidoscopic symmetry, liquid radial distortion, rainbow cycling, recursive-looking geometry and glowing trails; bass expands, mids rotate and highs sparkle","provider":"codex","model":"hand-authored-v1"},{"name":"drifting-embers","notes":"Sparse, softly glowing motes rise slowly behind the scene with parallax layers, gentle sway and slow twinkle.","glsl":"vec3 emberLayer(vec2 uv, float aspect, float seed, float dens, float speed, float glowSize, float thresh) {\\n    vec2 st = uv * vec2(aspect, 1.0) * dens;\\n    st.x += sin(uTime * 0.043 + seed * 3.17) * 0.45;\\n    st.y += uTime * speed;\\n    vec2 cell = floor(st);\\n    vec2 f = st - cell;\\n    vec3 acc = vec3(0.0);\\n    for (int j = -1; j <= 1; j++) {\\n        for (int i = -1; i <= 1; i++) {\\n            vec2 g = vec2(float(i), float(j));\\n            vec2 id = cell + g;\\n            float r = hash21(id + vec2(seed * 17.3, seed * 5.1));\\n            if (r < thresh) continue;\\n            vec2 off = vec2(hash21(id + vec2(3.7, 1.9)), hash21(id + vec2(9.1, 5.3)));\\n            off.x += 0.14 * sin(uTime * 0.19 + r * 24.0);\\n            off.y += 0.06 * sin(uTime * 0.11 + r * 11.0);\\n            vec2 d2 = f - g - off;\\n            float d = length(d2);\\n            float sv = max(glowSize * (0.55 + 0.9 * hash21(id + vec2(2.2, 8.8))), 0.002);\\n            float core = exp(-(d * d) / (sv * sv) * 2.6);\\n            float halo = exp(-d / (sv * 3.0));\\n            float tw = 0.62 + 0.38 * sin(uTime * 0.33 + r * 31.0);\\n            vec3 col = mix(palette(5), palette(7), hash21(id + vec2(4.4, 6.6)));\\n            acc += col * (core + halo * 0.30) * tw;\\n        }\\n    }\\n    return acc;\\n}\\n\\nvec4 effect(vec2 uv, vec4 src) {\\n    float aspect = uResolution.x / max(uResolution.y, 1.0);\\n    float dens = max(uP0, 2.0);\\n    float spd = uP1;\\n    float gs = uP2;\\n\\n    vec3 g = vec3(0.0);\\n    g += emberLayer(uv, aspect, 1.0, dens, spd, gs, 0.80) * 1.00;\\n    g += emberLayer(uv, aspect, 2.0, dens * 1.63, spd * 0.62, gs * 0.72, 0.84) * 0.55;\\n    g += emberLayer(uv, aspect, 3.0, dens * 0.71, spd * 1.41, gs * 1.35, 0.88) * 0.35;\\n\\n    // soft vertical fade so motes appear and dissolve rather than pop at edges\\n    float fade = smoothstep(0.0, 0.22, uv.y) * smoothstep(1.0, 0.72, uv.y);\\n    float breath = 0.85 + 0.15 * sin(uTime * 0.07);\\n    float lift = 0.30 + 0.70 * uEnergy;\\n    float snd = 1.0 + 0.25 * audio(1);\\n\\n    g *= uP3 * uIntensity * fade * breath * lift * snd;\\n\\n    // mostly behind the scene, with a faint bleed through solid areas\\n    float behind = 1.0 - src.a * 0.85;\\n    return vec4(src.rgb + g * behind, src.a);\\n}","params":[{"label":"Density","min":3,"max":20,"value":8},{"label":"Drift Speed","min":0,"max":0.3,"value":0.055},{"label":"Glow Size","min":0.02,"max":0.35,"value":0.1},{"label":"Brightness","min":0,"max":1.5,"value":0.6}],"slug":"drifting-motes","prompt":"slow glowing particles drifting upward behind the scene, like embers or dust catching light, sparse and calm","provider":"anthropic","model":"claude-opus-5","elapsedMs":39829,"usage":{"input":1964,"output":3299}},{"name":"submerged-caustics","notes":"Slow layered caustic ripples with gentle refractive lensing and palette-tinted underwater light bands.","glsl":"float causticField(vec2 p, float t){\\n    float v = 0.0;\\n    float amp = 1.0;\\n    float sum = 0.0;\\n    for (int i = 0; i < 4; i++) {\\n        float fi = float(i);\\n        vec2 q = p * (1.0 + fi * 0.75);\\n        q += vec2(sin(t * 0.13 + fi * 1.7), cos(t * 0.11 + fi * 2.3)) * 0.7;\\n        float n = noise21(q + vec2(t * 0.06 * (1.0 + fi * 0.25), -t * 0.045 - fi * 3.1));\\n        v += amp * sin(6.2831853 * (n * 1.4 + t * 0.035 * (1.0 + fi * 0.3) + fi * 0.21));\\n        sum += amp;\\n        amp *= 0.55;\\n    }\\n    return v / max(sum, 0.0001);\\n}\\n\\nvec4 effect(vec2 uv, vec4 src) {\\n    float aspect = uResolution.x / max(uResolution.y, 1.0);\\n    float scale = mix(1.5, 9.0, clamp(uP0, 0.0, 1.0));\\n    float t = uTime * mix(0.15, 1.2, clamp(uP1, 0.0, 1.0));\\n\\n    vec2 p = vec2(uv.x * aspect, uv.y) * scale;\\n\\n    float e = 0.055;\\n    float c  = causticField(p, t);\\n    float cx = causticField(p + vec2(e, 0.0), t);\\n    float cy = causticField(p + vec2(0.0, e), t);\\n\\n    float amp = uIntensity * (0.35 + 0.65 * uEnergy);\\n\\n    // gentle lensing along the caustic gradient\\n    vec2 grad = vec2(cx - c, cy - c) / e;\\n    float lens = uP2 * 0.006 * amp;\\n    vec2 off = grad * lens;\\n    off += vec2(sin(t * 0.21 + uv.y * 3.1), cos(t * 0.17 + uv.x * 2.7)) * lens * 0.35;\\n\\n    vec2 uv2 = clamp(uv + off, vec2(0.001), vec2(0.999));\\n    vec4 bent = texture(uTexture, uv2);\\n\\n    // slight chromatic spread for a watery feel\\n    float ca = lens * 0.5;\\n    bent.r = texture(uTexture, clamp(uv + off * (1.0 + ca * 40.0), vec2(0.001), vec2(0.999))).r;\\n    bent.b = texture(uTexture, clamp(uv + off * (1.0 - ca * 40.0), vec2(0.001), vec2(0.999))).b;\\n\\n    vec4 col = mix(src, bent, clamp(uIntensity, 0.0, 1.0));\\n\\n    // caustic light bands: ridged, sharpened\\n    float ridge = 1.0 - abs(c);\\n    ridge = pow(clamp(ridge, 0.0, 1.0), mix(2.0, 9.0, clamp(uP3, 0.0, 1.0)));\\n\\n    float band = ridge * (0.55 + 0.45 * audio(2));\\n    vec3 lightCol = mix(palette(5), palette(7), 0.55 + 0.45 * ridge);\\n    vec3 shade = palette(2);\\n\\n    float glow = band * amp * 0.55;\\n    float dip = (1.0 - ridge) * amp * 0.05;\\n\\n    vec3 rgb = col.rgb + lightCol * glow * col.a + lightCol * glow * 0.25;\\n    rgb = mix(rgb, shade * col.a, dip);\\n\\n    return vec4(rgb, col.a);\\n}","params":[{"label":"Ripple Scale","min":0,"max":1,"value":0.42},{"label":"Drift Speed","min":0,"max":1,"value":0.3},{"label":"Lens Strength","min":0,"max":2,"value":0.8},{"label":"Caustic Sharpness","min":0,"max":1,"value":0.55}],"slug":"underwater-light","prompt":"make the background look like light refracting underwater: slow caustic ripples playing across everything, gentle lensing","provider":"anthropic","model":"claude-opus-5","elapsedMs":24181,"usage":{"input":1963,"output":2036}},{"name":"crt-phosphor-drift","notes":"Emulates an old CRT: slow rolling scanlines with a drifting bright band, radial chromatic fringing, soft phosphor bloom and a gentle vignette.","glsl":"vec3 tapRGB(vec2 p){ return texture(uTexture, clamp(p, vec2(0.0), vec2(1.0))).rgb; }\\n\\nvec3 phosphorGlow(vec2 uv, float rad){\\n    vec3 g = vec3(0.0);\\n    for(int i = 0; i < 12; i++){\\n        float a = float(i) * 0.5235988;\\n        float ring = (i < 6) ? 1.0 : 2.0;\\n        g += tapRGB(uv + vec2(cos(a), sin(a)) * rad * ring);\\n    }\\n    return g / 12.0;\\n}\\n\\nvec4 effect(vec2 uv, vec4 src){\\n    vec2 c = uv - 0.5;\\n    float r2 = dot(c, c);\\n    float amp = uIntensity * (0.35 + 0.65 * uEnergy);\\n\\n    // --- chromatic aberration, strongest toward the edges ---\\n    float ab = uP2 * 0.006 * (0.15 + r2 * 3.0) * uIntensity;\\n    vec3 col;\\n    col.r = tapRGB(uv + c * ab).r;\\n    col.g = src.g;\\n    col.b = tapRGB(uv - c * ab).b;\\n\\n    // --- soft phosphor bloom, tinted by the light end of the ramp ---\\n    float rad = 0.0015 + uP3 * 0.006;\\n    vec3 g = phosphorGlow(uv, rad);\\n    float lum = dot(g, vec3(0.299, 0.587, 0.114));\\n    vec3 tint = mix(palette(5), palette(7), 0.5 + 0.5 * lum);\\n    col += g * tint * uP3 * 0.55 * (0.6 + 0.4 * uEnergy) * uIntensity;\\n\\n    // --- rolling scanlines ---\\n    float lines = uResolution.y * 0.28;\\n    float roll = uTime * uP1 * 0.035;\\n    float scan = sin((uv.y - roll) * lines * 6.2831853);\\n    float depth = uP0 * 0.5 * amp;\\n    col *= 1.0 - depth * (0.5 + 0.5 * scan);\\n\\n    // --- slow drifting retrace band ---\\n    float bandPos = fract(uv.y * 0.5 - uTime * uP1 * 0.012);\\n    float band = exp(-pow((bandPos - 0.5) * 7.0, 2.0));\\n    col += palette(4) * band * 0.05 * amp;\\n    col *= 1.0 + band * 0.06 * amp;\\n\\n    // --- gentle vignette toward the darkest ramp step ---\\n    float vig = smoothstep(0.95, 0.18, r2 * 1.9);\\n    col = mix(palette(0) * src.a, col, mix(1.0, vig, 0.75 * uIntensity));\\n\\n    // faint interference shimmer, settles as energy drops\\n    float sh = (noise21(vec2(uv.y * 180.0, uTime * 1.7)) - 0.5) * 0.02 * amp;\\n    col += sh * src.a;\\n\\n    vec4 outc = vec4(col, src.a);\\n    return mix(src, outc, uIntensity);\\n}","params":[{"label":"Scanline Depth","min":0,"max":1,"value":0.35},{"label":"Roll Speed","min":0,"max":3,"value":0.8},{"label":"Edge Aberration","min":0,"max":2,"value":0.7},{"label":"Phosphor Glow","min":0,"max":1.5,"value":0.45}],"slug":"crt-phosphor","prompt":"old CRT monitor: rolling scanlines, slight chromatic aberration at the edges, soft phosphor glow and a gentle vignette","provider":"anthropic","model":"claude-opus-5","elapsedMs":27070,"usage":{"input":1976,"output":2159}},{"name":"high-window-lightshaft","notes":"A soft diagonal sun shaft with slowly turning dust motes drifting inside it, added over the scene without hiding it.","glsl":"float shaftFall(float t){\\n    return smoothstep(0.85, -0.75, t);\\n}\\n\\nvec4 effect(vec2 uv, vec4 src){\\n    float asp = uResolution.x / max(uResolution.y, 1.0);\\n    vec2 p = (uv - 0.5) * vec2(asp, 1.0);\\n\\n    // shaft orientation: falls downward, tilted by uP0 degrees\\n    float a = radians(uP0);\\n    vec2 dir = vec2(sin(a), -cos(a));\\n    vec2 nrm = vec2(cos(a), sin(a));\\n\\n    // very slow non-repeating sway of the beam\\n    float sway = sin(uTime * 0.033) * 0.055 + sin(uTime * 0.0187 + 1.7) * 0.032;\\n    float d = dot(p, nrm) + sway * (0.35 + 0.9 * uEnergy);\\n\\n    float w = max(uP1, 0.02);\\n    float core = exp(-(d * d) / (w * w));\\n    float halo = exp(-(d * d) / (w * w * 7.0)) * 0.45;\\n\\n    float t = dot(p, dir);\\n    float fall = shaftFall(t);\\n\\n    // gentle internal banding, barely visible\\n    float band = 1.0 + 0.10 * sin(d * 9.0 + uTime * 0.11) * fall;\\n\\n    float shaft = (core + halo) * fall * band;\\n    shaft *= 1.0 + 0.18 * audio(1) * uEnergy;\\n\\n    // drifting dust motes, only lit where the shaft is\\n    float dust = 0.0;\\n    for(int i = 0; i < 3; i++){\\n        float fi = float(i);\\n        float sc = 26.0 + fi * 17.0;\\n        vec2 drift = vec2(0.014 + 0.006 * fi, -0.007 - 0.004 * fi) * uTime * max(uP3, 0.0);\\n        vec2 q = (p + drift) * sc + fi * 13.7;\\n        vec2 cell = floor(q);\\n        vec2 f = fract(q) - 0.5;\\n        float r1 = hash21(cell + fi * 31.0);\\n        float r2 = hash21(cell + fi * 17.0 + 5.3);\\n        vec2 c = (vec2(r1, r2) - 0.5) * 0.72;\\n        float dd = length(f - c);\\n        float breath = 0.55 + 0.45 * sin(uTime * (0.25 + r1 * 0.45) + r2 * 6.2831);\\n        float m = smoothstep(0.17, 0.0, dd) * step(0.74, r1) * breath;\\n        dust += m * (1.0 - fi * 0.26);\\n    }\\n    dust *= max(uP2, 0.0);\\n\\n    vec3 glow = palette(5) * shaft * 0.26\\n              + palette(6) * shaft * 0.22\\n              + palette(7) * shaft * shaft * 0.20;\\n    glow += palette(7) * dust * shaft * 1.15;\\n\\n    float amp = uIntensity * (0.35 + 0.65 * uEnergy);\\n    return vec4(src.rgb + glow * amp, src.a);\\n}","params":[{"label":"Shaft Angle","min":-70,"max":70,"value":32},{"label":"Shaft Width","min":0.03,"max":0.5,"value":0.14},{"label":"Dust Amount","min":0,"max":1.5,"value":0.6},{"label":"Dust Drift","min":0,"max":2,"value":0.6}],"slug":"volumetric-shaft","prompt":"a soft shaft of light falling diagonally across the scene with slow dust turning inside it, like sun through a high window","provider":"anthropic","model":"claude-opus-5","elapsedMs":36520,"usage":{"input":1966,"output":3094}},{"name":"aurora-veil-curtains","notes":"Soft vertical aurora curtains breathe slowly across the upper part of the scene, tinted from the palette and added as gentle light.","glsl":"float auroraFbm(vec2 p){\\n    float s = 0.0;\\n    float a = 0.5;\\n    for (int i = 0; i < 4; i++) {\\n        s += a * noise21(p);\\n        p = p * 2.03 + vec2(1.7, -0.9);\\n        a *= 0.5;\\n    }\\n    return s;\\n}\\n\\nvec4 effect(vec2 uv, vec4 src) {\\n    float density = uP0;\\n    float speed   = uP1;\\n    float height  = uP2;\\n    float glowAmt = uP3;\\n\\n    float t = uTime * speed;\\n\\n    // slow lateral sway of the whole veil\\n    float sway = sin(t * 0.031 + uv.y * 1.4) * 0.12\\n               + sin(t * 0.017 - uv.y * 2.7) * 0.06;\\n\\n    // y strongly compressed -> features elongate into vertical curtains\\n    vec2 q = vec2(uv.x * density + sway, uv.y * 0.30 - t * 0.012);\\n    float n1 = auroraFbm(q);\\n    float n2 = auroraFbm(q * 1.83 + vec2(4.2, t * 0.019));\\n\\n    float curtain = max(n1 * 0.75 + n2 * 0.45 - 0.34, 0.0);\\n    curtain = pow(curtain, 1.7) * 2.2;\\n\\n    // fine filaments inside the curtains\\n    float fil = auroraFbm(vec2(uv.x * density * 3.1 + sway * 2.0, uv.y * 0.9 - t * 0.02));\\n    curtain *= 0.72 + 0.55 * fil;\\n\\n    // vertical placement: fade in from the horizon line, soften near the top\\n    float base = 1.0 - clamp(height, 0.05, 1.0);\\n    float mask = smoothstep(base, base + 0.28, uv.y);\\n    mask *= 1.0 - 0.45 * smoothstep(0.80, 1.0, uv.y);\\n\\n    // slow, non-repeating breath\\n    float breath = 0.62\\n                 + 0.24 * sin(uTime * 0.061)\\n                 + 0.14 * sin(uTime * 0.023 + 1.9);\\n\\n    float band = 0.85 + 0.30 * audio(1) + 0.18 * audio(4);\\n\\n    float g = curtain * mask * breath * band;\\n    g *= glowAmt * uIntensity * (0.30 + 0.70 * uEnergy);\\n    g = clamp(g, 0.0, 1.0);\\n\\n    // palette-derived cool veil colour, brighter in the dense cores\\n    vec3 col = mix(palette(3), palette(5), smoothstep(0.0, 0.55, curtain));\\n    col = mix(col, palette(7), smoothstep(0.60, 1.30, curtain) * 0.55);\\n    col = mix(col, palette(4), 0.25 * (1.0 - uv.y));\\n\\n    vec3 outRgb = src.rgb + col * g * 0.85;\\n    float outA = min(1.0, src.a + g * 0.5);\\n    return vec4(outRgb, outA);\\n}","params":[{"label":"Curtain Scale","min":1,"max":12,"value":4.5},{"label":"Drift Speed","min":0,"max":2.5,"value":0.8},{"label":"Veil Height","min":0.2,"max":1,"value":0.55},{"label":"Glow","min":0,"max":1.5,"value":0.6}],"slug":"aurora-veil","prompt":"a faint aurora veil breathing slowly across the upper half of the scene, soft vertical curtains, never harsh","provider":"anthropic","model":"claude-opus-5","elapsedMs":33285,"usage":{"input":1967,"output":2673}},{"name":"rain-streaked-glass","notes":"Droplets and slow-running trails on a pane of glass, refracting the scene through soft defocus with palette-tinted highlights.","glsl":"float dropsLayer(vec2 p, float t, float scale, float seed, float trailAmt){\\n    vec2 q = vec2(p.x*scale, p.y*scale*0.6);\\n    float col = floor(q.x);\\n    float cr = hash11(col*7.31 + seed*3.7);\\n    float yy = q.y + t*(0.35 + 0.85*cr);\\n    float row = floor(yy);\\n    float h = 0.0;\\n    for(int k=0;k<2;k++){\\n        float rw = row - float(k);\\n        float rr = hash21(vec2(col*1.7 + seed, rw*2.3));\\n        float rx = col + 0.5 + (rr - 0.5)*0.5;\\n        float ry = rw + 0.5 + (hash11(rr*31.7 + seed) - 0.5)*0.5;\\n        vec2 d = vec2(q.x - rx, yy - ry);\\n        float rad = 0.13 + 0.18*rr;\\n        float drop = smoothstep(rad, rad*0.2, length(d*vec2(1.0,1.3)));\\n        float wob = 0.03*sin(d.y*9.0 + rr*22.0 + t*1.1);\\n        float tw = 0.03 + 0.045*rr;\\n        float trail = smoothstep(tw, 0.0, abs(d.x + wob));\\n        trail *= smoothstep(1.15, 0.04, d.y) * step(0.0, d.y);\\n        trail *= 0.55 + 0.45*sin(d.y*14.0 - rr*11.0);\\n        h = max(h, max(drop, trail*trailAmt));\\n    }\\n    return h;\\n}\\n\\nfloat glassHeight(vec2 p, float t, float dens, float trailAmt){\\n    float h = dropsLayer(p, t, 7.0*dens, 0.0, trailAmt);\\n    h = max(h, dropsLayer(p, t*1.27, 11.0*dens, 4.7, trailAmt)*0.8);\\n    h = max(h, dropsLayer(p, t*0.81, 17.0*dens, 9.1, trailAmt)*0.55);\\n    return h;\\n}\\n\\nvec4 effect(vec2 uv, vec4 src){\\n    float amp = uIntensity*(0.35 + 0.65*uEnergy);\\n    float ar  = uResolution.x/max(uResolution.y, 1.0);\\n    vec2  p   = vec2(uv.x*ar, uv.y);\\n    float t   = uTime*uP0;\\n    float dens = max(uP1, 0.2);\\n\\n    float px = 1.4/max(uResolution.y, 1.0);\\n    float h  = glassHeight(p, t, dens, 0.8);\\n    float hx = glassHeight(p + vec2(px,0.0), t, dens, 0.8) - glassHeight(p - vec2(px,0.0), t, dens, 0.8);\\n    float hy = glassHeight(p + vec2(0.0,px), t, dens, 0.8) - glassHeight(p - vec2(0.0,px), t, dens, 0.8);\\n    vec2  g  = clamp(vec2(hx,hy)/(2.0*px), -60.0, 60.0);\\n\\n    // soft defocus between the droplets\\n    float br = uP3*0.011*(1.0 - 0.65*h);\\n    vec4 blur = vec4(0.0);\\n    for(int i=0;i<8;i++){\\n        float fi = float(i);\\n        float a  = fi*2.3999 + uTime*0.04;\\n        float r  = br*sqrt((fi + 0.5)/8.0);\\n        vec2 o   = vec2(cos(a)/ar, sin(a))*r;\\n        blur += texture(uTexture, clamp(uv + o, 0.002, 0.998));\\n    }\\n    blur /= 8.0;\\n\\n    vec4 base = mix(src, blur, clamp(uIntensity, 0.0, 1.0)*0.9);\\n\\n    // refraction through each bead\\n    vec2 ro = -g*uP2*0.0055*amp;\\n    ro.x /= ar;\\n    vec4 refr = texture(uTexture, clamp(uv + ro, 0.002, 0.998));\\n\\n    float m   = smoothstep(0.06, 0.45, h);\\n    float rim = clamp(length(g)*0.012, 0.0, 1.0)*smoothstep(0.04, 0.5, h);\\n\\n    vec4 col = mix(base, refr*1.04, clamp(m*amp, 0.0, 1.0));\\n    col.rgb += palette(7)*rim*0.09*amp;\\n    col.rgb += palette(6)*h*0.025*amp;\\n    col.rgb = mix(col.rgb, col.rgb*0.95 + palette(1)*0.05, uIntensity*0.45);\\n    col.a = src.a;\\n    return col;\\n}","params":[{"label":"Rain Speed","min":0,"max":0.5,"value":0.12},{"label":"Droplet Density","min":0.4,"max":2.5,"value":1.15},{"label":"Refraction","min":0,"max":2,"value":1},{"label":"Defocus","min":0,"max":2,"value":0.8}],"slug":"rain-on-glass","prompt":"looking through a rain-streaked window: droplets refracting the scene, slow trails running down, soft defocus between them","provider":"anthropic","model":"claude-opus-5","elapsedMs":74126,"usage":{"input":1966,"output":6449}}]'),us={effects:cs},Nn=`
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
`.trim(),fs=`
void main() {
  vec4 src = texture(uTexture, vUv);
  outColor = effect(vUv, src);
}
`.trim(),ds=`
void main() {
  outColor = scene(vUv);
}
`.trim();function hs(e){return`${Nn}

${e.trim()}

${ds}
`}const ms=Nn.split(`
`).length+1;function ps(e){return`${Nn}

${e.trim()}

${fs}
`}const mo=64,po=4096;function gs(e){return e.replace(/\\\r?\n/g,"").replace(/\/\*[\s\S]*?\*\//g," ").replace(/\/\/[^\n]*/g," ")}function go(e,n,t,o){let a=0;for(let s=n;s<e.length;s++)if(e[s]===t)a++;else if(e[s]===o&&--a===0)return s+1;return-1}const vs=/^\s*int\s+([A-Za-z_]\w*)\s*=\s*(-?\d+)\s*;\s*\1\s*(<=?)\s*(-?\d+)\s*;\s*(?:\1\s*\+\+|\+\+\s*\1)\s*$/;function bs(e,n="effect"){var i;const t=[],o=gs(e);n==="scene"?/vec4\s+scene\s*\(/.test(o)||t.push("Must define `vec4 scene(vec2 uv)`."):/vec4\s+effect\s*\(/.test(o)||t.push("Must define `vec4 effect(vec2 uv, vec4 src)`."),(/\bwhile\b/.test(o)||/\bdo\b/.test(o))&&t.push("`while` and `do` loops are not allowed: they can hang the GPU. Use `for (int i = 0; i < N; i++) { ... }`."),/\bvoid\s+main\s*\(/.test(o)&&t.push("Do not define main(): the harness provides it."),o.includes("#")&&t.push("Preprocessor directives (any line with #) are not allowed."),/\buniform\b/.test(o)&&t.push("Do not declare uniforms: use the ones the harness provides.");let a=1;const s=/\bfor\b/g;for(let r=s.exec(o);r;r=s.exec(o)){const l=o.indexOf("(",r.index),f=l>=0&&/^\s*$/.test(o.slice(r.index+3,l))?go(o,l,"(",")"):-1;if(f<0){t.push("A `for` loop has no readable header.");continue}const u=o.slice(l+1,f-1),d=`for (${u.trim()})`,p=vs.exec(u);if(!p){t.push(`Loop \`${d}\` is not in the accepted form. Write it as \`for (int i = 0; i < N; i++) { ... }\` with whole numbers.`);continue}const[,g,x,y,m]=p,w=Number(m)-Number(x)+(y==="<="?1:0);w>mo&&t.push(`Loop \`${d}\` takes ${w} steps; the cap is ${mo}.`),a*=Math.max(1,w);const k=f+(((i=/^\s*/.exec(o.slice(f)))==null?void 0:i[0].length)??0),B=o[k]==="{"?go(o,k,"{","}"):-1;if(B<0){t.push(`Loop \`${d}\` needs braces around its body.`);continue}const Y=o.slice(k,B);new RegExp(`(?:\\+\\+|--)\\s*${g}\\b|\\b${g}\\s*(?:\\+\\+|--|<<=|>>=|[-+*/%&|^]?=(?!=))`).test(Y)&&t.push(`Loop \`${d}\` changes its counter \`${g}\` inside the body, so its length cannot be counted.`)}return a>po&&t.push(`The loops multiply to ${a} steps; the budget is ${po}. Loops in helper functions count as nested.`),{ok:t.length===0,errors:t}}const Ze=us.effects.map(e=>({name:e.name,glsl:e.glsl,params:e.params.map(n=>({label:n.label,min:n.min,max:n.max,value:n.value})),intensity:1,enabled:!1})).concat(ls),ys={brightness:0,contrast:0};function ta(e){return{slope:Math.pow(2,e.contrast*1.5),gamma:Math.pow(2,-e.brightness*3)}}function na(e){return!e||e.brightness===0&&e.contrast===0}function vo(e,n){if(na(n))return e;const{slope:t,gamma:o}=ta(n),a=Math.pow(Math.min(1,Math.max(0,e)),o);return Math.min(1,Math.max(0,(a-.5)*t+.5))}function xs(e,n){const t=n??ys,o=Float32Array.from({length:256},(s,i)=>vo(i/255,t)*255),a=new Uint8ClampedArray(e.data.length);for(let s=0;s<e.data.length;s+=4){const i=e.data[s+3];for(let r=0;r<3;r++)a[s+r]=Math.round(i===255?o[e.data[s+r]]:vo(e.data[s+r]/255*(i/255),t)*255);a[s+3]=255}return{width:e.width,height:e.height,data:a}}function ws(e){return e?{on:!0,warmth:(e.mood-.5)*2,vignette:e.depth,glow:e.glow,haze:e.atmosphere}:{on:!1,warmth:0,vignette:0,glow:0,haze:0}}function Tn(e){return e.feel?{...e.motion,amount:Math.min(.2,e.motion.amount*e.feel.motion*2)}:e.motion}function ks(e){return e?Math.min(1.5,e.intensity/.6):1}function Sn(e,n,t){const o=e.createShader(n);if(!o)return{shader:null,log:"Could not create a shader (the graphics context may be lost)."};if(e.shaderSource(o,t),e.compileShader(o),!e.getShaderParameter(o,e.COMPILE_STATUS)){const a=e.getShaderInfoLog(o)??"Unknown compile error.";return e.deleteShader(o),{shader:null,log:a}}return{shader:o,log:""}}function Es(e,n){const{shader:t,log:o}=Sn(e,e.FRAGMENT_SHADER,n);return t&&e.deleteShader(t),{ok:t!==null,log:o}}function Ot(e,n,t){const o=Sn(e,e.VERTEX_SHADER,n);if(!o.shader)throw new Error(`Vertex shader failed: ${o.log}`);const a=Sn(e,e.FRAGMENT_SHADER,t);if(!a.shader)throw e.deleteShader(o.shader),new Error(`Fragment shader failed: ${a.log}`);const s=e.createProgram();if(e.attachShader(s,o.shader),e.attachShader(s,a.shader),e.bindAttribLocation(s,0,"aPos"),e.linkProgram(s),e.deleteShader(o.shader),e.deleteShader(a.shader),!e.getProgramParameter(s,e.LINK_STATUS)){const l=e.getProgramInfoLog(s)??"Unknown link error.";throw e.deleteProgram(s),new Error(`Program failed to link: ${l}`)}const i={},r=e.getProgramParameter(s,e.ACTIVE_UNIFORMS);for(let l=0;l<r;l++){const f=e.getActiveUniform(s,l);if(!f)continue;const u=f.name.replace(/\[0\]$/,""),d=e.getUniformLocation(s,f.name);d&&(i[u]=d)}return{program:s,uniforms:i}}const Bt=`#version 300 es
in vec2 aPos;
out vec2 vUv;
uniform float uFlipY;
void main() {
  vUv = aPos * 0.5 + 0.5;
  if (uFlipY > 0.5) vUv.y = 1.0 - vUv.y;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`,Ts=`#version 300 es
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
uniform int uGradeOn;
uniform vec4 uGrade; // warmth, vignette, glow, haze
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
  // The feel controls. See feel.ts.
  if (uGradeOn == 1) {
    rgb *= mix(vec3(1.0), uGrade.x > 0.0 ? vec3(1.10, 1.0, 0.86) : vec3(0.88, 0.98, 1.12), abs(uGrade.x));
    float l = dot(rgb, vec3(0.2126, 0.7152, 0.0722));
    rgb += rgb * uGrade.z * 0.9 * smoothstep(0.45, 1.0, l);
    rgb = mix(rgb, vec3(l) * 0.82 + 0.10, uGrade.w * 0.5);
    rgb *= 1.0 - uGrade.y * 0.85 * smoothstep(0.30, 0.95, length(vUv - 0.5) * 1.35);
    rgb = clamp(rgb, 0.0, 1.0);
  }
  outColor = vec4(rgb, 1.0);
}
`,Ss=`#version 300 es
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
`,As=`#version 300 es
precision highp float;
in vec2 vUv;
out vec4 outColor;
uniform sampler2D uTexture;
void main() {
  outColor = vec4(texture(uTexture, vUv).rgb, 1.0);
}
`,An={"webgl2-unavailable":"This browser does not support WebGL2, which Vibe Curator needs to render.","context-lost":"The graphics context was lost. Rendering resumes when the browser restores it."};class Cs extends Error{constructor(t){super(An[t]);co(this,"code");this.name="EngineError",this.code=t}}const bo=4096;function Ms(e,n,t){const o=Math.max(1,Math.min(e,n));return{width:o,height:Math.max(1,Math.round(o*t/n))}}function Ps(e,n,t){const o=Math.max(e,n);if(o<=t)return{width:e,height:n};const a=t/o;return{width:Math.max(1,Math.round(e*a)),height:Math.max(1,Math.round(n*a))}}function Rs(e){return Math.max(1,Math.ceil(1600/e))}function Ls(e){return .5+.25*Math.sin(e*.0524)}function yo(e){return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?{width:e.videoWidth,height:e.videoHeight}:typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement?{width:e.naturalWidth,height:e.naturalHeight}:{width:e.width,height:e.height}}function Gt(e,n){const t=document.createElement("canvas");return t.width=e,t.height=n,t}function Is(e){return e.replace(/(ERROR|WARNING): (\d+):(\d+)/g,(n,t,o,a)=>`${t}: ${o}:${Math.max(1,Number(a)-ms)}`)}function oa(e){const n=e.getContext("webgl2",{alpha:!1,antialias:!1,premultipliedAlpha:!1});if(!n)throw new Cs("webgl2-unavailable");const t=n;let o=Ye({kind:"image",ref:""}),a=bt(o.palette),s=null,i=!1,r=!1,l={width:1,height:1},f=!1,u=!1,d=null,p=0,g=0,x=null,y=null,m=!1,w=null,k,B,Y,T,H,ee,L,G,K=null,Z=null,O=null,Q=null,ue=null,E=bo;function A(P){const I=t.createTexture();return t.bindTexture(t.TEXTURE_2D,I),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,P),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,P),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE),I}function C(P,I,j){const V=A(j);t.texImage2D(t.TEXTURE_2D,0,t.RGBA8,P,I,0,t.RGBA,t.UNSIGNED_BYTE,null);const me=t.createFramebuffer();return t.bindFramebuffer(t.FRAMEBUFFER,me),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,V,0),t.bindFramebuffer(t.FRAMEBUFFER,null),{texture:V,framebuffer:me,width:P,height:I}}function $(P){P&&(t.deleteTexture(P.texture),t.deleteFramebuffer(P.framebuffer))}function N(P,I,j){const V=A(t.NEAREST);return t.pixelStorei(t.UNPACK_ALIGNMENT,1),t.texImage2D(t.TEXTURE_2D,0,t.R8,I,I,0,t.RED,t.UNSIGNED_BYTE,P),t.pixelStorei(t.UNPACK_ALIGNMENT,4),{texture:V,size:I,levels:j}}function R(){E=Math.min(bo,t.getParameter(t.MAX_TEXTURE_SIZE)),k=t.createVertexArray(),t.bindVertexArray(k);const P=t.createBuffer();t.bindBuffer(t.ARRAY_BUFFER,P),t.bufferData(t.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),t.STATIC_DRAW),t.enableVertexAttribArray(0),t.vertexAttribPointer(0,2,t.FLOAT,!1,0,0),B=Ot(t,Bt,Ts),Y=Ot(t,Bt,Ss),T=Ot(t,Bt,As),G=new Map,H=A(t.LINEAR),ee=A(t.NEAREST);const I=j=>Uint8Array.from(Ko(j),V=>Math.round(V*j*j-.5));L={bayer2:N(I(2),2,4),bayer4:N(I(4),4,16),bayer8:N(I(8),8,64),"blue-noise":N(Yo,64,256)},K=Z=O=Q=null,ue=null,r=!1,u=!1,x=null}function te(){const P=e.width,I=e.height;(!K||K.width!==P||K.height!==I)&&($(K),$(Z),K=C(P,I,t.LINEAR),Z=C(P,I,t.LINEAR));const j=Ms(o.dither.grid,P,I);(!O||O.width!==j.width||O.height!==j.height)&&($(O),O=C(j.width,j.height,t.NEAREST),d=null)}function J(){if(!s)return!1;const P=yo(s);if(!P.width||!P.height)return!1;const I=Ps(P.width,P.height,E);let j=s;if(I.width!==P.width||I.height!==P.height){const V=Gt(I.width,I.height);V.getContext("2d").drawImage(s,0,0,I.width,I.height),j=V}return t.bindTexture(t.TEXTURE_2D,H),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,t.RGBA,t.UNSIGNED_BYTE,j),l=I,r=!0,!0}function F(P){var z;if(o.source.kind==="generated"){if(!Q||ue!==((z=o.generator)==null?void 0:z.glsl))return;const le=we(Q),pe=Math.min(P,le.width),X=Math.max(1,Math.round(le.height*pe/le.width)),ve=new Uint8ClampedArray(pe*X*4);for(let xe=0;xe<X;xe++){const Pe=Math.min(le.height-1,Math.floor(xe*le.height/X));for(let Ce=0;Ce<pe;Ce++){const Me=Math.min(le.width-1,Math.floor(Ce*le.width/pe));ve.set(le.data.subarray((Pe*le.width+Me)*4,(Pe*le.width+Me)*4+4),(xe*pe+Ce)*4)}}return{width:pe,height:X,data:ve}}if(!s)return;const I=yo(s);if(!I.width||!I.height)return;const j=Math.min(P,I.width),V=Math.max(1,Math.round(j*I.height/I.width)),me=Gt(j,V).getContext("2d",{willReadFrequently:!0});return me.drawImage(s,0,0,j,V),{width:j,height:V,data:me.getImageData(0,0,j,V).data}}function U(){var z;if(o.palette.kind!=="auto"){a=bt(o.palette),w=null;return}const P=o.tone??{brightness:0,contrast:0},j=`${o.source.kind==="generated"?`g${((z=o.generator)==null?void 0:z.glsl)??""}`:p}:${o.palette.count}:${P.brightness}:${P.contrast}`;if(j===w)return;const V=F(128),me=V&&xs(V,o.tone);a=bt(o.palette,me),w=me?j:null,g++}function ie(P,I="effect"){const j=I==="scene"?`scene
${P}`:P,V=G.get(j);if(V)return{program:V,log:""};const me=bs(P,I);if(!me.ok)return{log:me.errors.join(`
`)};const z=I==="scene"?hs(P):ps(P),le=Es(t,z);if(!le.ok)return{log:Is(le.log)};try{const pe=Ot(t,Bt,z);return G.set(j,pe),{program:pe,log:""}}catch(pe){return{log:pe instanceof Error?pe.message:String(pe)}}}function fe(P,I,j){t.bindFramebuffer(t.FRAMEBUFFER,P?P.framebuffer:null),t.viewport(0,0,I,j),t.drawArrays(t.TRIANGLES,0,3)}function de(P,I){t.useProgram(P.program),t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,I);const j=P.uniforms;j.uTexture&&t.uniform1i(j.uTexture,0),j.uFlipY&&t.uniform1f(j.uFlipY,0)}function re(P,I,j,V,me){var ve;de(I,j.texture);const z=I.uniforms;z.uTime&&t.uniform1f(z.uTime,me),z.uResolution&&t.uniform2f(z.uResolution,V.width,V.height),z.uEnergy&&t.uniform1f(z.uEnergy,y?Math.min(1,.25+y.energy*1.5):Ls(me)),z.uIntensity&&t.uniform1f(z.uIntensity,Math.min(1,P.intensity*ks(o.feel)));for(let xe=0;xe<4;xe++){const Pe=z[`uP${xe}`];Pe&&t.uniform1f(Pe,((ve=P.params[xe])==null?void 0:ve.value)??0)}const le=Xa(a),pe=xe=>{const Pe=new Float32Array(16);return xe.forEach((Ce,Me)=>Pe.set([Ce[0]/255,Ce[1]/255,Ce[2]/255,1],Me*4)),Pe};z.uPaletteLo&&t.uniformMatrix4fv(z.uPaletteLo,!1,pe(le.slice(0,4))),z.uPaletteHi&&t.uniformMatrix4fv(z.uPaletteHi,!1,pe(le.slice(4,8)));const X=(y==null?void 0:y.bands)??[];z.uAudioLo&&t.uniform4f(z.uAudioLo,X[0]??0,X[1]??0,X[2]??0,X[3]??0),z.uAudioHi&&t.uniform4f(z.uAudioHi,X[4]??0,X[5]??0,X[6]??0,X[7]??0),fe(V,V.width,V.height)}function ae(P,I){const j=o.dither,V=Y.uniforms,me=j.mode==="floyd-steinberg"||j.mode==="atkinson",z=L[j.mode];de(Y,P.texture),t.generateMipmap(t.TEXTURE_2D),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR_MIPMAP_LINEAR),t.activeTexture(t.TEXTURE1),t.bindTexture(t.TEXTURE_2D,(z??L.bayer2).texture),t.activeTexture(t.TEXTURE0),t.uniform1i(V.uPattern,1),t.uniform1i(V.uMode,me?0:j.mode==="none"?1:j.mode==="halftone"?3:2),t.uniform1i(V.uPatSize,(z==null?void 0:z.size)??2),t.uniform1f(V.uPatLevels,(z==null?void 0:z.levels)??4);const le=Jo(kn(I,j.animate));t.uniform2i(V.uShift,le.x,le.y),t.uniform1f(V.uShiftCells,le.cells),t.uniform1f(V.uStrength,j.strength),t.uniform1f(V.uCell,j.cell);const pe=j.angle*Math.PI/180;t.uniform2f(V.uRot,Math.cos(pe),Math.sin(pe));const X=ve=>{const xe=new Float32Array(48);return ve.forEach((Pe,Ce)=>xe.set(Pe,Ce*3)),xe};if(t.uniform3fv(V.uPal,X(a.map(ve=>[ve[0]/255,ve[1]/255,ve[2]/255]))),t.uniform3fv(V.uPalLin,X(a.map(ve=>ve.map(xe=>_e(xe/255))))),t.uniform3fv(V.uPalLab,X(a.map(ve=>yt(ve)))),t.uniform1i(V.uPalCount,a.length),fe(O,O.width,O.height),t.bindTexture(t.TEXTURE_2D,P.texture),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR),me){const ve=we(O);d=ns(ve,a,j.mode,j.strength),t.bindTexture(t.TEXTURE_2D,ee),t.texImage2D(t.TEXTURE_2D,0,t.RGBA8,d.width,d.height,0,t.RGBA,t.UNSIGNED_BYTE,d.data)}else d=null}function we(P){const I=new Uint8ClampedArray(P.width*P.height*4);return t.bindFramebuffer(t.FRAMEBUFFER,P.framebuffer),t.readPixels(0,0,P.width,P.height,t.RGBA,t.UNSIGNED_BYTE,I),t.bindFramebuffer(t.FRAMEBUFFER,null),{width:P.width,height:P.height,data:I}}function Ke(P){var xt;if(f||!e.width||!e.height)return!1;const I=o.source.kind==="generated"?ie(((xt=o.generator)==null?void 0:xt.glsl)??"","scene").program:void 0;if(o.source.kind==="generated"&&!I||!I&&(i||m||!r)&&!J()&&!r)return!1;o.palette.kind==="auto"&&w===null&&U();const j=o.dither,V=j.mode!=="none"&&j.mode!=="floyd-steinberg"&&j.mode!=="atkinson",z=!!I||i||m||Tn(o).kind!=="none"||o.effects.some(Re=>Re.enabled)?null:`${g}|${p}|${e.width}x${e.height}|${V?kn(P,j.animate):0}`;if(z!==null&&z===x&&u)return!1;if(x=z,te(),t.bindVertexArray(k),t.disable(t.BLEND),I){const Re=Math.min(e.width,Math.max(O.width*2,480)),Ge=Math.max(1,Math.round(Re*e.height/e.width));(!Q||Q.width!==Re||Q.height!==Ge)&&($(Q),Q=C(Re,Ge,t.LINEAR)),re({name:o.source.ref,params:o.generator.params,intensity:1},I,{texture:H},Q,P),ue=o.generator.glsl,o.palette.kind==="auto"&&w===null&&U(),l={width:Re,height:Ge}}de(B,I?Q.texture:H);const le=B.uniforms,pe=e.width/e.height,X=l.width/l.height;t.uniform2f(le.uCover,X>pe?pe/X:1,X>pe?1:X/pe);const ve=m?{kind:"none",amount:0,speed:1}:Tn(o);t.uniform1i(le.uMotion,ve.kind==="drift"?1:ve.kind==="flow"?2:0),t.uniform1f(le.uAmount,ve.amount),t.uniform1f(le.uSpeed,ve.speed),t.uniform1f(le.uTime,P);const xe=ws(o.feel);t.uniform1i(le.uGradeOn,xe.on?1:0),xe.on&&t.uniform4f(le.uGrade,xe.warmth,xe.vignette,xe.glow,xe.haze);const Pe=!na(o.tone);if(t.uniform1i(le.uToneOn,Pe?1:0),Pe){const{slope:Re,gamma:Ge}=ta(o.tone);t.uniform1f(le.uToneSlope,Re),t.uniform1f(le.uToneGamma,Ge)}fe(K,K.width,K.height);let Ce=K,Me=Z;for(const Re of o.effects){if(!Re.enabled)continue;const{program:Ge}=ie(Re.glsl);Ge&&(re(Re,Ge,Ce,Me,P),[Ce,Me]=[Me,Ce])}return ae(Ce,P),de(T,d?ee:O.texture),t.uniform1f(T.uniforms.uFlipY,1),fe(null,e.width,e.height),u=!0,!0}const qe=P=>{P.preventDefault(),f=!0},lt=()=>{f=!1,R()};return e.addEventListener("webglcontextlost",qe),e.addEventListener("webglcontextrestored",lt),R(),{setSource(P){s=P,i=typeof HTMLVideoElement<"u"&&P instanceof HTMLVideoElement,r=!1,p++,f||J(),U()},setScene(P){const I=xn(P);if(!I.ok)return I;if(!f){const j=[];if(I.scene.effects.forEach((V,me)=>{if(!V.enabled)return;const{program:z,log:le}=ie(V.glsl);z||j.push(`effects[${me}]: ${le}`)}),I.scene.source.kind==="generated"){const{program:V,log:me}=ie(I.scene.generator.glsl,"scene");V||j.push(`generator: ${me}`)}if(j.length)return{ok:!1,errors:j}}return o=structuredClone(I.scene),g++,U(),{ok:!0}},checkEffect(P){if(f)return{ok:!1,log:An["context-lost"]};const{program:I,log:j}=ie(P);return{ok:!!I,log:j}},checkGenerator(P){if(f)return{ok:!1,log:An["context-lost"]};const{program:I,log:j}=ie(P,"scene");return{ok:!!I,log:j}},render:Ke,readGrid(){return!u||!O||f?{width:1,height:1,data:new Uint8ClampedArray(4)}:d?{width:d.width,height:d.height,data:new Uint8ClampedArray(d.data)}:we(O)},setAudio(P){y=P},setStaged(P){m=P,x=null},palette:()=>a.map(P=>[...P]),scene:()=>structuredClone(o),toPNG(P){const I=this.readGrid(),j=Math.max(1,Math.floor(P??Rs(I.width))),V=Gt(I.width,I.height);V.getContext("2d").putImageData(new ImageData(new Uint8ClampedArray(I.data),I.width,I.height),0,0);const me=Gt(I.width*j,I.height*j),z=me.getContext("2d");return z.imageSmoothingEnabled=!1,z.drawImage(V,0,0,me.width,me.height),new Promise((le,pe)=>{me.toBlob(X=>X?le(X):pe(new Error("The browser could not encode the PNG.")),"image/png")})},resize(P,I){e.width=Math.max(1,Math.round(P)),e.height=Math.max(1,Math.round(I))},dispose(){var P;e.removeEventListener("webglcontextlost",qe),e.removeEventListener("webglcontextrestored",lt),(P=t.getExtension("WEBGL_lose_context"))==null||P.loseContext()}}}const De=256,Fe=144;function Vt(e){const n=document.createElement("canvas");return n.width=De,n.height=Fe,e(n.getContext("2d",{willReadFrequently:!0})),n}function Ds(){return Vt(e=>{const n=e.createImageData(De,Fe);for(let t=0;t<Fe;t++)for(let o=0;o<De;o++){const a=o,s=t/(Fe-1);n.data.set([Math.round(a*(1-.3*s)),Math.round(a*.7),Math.round(a*(.7+.3*s)),255],(t*De+o)*4)}e.putImageData(n,0,0)})}function qs(e){return{width:De,height:Fe,data:e.getContext("2d").getImageData(0,0,De,Fe).data}}function ft(e,n){const t=Ye({kind:"image",ref:"selftest"});return t.dither={...t.dither,mode:e,grid:De,cell:6,angle:30},t.palette={kind:"preset",name:n},t}async function Ns(){const e=[],n=document.createElement("canvas");n.width=De,n.height=Fe;const t=oa(n),o=(r,l)=>{try{e.push({name:r,...l()})}catch(f){e.push({name:r,ok:!1,detail:`threw: ${f instanceof Error?f.message:String(f)}`})}},a=Ds(),s=qs(a);t.setSource(a);for(const r of["bayer2","bayer4","bayer8","blue-noise","halftone"])for(const l of["mono","dusk8"])o(`${r} / ${l}: GPU matches reference`,()=>{const f=ft(r,l),u=t.setScene(f);if(!u.ok)return{ok:!1,detail:u.errors.join("; ")};t.render(0);const d=t.readGrid(),p=es(s,bt(f.palette),Ja(f.dither,0),f.dither.strength);if(d.width!==De||d.height!==Fe)return{ok:!1,detail:`grid was ${d.width}x${d.height}`};let g=0;for(let y=0;y<De*Fe;y++)(d.data[y*4]!==p.data[y*4]||d.data[y*4+1]!==p.data[y*4+1]||d.data[y*4+2]!==p.data[y*4+2])&&g++;const x=g/(De*Fe)*100;return{ok:x<=1,detail:`${g} of ${De*Fe} pixels differ (${x.toFixed(2)}%)`}});for(const r of Ze)o(`built-in effect compiles: ${r.name}`,()=>{const l=t.checkEffect(r.glsl);return{ok:l.ok,detail:l.ok?"ok":l.log}});for(const r of["floyd-steinberg","atkinson"])o(`${r} / dusk8: only palette colours`,()=>{const l=ft(r,"dusk8"),f=t.setScene(l);if(!f.ok)return{ok:!1,detail:f.errors.join("; ")};t.render(0);const u=t.readGrid(),d=new Set(bt(l.palette).map(gt)),p=new Set;for(let x=0;x<u.width*u.height;x++)p.add(gt([u.data[x*4],u.data[x*4+1],u.data[x*4+2]]));const g=[...p].filter(x=>!d.has(x));return{ok:g.length===0&&p.size>2,detail:g.length?`stray colours: ${g.slice(0,4).join(", ")}`:`${p.size} palette colours used`}});o("transparent source renders as the darkest colour",()=>{t.setSource(Vt(()=>{}));const r=ft("bayer4","dusk8");t.setScene(r),t.render(0);const l=t.readGrid(),f=new Set;for(let u=0;u<l.width*l.height;u++)f.add(gt([l.data[u*4],l.data[u*4+1],l.data[u*4+2]]));return{ok:f.size===1&&f.has("#0d0b1e"),detail:[...f].slice(0,4).join(", ")}}),o("broken effect is refused with a log",()=>{const r="vec4 effect(vec2 uv, vec4 src){ return nope; }",l=t.checkEffect(r),f=ft("bayer4","mono");f.effects=[{name:"broken",glsl:r,params:[],intensity:1,enabled:!0}];const u=t.setScene(f);return{ok:!l.ok&&l.log.length>0&&!u.ok&&u.errors[0].startsWith("effects[0]:"),detail:l.log.trim().split(`
`)[0]||"no log"}});const i=()=>{const r=t.readGrid(),l=new Set;for(let f=0;f<r.width*r.height;f++)l.add(gt([r.data[f*4],r.data[f*4+1],r.data[f*4+2]]));return l};return o("own colours: a logo on a transparent background keeps its black backdrop",()=>{t.setSource(Vt(f=>{f.fillStyle="#101040",f.fillRect(64,36,128,72)}));const r=ft("bayer4","mono");r.palette={kind:"auto",count:2},t.setScene(r),t.render(0);const l=i();return{ok:l.has("#000000")&&l.has("#101040"),detail:[...l].join(", ")}}),o("own colours are picked once per source, not on every scene change",()=>{const r=Vt(p=>{p.fillStyle="#204080",p.fillRect(0,0,De,Fe),p.fillStyle="#e0e0e0",p.fillRect(0,0,De/2,Fe)});t.setSource(r);const l=ft("bayer4","mono");l.palette={kind:"auto",count:2},t.setScene(l),t.render(0);const f=[...i()].sort().join(","),u=r.getContext("2d");u.fillStyle="#ff0000",u.fillRect(0,0,De,Fe),l.dither.strength=.9,t.setScene(l),l.dither.strength=1,t.setScene(l),t.render(0);const d=[...i()].sort().join(",");return{ok:f===d&&!d.includes("#ff0000"),detail:`${f} -> ${d}`}}),o("a still scene is drawn once, then skipped until something changes",()=>{t.setSource(a);const r=ft("atkinson","mono");t.setScene(r);const l=t.render(0),f=t.render(1);r.dither.grid=128,t.setScene(r);const u=t.render(2);r.dither.mode="bayer4",r.dither.animate=1,t.setScene(r);const d=[t.render(3),t.render(3.5)];return{ok:l===!0&&f===!1&&u===!0&&d.every(p=>p===!0),detail:`${l}, ${f}, ${u}, ${d.join(", ")}`}}),t.dispose(),e}function Cn(e,n,t=""){if(typeof n!="object"||n===null||Array.isArray(n))return structuredClone(n);const o=typeof e=="object"&&e!==null&&!Array.isArray(e)?e:{},a=n,s="kind"in a&&a.kind!==o.kind&&t!=="motion"&&t!=="ambience"?{}:{...o};for(const[i,r]of Object.entries(n))r===null?delete s[i]:s[i]=Cn(s[i],r,i);return s}function $s(e,n){if(typeof n!="object"||n===null||Array.isArray(n))return Cn(e,n);const t={...n},o={...e};return t.audio&&!o.audio&&(o.audio=structuredClone(Qe)),t.feel&&!o.feel&&(o.feel={...Jt}),Array.isArray(t.effects)&&(t.effects=t.effects.map(a=>{const s=a&&typeof a=="object"&&a.glsl===void 0?e.effects.find(i=>i.name===a.name):void 0;return s?{...s,...a}:a})),Cn(o,t)}function xo(e,n,t){const o=new Map;n.forEach((l,f)=>{const u=l[0]<<16|l[1]<<8|l[2];o.has(u)||o.set(u,f)});const{width:a,height:s,data:i}=e,r=new Uint8Array(a*t*s*t);for(let l=0;l<s;l++){const f=l*t*a*t;for(let u=0;u<a;u++){const d=(l*a+u)*4,p=o.get(i[d]<<16|i[d+1]<<8|i[d+2])??0;r.fill(p,f+u*t,f+(u+1)*t)}for(let u=1;u<t;u++)r.copyWithin(f+u*a*t,f,f+a*t)}return r}function Fs(e,n,t){const o=1<<n,a=o+1;let s=n+1,i=a+1,r=new Map,l=0,f=0;const u=[],d=()=>{u.length&&(t.push(u.length,...u),u.length=0)},p=x=>{for(l|=x<<f,f+=s;f>=8;)u.push(l&255),u.length===255&&d(),l>>>=8,f-=8};p(o);let g=e[0];for(let x=1;x<e.length;x++){const y=e[x],m=g<<8|y,w=r.get(m);if(w!==void 0){g=w;continue}p(g),i===4096?(p(o),i=a+1,s=n+1,r=new Map):(i>=1<<s&&s++,r.set(m,i++)),g=y}p(g),p(a),f>0&&u.push(l&255),d(),t.push(0)}function Us(e,n,t,o,a){const s=Math.max(1,Math.ceil(Math.log2(Math.max(2,o.length)))),i=[],r=l=>i.push(l&255,l>>8&255);i.push(...[..."GIF89a"].map(l=>l.charCodeAt(0))),r(n),r(t),i.push(128|s-1<<4|s-1,0,0);for(let l=0;l<1<<s;l++)i.push(...o[l]??[0,0,0]);i.push(33,255,11,...[..."NETSCAPE2.0"].map(l=>l.charCodeAt(0)),3,1,0,0,0);for(const l of e){i.push(33,249,4,0),r(a),i.push(0,0),i.push(44),r(0),r(0),r(n),r(t),i.push(0);const f=Math.max(2,s);i.push(f),Fs(l,f,i)}return i.push(59),Uint8Array.from(i)}function aa(e,n,t){const o=e.readGrid(),a=Math.min(60,Math.max(1,n.fps??t)),s=Math.min(20,Math.max(.1,n.seconds??wn(e.scene()))),i=Math.max(1,Math.floor(n.scale??Math.ceil(640/o.width)));return{fps:a,seconds:s,scale:i,frames:Math.max(1,Math.round(s*a))}}function sa(e,n){return Math.min(Math.round(n*.8),Math.floor(e/3))}function ia(e,n,t){const o=new Uint32Array(e.data.buffer,e.data.byteOffset,e.width*e.height),a=new Uint32Array(n.data.buffer,n.data.byteOffset,n.width*n.height),s=new Uint8ClampedArray(e.data.length),i=new Uint32Array(s.buffer);for(let r=0;r<i.length;r++){const l=r%e.width,f=Math.floor(r/e.width),u=52.9829189*((.06711056*l+.00583715*f)%1)%1;i[r]=u<t?a[r]:o[r]}return{width:e.width,height:e.height,data:s}}const ra=e=>({width:e.width,height:e.height,data:new Uint8ClampedArray(e.data)});function Os(e,n={}){e.render(0);const{fps:t,scale:o,frames:a}=aa(e,n,12),s=e.palette(),i=[];let r={width:1,height:1};const l=sa(a,t),f=[];for(let d=0;d<a+l;d++){e.render(d/t);let p=e.readGrid();d<l&&f.push(ra(p)),d>=a&&(p=ia(p,f[d-a],(d-a+1)/(l+1))),r={width:p.width*o,height:p.height*o},d<a?i.push(xo(p,s,o)):i[d-a]=xo(p,s,o)}const u=Us(i,r.width,r.height,s,Math.max(2,Math.round(100/t)));return new Blob([u.buffer],{type:"image/gif"})}async function la(e){if(typeof document>"u"||!document.hidden)return new Promise(a=>setTimeout(a,e));const n=performance.now()+e,{port1:t,port2:o}=new MessageChannel;do await new Promise(a=>{t.onmessage=()=>a(),o.postMessage(0)});while(performance.now()<n);t.close()}function Bs(e,n,t){if(e<n*t/4)throw new Error(`The recording came out broken: only ${e} frames in ${Math.round(n)} seconds. Nothing was saved. Bring the preview tab to the front, leave it there while it records, and try again.`)}async function Gs(e,n={}){var w;if(typeof MediaRecorder>"u")throw new Error("This browser cannot record video.");e.render(0);const{fps:t,scale:o,frames:a}=aa(e,n,30),s=e.readGrid(),i=document.createElement("canvas");i.width=s.width,i.height=s.height;const r=document.createElement("canvas");r.width=s.width*o,r.height=s.height*o;const l=r.getContext("2d");l.imageSmoothingEnabled=!1;const f=["video/webm;codecs=vp9","video/webm","video/mp4"].find(k=>MediaRecorder.isTypeSupported(k));if(!f)throw new Error("This browser has no video format it can record.");const u=r.captureStream(0),d=u.getVideoTracks()[0],p=new MediaRecorder(u,{mimeType:f,videoBitsPerSecond:12e6}),g=[];p.ondataavailable=k=>{k.data.size&&g.push(k.data)};const x=new Promise(k=>{p.onstop=()=>k()}),y=sa(a,t),m=[];for(let k=0;k<y;k++)e.render((a+k)/t),m.push(ra(e.readGrid()));p.start();for(let k=0;k<a;k++){e.render(k/t);let B=e.readGrid();k<y&&(B=ia(m[k],B,(k+1)/(y+1))),i.getContext("2d").putImageData(new ImageData(new Uint8ClampedArray(B.data),B.width,B.height),0,0),l.drawImage(i,0,0,r.width,r.height),(w=d.requestFrame)==null||w.call(d),await la(1e3/t)}return p.stop(),await x,d.stop(),new Blob(g,{type:f.split(";")[0]})}function js(e,n){const t=JSON.stringify(e).replace(/</g,"\\u003c"),o=n.replace(/<\/script/gi,"<\\/script");return["<!doctype html>",'<html lang="en"><head><meta charset="utf-8">','<meta name="viewport" content="width=device-width, initial-scale=1">',"<title>Vibe Curator scene</title>","<style>html,body{margin:0;height:100%;background:#000;overflow:hidden}#vibe{position:fixed;inset:0}canvas{display:block;image-rendering:pixelated}</style>",'</head><body><div id="vibe"></div>',`<script type="application/json" id="vibe-bundle">${t}<\/script>`,`<script>${o}<\/script>`,'<script>VibePlayer.start(document.getElementById("vibe"), JSON.parse(document.getElementById("vibe-bundle").textContent));<\/script>',"</body></html>"].join(`
`)}const Mt=["none","rain","wind","fire","room","water"];function zs(e){const n=[],t=e.length;let o=0,a=0;for(let s=0;s<8;s++){const i=s===7?t:Math.max(o+1,Math.round(t*Math.pow(2,s-7)*.9));let r=0;for(let f=o;f<i;f++)r+=e[f];const l=r/(Math.max(1,i-o)*255);n.push(l),a+=l,o=i}return{energy:a/8,bands:n}}function Hs(e,n){const t=e.sampleRate*4,o=e.createBuffer(1,t,e.sampleRate),a=o.getChannelData(0);let s=0,i=0,r=0,l=0;for(let u=0;u<t;u++){const d=Math.random()*2-1;n==="white"?a[u]=d*.5:n==="pink"?(s=.99765*s+d*.099046,i=.963*i+d*.2965164,r=.57*r+d*1.0526913,a[u]=(s+i+r+d*.1848)*.12):(l=(l+.02*d)/1.02,a[u]=l*3.2)}const f=Math.floor(e.sampleRate*.05);for(let u=0;u<f;u++){const d=u/f;a[u]=a[u]*d+a[t-f+u]*(1-d)}return o}function Ws(){let e=null,n,t,o,a,s,i=Qe,r=null,l=null,f=null,u="none",d=null,p=!1;const g={},x=(T,H)=>{const ee=T.createBufferSource();return ee.buffer=g[H]??(g[H]=Hs(T,H)),ee.loop=!0,ee.start(),ee},y=(T,H,ee,L=.7)=>{const G=T.createBiquadFilter();return G.type=H,G.frequency.value=ee,G.Q.value=L,G},m=(T,H)=>{const ee=T.createGain();return ee.gain.value=H,ee},w=(T,H,ee,L)=>{const G=T.createOscillator();G.frequency.value=H;const K=m(T,ee);return G.connect(K).connect(L),G.start(),G};function k(T,H){if(H==="none")return null;const ee=m(T,1);ee.connect(t);const L=[];let G;const K=(Z,...O)=>{const Q=x(T,Z);L.push(Q),O.reduce((ue,E)=>ue.connect(E),Q).connect(ee)};if(H==="rain")K("white",y(T,"highpass",1400),y(T,"lowpass",9e3),m(T,.32)),K("pink",y(T,"bandpass",420,.5),m(T,.5));else if(H==="wind"){const Z=y(T,"lowpass",520,1.2);L.push(w(T,.07,280,Z.frequency),w(T,.19,90,Z.frequency)),K("brown",Z,m(T,.9))}else if(H==="room")K("brown",y(T,"lowpass",190),m(T,.7));else if(H==="water"){const Z=m(T,.55);L.push(w(T,.11,.25,Z.gain)),K("pink",y(T,"bandpass",760,.6),Z),K("white",y(T,"highpass",4200),m(T,.05))}else{K("brown",y(T,"lowpass",480),m(T,.75));const Z=m(T,0);K("white",y(T,"highpass",2600),Z),G=setInterval(()=>{if(Math.random()>.55)return;const O=T.currentTime+Math.random()*.1;Z.gain.setValueAtTime(.25+Math.random()*.5,O),Z.gain.exponentialRampToValueAtTime(.001,O+.03+Math.random()*.06)},110)}return{stop(){G&&clearInterval(G),L.forEach(Z=>{try{Z.stop()}catch{}}),ee.disconnect()}}}function B(){if(!e)return;const T=e.currentTime;n.gain.setTargetAtTime(p?0:i.master.gain,T,.05),t.gain.setTargetAtTime(i.ambience.gain,T,.05),o.gain.setTargetAtTime(i.music.gain,T,.05),i.ambience.kind!==u&&(d==null||d.stop(),u=i.ambience.kind,d=k(e,u))}function Y(){e&&(l&&l.src!==r&&(l.pause(),f==null||f.disconnect(),l=null,f=null),r&&!l&&(l=new Audio(r),l.loop=!0,f=e.createMediaElementSource(l),f.connect(o),l.play().catch(()=>{})))}return{async start(){e||(e=new AudioContext,n=m(e,0),t=m(e,0),o=m(e,0),a=e.createAnalyser(),a.fftSize=512,a.smoothingTimeConstant=.82,s=new Uint8Array(a.frequencyBinCount),t.connect(n),o.connect(n),n.connect(a).connect(e.destination)),await e.resume(),B(),Y(),l!=null&&l.paused&&l.play().catch(()=>{})},started:()=>e!==null&&e.state==="running",setScene(T){i=T??Qe,B()},setMusic(T){r=T,Y()},levels(){return!e||e.state!=="running"?null:(a.getByteFrequencyData(s),zs(s))},setMuted(T){p=T,B()},stop(){d==null||d.stop(),d=null,u="none",l==null||l.pause(),l=null,e==null||e.close(),e=null}}}function nn(e,n,t,o,a,s){e.beginPath(),e.ellipse(n,t,o,a,0,0,Math.PI*2),e.fillStyle=s,e.fill()}function _s(e,n,t,o){const a=e.createRadialGradient(n*.48,t*.4,0,n*.48,t*.4,n*.75);a.addColorStop(0,"#123e55"),a.addColorStop(.5,"#071c32"),a.addColorStop(1,"#020914"),e.fillStyle=a,e.fillRect(0,0,n,t),e.save(),e.globalCompositeOperation="screen";for(let i=0;i<9;i++){const r=t*(.12+i*.095);e.beginPath();for(let l=-20;l<=n+20;l+=12){const f=r+Math.sin(l*.018+o*.7+i*.9)*6;l===-20?e.moveTo(l,f):e.lineTo(l,f)}e.strokeStyle=`rgba(64, 199, 218, ${.035+i%3*.012})`,e.lineWidth=3,e.stroke()}e.restore();const s=(i,r,l)=>{const f=o*(.42+i*.03)+i,u=n*.5+Math.cos(f)*n*(.22+i*.015),d=t*.5+Math.sin(f*1.35)*t*.23,p=-Math.sin(f),g=Math.cos(f)*.72,x=Math.atan2(g,p),y=Math.sin(o*5.1+i*2.7)*.22;e.save(),e.translate(u,d),e.rotate(x),e.scale(r,r),e.shadowColor=l?"#ff547f":"#4ce4f0",e.shadowBlur=24,e.save(),e.translate(-50,0),e.rotate(y),e.beginPath(),e.moveTo(0,0),e.quadraticCurveTo(-36,-38,-52,-27),e.quadraticCurveTo(-42,0,-53,28),e.quadraticCurveTo(-27,35,0,0),e.fillStyle=l?"rgba(255,76,120,.82)":"rgba(68,211,224,.8)",e.fill(),e.restore();const m=e.createLinearGradient(-45,-20,54,22);m.addColorStop(0,l?"#ff4d77":"#38d3e0"),m.addColorStop(.48,"#f7e9d1"),m.addColorStop(1,l?"#ff9a6f":"#8bf3e9"),e.beginPath(),e.moveTo(-45,0),e.bezierCurveTo(-30,-28,25,-34,55,0),e.bezierCurveTo(25,34,-30,28,-45,0),e.fillStyle=m,e.fill(),nn(e,35,-8,3.2,3.2,"#071019"),e.restore()};s(.4,Math.max(.68,n/1050),!0),s(3,Math.max(.5,n/1350),!1)}function Vs(e,n,t,o){const a=e.createLinearGradient(0,0,0,t);a.addColorStop(0,"#344b64"),a.addColorStop(.5,"#75838e"),a.addColorStop(1,"#484955"),e.fillStyle=a,e.fillRect(0,0,n,t);const s=e.createRadialGradient(n*.74,t*.26,0,n*.74,t*.26,t*.45);s.addColorStop(0,"rgba(255,231,186,.32)"),s.addColorStop(1,"rgba(255,220,180,0)"),e.fillStyle=s,e.fillRect(0,0,n,t);const i=(l,f,u,d,p)=>{const g=(o*f*n+p*137)%(n*1.5)-n*.25;e.save(),e.filter=`blur(${Math.max(3,n/260)}px)`,e.globalAlpha=u,e.shadowColor=d?"#252936":"#66717d",e.shadowBlur=Math.max(10,n/70);for(let x=-2;x<9;x++){const y=(g+x*n*.19)%(n*1.5)-n*.25,m=Math.sin(o*.22+x*1.8+p)*t*.025,w=n*(.09+x%3*.015);nn(e,y,l+m,w,w*(.48+x%2*.1),d?"#3e4352":"#aab1b4")}e.restore()};i(t*.76,.018,.94,!0,2),i(t*.56,.027,.67,!1,4),i(t*.3,.012,.38,!1,7);const r=e.createLinearGradient(0,t*.45,0,t);r.addColorStop(0,"rgba(235,220,205,0)"),r.addColorStop(1,"rgba(233,192,157,.22)"),e.fillStyle=r,e.fillRect(0,0,n,t)}function Xs(e,n,t,o){const a=e.createRadialGradient(n*.5,t*.54,0,n*.5,t*.54,n*.72);a.addColorStop(0,"#273b38"),a.addColorStop(.55,"#101d22"),a.addColorStop(1,"#05090e"),e.fillStyle=a,e.fillRect(0,0,n,t);const s=.78+Math.sin(o*.55)*.14,i=n*.5+Math.sin(o*.16)*n*.02,r=t*.48+Math.cos(o*.2)*t*.015;e.save(),e.translate(i,r),e.rotate(Math.sin(o*.18)*.04),e.globalCompositeOperation="screen",e.shadowColor="#ff7895",e.shadowBlur=Math.max(20,n/30);const l=14;for(let u=0;u<l;u++){const d=u/l*Math.PI*2+o*.025,p=Math.min(n,t)*(.19+u%2*.035)*s;e.save(),e.rotate(d),e.translate(p*.56,0),e.rotate(Math.sin(o*.7+u)*.035);const g=e.createLinearGradient(0,-p*.15,p,p*.16);g.addColorStop(0,"rgba(255,189,183,.82)"),g.addColorStop(.65,u%2?"rgba(227,73,120,.68)":"rgba(255,112,139,.72)"),g.addColorStop(1,"rgba(91,32,90,.12)"),e.beginPath(),e.ellipse(p*.38,0,p*.48,p*.15*s,0,0,Math.PI*2),e.fillStyle=g,e.fill(),e.restore()}e.globalCompositeOperation="source-over";const f=e.createRadialGradient(0,0,0,0,0,t*.09);f.addColorStop(0,"#fff4b8"),f.addColorStop(.35,"#ef9e57"),f.addColorStop(1,"#55203c"),nn(e,0,0,t*.075,t*.075,f),e.restore(),e.globalCompositeOperation="screen";for(let u=0;u<18;u++){const d=(u*137+o*(4+u%4))%(n+80)-40,p=t-(u*83+o*(10+u%5))%(t*.85);nn(e,d,p,1.2+u%3,1.2+u%3,`rgba(255,196,137,${.08+u%4*.035})`)}e.globalCompositeOperation="source-over"}const Ys={"living-koi":_s,"drifting-cloud":Vs,"blooming-flower":Xs};function Ks(e,n,t,o,a){n.save(),n.clearRect(0,0,t,o),Ys[e](n,t,o,a),n.restore()}function Js(e,n,t,o){const a=e.length/4,s=new Float32Array(a),i=new Float32Array(a);let r=0,l=0,f=0;for(let u=0;u<a;u++){const d=u*4,p=(e[d]*.2126+e[d+1]*.7152+e[d+2]*.0722)/255;s[u]=p;const g=o?Math.abs(p-n[u]):0;i[u]=g,r+=p,l+=g,f+=u%t*p}return{luma:s,difference:i,brightness:r/a,motion:Math.min(1,l/a*12),centroidX:r>.001&&t>1?f/r/(t-1):.5}}function Qs(e,n,t,o,a,s){if(e==="motion-cells")return t[o]*s*7;const i=Math.abs(n[o+1]-n[o-1])+Math.abs(n[o+a]-n[o-a]);return e==="edge-echo"?Math.max(t[o]*s*4.5,i*s*1.35):Math.max(n[o]*.72,i*s*1.8,t[o]*s*3)}const Zs={"motion-cells":.045,"edge-echo":.045,"tracked-grid":.11};function ei(e){return e.source.kind==="procedural"||(e.treatments??[]).some(n=>n.enabled)||(e.living??[]).some(n=>n.enabled)}const He=128,tt=72,ti={light:9,balanced:13,full:18};function Mn(e){return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?{w:e.videoWidth,h:e.videoHeight}:typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement?{w:e.naturalWidth,h:e.naturalHeight}:{w:e.width,h:e.height}}function ni(e,n,t,o,a,s){const{w:i,h:r}=Mn(n);if(!i||!r)return;const l=s.kind==="none"?0:s.amount,f=Math.max(t/i,o/r)*(1+l*2),u=i*f,d=r*f,p=s.kind==="drift",g=(t-u)/2+(p?Math.sin(a*s.speed)*t*l:0),x=(o-d)/2+(p?Math.cos(a*s.speed*.5)*o*l*.55:0);if(s.kind!=="flow"){e.drawImage(n,g,x,u,d);return}const y=t*l,m=Math.PI*2,w=Math.min(Math.max(Math.ceil(m*y/.75),48),640);for(let k=0;k<w;k++){const B=Math.sin(a*s.speed*2+k*(m/w))*y;e.drawImage(n,0,r/w*k,i,r/w+1,g+B,x+d/w*k,u,d/w+1)}}function oi(e=960,n=540){const t=document.createElement("canvas"),o=document.createElement("canvas"),a=document.createElement("canvas");a.width=He,a.height=tt;const s=t.getContext("2d"),i=o.getContext("2d"),r=a.getContext("2d",{willReadFrequently:!0}),l=document.createElement("canvas"),f=l.getContext("2d"),u=s;let d=0,p=0;const g=(L,G)=>{L===d&&G===p||(d=t.width=o.width=l.width=L,p=t.height=o.height=l.height=G)};g(e,n);let x=null,y=null,m={kind:"none",amount:0,speed:1},w=new Float32Array(He*tt),k=!1,B=-1/0;const Y=[],T={brightness:0,motion:0,centroidX:.5};function H(L,G){const K=L.region,Z=K.x*d,O=K.y*p,Q=K.width*d,ue=K.height*p;if(s.save(),s.beginPath(),L.mask&&L.mask.length>=3?(L.mask.forEach((E,A)=>A?s.lineTo(E.x*d,E.y*p):s.moveTo(E.x*d,E.y*p)),s.closePath()):s.rect(Z,O,Q,ue),s.clip(),L.kind==="rain"){s.strokeStyle=L.color??"#a9c9e8",s.globalAlpha=.12+L.intensity*.3,s.lineWidth=Math.max(1,d/1200);const E=Math.round(18+L.intensity*75);for(let A=0;A<E;A++){const C=A*.61803398875%1,$=Z+(C+G*L.speed*.035)%1*Q,N=O+(A*.371+G*L.speed*.42)%1*ue;s.beginPath(),s.moveTo($,N),s.lineTo($-Q*.008,N+ue*.055),s.stroke()}}else if(L.kind==="fire"){s.globalAlpha=.72+L.intensity*.2;for(let A=0;A<9;A++){const C=O+ue/9*A,$=ue/9+1,N=Math.sin(G*L.speed*7+A*1.7)*Q*.025*L.intensity*(1-A/9);s.drawImage(o,Z,C,Q,$,Z+N,C,Q,$)}}else{const E=.8+Math.sin(G*L.speed*8)*.08+Math.sin(G*L.speed*13.7)*.04,A=Z+Q*.5,C=O+ue*.65,$=s.createRadialGradient(A,C,0,A,C,Math.max(Q,ue)*1.5);$.addColorStop(0,L.color??"#ff9b38"),$.addColorStop(1,"rgba(255,130,30,0)"),s.restore(),s.save(),s.globalCompositeOperation="screen",s.globalAlpha=L.intensity*.16*E,s.fillStyle=$,s.fillRect(Z-Q,O-ue,Q*3,ue*3)}s.restore()}function ee(L,G,K,Z,O){const Q=d/960,ue=L.cellSize*Q,E=d/He,A=p/tt,C=O==="light"?2:O==="balanced"?1.35:1,$=Math.max(L.kind==="tracked-grid"?2:1,Math.round(ue/E*C)),N=L.kind==="tracked-grid"?0:L.glow*7*Q;f.clearRect(0,0,d,p);const R=f;R.save(),R.fillStyle=L.color;for(let te=1;te<tt-1;te+=$)for(let J=1;J<He-1;J+=$){const F=(J*73856093^te*19349663)>>>0;if(F%1e3/1e3>L.density)continue;const U=te*He+J,ie=Qs(L.kind,G,K,U,He,L.response);if(ie<Zs[L.kind])continue;R.globalAlpha=Math.min(.78,ie)*(.3+L.glow*.7);const fe=ue*(.55+Math.min(1,ie)*.75),de=J*E,re=te*A;if(L.kind==="motion-cells")R.fillRect(de-fe/2,re-fe/2,fe,Math.max(2,fe*.35));else if(L.kind==="edge-echo")R.beginPath(),R.arc(de,re,Math.max(1.5,fe*.24),0,Math.PI*2),R.fill();else{const ae=`rgb(${Z[U*4]} ${Z[U*4+1]} ${Z[U*4+2]})`;R.strokeStyle=F%7<5?ae:L.color,R.fillStyle=F%11===0?L.color:ae,R.lineWidth=Math.max(1,fe*.12);const we=Math.max(1.5,fe*.3);F%3===0?(R.beginPath(),R.moveTo(de-we,re),R.lineTo(de+we,re),R.moveTo(de,re-we),R.lineTo(de,re+we),R.stroke()):F%3===1?R.strokeRect(de-we,re-we,we*2,we*2):R.fillRect(de-we*.55,re-we*.55,we*1.1,we*1.1)}}R.restore(),u.save(),u.globalCompositeOperation="lighter",N>.5&&(u.filter=`blur(${N.toFixed(1)}px)`,u.drawImage(l,0,0),u.filter="none"),u.drawImage(l,0,0),u.restore()}return{canvas:t,setMedia(L){if(x=L,k=!1,Y.length=0,L){const G=Mn(L);G.w&&G.h&&g(960,Math.max(2,Math.round(960*G.h/G.w)))}else g(960,540)},setScene(L,G){y=L,m=G},update(L,G=!1){if(!y)return!1;const K=y.quality??"balanced";if(!G&&k&&L>=B&&L-B<1/ti[K])return!1;const Z=Math.min(.25,Math.max(0,L-B));if(B=L,x&&y.source.kind!=="procedural"){const E=Mn(x);if(!E.w||!E.h)return!1;Math.abs(d/p-E.w/E.h)>.01&&g(960,Math.max(2,Math.round(960*E.h/E.w)))}if(i.clearRect(0,0,d,p),y.source.kind==="procedural")Ks(y.source.ref,i,d,p,L);else if(x)ni(i,x,d,p,L,m);else return!1;r.clearRect(0,0,He,tt),r.drawImage(o,0,0,He,tt);let O;try{O=r.getImageData(0,0,He,tt).data}catch{return s.clearRect(0,0,d,p),s.drawImage(o,0,0),!0}const Q=Js(O,w,He,k);T.brightness+=(Q.brightness-T.brightness)*.08,T.motion+=(Q.motion-T.motion)*.12,T.centroidX+=(Q.centroidX-T.centroidX)*.1;const ue=(y.treatments??[]).filter(E=>E.enabled);s.clearRect(0,0,d,p),s.fillStyle="#000",s.fillRect(0,0,d,p),s.save(),s.globalAlpha=ue.length?Math.max(...ue.map(E=>E.sourceVisibility)):1,s.drawImage(o,0,0),s.restore();for(const E of y.living??[])E.enabled&&H(E,L);return(y.treatments??[]).forEach((E,A)=>{if(!E.enabled)return;const C=Y[A]??(Y[A]=new Float32Array(He*tt)),$=Math.exp(-Z/Math.max(.05,E.trail));for(let N=0;N<C.length;N++)C[N]=Math.max(Q.difference[N],C[N]*$);ee(E,Q.luma,C,O,K)}),w=Q.luma,k=!0,!0},metrics:()=>({...T})}}const ai={light:15,balanced:30,full:60};function dn(e){const n=oa(e),t=oi(),o=Ws();let a=null,s=null,i=!1,r=null,l=0;function f(){if(!s){a&&r!=="media"&&(n.setSource(a),r="media");return}i=ei(s),t.setScene(s,Tn(s)),i?(t.update(l,!0),r!=="stage"&&(n.setSource(t.canvas),r="stage")):a&&r!=="media"&&(n.setSource(a),r="media"),n.setStaged(i)}return{renderer:n,stage:t,sound:o,setMedia(u){a=u,t.setMedia(u),r==="media"&&(r=null),f()},setScene(u){const d=n.setScene(u);return d.ok?(s=n.scene(),f(),o.setScene(s.audio),{ok:!0,scene:s}):d},render(u){return l=u,i&&t.update(u),n.setAudio(o.levels()),n.render(u)},frames(){return{render:u=>this.render(u),readGrid:()=>n.readGrid(),palette:()=>n.palette(),scene:()=>n.scene()}},shape(){if(i||!a)return{width:t.canvas.width,height:t.canvas.height};const u=a;return{width:u.videoWidth||u.naturalWidth||u.width,height:u.videoHeight||u.naturalHeight||u.height}},dispose(){o.stop(),n.dispose()}}}async function wo(e){const n=new Uint8Array(await e.arrayBuffer());let t="";for(let o=0;o<n.length;o+=32768)t+=String.fromCharCode(...n.subarray(o,o+32768));return btoa(t)}async function si(e,n,t){switch(n.type){case"load":{const o=await fetch(String(n.fileUrl),{headers:{"X-Vibe-Token":t}});if(!o.ok)throw new Error(`The local server could not hand over the file (${o.status}).`);return e.loadBlob(await o.blob(),n.kind,String(n.name),n.look,String(n.ref??n.name))}case"open_bundle":return e.openBundle(n.bundle);case"get_scene":return e.getScene();case"set_scene":return e.setScene(n.scene);case"patch":return e.patchScene(n.patch);case"add_effect":return e.addEffect(n.effect);case"describe":return e.describe();case"open_builtin":return e.openBuiltin(String(n.ref),n.look);case"set_music":{if(!n.fileUrl)return e.setMusic(null);const o=await fetch(String(n.fileUrl),{headers:{"X-Vibe-Token":t}});if(!o.ok)throw new Error(`The local server could not hand over the file (${o.status}).`);return e.setMusic(await o.blob(),String(n.name))}case"save_project":return e.saveProject(n.name,!!n.copy);case"list_projects":return e.listProjects();case"open_project":return e.openProject(String(n.id));case"create_generated":return e.createGenerated(n.generated,n.look);case"edit_generated":return e.editGenerated(n.edits,n.sliders);case"say":return e.say(String(n.text??"")),{};case"generate_scene":return e.generateScene(String(n.prompt??""));case"generate_image":return e.generateImage(String(n.prompt??""),n.style);case"generate_music":return e.generateMusic(String(n.prompt??""));case"direct_scene":return e.directScene(n.hint);case"new_tab":return e.useAsNewTab(n.extensionId);case"screenshot":{const o=await e.screenshot();return{mime:o.type,base64:await wo(o)}}case"frames":return e.frames();case"bundle":return e.bundleForChat();case"export":{const o=await e.exportAs(String(n.format),n.options);return{mime:o.type,base64:await wo(o)}}default:throw new Error(`Unknown command: ${n.type}`)}}const ii=e=>new Promise(n=>setTimeout(n,e));function ri(e,n,t){const{api:o,onStatus:a}=t,s={"X-Vibe-Token":e,"X-Vibe-Tab":crypto.randomUUID(),"X-Vibe-From":n,"Content-Type":"application/json"};let i=!1;const r=()=>{i=!0,a(""),t.onReplaced()};fetch("/agent/keys",{headers:s}).then(u=>u.ok?u.json():{}).then(u=>{u&&Object.keys(u).length&&t.onKeys(u)}).catch(()=>{}),window.addEventListener("hashchange",()=>location.reload());const l=async()=>{if(!i)try{const u=await t.changedBundle();u&&await fetch("/agent/keep",{method:"POST",headers:s,body:JSON.stringify(u)})}catch{}};return setInterval(()=>void l(),1e3),(async()=>{try{const u=await fetch("/agent/kept",{headers:s});u.ok&&a("Connected to your agent"),u.status===200&&await t.restore(await u.json())}catch{}for(;;){let u=null;try{const p=await fetch("/agent/next",{method:"POST",headers:s});if(p.status===403){a("This tab belongs to an earlier run of your agent. Use the new tab it opened.");return}if(p.status===409){r();return}a("Connected to your agent"),p.status===200&&(u=await p.json())}catch{a("Waiting for your agent to come back…"),await ii(2e3);continue}if(!u)continue;let d;try{d={id:u.id,ok:!0,data:await si(o,u,e)}}catch(p){d={id:u.id,ok:!1,error:p instanceof Error?p.message:String(p)}}await l();try{await fetch("/agent/result",{method:"POST",headers:s,body:JSON.stringify(d)})}catch{}}})(),{async ask(u){await l();const d=await fetch("/agent/ask",{method:"POST",headers:s,body:JSON.stringify({text:u})});if(!d.ok)throw new Error("Your agent is not running any more. Ask it in the chat to open the studio again.");return!!(await d.json()).listening}}}const ko=(e,n)=>(.2126*e[n]+.7152*e[n+1]+.0722*e[n+2])/255;function Eo(e){const n=e[0],t=e.slice(1),o=n.width*n.height;let a=0,s=0,i=0;for(let r=0;r<o;r++){const l=ko(n.data,r*4);a+=l,l<.08&&s++,t.some(f=>Math.abs(l-ko(f.data,r*4))>.06)&&i++}return{brightness:a/o,dark:s/o,moving:i/o}}function To(e,n=!1){const t=[];return e.brightness<.12&&t.push(`Mean brightness is ${e.brightness.toFixed(2)} of 1: very dark, the subject is probably lost.`),e.dark>.7&&t.push(`${Math.round(e.dark*100)}% of the picture is near black: large empty areas.`),e.moving<(n?.002:.01)?t.push("Nothing visibly moves between these frames."):!n&&e.moving<.05&&t.push(`Only ${Math.round(e.moving*100)}% of the picture changes between these frames: most of it is static.`),t.length?t.join(" "):"No problems measured: brightness, empty area and amount of movement are in a normal range."}function h(e,n={},t=[]){const o=document.createElement(e),{class:a,...s}=n;return a&&(o.className=a),Object.assign(o,s),o.append(...t),o}function je(e,n,t){const o=n.format??(i=>String(i)),a=h("span",{class:"readout",textContent:o(n.value)}),s=h("input",{type:"range",min:String(n.min),max:String(n.max),step:String(n.step),value:String(n.value)});return s.addEventListener("input",()=>{const i=Number(s.value);a.textContent=o(i),t(i)}),h("label",{class:"field"},[h("span",{class:"field-head"},[e,a]),s])}function at(e,n,t,o){const a=h("select",{},n.map(s=>h("option",{value:s.value,textContent:s.label,selected:s.value===t})));return a.addEventListener("change",()=>o(a.value)),h("label",{class:"field"},[h("span",{class:"field-head"},[e]),a])}function q(e,n,t=""){const o=h("button",{type:"button",textContent:e,class:t});return o.addEventListener("click",n),o}function Xt(e,n){const t=URL.createObjectURL(e),o=h("a",{href:t,download:n});document.body.append(o),o.click(),o.remove(),setTimeout(()=>URL.revokeObjectURL(t),1e3)}const li=["You are the scene director for a subtle living-background app.","Inspect the image and the user intention. Select only visible, appropriate regions for the trusted effects.","Regions are rectangles in normalized image coordinates: x and y are the top-left corner, measured from the top-left of the image, each 0 to 1.","rain belongs only in visibly exterior or open-sky regions. Exclude sheltered interiors and people.","fire sways the picture's own flame, so its region must sit tightly on a visible flame, candle or fire. light-flicker must be centred on a visible lamp, flame or other luminous source.","Prefer one to three effects. Protect faces, bodies, text and focal objects. Never invent a target that is not visible. An empty list is a good answer for a picture with nothing to animate.","intensity is 0 to 1. speed is 0 to 4, where 1 is natural. color is #rrggbb.",`ambience is one of: ${Mt.join(", ")}. Choose the bed of sound the scene implies, or none.`,"Do not make dark imagery feel happy. Match the emotional valence you actually see.","rationale is one short sentence saying what you saw and chose."].join(" "),ci={type:"object",properties:{rationale:{type:"string"},ambience:{type:"string",enum:Mt},effects:{type:"array",items:{type:"object",properties:{kind:{type:"string",enum:At},x:{type:"number"},y:{type:"number"},width:{type:"number"},height:{type:"number"},intensity:{type:"number"},speed:{type:"number"},color:{type:"string"}},required:["kind","x","y","width","height","intensity","speed","color"],additionalProperties:!1}}},required:["rationale","ambience","effects"],additionalProperties:!1},ht=(e,n,t,o)=>{const a=Number(e);return Number.isFinite(a)?Math.min(t,Math.max(n,a)):o};function ui(e,n){const t=(Array.isArray(e.effects)?e.effects:[]).filter(a=>At.includes(String(a.kind))).slice(0,8).map(a=>{const s=ht(a.x,0,.98,0),i=ht(a.y,0,.98,0),r={kind:a.kind,enabled:!0,region:{x:s,y:i,width:Number(ht(a.width,.02,1-s,.2).toFixed(4)),height:Number(ht(a.height,.02,1-i,.2).toFixed(4))},intensity:ht(a.intensity,0,1,.6),speed:ht(a.speed,0,4,1)};return typeof a.color=="string"&&/^#[0-9a-f]{6}$/i.test(a.color)&&(r.color=a.color),r}),o=structuredClone(n.audio??Qe);return Mt.includes(e.ambience)&&(o.ambience.kind=e.ambience),{living:t,audio:o}}function on(e){const n=e.indexOf("{");if(n>=0){let t=0,o=!1,a=!1;for(let s=n;s<e.length;s++){const i=e[s];if(o)a?a=!1:i==="\\"?a=!0:i==='"'&&(o=!1);else if(i==='"')o=!0;else if(i==="{")t++;else if(i==="}"&&--t===0)try{return JSON.parse(e.slice(n,s+1))}catch{break}}}throw new Error("The model did not answer in the expected form. Try again, or pick another model under Keys.")}const ca=/^([ \t]*const\s+float\s+([A-Za-z_]\w*)\s*=\s*)(-?\d*\.?\d+(?:[eE]-?\d+)?)(\s*;[ \t]*(?:\/\/[ \t]*(.*?))?[ \t]*)$/gm,ua=/vec3\(\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\s*\)/g,fa=e=>e.charAt(0).toUpperCase()+e.slice(1),fi=e=>fa(e.replace(/_/g," ").trim().toLowerCase()),da=(e,n=4)=>{const t=String(Number(e.toPrecision(n)));return/[.e]/.test(t)?t:`${t}.0`};function di(e){return[...e.matchAll(ca)].map(n=>{const t=Number(n[3]),[o,a]=t>0?[0,t*3]:t<0?[t*3,0]:[-1,1];return{name:n[2],label:n[5]?fa(n[5].replace(/\.$/,"")):fi(n[2]),value:t,min:o,max:a}})}function hi(e,n,t){return e.replace(ca,(o,a,s,i,r)=>s===n?`${a}${da(t)}${r}`:o)}const ha=(e,n,t)=>`#${[e,n,t].map(o=>Math.round(o*255).toString(16).padStart(2,"0")).join("")}`;function mi(e){const n=new Map;for(const t of e.matchAll(ua)){const o=[Number(t[1]),Number(t[2]),Number(t[3])];if(o.some(s=>s>1))continue;const a=ha(o[0],o[1],o[2]);n.set(a,(n.get(a)??0)+1)}return[...n].map(([t,o])=>({hex:t,uses:o})).sort((t,o)=>o.uses-t.uses)}function pi(e,n,t){const o=/^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(t);if(!o)return e;const a=`vec3(${o.slice(1).map(s=>da(Number((parseInt(s,16)/255).toFixed(3)))).join(", ")})`;return e.replace(ua,(s,i,r,l)=>[i,r,l].every(f=>Number(f)<=1)&&ha(Number(i),Number(r),Number(l))===n.toLowerCase()?a:s)}function ma(e,n){if(!Array.isArray(n)||!n.length)return{ok:!1,error:'Give at least one edit: {"find":"text in the code","replace":"what to put there"}.'};let t=e;for(let o=0;o<n.length;o++){const a=n[o];if(!a||typeof a.find!="string"||typeof a.replace!="string"||!a.find)return{ok:!1,error:`Edit ${o+1}: needs "find" (text in the code) and "replace".`};const s=t.split(a.find).length-1;if(s===0)return{ok:!1,error:`Edit ${o+1}: the text to find was not found in the code. Copy it exactly, spaces included.`};if(s>1)return{ok:!1,error:`Edit ${o+1}: the text to find appears in ${s} places. Include more of the line so it matches one.`};t=t.replace(a.find,()=>a.replace)}return{ok:!0,glsl:t}}const Pn={type:"object",properties:{name:{type:"string",description:'Short kebab-case identifier, e.g. "drifting-scanlines".'},notes:{type:"string",description:"One line describing what the effect does."},glsl:{type:"string",description:"The vec4 effect(vec2 uv, vec4 src) function and any helpers."},params:{type:"array",description:"Two to four tunable knobs, in uP0..uP3 order, that the shader actually uses.",items:{type:"object",properties:{label:{type:"string"},min:{type:"number"},max:{type:"number"},value:{type:"number"}},required:["label","min","max","value"],additionalProperties:!1}}},required:["name","notes","glsl","params"],additionalProperties:!1},$n=3;function Yt(e,n){const t=on(e);if(typeof t.glsl!="string"||!t.glsl.trim())throw new Error("The model did not answer in the expected form. Try again, or pick another model under Keys.");const o=(Array.isArray(t.params)?t.params:[]).slice(0,4).flatMap(s=>{const i=s,r=Number(i.min),l=Number(i.max);if(!Number.isFinite(r)||!Number.isFinite(l)||l<=r)return[];const f=Number(i.value);return[{label:String(i.label??"Amount").slice(0,40),min:r,max:l,value:Math.min(l,Math.max(r,Number.isFinite(f)?f:r))}]});return{effect:{name:n??(String(t.name??"effect").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,48)||"effect"),glsl:t.glsl,params:o,intensity:1,enabled:!0},notes:String(t.notes??"")}}async function gi(e,n){var a,s;const t=[e.previous?`Change this existing effect as asked: ${e.prompt}

The effect now:

${e.previous.glsl}

Its sliders, in uP0..uP3 order: ${JSON.stringify(e.previous.params)}

Return the whole corrected function, not a diff.`:`Effect requested: ${e.prompt}`,e.palette.length?`
The scene's palette ramp (dark to light), available via palette(0..7):
${e.palette.join(", ")}`:""].join(`
`);let o;for(let i=1;i<=$n;i++){(a=n.onAttempt)==null||a.call(n,i);const r=o?`${t}

Your previous attempt was rejected. Here it is:

${o.glsl}

It failed with:

${o.error}

Line numbers refer to your code, not the harness. Fix the cause and return the corrected function.`:t,l=Yt(await n.ask(qn,r),(s=e.previous)==null?void 0:s.name),f=n.check(l.effect.glsl);if(f.ok)return{...l,attempts:i};o={glsl:l.effect.glsl,error:f.log}}throw new Error(`The model could not write an effect that compiles in three tries. The last complaint was:
${(o==null?void 0:o.error)??""}`)}const vi=`${Ct}

YOU ARE NOW REVIEWING A SCENE YOU WROTE. You could not see it when you wrote it; now you can.
The attached picture holds four frames of it running, as the person sees it: top left at 3.0 s, top
right at 3.4 s, bottom left at 21.0 s, bottom right at 64.0 s. The last two are far apart on purpose: the
subject must still be there, and nothing may have drifted away or frozen. The two top frames are close together
on purpose: compare them to see which way each thing is moving.

Look at it as a strict art director who did not write it and owes it nothing.
1. Say what you actually see, not what the code intends. Could a stranger name the subject at once?
2. Go through the physics checklist against the frames AND the code. Wrong-way motion, reflections
   that are not mirrors, light with no source, and things that pop or cut are the usual faults.
3. Compare the frames. Does the subject change shape as a living thing would, or only slide? Is
   anything stuck? Is there a part of the picture where nothing ever happens?
4. Judge the picture: too dark, too empty, subject too small, muddy tones, one flat layer.
Put the faults you found in notes, one short sentence each. Then return the WHOLE corrected code:
fix every fault, then make the one change that would most improve how alive and readable it looks.
Keep what already works, keep the name, and keep the sliders unless one is useless.`;async function bi(e,n){var r,l,f,u,d,p;const t=e.previous?`Change this existing scene as asked: ${e.prompt}

The scene now:

${e.previous.glsl}

Its sliders, in uP0..uP3 order: ${JSON.stringify(e.previous.params)}

Return the whole corrected code, not a diff.`:`Scene requested: ${e.prompt}`,o=g=>`Your previous attempt was rejected. Here it is:

${g.glsl}

It failed with:

${g.error}

Line numbers refer to your code, not the harness. Fix the cause and return the whole corrected code.`;let a,s;for(let g=1;g<=$n&&!a;g++){(r=n.onAttempt)==null||r.call(n,g);const{effect:x,notes:y}=Yt(await n.ask(Ct,s?`${t}

${o(s)}`:t),(l=e.previous)==null?void 0:l.name),m=n.check(x.glsl);m.ok?(a={name:x.name,generator:{glsl:x.glsl,params:x.params},notes:y,attempts:g},(f=n.onStep)==null||f.call(n,{kind:"draft",number:1,notes:y})):s={glsl:x.glsl,error:m.log}}if(!a)throw new Error(`The model could not write a scene that compiles in three tries. The last complaint was:
${(s==null?void 0:s.error)??""}`);let i=0;for(let g=1;n.look&&g<=(n.rounds??0);g++)try{const x=await n.look(a.generator);(u=n.onStep)==null||u.call(n,{kind:"look",number:g,image:x.image,measured:x.notes}),(d=n.onReview)==null||d.call(n,g);const y=`The person asked for: ${e.prompt}

${x.notes?`Measured from the frames: ${x.notes}

`:""}The scene as it stands:

${a.generator.glsl}

Its sliders, in uP0..uP3 order: ${JSON.stringify(a.generator.params)}`;let m=Yt(await n.ask(vi,y,x.image),a.name),w=n.check(m.effect.glsl);if(w.ok||(m=Yt(await n.ask(Ct,`${t}

${o({glsl:m.effect.glsl,error:w.log})}`),a.name),w=n.check(m.effect.glsl)),!w.ok)break;a={...a,generator:{glsl:m.effect.glsl,params:m.effect.params},notes:m.notes||a.notes},i=g,(p=n.onStep)==null||p.call(n,{kind:"draft",number:g+1,notes:m.notes})}catch(x){if(x instanceof Error&&x.name==="AbortError")throw x;break}return{...a,reviews:i}}const yi={type:"object",properties:{notes:{type:"string",description:"One short sentence saying what you changed."},edits:{type:"array",description:"The smallest set of replacements that makes the change.",items:{type:"object",properties:{find:{type:"string",description:"Text copied exactly from the code, long enough to match one place only."},replace:{type:"string"}},required:["find","replace"],additionalProperties:!1}},params:{...Pn.properties.params,description:"Only when the sliders themselves change: the whole new list, in uP0..uP3 order."}},required:["notes","edits"],additionalProperties:!1},xi=`${Ct}

You are changing a scene that already works. Do NOT rewrite it. Return edits: each one a piece of
text copied exactly from the code and what to put in its place. Change as little as possible, keep
everything the person did not mention exactly as it is, and make each "find" long enough that it
appears once only. Leave params out unless a slider is added, removed or renamed.`;async function wi(e,n){var a;const t=`Change asked for: ${e.prompt}

The scene now:

${e.previous.glsl}

Its sliders, in uP0..uP3 order: ${JSON.stringify(e.previous.params)}`;let o="";for(let s=1;s<=$n;s++){(a=n.onAttempt)==null||a.call(n,s);const i=on(await n.ask(xi,o?`${t}

Your previous edits were rejected:

${o}

Send corrected edits against the scene above, which is unchanged.`:t))??{},r=ma(e.previous.glsl,i.edits);if(!r.ok){o=r.error;continue}const l=n.check(r.glsl);if(!l.ok){o=`After your edits the code did not compile:
${l.log}`;continue}const f=Array.isArray(i.params)&&i.params.length?i.params.slice(0,4):e.previous.params;return{name:e.previous.name,generator:{glsl:r.glsl,params:f},notes:String(i.notes??""),attempts:s,reviews:0}}throw new Error(`The model could not make that change in three tries, so the scene is as it was. The last complaint was:
${o}`)}function ki(e){return["Write one visual effect for the Vibe Curator scene below.","",qn,"","Current scene:",JSON.stringify(e,null,2),"","Reply with the effect function, a kebab-case name, one line of notes, and up to four labelled params (label, min, max, value)."].join(`
`)}function Ei(e){return[`Draw this as a living scene with the vibe-curator tools: ${e.trim()}`,"","Call get_guide first and follow its rules for a generated scene.","Write the scene with create_generated_scene, then take a screenshot and look at it.","Fix what is wrong (wrong direction of movement, a missing reflection, an empty frame, the subject drifting out of view) by sending the same name again, and repeat until it matches the description.","Give it up to four sliders a person would want, then tell me it is ready."].join(`
`)}const Rn={"anthropic.text":"claude-haiku-5-5","anthropic.scene":"claude-opus-5-5","openai.text":"gpt-5.6-luna","gemini.text":"gemini-flash-latest","openai.image":"gpt-image-2","gemini.image":"gemini-3.1-flash-image","gemini.music":"lyria-3-clip-preview","elevenlabs.music":"music_v2"},mt={anthropic:"Claude",openai:"OpenAI",gemini:"Gemini",custom:"Your own endpoint"},Fn="vibe-curator.ai",hn=()=>({keys:{},models:{}});function So(e){try{const n=JSON.parse(e.getItem(Fn)??"null");return!n||typeof n!="object"?hn():{...hn(),...n,keys:{...n.keys},models:{...n.models}}}catch{return hn()}}function Ti(e,n){e.setItem(Fn,JSON.stringify(n))}function Si(e){e.removeItem(Fn)}function Ai(e,n){return{...e,keys:{...n,...Ci(e.keys)}}}const Ci=e=>Object.fromEntries(Object.entries(e).filter(([,n])=>typeof n=="string"&&n.trim()));function Ao(e,n){var t,o;return n==="custom"?!!((t=e.custom)!=null&&t.url.trim()&&e.custom.model.trim()):!!((o=e.keys[n])!=null&&o.trim())}function Xe(e){var a,s;const n=["anthropic","openai","gemini","custom"],t=e.text&&Ao(e,e.text)?e.text:n.find(i=>Ao(e,i))??null,o=(a=e.keys.openai)!=null&&a.trim()?"openai":(s=e.keys.gemini)!=null&&s.trim()?"gemini":null;return{text:t,image:o,music:pa(e)[0]??null}}function pa(e){return["gemini","elevenlabs"].filter(n=>{var t;return(t=e.keys[n])==null?void 0:t.trim()})}function rt(e,n){var t;return((t=e.models[n])==null?void 0:t.trim())||Rn[n]}function ga(e){const n=e.toLowerCase();return/\b(instrumental|no (vocals?|singing|lyrics|voice))\b/.test(n)?!0:!/\b(vocals?|sing(s|ing|er)?|sung|lyrics?|choir|rap(ping|per)?|voice)\b/.test(n)}function Mi(e){return ga(e)?`Create a 30-second instrumental music track. No vocals, vocal samples, speech, or environmental ambience. ${e}`:`Create a 30-second song with prominent vocals. ${e}`}const Pi=["Convert a user music request into a concise production prompt for a music-generation model.","Infer musical DNA from any named artists, bands, songs, albums, producers, or eras: instrumentation, tempo, groove, harmony, arrangement, production texture, performance feel, dynamics, and emotional arc.","The output prompt must contain no artist, band, song, album, label, producer, celebrity, or other proper-name references from the request.",'Never write "in the style of", "inspired by", "sounds like", or equivalent comparison language.',"Do not reproduce lyrics, melodies, titles, or signature phrases associated with a removed reference. Describe transferable musical characteristics only.","Shape a restrained bed that can repeat invisibly. Begin immediately at the established texture: no count-in, opening swell, fanfare, or long fade-in. Maintain stable harmony, dynamics and instrumentation. End in the same musical state it began in.","Match the emotional valence asked for exactly. Dark, lonely, ominous, contemplative or melancholic requests must not become cheerful, jaunty, triumphant or whimsical.","Write 45 to 110 words, usable directly as a music generation prompt."].join(" "),Ri={type:"object",properties:{prompt:{type:"string"},removedReferences:{type:"array",items:{type:"string"}}},required:["prompt","removedReferences"],additionalProperties:!1},st=(e,n,t)=>({url:e,init:{method:"POST",headers:{"content-type":"application/json",...n},body:JSON.stringify(t)}}),an="https://generativelanguage.googleapis.com/v1beta/models",Co=e=>`

Answer with one JSON object and nothing else, matching this JSON Schema:
${JSON.stringify(e)}`;function Li(e,n,t){var s;if(e==="anthropic")return st("https://api.anthropic.com/v1/messages",{"x-api-key":n.keys.anthropic??"","anthropic-version":"2026-10-21","anthropic-dangerous-direct-browser-access":"true"},{model:rt(n,t.job==="scene"?"anthropic.scene":"anthropic.text"),max_tokens:t.job==="scene"?32e3:16e3,system:t.system,output_config:{format:{type:"json_schema",schema:t.schema}},messages:[{role:"user",content:[...t.image?[{type:"image",source:{type:"base64",media_type:t.image.mime,data:t.image.base64}}]:[],{type:"text",text:t.user}]}]});if(e==="gemini")return st(`${an}/${rt(n,"gemini.text")}:generateContent`,{"x-goog-api-key":n.keys.gemini??""},{systemInstruction:{parts:[{text:t.system+Co(t.schema)}]},contents:[{role:"user",parts:[...t.image?[{inlineData:{mimeType:t.image.mime,data:t.image.base64}}]:[],{text:t.user}]}],generationConfig:{responseMimeType:"application/json"}});const o=t.image?[{type:"text",text:t.user},{type:"image_url",image_url:{url:`data:${t.image.mime};base64,${t.image.base64}`}}]:t.user;if(e==="openai")return st("https://api.openai.com/v1/chat/completions",{authorization:`Bearer ${n.keys.openai??""}`},{model:rt(n,"openai.text"),messages:[{role:"system",content:t.system},{role:"user",content:o}],response_format:{type:"json_schema",json_schema:{name:"answer",strict:!0,schema:t.schema}}});const a=n.custom??{url:"",model:""};return st(`${a.url.trim().replace(/\/+$/,"")}/chat/completions`,(s=a.key)!=null&&s.trim()?{authorization:`Bearer ${a.key.trim()}`}:{},{model:a.model.trim(),messages:[{role:"system",content:t.system+Co(t.schema)},{role:"user",content:o}]})}const Ln="The model declined this request. Try describing it differently.",va=e=>{var t,o,a,s,i,r;const n=(a=(o=(t=e.candidates)==null?void 0:t[0])==null?void 0:o.content)==null?void 0:a.parts;if(!Array.isArray(n)||!n.length){if((s=e.promptFeedback)!=null&&s.blockReason||((r=(i=e.candidates)==null?void 0:i[0])==null?void 0:r.finishReason)==="SAFETY")throw new Error(Ln);return[]}return n};function Ii(e,n){var o,a;let t="";if(e==="anthropic"){if(n.stop_reason==="refusal")throw new Error(Ln);if(t=(n.content??[]).filter(s=>s.type==="text").map(s=>s.text).join(""),n.stop_reason==="max_tokens")throw new Error("The answer was cut off before it finished. Ask for something simpler.")}else if(e==="gemini")t=va(n).map(s=>s.text??"").join("");else{const s=(a=(o=n.choices)==null?void 0:o[0])==null?void 0:a.message;if(s!=null&&s.refusal)throw new Error(Ln);t=typeof(s==null?void 0:s.content)=="string"?s.content:""}if(!t.trim())throw new Error("The model sent back an empty answer. Try again.");return t}const Di=(e,n="cinematic digital art")=>[`Create a production-quality widescreen source image for a living visual environment. Subject: ${e}.`,`Art direction: ${n}. Desktop 16:9 composition, strong subject separation, rich fine detail, coherent anatomy and lighting, no text, no border, no UI, no watermark-like lettering.`,"Compose it so realtime grid, ASCII, halftone, glow, and motion treatments can track the subject without destroying its identity."].join(" ");function qi(e,n,t,o){const a=Di(t,o);return e==="openai"?st("https://api.openai.com/v1/images/generations",{authorization:`Bearer ${n.keys.openai??""}`},{model:rt(n,"openai.image"),prompt:a,size:"1536x1024",quality:"low",output_format:"png",n:1}):st(`${an}/${rt(n,"gemini.image")}:generateContent`,{"x-goog-api-key":n.keys.gemini??""},{contents:[{role:"user",parts:[{text:a}]}],generationConfig:{responseModalities:["IMAGE"],imageConfig:{aspectRatio:"16:9"}}})}const ba=(e,n)=>{const t=va(e).find(o=>{var a;return typeof((a=o.inlineData)==null?void 0:a.data)=="string"&&String(o.inlineData.mimeType??"").startsWith(`${n}/`)});return t?{mime:t.inlineData.mimeType,base64:t.inlineData.data}:void 0};function Ni(e,n){var o,a;const t=e==="openai"?typeof((a=(o=n.data)==null?void 0:o[0])==null?void 0:a.b64_json)=="string"?{mime:"image/png",base64:n.data[0].b64_json}:void 0:ba(n,"image");if(!t)throw new Error("The provider sent back no picture. Try again, or describe it differently.");return t}function Mo(e,n,t,o=!0){return e==="elevenlabs"?st("https://api.elevenlabs.io/v1/music",{"xi-api-key":n.keys.elevenlabs??""},{prompt:t,music_length_ms:3e4,model_id:rt(n,"elevenlabs.music"),force_instrumental:o}):st(`${an}/${rt(n,"gemini.music")}:generateContent`,{"x-goog-api-key":n.keys.gemini??""},{contents:[{role:"user",parts:[{text:t}]}],generationConfig:{responseModalities:["AUDIO"]}})}function $i(e){const n=ba(e,"audio");if(!n)throw new Error("The provider sent back no audio. Try again, or describe the music differently.");return n}const ya={anthropic:"Claude",openai:"OpenAI",gemini:"Gemini",elevenlabs:"ElevenLabs",custom:"Your endpoint"};function Po(e,n,t){var s;const o=ya[e]??e;if(n===0)return`${o} could not be reached. Check your connection${e==="custom"?", that the server is running, and that it allows requests from this page":""}.`;if(n===401||n===403)return`${o} did not accept that key. Check it under Keys.`;if(n===429&&/free.tier|limit: 0/i.test(t))return`This ${o} key is on the free plan, which does not include this. Turn on billing for the key with ${o}, or use another provider.`;if(n===429)return`${o} is busy or out of quota for this key. Wait a moment, or check the account's billing.`;let a="";try{const i=JSON.parse(t);a=String(((s=i.error)==null?void 0:s.message)??i.message??"")}catch{}return a=a.replace(/\b(sk|key|AIza)[-_A-Za-z0-9]{8,}\S*/g,"…").slice(0,240),n===404||/model/i.test(a)?`${o} does not know the model this is set to use${a?` (${a})`:""}. Choose another under Keys.`:n>=500?`${o} is having trouble right now. Try again in a minute.`:`${o} refused the request${a?`: ${a}`:` (${n})`}.`}async function xa(e,n,t){let o;try{o=await fetch(n.url,{...n.init,signal:t})}catch(a){throw a instanceof DOMException&&a.name==="AbortError"?new Error("Stopped."):new Error(Po(e,0,""))}if(!o.ok)throw new Error(Po(e,o.status,await o.text()));return o}async function Fi(e,n,t){return(await xa(e,n,t)).blob()}async function Kt(e,n,t){const o=await(await xa(e,n,t)).text();try{return JSON.parse(o)}catch{throw new Error(`${ya[e]??e} sent back something that could not be read.`)}}async function Ro(e,n){var s,i,r;const t=e==="anthropic"?{url:"https://api.anthropic.com/v1/models?limit=100",init:{headers:{"x-api-key":n.keys.anthropic??"","anthropic-version":"2026-10-21","anthropic-dangerous-direct-browser-access":"true"}}}:e==="openai"?{url:"https://api.openai.com/v1/models",init:{headers:{authorization:`Bearer ${n.keys.openai??""}`}}}:e==="gemini"?{url:`${an}?pageSize=1000`,init:{headers:{"x-goog-api-key":n.keys.gemini??""}}}:{url:`${(((s=n.custom)==null?void 0:s.url)??"").trim().replace(/\/+$/,"")}/models`,init:{headers:(r=(i=n.custom)==null?void 0:i.key)!=null&&r.trim()?{authorization:`Bearer ${n.custom.key.trim()}`}:{}}},o=await Kt(e,t);return(o.data??o.models??[]).map(l=>String(l.id??l.name??"").replace(/^models\//,"")).filter(Boolean)}const Lo=["Cinematic digital art","Photograph","Painterly illustration","Anime background","Pixel art","Ink and wash"],Ui=[["anthropic","Claude (Anthropic)","Writes effects and directs scenes."],["openai","OpenAI","Writes effects, directs scenes and makes pictures."],["gemini","Gemini (Google)","Writes effects, directs scenes, and with billing on makes pictures and music."],["elevenlabs","ElevenLabs","Makes music."]],Oi="Add a key for Claude, OpenAI or Gemini under Keys first, or point it at a model on your own machine.",Io=e=>fetch(`data:${e.mime};base64,${e.base64}`).then(n=>n.blob()),Do=e=>e.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,40)||"generated";function Bi(e,n){let t=So(n),o={};const a=()=>Ai(t,o),s=()=>Ti(n,t);let i=null,r="",l=!1;const f=2;let u=null,d=null;const p={effect:"",change:"",picture:"",style:Lo[0],music:"",hint:"",scene:"",rework:""};async function g(E,A){if(i)throw new Error(`Still working on: ${i.label}. Wait for it to finish, or stop it.`);i={label:E,stop:new AbortController},r=`${E}…`,l=!1,e.rebuild();try{let C="";const $=await A(i.stop.signal,N=>{r=N,e.rebuild()},N=>{C=N});return r=C,$}catch(C){throw r=C instanceof Error?C.message:String(C),l=!0,C}finally{i=null,e.rebuild()}}async function x(E,A){const C=a(),$=Xe(C).text;if(!$)throw new Error(Oi);return Ii($,await Kt($,Li($,C,E),A))}const y=(E,A)=>g("Writing the effect",async(C,$,N)=>{if(!E.trim())throw new Error("Describe the effect first.");const R=e.scene();if(!R)throw new Error("Open a picture first; the effect needs something to work on.");const te=A?R.effects.find(U=>U.name===A):void 0;if(A&&!te)throw new Error(`There is no effect called "${A}" in this scene.`);const J=await gi({prompt:E.trim(),palette:e.paletteHex(),previous:te},{ask:(U,ie)=>x({system:U,user:ie,schema:Pn},C),check:e.checkEffect,onAttempt:U=>{U>1&&$(`It did not compile. Asking for a fix (try ${U} of 3)…`)}}),F=e.addEffect(J.effect);if(!F.ok)throw new Error(F.errors.join(`
`));return N(`Added "${J.effect.name}"${J.notes?`: ${J.notes}`:"."} Its sliders are under Effects.`),J}),m=(E,A)=>g("Writing the scene",async(C,$,N)=>{if(!E.trim())throw new Error("Describe the scene first.");const R=e.scene(),te=A&&(R==null?void 0:R.source.kind)==="generated"&&R.generator?{name:R.source.ref,glsl:R.generator.glsl,params:R.generator.params}:void 0;u={prompt:E.trim(),steps:[]},$(te?"Rewriting the scene…":"Writing the first draft…");const J=await bi({prompt:E.trim(),previous:te},{ask:(U,ie,fe)=>x({system:U,user:ie,schema:Pn,job:"scene",image:fe},C),check:e.checkGenerator,onAttempt:U=>{U>1&&$(`It did not compile. Asking for a fix (try ${U} of 3)…`)},look:e.lookAtGenerated,rounds:f,onReview:U=>$(`It is looking at draft ${U} and fixing what it sees (${U} of ${f})…`),onStep:U=>{u==null||u.steps.push(U),d==null||d()}}),F=e.openGenerated({name:J.name,...J.generator});if(!F.ok)throw new Error(F.errors.join(`
`));return u&&(u.name=J.name),N(`${te?"Reworked":"Made"} "${J.name}". What it fixed along the way is under "How it was made".`),J}),w=E=>g("Changing the scene",async(A,C,$)=>{if(!E.trim())throw new Error("Say what to change first.");const N=e.scene();if((N==null?void 0:N.source.kind)!=="generated"||!N.generator)throw new Error("Open a scene drawn by code first.");C("Changing just that part…");const R=await wi({prompt:E.trim(),previous:{name:N.source.ref,glsl:N.generator.glsl,params:N.generator.params}},{ask:(J,F)=>x({system:J,user:F,schema:yi,job:"scene"},A),check:e.checkGenerator,onAttempt:J=>{J>1&&C(`That edit did not fit. Asking again (try ${J} of 3)…`)}}),te=e.openGenerated({name:R.name,...R.generator});if(!te.ok)throw new Error(te.errors.join(`
`));return p.rework="",$(R.notes||"Changed."),R}),k=(E,A)=>g("Making the picture",async C=>{if(!E.trim())throw new Error("Describe the picture first.");const $=a(),N=Xe($).image;if(!N)throw new Error("Add an OpenAI or Gemini key under Keys first. Pictures need one of those.");const R=Ni(N,await Kt(N,qi(N,$,E.trim(),A),C));return e.loadPicture(await Io(R),`${Do(E)}.${R.mime.split("/")[1]??"png"}`)}),B=E=>g("Making the music",async(A,C,$)=>{if(!E.trim())throw new Error("Describe the music first.");if(!e.scene())throw new Error("Open a picture first, then add music to it.");const N=a(),R=pa(N);if(!R.length)throw new Error("Add a Gemini or ElevenLabs key under Keys first. Music needs one of those.");let te=E.trim();if(Xe(N).text)try{const F=on(await x({system:Pi,user:te,schema:Ri},A));typeof F.prompt=="string"&&F.prompt.trim()&&(te=F.prompt.trim())}catch(F){if(A.aborted)throw F}let J;for(const F of R)try{F!==R[0]&&C(`${mt.gemini} could not do it. Trying ElevenLabs…`);const U=ga(E),ie=F==="elevenlabs"?await Fi(F,Mo(F,N,te,U),A):await Io($i(await Kt(F,Mo(F,N,Mi(te),U),A))),fe=`${Do(E)}.${ie.type.includes("wav")?"wav":"mp3"}`;return await e.setMusic(ie,fe),$("Music added. Press Start sound under Sound to hear it."),{music:fe,provider:F}}catch(U){if(A.aborted)throw U;J=U}throw J}),Y=E=>g("Looking at the picture",async(A,C,$)=>{var fe,de,re,ae;const N=e.scene(),R=N?await e.sourcePicture():null;if(!N||!R)throw new Error("This needs a picture or clip of your own. Built-in animated scenes already move.");const te=await x({system:li,user:E!=null&&E.trim()?`What the person wants: ${E.trim()}`:"Bring this picture gently to life.",schema:ci,image:R},A),J=on(te),F=ui(J,N),U=e.patchScene(F);if(!U.ok)throw new Error(U.errors.join(`
`));const ie=((fe=F.living)==null?void 0:fe.length)??0;return $(`${String(J.rationale??"")} Placed ${ie} living effect${ie===1?"":"s"}; ambience: ${((de=F.audio)==null?void 0:de.ambience.kind)??"none"}.`),{rationale:String(J.rationale??""),living:((re=F.living)==null?void 0:re.length)??0,ambience:((ae=F.audio)==null?void 0:ae.ambience.kind)??"none"}}),T=h("dialog",{class:"ai-dialog"});document.body.append(T),T.addEventListener("close",()=>e.rebuild());function H(){const E=Ui.map(([U,ie,fe])=>{var Ke;const de=!!o[U]&&!((Ke=t.keys[U])!=null&&Ke.trim()),re=h("input",{type:"password",autocomplete:"off",spellcheck:!1,value:t.keys[U]??"",placeholder:de?"Provided by your agent for this session":"Paste your key"});re.setAttribute("aria-label",`${ie} key`);const ae=h("span",{class:"sub"});re.addEventListener("input",()=>{t.keys[U]=re.value.trim()||void 0,s(),ae.textContent=""});const we=q("Test",async()=>{if(U==="elevenlabs"){ae.textContent="Saved. It is checked the first time you make music.";return}ae.textContent="Checking…";try{ae.textContent=`Works. ${(await Ro(U,a())).length} models available.`}catch(qe){ae.textContent=qe instanceof Error?qe.message:String(qe)}});return h("div",{class:"field"},[h("span",{class:"field-head"},[ie,h("span",{textContent:fe})]),h("div",{class:"row nowrap"},[re,we]),ae])}),A=t.custom??{url:"",model:"",key:""},C=(U,ie,fe="text")=>{const de=h("input",{type:fe,autocomplete:"off",spellcheck:!1,value:A[U]??"",placeholder:ie});return de.addEventListener("input",()=>{A[U]=de.value.trim(),t.custom=A.url||A.model?A:void 0,s()}),de},$=h("span",{class:"sub"}),N=h("details",{},[h("summary",{textContent:"Use a model on your own machine, or another service"}),h("p",{class:"sub",textContent:"Anything that speaks the OpenAI chat format works: Ollama, LM Studio, OpenRouter and others. A local model needs no key and costs nothing. It writes effects and directs scenes; pictures and music still need a provider above."}),C("url","Address, for example http://localhost:11434/v1"),C("model","Model name, for example qwen2.5-coder"),C("key","Key, if the service needs one","password"),h("div",{class:"row"},[q("Test",async()=>{$.textContent="Checking…";try{$.textContent=`Reached it. ${(await Ro("custom",a())).length} models available.`}catch(U){$.textContent=U instanceof Error?U.message:String(U)}}),$])]),R=a(),te=["anthropic","openai","gemini","custom"].filter(U=>{var ie;return U==="custom"?!!((ie=R.custom)!=null&&ie.url&&R.custom.model):!!R.keys[U]}),J=te.length>1?[at("Write effects and direct scenes with",te.map(U=>({value:U,label:mt[U]})),Xe(R).text??te[0],U=>{t.text=U,s()})]:[],F=h("details",{},[h("summary",{textContent:"Models"}),h("p",{class:"sub",textContent:"Providers rename and retire models. If one stops working, type its replacement here. Leave a box empty to use the default."}),...Object.keys(Rn).map(U=>{const ie=h("input",{type:"text",spellcheck:!1,value:t.models[U]??"",placeholder:Rn[U]});return ie.addEventListener("input",()=>{t.models[U]=ie.value.trim()||void 0,s()}),h("label",{class:"field"},[h("span",{class:"field-head"},[U.replace("."," · ")]),ie])})]);T.replaceChildren(h("h1",{textContent:"Keys"}),h("p",{class:"sub",textContent:"Optional. Everything else in Vibe Curator works without them. With a key of your own, the page can write effects, make pictures and music, and bring a still to life from a description. You pay the provider directly; there is no Vibe Curator account."}),h("p",{class:"sub",textContent:"A key is kept in this browser on this device and is sent only to the provider it belongs to. Anyone who can use this browser profile could read it, so prefer a key with a spending limit."}),...E,N,...J,F,h("div",{class:"row end"},[q("Forget every key",()=>{Si(n),t=So(n),H()}),q("Done",()=>T.close(),"primary")])),T.open||T.showModal()}function ee(){const E=h("textarea",{rows:4,value:p.picture,placeholder:"A lantern-lit koi pond at dusk, seen from above"});E.setAttribute("aria-label","Describe the picture"),E.addEventListener("input",()=>{p.picture=E.value});const A=h("p",{class:"notice"}),C=Xe(a()).image,$=e.agent(),N=q("Make the picture",async()=>{N.disabled=!0,A.textContent="Making the picture. This takes about fifteen seconds…";try{await k(p.picture,p.style),T.close()}catch(R){A.textContent=R instanceof Error?R.message:String(R),N.disabled=!1}},"primary");T.replaceChildren(h("h1",{textContent:"Describe a picture"}),h("p",{class:"sub",textContent:C?`Made by ${C==="openai"?"OpenAI":"Gemini"} with your key (${rt(a(),`${C}.image`)}). Costs you about a cent.`:$?"Your agent makes it with its own image tool if it has one (Codex, ChatGPT and Antigravity do), or draws it as code. No key needed.":"Your coding agent can make this with no key: open the studio from it. Or add an OpenAI or Gemini key of your own."}),E,at("Style",Lo.map(R=>({value:R,label:R})),p.style,R=>{p.style=R}),A,h("div",{class:"row end"},C?[q("Cancel",()=>T.close()),N]:[q("Cancel",()=>T.close()),$?q("Ask my agent",()=>{if(!p.picture.trim()){A.textContent="Describe the picture first.";return}$(`Make this picture with your own image tool if you have one (otherwise draw it as code), open it here and bring it to life: ${p.picture}. Style: ${p.style}.`),T.close()},"primary"):q("Add a key",H,"primary")])),T.open||T.showModal(),E.focus()}function L(){const E=u;if(!E)return h("div",{});const A=[h("p",{class:"making-ask",textContent:`“${E.prompt}”`})];for(const C of E.steps)if(C.kind==="draft")A.push(h("div",{class:"making-step"},[h("strong",{textContent:C.number===1?"Draft 1 written":`Draft ${C.number}: it fixed what it saw`}),...C.notes?[h("p",{class:"sub",textContent:C.notes})]:[]]));else{const $=h("img",{class:"making-frames",alt:`Four moments of draft ${C.number}`,src:`data:${C.image.mime};base64,${C.image.base64}`});A.push(h("div",{class:"making-step"},[$,h("p",{class:"sub",textContent:`Draft ${C.number} at four moments, up to a minute in. This is what the model is shown.`})]))}return h("div",{class:"making"},A)}const G=async(E,A)=>{const C=E.textContent;try{await navigator.clipboard.writeText(A),E.textContent="Copied. Paste it to your agent"}catch{E.textContent="Copy was blocked"}setTimeout(()=>{E.textContent=C},2200)};function K(E){E!==void 0&&E.trim()&&(p.scene=E);const A=e.agent();if(A&&(E!=null&&E.trim())&&!Xe(a()).text){A(`Draw this scene: ${p.scene}`);return}const C=h("textarea",{rows:4,value:p.scene,placeholder:"Three koi circling slowly in a dark pond, lily pads drifting above them"});C.setAttribute("aria-label","Describe the scene"),C.addEventListener("input",()=>{p.scene=C.value});const $=h("p",{class:"notice"}),N=Xe(a()).text,R=h("p",{class:"sub ai-status"});R.setAttribute("role","status");const te=h("div",{class:"making-body"}),J=q("Stop",()=>i==null?void 0:i.stop.abort());let F=-1;const U=()=>{R.textContent=r;const re=(u==null?void 0:u.steps.length)??0;re!==F&&(F=re,te.replaceChildren(L(),R,h("div",{class:"row end"},[J])),J.scrollIntoView({block:"nearest"}))},ie=async()=>{if(!p.scene.trim()){$.textContent="Describe the scene first.";return}T.classList.add("wide"),d=U;const re=setInterval(U,1500);try{const ae=m(p.scene);U(),await ae,T.close()}catch(ae){de(),$.textContent=ae instanceof Error&&ae.name==="AbortError"?"Stopped.":ae instanceof Error?ae.message:String(ae)}finally{clearInterval(re),d=null,T.classList.remove("wide")}},fe=q(N?"Copy a prompt for my own agent instead":"Copy the prompt for my agent",()=>{if(!p.scene.trim()){$.textContent="Describe the scene first.";return}G(fe,Ei(p.scene))},N?"link":"primary"),de=()=>te.replaceChildren(C,$,...N?[h("p",{class:"sub",textContent:`${mt[N]} writes the picture as code, is shown its own frames, and fixes what it sees, twice. You watch each draft arrive. It takes about four minutes and is paid for on your key.`}),h("div",{class:"row end"},[q("Cancel",()=>T.close()),q(`Draw it with ${mt[N]}`,()=>void ie(),"primary")]),h("div",{class:"row end"},[fe])]:A?[h("div",{class:"row end"},[q("Cancel",()=>T.close()),q("Ask my agent",()=>{if(!p.scene.trim()){$.textContent="Describe the scene first.";return}A(`Draw this scene: ${p.scene}`),T.close()},"primary")])]:[h("h3",{textContent:"With the coding agent you already have. No key, nothing extra to pay."}),h("p",{class:"sub",textContent:"Claude Code, Codex, Cursor or a local model can draw it using the Vibe Curator plugin: it writes the scene, looks at a screenshot and corrects itself. Add the plugin once (the README has one line for each agent), then paste this prompt to it."}),h("div",{class:"row"},[fe]),h("h3",{textContent:"Or right here, with a key of your own"}),h("p",{class:"sub",textContent:"Add a Claude, OpenAI or Gemini key, or point the page at a model on your machine, and watch it being drawn in this window."}),h("div",{class:"row end"},[q("Cancel",()=>T.close()),q("Add a key",H)])]);T.classList.remove("wide"),T.replaceChildren(h("h1",{textContent:"Describe a scene"}),h("p",{class:"sub",textContent:"A model draws the whole picture as code that runs live. No photo is involved, and the result is yours to change, play and use as your new tab."}),te),de(),T.open||T.showModal(),C.focus()}function Z(){const E=e.scene();if((E==null?void 0:E.source.kind)!=="generated")return[];const A=Xe(a()).text,C=[h("h3",{textContent:"Change it in words"})];if(A){const $=q("Change just that",Q(()=>w(p.rework)),"primary"),N=q("Redraw the whole scene",Q(()=>m(p.rework,!0)));$.title=`${mt[A]} edits the part you name and leaves the rest. A few seconds.`,N.title="Writes it again from the start and reviews it twice. A few minutes.",$.disabled=N.disabled=!!i,C.push(O("rework","What to change","Make the glows smaller. Warmer lights. Slow the water down."),h("div",{class:"row"},[$,N,...i?[q("Stop",()=>i==null?void 0:i.stop.abort())]:[]]));const R=h("p",{class:l?"notice":"sub ai-status",textContent:r});R.setAttribute("role","status"),C.push(R)}else e.agent()?C.pop():C.push(h("p",{class:"sub",textContent:"Tell your agent what to change and it edits just that part. Or add a key and type the change here."}),q("Add a key",H));if(u&&u.steps.length&&(i||u.name===E.source.ref)){const $=h("details",{class:"making-fold"},[h("summary",{textContent:i?"Watch it being made":"How it was made"}),L()]);$.open=!!i,C.push($)}return C}function O(E,A,C,$=2){const N=h("textarea",{rows:$,value:p[E],placeholder:C,class:"prose"});return N.setAttribute("aria-label",A),N.addEventListener("input",()=>{p[E]=N.value}),N}const Q=E=>()=>{E().catch(()=>{})};function ue(){const E=Xe(a()),A=e.scene(),C=[],$=h("p",{class:l?"notice":"sub ai-status",textContent:r});if($.setAttribute("role","status"),!E.text&&!E.image&&!E.music&&e.agent())return[h("p",{class:"sub",textContent:"Ask your agent in the box at the top. It can write effects, bring a picture to life and draw whole scenes, with no key."}),h("div",{class:"row"},[q("Describe a scene…",()=>K()),q("Describe a picture…",ee)]),q("Use a key of my own instead",H,"link")];if(!E.text&&!E.image&&!E.music)return[h("p",{class:"sub",textContent:"Describe an effect, a picture or music and have it made for you, using a key of your own or a model on your own machine. Optional. An agent connected through the plugin can already write effects and place living effects itself, with no key."}),q("Add a key",H,"primary")];const N=!!i,R=(J,F,U)=>{const ie=q(J,Q(F));return ie.disabled=N||!U,ie},te=((A==null?void 0:A.effects)??[]).map(J=>J.name);return p.change&&!te.includes(p.change)&&(p.change=""),C.push(h("h3",{textContent:"An effect"}),O("effect","Describe the effect","Slow drifting scanlines with a soft glow that pulses with the music"),at("",[{value:"",label:"Make a new effect"},...te.map(J=>({value:J,label:`Change "${J}"`}))],p.change,J=>{p.change=J}),R(E.text?`Write it with ${mt[E.text]}`:"Needs a key that can write",()=>y(p.effect,p.change||void 0),!!E.text),h("h3",{textContent:"Life in this picture"}),h("p",{class:"sub",textContent:"A model looks at the picture and places rain, flame sway and flicker where they belong, and picks an ambience."}),O("hint","Anything it should know","Optional: make it a stormy night",1),R("Bring it to life",()=>Y(p.hint),!!E.text&&((A==null?void 0:A.source.kind)==="image"||(A==null?void 0:A.source.kind)==="video")),h("h3",{textContent:"Music"}),O("music","Describe the music","Slow warm piano for a rainy evening"),R(E.music?"Make 30 seconds of music":"Needs a Gemini or ElevenLabs key",()=>B(p.music),!!E.music),h("h3",{textContent:"Something new"}),R(E.text?"Describe a living scene…":"Needs a key that can write",async()=>K(),!!E.text),R(E.image?"Describe a picture…":"Needs an OpenAI or Gemini key",async()=>ee(),!!E.image),$,h("div",{class:"row"},[...i?[q("Stop",()=>i==null?void 0:i.stop.abort())]:[],q("Keys",H,"link")])),C}return{available:()=>Xe(a()),useSessionKeys(E){o=E,e.rebuild()},openKeys:H,openPicture:ee,openScene:K,sceneFields:Z,section:ue,generateEffect:y,generateScene:m,tweakScene:w,generateImage:k,generateMusic:B,directScene:Y}}const Gi=`"use strict";(()=>{var Lt=["none","bayer2","bayer4","bayer8","blue-noise","halftone","floyd-steinberg","atkinson"],Ct=["motion-cells","edge-echo","tracked-grid"],It=["rain","fire","light-flicker"],Gt=["mood","motion","depth","glow","atmosphere","intensity"];var ye={ambience:{kind:"none",gain:.4},music:{gain:.65},master:{gain:.8}},Ft=["living-koi","drifting-cloud","blooming-flower"],je=4e4,Dt=["light","balanced","full"],Bt=["mono","ink-paper","greys4","moss4","ember4","dusk8"],_e=/^#[0-9a-fA-F]{6}$/;function X(e){return typeof e=="object"&&e!==null&&!Array.isArray(e)}function Y(e){return typeof e=="string"?JSON.stringify(e):String(e)}function Xe(e){let n=[];if(!X(e))return{ok:!1,errors:["scene must be an object"]};let t=(i,f,b,R)=>{(typeof i!="number"||!Number.isFinite(i)||i<b||i>R)&&n.push(\`\${f} must be a number from \${b} to \${R} (got \${Y(i)})\`)},o=(i,f,b,R)=>{(typeof i!="number"||!Number.isInteger(i)||i<b||i>R)&&n.push(\`\${f} must be a whole number from \${b} to \${R} (got \${Y(i)})\`)},a=(i,f,b)=>{(typeof i!="string"||!b.includes(i))&&n.push(\`\${f} must be one of \${b.join(", ")} (got \${Y(i)})\`)};e.version!==1&&n.push(\`version must be 1 (got \${Y(e.version)})\`);let r=e.source;X(r)?(a(r.kind,"source.kind",["image","video","procedural","generated"]),r.kind==="procedural"&&a(r.ref,"source.ref",Ft),typeof r.ref!="string"&&n.push(\`source.ref must be text (got \${Y(r.ref)})\`)):n.push("source must be an object");let l=(i,f)=>{if(!X(i)){n.push(\`\${f} must be an object\`);return}typeof i.label!="string"&&n.push(\`\${f}.label must be text (got \${Y(i.label)})\`);let{min:b,max:R,value:F}=i;typeof b!="number"||typeof R!="number"||typeof F!="number"||!Number.isFinite(b)||!Number.isFinite(R)||!Number.isFinite(F)?n.push(\`\${f} needs numeric min, max and value\`):(b>R||F<b||F>R)&&n.push(\`\${f}.value must be between its min \${b} and max \${R} (got \${F})\`)},h=e.motion;X(h)?(a(h.kind,"motion.kind",["none","drift","flow"]),t(h.amount,"motion.amount",0,.2),t(h.speed,"motion.speed",0,4)):n.push("motion must be an object");let c=e.effects;Array.isArray(c)?(c.length>16&&n.push(\`effects can hold at most 16 entries (got \${c.length})\`),c.forEach((i,f)=>{let b=\`effects[\${f}]\`;if(!X(i)){n.push(\`\${b} must be an object\`);return}if(typeof i.name!="string"&&n.push(\`\${b}.name must be text (got \${Y(i.name)})\`),typeof i.glsl!="string"&&n.push(\`\${b}.glsl must be text (got \${Y(i.glsl)})\`),typeof i.enabled!="boolean"&&n.push(\`\${b}.enabled must be true or false (got \${Y(i.enabled)})\`),t(i.intensity,\`\${b}.intensity\`,0,1),!Array.isArray(i.params)){n.push(\`\${b}.params must be a list\`);return}i.params.length>4&&n.push(\`\${b}.params can hold at most 4 entries (got \${i.params.length})\`),i.params.forEach((R,F)=>l(R,\`\${b}.params[\${F}]\`))})):n.push("effects must be a list");let p=X(r)&&r.kind==="generated",s=e.generator;if(p){X(s)?(typeof s.glsl!="string"?n.push(\`generator.glsl must be text (got \${Y(s.glsl)})\`):s.glsl.length>je&&n.push(\`generator.glsl can be at most \${je} characters (got \${s.glsl.length})\`),Array.isArray(s.params)?(s.params.length>4&&n.push(\`generator.params can hold at most 4 entries (got \${s.params.length})\`),s.params.forEach((f,b)=>l(f,\`generator.params[\${b}]\`))):n.push("generator.params must be a list")):n.push('generator must be an object with glsl and params when source.kind is "generated"');let i=f=>Array.isArray(f)&&f.some(b=>X(b)&&b.enabled===!0);i(e.treatments)&&n.push("treatments need a picture, clip or built-in scene; a generated scene draws its own movement"),i(e.living)&&n.push("living effects need a picture, clip or built-in scene; a generated scene draws its own movement")}else s!==void 0&&n.push('generator is only used when source.kind is "generated"');let u=e.dither;X(u)?(a(u.mode,"dither.mode",Lt),o(u.grid,"dither.grid",16,1024),t(u.strength,"dither.strength",0,1),t(u.animate,"dither.animate",0,1),t(u.cell,"dither.cell",2,32),t(u.angle,"dither.angle",0,180)):n.push("dither must be an object");let d=e.palette;if(!X(d))n.push("palette must be an object");else if(d.kind==="preset")a(d.name,"palette.name",Bt);else if(d.kind==="custom"){let i=d.colors;Array.isArray(i)?((i.length<2||i.length>16)&&n.push(\`palette.colors needs 2 to 16 colours (got \${i.length})\`),i.forEach((f,b)=>{(typeof f!="string"||!_e.test(f))&&n.push(\`palette.colors[\${b}] must look like #rrggbb (got \${Y(f)})\`)})):n.push("palette.colors must be a list")}else d.kind==="auto"?o(d.count,"palette.count",2,16):n.push(\`palette.kind must be one of preset, custom, auto (got \${Y(d.kind)})\`);let m=(i,f)=>{(typeof i!="string"||!_e.test(i))&&n.push(\`\${f} must be a colour like "#a1b2c3" (got \${Y(i)})\`)},g=(i,f)=>{typeof i!="boolean"&&n.push(\`\${f} must be true or false (got \${Y(i)})\`)},x=(i,f,b,R)=>{if(i!==void 0){if(!Array.isArray(i)){n.push(\`\${f} must be a list\`);return}i.length>b&&n.push(\`\${f} can hold at most \${b} entries (got \${i.length})\`),i.forEach((F,E)=>X(F)?R(F,\`\${f}[\${E}]\`):n.push(\`\${f}[\${E}] must be an object\`))}};if(x(e.treatments,"treatments",4,(i,f)=>{a(i.kind,\`\${f}.kind\`,Ct),g(i.enabled,\`\${f}.enabled\`),t(i.cellSize,\`\${f}.cellSize\`,4,48),t(i.trail,\`\${f}.trail\`,.05,4),t(i.glow,\`\${f}.glow\`,0,1),t(i.density,\`\${f}.density\`,0,1),t(i.response,\`\${f}.response\`,0,3),m(i.color,\`\${f}.color\`),t(i.sourceVisibility,\`\${f}.sourceVisibility\`,0,1)}),x(e.living,"living",8,(i,f)=>{if(a(i.kind,\`\${f}.kind\`,It),g(i.enabled,\`\${f}.enabled\`),t(i.intensity,\`\${f}.intensity\`,0,1),t(i.speed,\`\${f}.speed\`,0,4),i.color!==void 0&&m(i.color,\`\${f}.color\`),!X(i.region))n.push(\`\${f}.region must be an object with x, y, width and height\`);else for(let b of["x","y","width","height"])t(i.region[b],\`\${f}.region.\${b}\`,0,1);i.mask!==void 0&&(!Array.isArray(i.mask)||i.mask.length<3||i.mask.length>64?n.push(\`\${f}.mask must be a list of 3 to 64 points\`):i.mask.forEach((b,R)=>{X(b)?(t(b.x,\`\${f}.mask[\${R}].x\`,0,1),t(b.y,\`\${f}.mask[\${R}].y\`,0,1)):n.push(\`\${f}.mask[\${R}] must be an object with x and y\`)}))}),e.feel!==void 0){let i=e.feel;if(!X(i))n.push("feel must be an object");else for(let f of Gt)t(i[f],\`feel.\${f}\`,0,1)}if(e.audio!==void 0){let i=e.audio;!X(i)||!X(i.ambience)||!X(i.music)||!X(i.master)?n.push("audio must be an object with ambience, music and master"):(a(i.ambience.kind,"audio.ambience.kind",["none","rain","wind","fire","room","water"]),t(i.ambience.gain,"audio.ambience.gain",0,1),t(i.music.gain,"audio.music.gain",0,1),t(i.master.gain,"audio.master.gain",0,1))}if(e.quality!==void 0&&a(e.quality,"quality",Dt),e.tone!==void 0){let i=e.tone;X(i)?(t(i.brightness,"tone.brightness",-1,1),t(i.contrast,"tone.contrast",-1,1)):n.push("tone must be an object")}return n.length?{ok:!1,errors:n}:{ok:!0,scene:e}}function Pe(e){return{version:1,source:e,motion:{kind:"none",amount:.03,speed:.75},effects:[],dither:{mode:"bayer4",grid:320,strength:1,animate:0,cell:6,angle:45},palette:{kind:"preset",name:"mono"},tone:{brightness:0,contrast:0}}}function xe(e){if(!/^#[0-9a-fA-F]{6}$/.test(e))throw new Error(\`Not a #rrggbb colour: \${e}\`);let n=parseInt(e.slice(1),16);return[n>>16&255,n>>8&255,n&255]}function Le(e){return"#"+e.map(n=>Math.max(0,Math.min(255,Math.round(n))).toString(16).padStart(2,"0")).join("")}function ee(e){return e<=.04045?e/12.92:Math.pow((e+.055)/1.055,2.4)}function Nt(e,n,t){return Ut(ee(e),ee(n),ee(t))}function Ut(e,n,t){let o=Math.cbrt(.4122214708*e+.5363325363*n+.0514459929*t),a=Math.cbrt(.2119034982*e+.6806995451*n+.1073969566*t),r=Math.cbrt(.0883024619*e+.2817188376*n+.6299787005*t);return[.2104542553*o+.793617785*a-.0040720468*r,1.9779984951*o-2.428592205*a+.4505937099*r,.0259040371*o+.7827717662*a-.808675766*r]}function se(e){return Nt(e[0]/255,e[1]/255,e[2]/255)}var Ce={mono:["#000000","#ffffff"],"ink-paper":["#1b1a17","#f2ead8"],greys4:["#000000","#555555","#aaaaaa","#ffffff"],moss4:["#0f2a1d","#2f5d3a","#7fa650","#d7e8a0"],ember4:["#1a0f1f","#7a1f3d","#e2622b","#ffd9a0"],dusk8:["#0d0b1e","#2a1f4e","#5a2d82","#b0408c","#f26a5b","#f9b26a","#fde9b8","#ffffff"]},Ot=16384;function we(e,n){let t=se(e),o=se(n);return(t[0]-o[0])**2+(t[1]-o[1])**2+(t[2]-o[2])**2}function Ve(e,n){let t=(e[0]+e[1]+e[2])/3,o=(n[0]+n[1]+n[2])/3,a=0;for(let r=0;r<3;r++)a+=(e[r]-t-(n[r]-o))**2;return a}function Ht(e,n){let t=e.slice(),o=28**2,a=20**2,r=Math.max(2,n.length*.003),l=[];for(let h=Math.floor(e.length/4);h>0;h--){let c=n.map(m=>({p:m,d:Math.min(...t.map(g=>Ve(m,g)))})).filter(m=>m.d>o).sort((m,g)=>g.d-m.d),p=[];for(let m=0;m<Math.min(c.length,400)&&(p=c.filter(g=>Ve(g.p,c[m].p)<a&&we(g.p,c[m].p)<60**2).map(g=>g.p),!(p.length>=r));m+=Math.max(1,Math.floor(Math.min(c.length,400)/24)))p=[];if(!p.length)break;let s=-1,u=1/0;for(let m=0;m<t.length;m++)for(let g=m+1;g<t.length;g++){if(l.includes(t[m])||l.includes(t[g]))continue;let x=we(t[m],t[g]);x<u&&(u=x,s=g)}if(s<0)break;let d=[0,1,2].map(m=>Math.round(p.reduce((g,x)=>g+x[m],0)/p.length));t.splice(s,1,d),l.push(d)}return t}function $t(e,n){let t=e.width*e.height,o=Math.max(1,Math.ceil(t/Ot)),a=[];for(let u=0;u<t;u+=o){let d=u*4,m=e.data[d+3]/255;a.push([Math.round(e.data[d]*m),Math.round(e.data[d+1]*m),Math.round(e.data[d+2]*m)])}let r=u=>{let d=0,m=0;for(let g=0;g<3;g++){let x=255,i=0;for(let f of u)f[g]<x&&(x=f[g]),f[g]>i&&(i=f[g]);i-x>d&&(d=i-x,m=g)}return{widest:d,channel:m}},l=a.length?[a]:[];for(;l.length&&l.length<n;){let u=-1,d={widest:0,channel:0};if(l.forEach((i,f)=>{let b=r(i);b.widest>d.widest&&(u=f,d=b)}),u<0)break;let m=l[u],g=d.channel;m.sort((i,f)=>i[g]-f[g]);let x=m.length>>1;for(;x>1&&m[x][g]===m[x-1][g]&&m[x][g]!==m[0][g];)x--;m[x][g]===m[0][g]&&(x=m.findIndex(i=>i[g]!==m[0][g])),l.splice(u,1,m.slice(0,x),m.slice(x))}let h=new Set,c=[];for(let u of l){let d=[0,0,0];for(let x of u)d[0]+=x[0],d[1]+=x[1],d[2]+=x[2];let m=[Math.round(d[0]/u.length),Math.round(d[1]/u.length),Math.round(d[2]/u.length)],g=Le(m);h.has(g)||(h.add(g),c.push(m))}let p=[0,0,0],s=[255,255,255];return c.length===0?[p,s]:(c.length===1&&c.push(we(c[0],p)>=we(c[0],s)?p:s),c.length>=6?Ht(c,a):c)}function he(e,n){return e.kind==="custom"?e.colors.map(xe):e.kind==="auto"?n?$t(n,e.count):Ce.mono.map(xe):(Ce[e.name]??Ce.mono).map(xe)}function Ke(e){let n=[...e].sort((t,o)=>se(t)[0]-se(o)[0]);return Array.from({length:8},(t,o)=>n[Math.round(o*(n.length-1)/7)])}var zt="vu4STdC7Wim0BqN/O26qyDdnzJTrtUyaezv4mDXlQxrSO/qezjxuD4fhOXr6Wa4HZLo3HJFhv/tWj2bx0rRhGXU9suAEPf+ITeJmG9D8EHsi9wxAXgHYKL1oHoDRY6t3ik+uLBe89y/OHbyeDzCF7SR726zyMEmmKeSjIVQBiOOgKIVkm3GpFcI277BKlGDns1CAweJ1ilbuCNyxTQn+K8EF11+BolSWd1zrSdRw3E7AlwxZdMkDd9UTRHqsMNZIDPnFHOsu012ZdSaJAcEvQ43WH6EssRjNnUSQL3a9lVjrcJDzQeQB3D6oB4q2HKY5bP5Dixnrlrhfi8Pc/pltuV+TQVe0kEb0CtrJVPR33qcIbPNYkEL/MW64XPUU3z4XojoSwyJpsCfA/mszWPaOAssgtd+iOlEk9zhuCFs/HOYv03bbEHkit4Q6Z6winBVazDS0E+Zkv4IN6CPJnmB/0GXjr1J7049Ofxmc4r8pYuecUngtZNWA5BGcsyyRza2AvwSmKfvJZt9QoQ/nQmq4+H6YSNN7BZ9R0aiJSzG08ybAgi6b6g0272PXQ4ULerBFg9oN9cMGrmjKVdX0dw/vRlbzaYo4mAKpKPJ3vpHcLkwf4XMppsol9DxlEnjXDlGUA0z9Fl+8o8sHsSXIT+/MEDC9qFmRRyuVPIQdS6ReJZ56ILVOwFrtQ4zGGzVcCYbHowO+Ve0/Yo0a4738jGipNt+2ccmEQiN1i1j1p2w3j135bEAheuK6/Qmr5zTC4IrXxz/qCuJ8GLluWNaf/a5y5mFA/IgXl9q5c6BTOSHix3xinD4g2Zb6SuMwkxDbH6PiGpbM8KQSV3PZYHmSAm47EGGlknEloNgw9gaDSSPPOhaVtWwyxXcISi7UAJW4RQr3KRHxrlkEa7YXxmNGg8JyQ7d9B2I10oshQ8cVtu1Trvx/GNg1ykpjka0/4LhmkFTxK9sNqetZ4qj4gF7ub6FbibnRT3rpoDfco3zqr/0xANFWKd+ev0vstJov+Ugj0JgtSO1YsYf/DcwicpgY7QGqwYBYjUginTlrHcAryxPmL9pCapExHMyGDFU9JwubXeaMqftIhhx1AmffflykiHMJw5C7AmkdpzuB6U/HNH7WbkURz/K5esgP0JVEsItPfqsdmwLlqb1IY+yZ1b11SLV4OhVsuTDP96g7HboL2DTqXt4geD7xwXXdW7oP9V6jPiX5n3E3AmH6h1PsdAf1OtNj/HvLWRRw/ia2G2eN3RjOJO2X1AtlmleJyVLvjWq9G7E4+6rSmC1OB50tqYkfweaMu1IorNyTQiq6GNlZoyK5CU21OPKIPJfRfET5MFfwhmPBT4LvQN4VK+ZyqyRG+FSdaolRDl/litDzakTadU4IYhrhh8hNG6XjaKsykM1pheEra58kw90FVqcRya8EnUCsBzKlIrF/v0udCTjHlAB91xHkLL5/F649HoLMDPyYstJ2pwll6HfDBoJG/3kU8EWXyO4LgEurdi/pj1CDbcUg33L6WsltBf5o0ob1XtmpLcNBdJbXROxvw16ZtjFnPyDxL0f/O5kt9Vadyw62US2tEHlXsehiG/a5adUj5Dj3fkvMjxPlSZk0rR9CuRRwSvFhtPQFaKgkkwL4SRbmpst+VpTFfboSsm053SVikuDFYNs+IY011plGiA08obgVXrEOpDt6oCfdg1jqeqIo6IQQkh9XyTf9Vd01qNJ7WooD468QZyDaXo7PDIut7zp0HIOi+bnPbAG+J8xf/XdOz4Yv62gh9MJftxfEB9VPkb87z6g1hbOcEojLeGQn7Ty8K29D0eydT/YiRexzTsQApfQ0CWhNFaXyVHTkqyGSA/GcxFTTs0YBcjn3lG82+mUE4lBu2+4eSnC1Qgy9kA+i3VT1oieCOwGqesGfGC+EXM5HupfZhzndgTGRCUPB22ZBI3MHkHzcluyJUSanxxezeZ4kuQlhfOfSLOWf803GaxiYfAy/V7bUZjHkWrv82Zshbd9VJsaeXR22+Z9ZfjOo5rVM/zgaXC7OD7DlYIdJ6jJa/4lAxy6jA2CCGl0yf/5HzTXabPyPFvGXCD6PZws/6owOfP0Ec+lJ0WMXzuoOixx92Jqu7b+hTG3GPgrYI5HTrRTXnfZTuo37SdevzgCmJbRekxtGK3NOuIHRH695xliyMqZFty+oEoY3qytquFHPXxAqZ0N3Fukqf5r5dLpkDYFNcRuFEG05w5socpLoY4ngBu6lwuCfzCNg4VL0K6IU89Jl4onWavW+c++ORPubOum8ic0I2oezWdwbUjGl9D7J7jKxQ+bWIXkK5EMWUzW9cE2DOFt8BT/rpxKXQs6IcEwjmRJaHD2TBVDUGcgAdiWjcUv2mF8x+wanv4vQAFabIZBfxSePpVrwsmPC+KrUEfojr8oU97VpjDZ1u2UC3Ta9fclA96DOXeEloGOBst1Y8g00rBzGR5J0PGTvR4Hjb7jgBXjzTQzMPpQui3YhmHtCktpmLpBK3Q78yiXrslr+kQvlcbh/Kat4tzjmTi6QGsSF0lV36LcezuUoEbQtxRU4T6nQn2u6gxveUATbPVrrwFcJ6qHVHX2vXEmReT0ZoSpTpzEGTuwQSP6GEsD3bK09YeYpjQBqn1GDpG6S/VukiPdjGT7dMPpwobz0Z7TQDi+qgT91U8QzlyDZDKnNhGrH7GXUk8Rn2ZYczGabB0namAi3of9C1zTzCsjeUBp21Am+LITFAVusRxN/LJUafqBszPQluwH2Z+a8b/YsTu+tGEGCHvs8h7MzcVLeOrl9KPNwTRplwIUWs19CL76fO+ZMcZrsbrSWJdDlXcZK2Dj/TRWVXOCOpUQRgzueYtgON9ybvE+pFlgD8r6lJovoWssUiOPPLZtV3XSZ+IAD7ocfqcoRRYge8miNOqoI7m2sA4vbNK4cbyrPs1XUA8B/llZzAPAqbuKa0n5EDvhyGa8zoL44gK4L7zwlxRlmrlfQaTP7W+E11lDED/x3mCOFWOe5ZHrHTu2GYf0ijvBEH7T7xI1e1oC1MGYhntVhxUuP/WZQBfVEbseKsEzXlt9BD7OSfSSnvAl4QLAtVNu3MsobRSfwnBPXOQahcDSqeN9oLEcZsD4J9knE6FWKN6sB0nYX3qNg1ZMVXukIhTUge/HFTgPNZJPwo96KaccVSPeRcqPTBkByr5LFSti7FVScDc2E5ZrKWYwWd68I8R9/7UAplcV9HLoq+jZ2p1j+vaJhLdyg9ERvKloavQLpfqJkCuVSfraN+lYn6nsNYOfIOeupYjRxJ+qk0yySQr5s2Jtes+lGMu9TebSa3CLLbARGixlyNoUWq+GDNvhQlzrQJazDMfRfLcoUaLU99ZWCJHKMTQb4wBB5PWf/W96hMFETy4MMa6uQAuNBDFK3Ppjo06r5vlzlxgVBzZxvrh5041WHQhGdHuRDn9yLHKQvSbL/G9m2nkuP2rMCwB58EPm3dCX3T9ohymSi0W6K7Q9/Jlk4gQmmJ1P+t2AM1S3wwge1/3feyGuGu3gDT9RcyuEBWMRrPB9m8DBVgp1J0WSSQd2nN5S6fP8zhR72KmLVsGjHF99K0nqacIwk6kiIZUySNhxjkUysDVfpNvx1uBNqiaYxl/OCy6QXxuk387ArwwOIWsYIYEETWcJJqMiTGkX6jLZtkx3sNRZOyHSfvhDebaDUvQAw7NMnpsORI0CZ8iTWdRRV3wRDYowjcgmFUehr9Bl77qXhjq/pDXg5VOigMQZR8jyxYb+V8ag4Hfs/rCbrWT/1nmlAjW4XYKjkfFG8QezGqCm6eta04Fyo3BuYOK5O1DEec8sqa5nXvACBzXLknSnNhArXLGUA435dkMl8FIqwIH+4E/jNSO4G0DIOoV8IhklqkfwzC0qWyD14us8njqFnu08D9z1WIP1osCRbu30Wp1XnRbmCzVCy2Qgz9EvNatlR5FyiLYW4clfB+YTbtTP10A9WoXHxFCn9VA5j4AX7PonaoIKs3o00nEfwDzrbZvwxdKBZ+hiTJkV2uWWnBTeZEDLGdQ3WOpsoj2k8IW+ZF6VA5CaxhLtnjqvqhkd5vhPrLF8dwgp2uBTTjMSYSrUHkMQR2z+nb7/2nuQjjuh2/bOLRvCVU/wa4rER5sdS335dv3jYXjnlR9ggNqHKKVurS8l58EVl7VDhYCxt9R6BzkfuJq97LtUKYTkVVtZEwB1i4AStI2apf89IW6aNA7ss6h2XAMUenQd9wm8K8Y7kc5cGtDGa0SiJPauADK1d6DepaYkEXepMjt+DzLNwK6JQgSrCbefHRAFtK+97NP9Iqms98VKP+WvRVvZDtlUYNtQg+lnagxGlwQb7ylLhLp10F1LR+JjDFbgmSJoN+YcK7dWdSoU0EZLywou3DWnOlhOH1bEte0a1KKQYlNyBpcFmRYqoGUpu8lR3JppBisYF1vC8NEYfgWr/qnjtZT+sxmg8FPqmXN6uVDkZ1UatIVvtvApcossL6DuEwGEkPP0PnOd1NMblti+U2mLnErdrTYQok3bJ4aU8WwA1uhzXVzKUt3HJGtFwKIHgn133hN11MkyA/BvfX5dv1QLvec5sUyq6CPRkjAFDzhmuM3zTHf6vXBKyCFQq2JTL41GXeucf9gBTjjBHm/0TvHQnkzgVv57RJJlwM7IW+EetMpoLrOJ+00KZIFCj+miHTPOgWzCaP8/sZ4f2eLEThmwlxweiYs983a/vfQeyYz3uBMiwV/UCaudAyIpMwyaAXedQw0WOElyqccDgfSfBDLlvBNuG4xd7Lp89vBpL8Teq+4I6tkiMK0ERYMHWUY/NpE9t4n1EjrVWpw7zZJPgpBLShx32M7fwLdkNOrJa6pY3yimyR27CpE/UZJbncMRgDEzTZ/IVwqTldJofOekqFn7aLhKhI+szGd98KtEFOXK9KGulX891GYVMlfVvEEbSd1P3lRHuWgD5Ht4LNY8k3Jy9G5Yu2WxWIr3zWISmcfhAlMD+Wc9xw2KVu0J2sf5Lj/E64wGVR6Tjyl0kxIamIuQUf2HONY28gK9No85XsH0/celSroAE/ohLDrDeA8hbrQplNoOtCor7SgvZnlsiyQtVs3PBKv9mNQR5oNgz/miRrcI/oiDYQmsoiP15F+MC9iuMC+E/y6s215UsZTyWH+B6tuwbSeE7IaZs8xiE6Wqc2RqLTdcPu46s8kQYV7sCSy/bB/x7qQ7uxQVjQb6UT8ytYcF0nV0easB4+rt+7k7EKUWQ055dstuByzdQvjOqQX35MqNegutTH79p5pd6zfBec5RKZOJXnDuq2SLyMmmfE0H5MBPojO8GRhhT1g6kh2LlBXMr8m0BVSazk+IE1CBgxQbptD4Wc94uhgqyPiabtx7osCzCGHbQUo5tpoMd53nUj1TYuChRnOCJrCdwNvsWzKpTvxSIxJvsaRJ2WI3rsUuZaSLIlNBFnvhS0m/hD4A7yguCQJL4Lg==",Ee=Uint8Array.from(atob(zt),e=>e.charCodeAt(0));function Ye(e){let n=2,t=[0,2,3,1];for(;n<e;){let o=new Array(n*n*4),a=n*2;for(let r=0;r<n;r++)for(let l=0;l<n;l++){let h=4*t[r*n+l];o[r*a+l]=h,o[r*a+l+n]=h+2,o[(r+n)*a+l]=h+3,o[(r+n)*a+l+n]=h+1}t=o,n=a}return Float32Array.from(t,o=>(o+.5)/(e*e))}function Ie(e,n){return Math.floor(e*24*n)}function Qe(e){let n=(t,o)=>(t%o+o)%o;return{x:n(7*n(e,64),64),y:n(13*n(e,64),64),cells:.37*n(e,4096)}}var Te=.2126,ke=.7152,Se=.0722,qt=e=>e<0?0:e>1?1:e,Ge=Float32Array.from({length:256},(e,n)=>ee(n/255));function Wt(e,n){let t=e.width*e.height,o=new Float32Array(t*3),a=e.data;for(let s=0;s<t;s++){let u=s*4;if(a[u+3]===255)o[s*3]=Ge[a[u]],o[s*3+1]=Ge[a[u+1]],o[s*3+2]=Ge[a[u+2]];else{let d=a[u+3]/255;o[s*3]=ee(a[u]/255*d),o[s*3+1]=ee(a[u+1]/255*d),o[s*3+2]=ee(a[u+2]/255*d)}}let r=n.length,l=new Float32Array(r*3),h=new Float32Array(r*3),c=new Float32Array(r);n.forEach((s,u)=>{let d=ee(s[0]/255),m=ee(s[1]/255),g=ee(s[2]/255);l.set([d,m,g],u*3),h.set(se(s),u*3),c[u]=Te*d+ke*m+Se*g});let p={width:e.width,height:e.height,data:new Uint8ClampedArray(t*4)};return{n:t,lin:o,count:r,palLin:l,palLab:h,palLum:c,out:p}}function jt(e,n,t){e.data[n*4]=t[0],e.data[n*4+1]=t[1],e.data[n*4+2]=t[2],e.data[n*4+3]=255}var me={dark:0,light:0,q:0,nearestIsDark:!0};function _t(e,n,t,o){let{palLab:a,palLin:r,palLum:l,count:h}=e,c=0,p=0;if(h===2&&l[0]!==l[1]){Xt(e,n,t,o);return}let s=Math.cbrt(.4122214708*n+.5363325363*t+.0514459929*o),u=Math.cbrt(.2119034982*n+.6806995451*t+.1073969566*o),d=Math.cbrt(.0883024619*n+.2817188376*t+.6299787005*o),m=.2104542553*s+.793617785*u-.0040720468*d,g=1.9779984951*s-2.428592205*u+.4505937099*d,x=.0259040371*s+.7827717662*u-.808675766*d,i=1/0;for(let b=0;b<h;b++){let R=m-a[b*3],F=g-a[b*3+1],E=x-a[b*3+2],D=R*R+F*F+E*E;D<i&&(i=D,c=b)}p=c;let f=1/0;for(let b=0;b<h;b++){let R=r[b*3]-r[c*3],F=r[b*3+1]-r[c*3+1],E=r[b*3+2]-r[c*3+2];if(R*R+F*F+E*E===0)continue;let D=m-a[b*3],B=g-a[b*3+1],w=x-a[b*3+2],M=D*D+B*B+w*w;M<f&&(f=M,p=b)}Fe(e,c,p,n,t,o)}function Fe(e,n,t,o,a,r){let{palLin:l,palLum:h}=e,c=h[t]>=h[n],p=c?n:t,s=c?t:n,u=l[p*3],d=l[p*3+1],m=l[p*3+2],g=l[s*3]-u,x=l[s*3+1]-d,i=l[s*3+2]-m,f=Te*g*g+ke*x*x+Se*i*i;me.dark=p,me.light=s,me.nearestIsDark=c,me.q=f>0?qt((Te*(o-u)*g+ke*(a-d)*x+Se*(r-m)*i)/f):0}function Xt(e,n,t,o){let{palLab:a}=e,r=Math.cbrt(.4122214708*n+.5363325363*t+.0514459929*o),l=Math.cbrt(.2119034982*n+.6806995451*t+.1073969566*o),h=Math.cbrt(.0883024619*n+.2817188376*t+.6299787005*o),c=.2104542553*r+.793617785*l-.0040720468*h,p=1.9779984951*r-2.428592205*l+.4505937099*h,s=.0259040371*r+.7827717662*l-.808675766*h,u=(c-a[0])**2+(p-a[1])**2+(s-a[2])**2;(c-a[3])**2+(p-a[4])**2+(s-a[5])**2<u?Fe(e,1,0,n,t,o):Fe(e,0,1,n,t,o)}var Vt={"floyd-steinberg":[1,0,7/16,-1,1,3/16,0,1,5/16,1,1,1/16],atkinson:[1,0,1/8,2,0,1/8,-1,1,1/8,0,1,1/8,1,1,1/8,0,2,1/8]};function Je(e,n,t,o){let a=Wt(e,n),{lin:r,palLin:l,count:h,out:c,n:p}=a,s=Vt[t],u=new Float32Array(p*3),d=e.width,m=e.height;for(let g=0;g<m;g++)for(let x=0;x<d;x++){let i=g*d+x;_t(a,r[i*3],r[i*3+1],r[i*3+2]);let f=me.dark*3,b=me.light*3,R=me.q,F=l[f]+R*(l[b]-l[f])+u[i*3],E=l[f+1]+R*(l[b+1]-l[f+1])+u[i*3+1],D=l[f+2]+R*(l[b+2]-l[f+2])+u[i*3+2],B=0,w=1/0;for(let S=0;S<h;S++){let L=F-l[S*3],U=E-l[S*3+1],P=D-l[S*3+2],O=Te*L*L+ke*U*U+Se*P*P;O<w&&(w=O,B=S)}jt(c,i,n[B]);let M=(F-l[B*3])*o,I=(E-l[B*3+1])*o,C=(D-l[B*3+2])*o;for(let S=0;S<s.length;S+=3){let L=x+s[S],U=g+s[S+1];if(L<0||L>=d||U>=m)continue;let P=(U*d+L)*3;u[P]+=M*s[S+2],u[P+1]+=I*s[S+2],u[P+2]+=C*s[S+2]}}return c}var Cn=["You write GLSL ES 3.0-syntax fragment-shader effects for an ambient desktop-background renderer.","The user describes an effect in plain language; you return the code.","","You write exactly one function, plus any helpers it needs:","","    vec4 effect(vec2 uv, vec4 src)","","- uv is the texture coordinate, 0..1, and uv.y = 0 is the TOP. It is a place on the screen, so to","  attach something to a spot in a photo, set motion.kind to none; drift moves the photo under it.","- src is the already-composited scene colour at uv (premultiplied alpha).","- Return the modified colour, also premultiplied.","","You may NOT define main(), declare uniforms, or use preprocessor directives.","The harness supplies all of that and inserts your code into it verbatim.","","The harness already declares these, ready to use:","","    uniform sampler2D uTexture;   // the scene; prefer the src argument","    uniform float uTime;          // seconds since session start, always rising","    uniform vec2  uResolution;    // render size in pixels","    uniform float uEnergy;        // session arc energy, 0..1","    uniform float uIntensity;     // the user's Intensity slider, 0..1","    uniform float uP0, uP1, uP2, uP3;  // your own tunable knobs","    uniform mat4  uPaletteLo/Hi;  // scene colour ramp \\u2014 use palette(), not these","    uniform vec4  uAudioLo/Hi;    // spectrum \\u2014 use audio(), not these","","    vec3  palette(int i)   // ramp colour, index 0..7 (dark -> light)","    float audio(int i)     // spectrum band, index 0..7, 0..1","    // audio() is live once the scene's sound is started (0 = bass .. 7 = treble) and 0 before,","    // so add it on top of motion driven by uTime; never make it the only thing that moves.","    float hash11(float), hash21(vec2), noise21(vec2)","","HARD CONSTRAINTS \\u2014 violating these gets your code rejected before it compiles:","- No while loops and no do loops. GPU hangs take the whole tab down.","- Write every loop exactly as: for (int i = 0; i < N; i++) { ... } with N a whole number, at most 64 steps,","  braces around the body, and the counter never changed inside it. Float loops are not accepted.","- All loop counts in the effect multiplied together must not exceed 4096.","- No uniform declarations, no main(), and no line starting with # of any kind.","","STYLE:","- This runs behind someone working, for hours. Subtle beats spectacular.","  Prefer low-amplitude, slow, non-repeating motion over strobing or fast cycles.","- Explicit intent overrides that ambient default. If the user asks for bold,","  psychedelic, kaleidoscopic, fractal, acid, trippy, or full-screen motion,","  make the transformation clearly visible while still avoiding rapid flashes.","- Drive motion from uTime and scale amplitude by uEnergy so the effect settles","  as the session does.","- Take colour from palette() rather than inventing hex values. That is what","  keeps a generated effect looking like it belongs to the scene it lands on.","- Never fully replace src unless the user explicitly asks for that; an effect","  that erases the scene underneath is almost never what was wanted.","","MAKE IT TUNABLE \\u2014 this is what turns a one-off generation into a usable tool:","- Multiply your overall effect strength by uIntensity so the global Intensity","  slider works without you doing anything special.","- Expose 2 to 4 of the effect's most expressive qualities as uP0..uP3, and",'  describe each in the params list with a human label ("Drift Speed", "Ripple','  Scale", "Bloom"), a sensible min/max, and a good default in value.',"- Use them in the shader. A declared-but-unused knob is a dead slider.",'- Pick qualities someone would actually want to change. Not "constant 3".',"","Return the function in the glsl field. Put a one-line human description in","notes, and a short kebab-case identifier in name."].join(\`
\`),Kt=["CHECK THE PHYSICS. These are the mistakes that make a scene look wrong at a glance:","- Gravity. Rain, snow, leaves and ash fall DOWN: p.y of a drop gets smaller as uTime grows. For a","  repeating falling pattern that is fract(p.y * k + uTime * speed), PLUS time. Smoke, sparks,","  bubbles and lanterns rise: MINUS time. Before you return, follow one drop through your own maths.","- Water reflects by mirror, and only by mirror. Write everything above the waterline as a function","  vec3 world(vec2 q). For a pixel at depth d below the line, the colour is world() at the point","  the same distance ABOVE the line (q.y = line + d * 1.0 to 1.6), with q.x nudged by small ripples","  that grow with d, then dimmed and tinted by the water. So the reflection of a light sits directly","  below that light as a broken vertical streak. Never paint a glow, beam or shape onto water by","  hand at the place it has in the sky.","- Draw whatever is in front of the water (rain, birds, a boat, rocks in the foreground) AFTER the","  reflection and in screen coordinates p, or it gets mirrored too and runs backwards down there.","- One light. Decide where it is and keep to it: faces toward it are lighter, shadows fall away from","  it, glow fades with distance from it. A beam starts at its source and widens away from it.","- Depth. Far things are smaller, slower, paler and lower in contrast. Near things are larger,","  faster and darker or sharper. Nothing changes size while crossing unless it comes nearer.","- Edges. Anything that travels enters and leaves outside the picture and wraps where nobody can","  see. Nothing pops into view, and no seam or straight cut line shows where two parts meet.","- The subject stays. Whatever the person asked for is in the picture at every moment, for hours.","  If it travels, have it circle, turn back, or be followed by the next one before it has gone;","  a train, whale or bird that crosses and leaves an empty scene for half a minute is a fault.","- Fill the frame. The subject takes a third of the picture or more, no large area is flat and","  empty, and it is never so dark that the subject is lost. Night scenes still need light."].join(\`
\`),Yt=\`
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
\`.trim(),In=["You write a complete animated picture as one GLSL ES 3.0 function. There is no photo underneath:","every pixel is yours. The result is then dithered into a small grid of pixels in a short palette,","so you are making living pixel art, not a film frame.","","    vec4 scene(vec2 uv)","","- uv is 0..1 across the picture, and uv.y = 0 is the TOP, which is upside down from what shader","  code usually assumes. So make this the FIRST line of scene() and draw everything with p:","      vec2 p = vec2((uv.x - 0.5) * uResolution.x / uResolution.y, 0.5 - uv.y);","  Now p.y is UP, like a graph: the top edge is +0.5, the bottom -0.5, the centre (0, 0), and p.x","  runs from -aspect/2 to +aspect/2. Every formula you know from other shaders works unchanged.","- Return the colour, alpha 1.0.","","The harness already declares these. Do not declare uniforms, main(), or any line with #.","","    uniform float uTime;          // seconds, always rising","    uniform vec2  uResolution;    // size in pixels of the picture you are drawing","    uniform float uEnergy;        // slow 0..1 swell; follows the sound once it is started","    uniform float uP0, uP1, uP2, uP3;  // your sliders, described in params","    vec3  palette(int i)   // the palette the picture is reduced to. Rarely useful here; see Colour","    float audio(int i)     // sound spectrum band 0..7, each 0..1; all 0 until sound is started","    float hash11(float), hash21(vec2), noise21(vec2)   // value noise, 0..1","","HARD LIMITS, checked before your code compiles:","- No while or do loops. Every loop is exactly: for (int i = 0; i < N; i++) { ... } with N a whole","  number of at most 64, braces around the body, and the counter never changed inside it.","- Every loop count in your code multiplied together must not exceed 4096, nested or not. A 4-step","  noise, 7 fish, 6 tentacles each and 16 specks is 4 x 7 x 6 x 16 = 2688. Keep loops few and short.","- GLSL keeps many ordinary words for itself. Do not name anything patch, sample, filter, input,","  output, active, common, half, flat, smooth, fixed, layout, resource, partition, cast or packed.","","WHAT MAKES ONE GOOD. Most first attempts are a blob on a gradient. Do better:","- Draw things, not noise. Build each subject from signed distances (circle, capsule, tapered","  segment, smooth union with smin) so it has a readable silhouette: a fish is a tapered body, a","  forked tail that swings, two fins and an eye. A flower is petals laid out by angle around a","  centre, each one a shaped distance, opening as a 0..1 bloom value rises.","- Animate the anatomy, not just the position. A fish bends: offset the body sideways by a sine","  wave that travels from head to tail and is larger at the tail. A petal unfolds from its base.","  Clouds change shape as they drift. Something that only slides looks like a sticker.","- Give each of many things its own life from a hash of its index: its own speed, phase, size,","  depth and colour. Never let two move in step.","- Layer for depth: a far layer (slow, dim, small), a middle layer with the subject, and a near","  layer (fast, large, soft or dark). Three layers read as a place; one reads as a diagram.","- Light it. Pick a light direction and keep to it: a lighter top edge, a darker belly, a soft","  shadow under things, a glow around what is bright. Use the distance field for an edge highlight.","- Edges: smoothstep across about one pixel (1.5 / uResolution.y), never a hard step.","- Design for the dither. Large shapes and strong differences in brightness survive any grid and","  palette, down to 200 pixels and four colours; hairlines, tiny text and subtle gradients turn to mud. Aim for a clear","  dark, a clear light and one or two tones between. Check the screenshot at the real grid.","- Colour: Return real colours of your own, chosen like a painter: a dark, a light, two or three","  related hues and one accent. Do NOT build the picture from palette(): by default the palette is","  picked FROM your picture, so a picture made of palette() comes out grey. Not a rainbow either.","  If the colours that matter still come out dull, or you recolour a light later, set your own with","  update_scene: palette {kind: custom, colors: 8 to 16 hex}, darks to lights plus each accent.","- Motion is for hours of looking. Slow, continuous, never repeating on a short obvious cycle:","  mix two or three sine waves with unrelated periods, or drive paths with noise21 of time.","  No flashing, no fast strobing.","- Something should always be moving, and nothing should ever jump. When a cycle restarts (a","  flower that blooms again), fade or reverse into it.",'- Expose two to four sliders people will actually want ("Fish", "Current", "Bloom speed",','  "Depth of water") and use every one of them. Use uEnergy and audio() only to add to motion',"  that already exists.","- Name your numbers. Every size, speed, count, brightness and position a person might want to","  change later goes at the top, one per line, with a comment saying what it is:","      const float GLOW_SIZE = 0.03; // how wide each firefly's glow is","  and the code uses the name. The page turns each one into a slider and each vec3(r, g, b)","  colour into a swatch, so a person can adjust the scene without anything being rewritten.","  Six to twelve named numbers is right. Write colours as plain vec3 literals, 0 to 1.","",...Kt.split(\`
\`),"","A WORKED EXAMPLE, to show the level expected: not to copy. Note the body that bends, the shadow","drawn before the fish, the light that never repeats, and that every slider is used.","",...Yt.split(\`
\`).map(e=>\`    \${e}\`),"    // end of example","","Return the code in glsl, the sliders in params (label, min, max, value), and a short name."].join(\`
\`);var Qt=\`// Rebuilds the picture from characters. Each character is a 5x5 bitmap packed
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
}\`,Jt=\`// Traces the picture's edges in light on a dark ground.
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
}\`,Zt=\`// Breathes with the scene's sound: bass swells the light, treble adds sparkle.
// With sound off it follows the slow built-in swell instead.
vec4 effect(vec2 uv, vec4 src) {
  float bass = max(audio(0), audio(1));
  float air = max(audio(5), audio(6));
  float r = length(uv - 0.5);
  float swell = (bass * uP0 + (uEnergy - 0.5) * 0.3) * smoothstep(0.9, 0.1, r);
  float spark = step(0.985 - air * 0.05 * uP1, hash21(floor(uv * 180.0) + floor(uTime * 12.0))) * air * uP1;
  vec3 c = src.rgb * (1.0 + swell) + spark;
  return vec4(mix(src.rgb, clamp(c, 0.0, 1.0), uIntensity), src.a);
}\`,Ze=[{name:"text mosaic",glsl:Qt,intensity:1,enabled:!1,params:[{label:"Columns",min:40,max:120,value:80},{label:"Lift shadows",min:0,max:1,value:.5},{label:"Colour",min:0,max:1,value:0},{label:"Light in the letters",min:0,max:1,value:1}]},{name:"neon edges",glsl:Jt,intensity:1,enabled:!1,params:[{label:"Sensitivity",min:.5,max:8,value:3},{label:"Line width",min:.5,max:4,value:1.5},{label:"Picture underneath",min:0,max:1,value:.12}]},{name:"sound pulse",glsl:Zt,intensity:1,enabled:!1,params:[{label:"Bass swell",min:0,max:2,value:1},{label:"Sparkle",min:0,max:1,value:.5}]}];var et={generatedAt:"2026-08-10T20:50:50.551Z",effects:[{name:"psychedelic-fractal-vortex",notes:"A bold kaleidoscopic fractal vortex bends the source into rotating color symmetry, with bass expansion, midrange rotation and high-frequency sparkles.",glsl:\`mat2 psyRotate(float a) {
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
}\`,params:[{label:"Rain Speed",min:0,max:.5,value:.12},{label:"Droplet Density",min:.4,max:2.5,value:1.15},{label:"Refraction",min:0,max:2,value:1},{label:"Defocus",min:0,max:2,value:.8}],slug:"rain-on-glass",prompt:"looking through a rain-streaked window: droplets refracting the scene, slow trails running down, soft defocus between them",provider:"anthropic",model:"claude-opus-5",elapsedMs:74126,usage:{input:1966,output:6449}}]};var De=\`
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
\`.trim(),tn=\`
void main() {
  vec4 src = texture(uTexture, vUv);
  outColor = effect(vUv, src);
}
\`.trim(),nn=\`
void main() {
  outColor = scene(vUv);
}
\`.trim();function rt(e){return\`\${De}

\${e.trim()}

\${nn}
\`}var at=De.split(\`
\`).length+1;function it(e){return\`\${De}

\${e.trim()}

\${tn}
\`}var tt=64,nt=4096;function on(e){return e.replace(/\\\\\\r?\\n/g,"").replace(/\\/\\*[\\s\\S]*?\\*\\//g," ").replace(/\\/\\/[^\\n]*/g," ")}function ot(e,n,t,o){let a=0;for(let r=n;r<e.length;r++)if(e[r]===t)a++;else if(e[r]===o&&--a===0)return r+1;return-1}var rn=/^\\s*int\\s+([A-Za-z_]\\w*)\\s*=\\s*(-?\\d+)\\s*;\\s*\\1\\s*(<=?)\\s*(-?\\d+)\\s*;\\s*(?:\\1\\s*\\+\\+|\\+\\+\\s*\\1)\\s*$/;function st(e,n="effect"){let t=[],o=on(e);n==="scene"?/vec4\\s+scene\\s*\\(/.test(o)||t.push("Must define \`vec4 scene(vec2 uv)\`."):/vec4\\s+effect\\s*\\(/.test(o)||t.push("Must define \`vec4 effect(vec2 uv, vec4 src)\`."),(/\\bwhile\\b/.test(o)||/\\bdo\\b/.test(o))&&t.push("\`while\` and \`do\` loops are not allowed: they can hang the GPU. Use \`for (int i = 0; i < N; i++) { ... }\`."),/\\bvoid\\s+main\\s*\\(/.test(o)&&t.push("Do not define main(): the harness provides it."),o.includes("#")&&t.push("Preprocessor directives (any line with #) are not allowed."),/\\buniform\\b/.test(o)&&t.push("Do not declare uniforms: use the ones the harness provides.");let a=1,r=/\\bfor\\b/g;for(let l=r.exec(o);l;l=r.exec(o)){let h=o.indexOf("(",l.index),c=h>=0&&/^\\s*$/.test(o.slice(l.index+3,h))?ot(o,h,"(",")"):-1;if(c<0){t.push("A \`for\` loop has no readable header.");continue}let p=o.slice(h+1,c-1),s=\`for (\${p.trim()})\`,u=rn.exec(p);if(!u){t.push(\`Loop \\\`\${s}\\\` is not in the accepted form. Write it as \\\`for (int i = 0; i < N; i++) { ... }\\\` with whole numbers.\`);continue}let[,d,m,g,x]=u,i=Number(x)-Number(m)+(g==="<="?1:0);i>tt&&t.push(\`Loop \\\`\${s}\\\` takes \${i} steps; the cap is \${tt}.\`),a*=Math.max(1,i);let f=c+(/^\\s*/.exec(o.slice(c))?.[0].length??0),b=o[f]==="{"?ot(o,f,"{","}"):-1;if(b<0){t.push(\`Loop \\\`\${s}\\\` needs braces around its body.\`);continue}let R=o.slice(f,b);new RegExp(\`(?:\\\\+\\\\+|--)\\\\s*\${d}\\\\b|\\\\b\${d}\\\\s*(?:\\\\+\\\\+|--|<<=|>>=|[-+*/%&|^]?=(?!=))\`).test(R)&&t.push(\`Loop \\\`\${s}\\\` changes its counter \\\`\${d}\\\` inside the body, so its length cannot be counted.\`)}return a>nt&&t.push(\`The loops multiply to \${a} steps; the budget is \${nt}. Loops in helper functions count as nested.\`),{ok:t.length===0,errors:t}}var an=et.effects.map(e=>({name:e.name,glsl:e.glsl,params:e.params.map(n=>({label:n.label,min:n.min,max:n.max,value:n.value})),intensity:1,enabled:!1})).concat(Ze);var sn={brightness:0,contrast:0};function Be(e){return{slope:Math.pow(2,e.contrast*1.5),gamma:Math.pow(2,-e.brightness*3)}}function Ne(e){return!e||e.brightness===0&&e.contrast===0}function lt(e,n){if(Ne(n))return e;let{slope:t,gamma:o}=Be(n),a=Math.pow(Math.min(1,Math.max(0,e)),o);return Math.min(1,Math.max(0,(a-.5)*t+.5))}function ut(e,n){let t=n??sn,o=Float32Array.from({length:256},(r,l)=>lt(l/255,t)*255),a=new Uint8ClampedArray(e.data.length);for(let r=0;r<e.data.length;r+=4){let l=e.data[r+3];for(let h=0;h<3;h++)a[r+h]=Math.round(l===255?o[e.data[r+h]]:lt(e.data[r+h]/255*(l/255),t)*255);a[r+3]=255}return{width:e.width,height:e.height,data:a}}function ct(e){return e?{on:!0,warmth:(e.mood-.5)*2,vignette:e.depth,glow:e.glow,haze:e.atmosphere}:{on:!1,warmth:0,vignette:0,glow:0,haze:0}}function pe(e){return e.feel?{...e.motion,amount:Math.min(.2,e.motion.amount*e.feel.motion*2)}:e.motion}function dt(e){return e?Math.min(1.5,e.intensity/.6):1}function Ue(e,n,t){let o=e.createShader(n);if(!o)return{shader:null,log:"Could not create a shader (the graphics context may be lost)."};if(e.shaderSource(o,t),e.compileShader(o),!e.getShaderParameter(o,e.COMPILE_STATUS)){let a=e.getShaderInfoLog(o)??"Unknown compile error.";return e.deleteShader(o),{shader:null,log:a}}return{shader:o,log:""}}function ft(e,n){let{shader:t,log:o}=Ue(e,e.FRAGMENT_SHADER,n);return t&&e.deleteShader(t),{ok:t!==null,log:o}}function ge(e,n,t){let o=Ue(e,e.VERTEX_SHADER,n);if(!o.shader)throw new Error(\`Vertex shader failed: \${o.log}\`);let a=Ue(e,e.FRAGMENT_SHADER,t);if(!a.shader)throw e.deleteShader(o.shader),new Error(\`Fragment shader failed: \${a.log}\`);let r=e.createProgram();if(e.attachShader(r,o.shader),e.attachShader(r,a.shader),e.bindAttribLocation(r,0,"aPos"),e.linkProgram(r),e.deleteShader(o.shader),e.deleteShader(a.shader),!e.getProgramParameter(r,e.LINK_STATUS)){let c=e.getProgramInfoLog(r)??"Unknown link error.";throw e.deleteProgram(r),new Error(\`Program failed to link: \${c}\`)}let l={},h=e.getProgramParameter(r,e.ACTIVE_UNIFORMS);for(let c=0;c<h;c++){let p=e.getActiveUniform(r,c);if(!p)continue;let s=p.name.replace(/\\[0\\]$/,""),u=e.getUniformLocation(r,p.name);u&&(l[s]=u)}return{program:r,uniforms:l}}var be=\`#version 300 es
in vec2 aPos;
out vec2 vUv;
uniform float uFlipY;
void main() {
  vUv = aPos * 0.5 + 0.5;
  if (uFlipY > 0.5) vUv.y = 1.0 - vUv.y;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
\`,mt=\`#version 300 es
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
uniform int uGradeOn;
uniform vec4 uGrade; // warmth, vignette, glow, haze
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
  // The feel controls. See feel.ts.
  if (uGradeOn == 1) {
    rgb *= mix(vec3(1.0), uGrade.x > 0.0 ? vec3(1.10, 1.0, 0.86) : vec3(0.88, 0.98, 1.12), abs(uGrade.x));
    float l = dot(rgb, vec3(0.2126, 0.7152, 0.0722));
    rgb += rgb * uGrade.z * 0.9 * smoothstep(0.45, 1.0, l);
    rgb = mix(rgb, vec3(l) * 0.82 + 0.10, uGrade.w * 0.5);
    rgb *= 1.0 - uGrade.y * 0.85 * smoothstep(0.30, 0.95, length(vUv - 0.5) * 1.35);
    rgb = clamp(rgb, 0.0, 1.0);
  }
  outColor = vec4(rgb, 1.0);
}
\`,ht=\`#version 300 es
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
\`,pt=\`#version 300 es
precision highp float;
in vec2 vUv;
out vec4 outColor;
uniform sampler2D uTexture;
void main() {
  outColor = vec4(texture(uTexture, vUv).rgb, 1.0);
}
\`;var Oe={"webgl2-unavailable":"This browser does not support WebGL2, which Vibe Curator needs to render.","context-lost":"The graphics context was lost. Rendering resumes when the browser restores it."},He=class extends Error{code;constructor(n){super(Oe[n]),this.name="EngineError",this.code=n}},gt=4096;function ln(e,n,t){let o=Math.max(1,Math.min(e,n));return{width:o,height:Math.max(1,Math.round(o*t/n))}}function un(e,n,t){let o=Math.max(e,n);if(o<=t)return{width:e,height:n};let a=t/o;return{width:Math.max(1,Math.round(e*a)),height:Math.max(1,Math.round(n*a))}}function cn(e){return Math.max(1,Math.ceil(1600/e))}function dn(e){return .5+.25*Math.sin(e*.0524)}function bt(e){return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?{width:e.videoWidth,height:e.videoHeight}:typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement?{width:e.naturalWidth,height:e.naturalHeight}:{width:e.width,height:e.height}}function Re(e,n){let t=document.createElement("canvas");return t.width=e,t.height=n,t}function fn(e){return e.replace(/(ERROR|WARNING): (\\d+):(\\d+)/g,(n,t,o,a)=>\`\${t}: \${o}:\${Math.max(1,Number(a)-at)}\`)}function $e(e){let n=e.getContext("webgl2",{alpha:!1,antialias:!1,premultipliedAlpha:!1});if(!n)throw new He("webgl2-unavailable");let t=n,o=Pe({kind:"image",ref:""}),a=he(o.palette),r=null,l=!1,h=!1,c={width:1,height:1},p=!1,s=!1,u=null,d=0,m=0,g=null,x=null,i=!1,f=null,b,R,F,E,D,B,w,M,I=null,C=null,S=null,L=null,U=null,P=gt;function O(v){let y=t.createTexture();return t.bindTexture(t.TEXTURE_2D,y),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,v),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,v),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE),y}function j(v,y,T){let k=O(T);t.texImage2D(t.TEXTURE_2D,0,t.RGBA8,v,y,0,t.RGBA,t.UNSIGNED_BYTE,null);let H=t.createFramebuffer();return t.bindFramebuffer(t.FRAMEBUFFER,H),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,k,0),t.bindFramebuffer(t.FRAMEBUFFER,null),{texture:k,framebuffer:H,width:v,height:y}}function _(v){v&&(t.deleteTexture(v.texture),t.deleteFramebuffer(v.framebuffer))}function V(v,y,T){let k=O(t.NEAREST);return t.pixelStorei(t.UNPACK_ALIGNMENT,1),t.texImage2D(t.TEXTURE_2D,0,t.R8,y,y,0,t.RED,t.UNSIGNED_BYTE,v),t.pixelStorei(t.UNPACK_ALIGNMENT,4),{texture:k,size:y,levels:T}}function q(){P=Math.min(gt,t.getParameter(t.MAX_TEXTURE_SIZE)),b=t.createVertexArray(),t.bindVertexArray(b);let v=t.createBuffer();t.bindBuffer(t.ARRAY_BUFFER,v),t.bufferData(t.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),t.STATIC_DRAW),t.enableVertexAttribArray(0),t.vertexAttribPointer(0,2,t.FLOAT,!1,0,0),R=ge(t,be,mt),F=ge(t,be,ht),E=ge(t,be,pt),M=new Map,D=O(t.LINEAR),B=O(t.NEAREST);let y=T=>Uint8Array.from(Ye(T),k=>Math.round(k*T*T-.5));w={bayer2:V(y(2),2,4),bayer4:V(y(4),4,16),bayer8:V(y(8),8,64),"blue-noise":V(Ee,64,256)},I=C=S=L=null,U=null,h=!1,s=!1,g=null}function de(){let v=e.width,y=e.height;(!I||I.width!==v||I.height!==y)&&(_(I),_(C),I=j(v,y,t.LINEAR),C=j(v,y,t.LINEAR));let T=ln(o.dither.grid,v,y);(!S||S.width!==T.width||S.height!==T.height)&&(_(S),S=j(T.width,T.height,t.NEAREST),u=null)}function le(){if(!r)return!1;let v=bt(r);if(!v.width||!v.height)return!1;let y=un(v.width,v.height,P),T=r;if(y.width!==v.width||y.height!==v.height){let k=Re(y.width,y.height);k.getContext("2d").drawImage(r,0,0,y.width,y.height),T=k}return t.bindTexture(t.TEXTURE_2D,D),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,t.RGBA,t.UNSIGNED_BYTE,T),c=y,h=!0,!0}function fe(v){if(o.source.kind==="generated"){if(!L||U!==o.generator?.glsl)return;let A=K(L),G=Math.min(v,A.width),$=Math.max(1,Math.round(A.height*G/A.width)),z=new Uint8ClampedArray(G*$*4);for(let N=0;N<$;N++){let W=Math.min(A.height-1,Math.floor(N*A.height/$));for(let J=0;J<G;J++){let oe=Math.min(A.width-1,Math.floor(J*A.width/G));z.set(A.data.subarray((W*A.width+oe)*4,(W*A.width+oe)*4+4),(N*G+J)*4)}}return{width:G,height:$,data:z}}if(!r)return;let y=bt(r);if(!y.width||!y.height)return;let T=Math.min(v,y.width),k=Math.max(1,Math.round(T*y.height/y.width)),H=Re(T,k).getContext("2d",{willReadFrequently:!0});return H.drawImage(r,0,0,T,k),{width:T,height:k,data:H.getImageData(0,0,T,k).data}}function ie(){if(o.palette.kind!=="auto"){a=he(o.palette),f=null;return}let v=o.tone??{brightness:0,contrast:0},T=\`\${o.source.kind==="generated"?\`g\${o.generator?.glsl??""}\`:d}:\${o.palette.count}:\${v.brightness}:\${v.contrast}\`;if(T===f)return;let k=fe(128),H=k&&ut(k,o.tone);a=he(o.palette,H),f=H?T:null,m++}function ae(v,y="effect"){let T=y==="scene"?\`scene
\${v}\`:v,k=M.get(T);if(k)return{program:k,log:""};let H=st(v,y);if(!H.ok)return{log:H.errors.join(\`
\`)};let A=y==="scene"?rt(v):it(v),G=ft(t,A);if(!G.ok)return{log:fn(G.log)};try{let $=ge(t,be,A);return M.set(T,$),{program:$,log:""}}catch($){return{log:$ instanceof Error?$.message:String($)}}}function te(v,y,T){t.bindFramebuffer(t.FRAMEBUFFER,v?v.framebuffer:null),t.viewport(0,0,y,T),t.drawArrays(t.TRIANGLES,0,3)}function Q(v,y){t.useProgram(v.program),t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,y);let T=v.uniforms;T.uTexture&&t.uniform1i(T.uTexture,0),T.uFlipY&&t.uniform1f(T.uFlipY,0)}function ne(v,y,T,k,H){Q(y,T.texture);let A=y.uniforms;A.uTime&&t.uniform1f(A.uTime,H),A.uResolution&&t.uniform2f(A.uResolution,k.width,k.height),A.uEnergy&&t.uniform1f(A.uEnergy,x?Math.min(1,.25+x.energy*1.5):dn(H)),A.uIntensity&&t.uniform1f(A.uIntensity,Math.min(1,v.intensity*dt(o.feel)));for(let N=0;N<4;N++){let W=A[\`uP\${N}\`];W&&t.uniform1f(W,v.params[N]?.value??0)}let G=Ke(a),$=N=>{let W=new Float32Array(16);return N.forEach((J,oe)=>W.set([J[0]/255,J[1]/255,J[2]/255,1],oe*4)),W};A.uPaletteLo&&t.uniformMatrix4fv(A.uPaletteLo,!1,$(G.slice(0,4))),A.uPaletteHi&&t.uniformMatrix4fv(A.uPaletteHi,!1,$(G.slice(4,8)));let z=x?.bands??[];A.uAudioLo&&t.uniform4f(A.uAudioLo,z[0]??0,z[1]??0,z[2]??0,z[3]??0),A.uAudioHi&&t.uniform4f(A.uAudioHi,z[4]??0,z[5]??0,z[6]??0,z[7]??0),te(k,k.width,k.height)}function ve(v,y){let T=o.dither,k=F.uniforms,H=T.mode==="floyd-steinberg"||T.mode==="atkinson",A=w[T.mode];Q(F,v.texture),t.generateMipmap(t.TEXTURE_2D),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR_MIPMAP_LINEAR),t.activeTexture(t.TEXTURE1),t.bindTexture(t.TEXTURE_2D,(A??w.bayer2).texture),t.activeTexture(t.TEXTURE0),t.uniform1i(k.uPattern,1),t.uniform1i(k.uMode,H?0:T.mode==="none"?1:T.mode==="halftone"?3:2),t.uniform1i(k.uPatSize,A?.size??2),t.uniform1f(k.uPatLevels,A?.levels??4);let G=Qe(Ie(y,T.animate));t.uniform2i(k.uShift,G.x,G.y),t.uniform1f(k.uShiftCells,G.cells),t.uniform1f(k.uStrength,T.strength),t.uniform1f(k.uCell,T.cell);let $=T.angle*Math.PI/180;t.uniform2f(k.uRot,Math.cos($),Math.sin($));let z=N=>{let W=new Float32Array(48);return N.forEach((J,oe)=>W.set(J,oe*3)),W};if(t.uniform3fv(k.uPal,z(a.map(N=>[N[0]/255,N[1]/255,N[2]/255]))),t.uniform3fv(k.uPalLin,z(a.map(N=>N.map(W=>ee(W/255))))),t.uniform3fv(k.uPalLab,z(a.map(N=>se(N)))),t.uniform1i(k.uPalCount,a.length),te(S,S.width,S.height),t.bindTexture(t.TEXTURE_2D,v.texture),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR),H){let N=K(S);u=Je(N,a,T.mode,T.strength),t.bindTexture(t.TEXTURE_2D,B),t.texImage2D(t.TEXTURE_2D,0,t.RGBA8,u.width,u.height,0,t.RGBA,t.UNSIGNED_BYTE,u.data)}else u=null}function K(v){let y=new Uint8ClampedArray(v.width*v.height*4);return t.bindFramebuffer(t.FRAMEBUFFER,v.framebuffer),t.readPixels(0,0,v.width,v.height,t.RGBA,t.UNSIGNED_BYTE,y),t.bindFramebuffer(t.FRAMEBUFFER,null),{width:v.width,height:v.height,data:y}}function Pt(v){if(p||!e.width||!e.height)return!1;let y=o.source.kind==="generated"?ae(o.generator?.glsl??"","scene").program:void 0;if(o.source.kind==="generated"&&!y||!y&&(l||i||!h)&&!le()&&!h)return!1;o.palette.kind==="auto"&&f===null&&ie();let T=o.dither,k=T.mode!=="none"&&T.mode!=="floyd-steinberg"&&T.mode!=="atkinson",A=!!y||l||i||pe(o).kind!=="none"||o.effects.some(Z=>Z.enabled)?null:\`\${m}|\${d}|\${e.width}x\${e.height}|\${k?Ie(v,T.animate):0}\`;if(A!==null&&A===g&&s)return!1;if(g=A,de(),t.bindVertexArray(b),t.disable(t.BLEND),y){let Z=Math.min(e.width,Math.max(S.width*2,480)),ue=Math.max(1,Math.round(Z*e.height/e.width));(!L||L.width!==Z||L.height!==ue)&&(_(L),L=j(Z,ue,t.LINEAR)),ne({name:o.source.ref,glsl:"",params:o.generator.params,intensity:1,enabled:!0},y,{texture:D},L,v),U=o.generator.glsl,o.palette.kind==="auto"&&f===null&&ie(),c={width:Z,height:ue}}Q(R,y?L.texture:D);let G=R.uniforms,$=e.width/e.height,z=c.width/c.height;t.uniform2f(G.uCover,z>$?$/z:1,z>$?1:z/$);let N=i?{kind:"none",amount:0,speed:1}:pe(o);t.uniform1i(G.uMotion,N.kind==="drift"?1:N.kind==="flow"?2:0),t.uniform1f(G.uAmount,N.amount),t.uniform1f(G.uSpeed,N.speed),t.uniform1f(G.uTime,v);let W=ct(o.feel);t.uniform1i(G.uGradeOn,W.on?1:0),W.on&&t.uniform4f(G.uGrade,W.warmth,W.vignette,W.glow,W.haze);let J=!Ne(o.tone);if(t.uniform1i(G.uToneOn,J?1:0),J){let{slope:Z,gamma:ue}=Be(o.tone);t.uniform1f(G.uToneSlope,Z),t.uniform1f(G.uToneGamma,ue)}te(I,I.width,I.height);let oe=I,Me=C;for(let Z of o.effects){if(!Z.enabled)continue;let{program:ue}=ae(Z.glsl);ue&&(ne(Z,ue,oe,Me,v),[oe,Me]=[Me,oe])}return ve(oe,v),Q(E,u?B:S.texture),t.uniform1f(E.uniforms.uFlipY,1),te(null,e.width,e.height),s=!0,!0}let qe=v=>{v.preventDefault(),p=!0},We=()=>{p=!1,q()};return e.addEventListener("webglcontextlost",qe),e.addEventListener("webglcontextrestored",We),q(),{setSource(v){r=v,l=typeof HTMLVideoElement<"u"&&v instanceof HTMLVideoElement,h=!1,d++,p||le(),ie()},setScene(v){let y=Xe(v);if(!y.ok)return y;if(!p){let T=[];if(y.scene.effects.forEach((k,H)=>{if(!k.enabled)return;let{program:A,log:G}=ae(k.glsl);A||T.push(\`effects[\${H}]: \${G}\`)}),y.scene.source.kind==="generated"){let{program:k,log:H}=ae(y.scene.generator.glsl,"scene");k||T.push(\`generator: \${H}\`)}if(T.length)return{ok:!1,errors:T}}return o=structuredClone(y.scene),m++,ie(),{ok:!0}},checkEffect(v){if(p)return{ok:!1,log:Oe["context-lost"]};let{program:y,log:T}=ae(v);return{ok:!!y,log:T}},checkGenerator(v){if(p)return{ok:!1,log:Oe["context-lost"]};let{program:y,log:T}=ae(v,"scene");return{ok:!!y,log:T}},render:Pt,readGrid(){return!s||!S||p?{width:1,height:1,data:new Uint8ClampedArray(4)}:u?{width:u.width,height:u.height,data:new Uint8ClampedArray(u.data)}:K(S)},setAudio(v){x=v},setStaged(v){i=v,g=null},palette:()=>a.map(v=>[...v]),scene:()=>structuredClone(o),toPNG(v){let y=this.readGrid(),T=Math.max(1,Math.floor(v??cn(y.width))),k=Re(y.width,y.height);k.getContext("2d").putImageData(new ImageData(new Uint8ClampedArray(y.data),y.width,y.height),0,0);let H=Re(y.width*T,y.height*T),A=H.getContext("2d");return A.imageSmoothingEnabled=!1,A.drawImage(k,0,0,H.width,H.height),new Promise((G,$)=>{H.toBlob(z=>z?G(z):$(new Error("The browser could not encode the PNG.")),"image/png")})},resize(v,y){e.width=Math.max(1,Math.round(v)),e.height=Math.max(1,Math.round(y))},dispose(){e.removeEventListener("webglcontextlost",qe),e.removeEventListener("webglcontextrestored",We),t.getExtension("WEBGL_lose_context")?.loseContext()}}}function vt(e){let n=[],t=e.length,o=0,a=0;for(let r=0;r<8;r++){let l=r===7?t:Math.max(o+1,Math.round(t*Math.pow(2,r-7)*.9)),h=0;for(let p=o;p<l;p++)h+=e[p];let c=h/(Math.max(1,l-o)*255);n.push(c),a+=c,o=l}return{energy:a/8,bands:n}}function mn(e,n){let t=e.sampleRate*4,o=e.createBuffer(1,t,e.sampleRate),a=o.getChannelData(0),r=0,l=0,h=0,c=0;for(let s=0;s<t;s++){let u=Math.random()*2-1;n==="white"?a[s]=u*.5:n==="pink"?(r=.99765*r+u*.099046,l=.963*l+u*.2965164,h=.57*h+u*1.0526913,a[s]=(r+l+h+u*.1848)*.12):(c=(c+.02*u)/1.02,a[s]=c*3.2)}let p=Math.floor(e.sampleRate*.05);for(let s=0;s<p;s++){let u=s/p;a[s]=a[s]*u+a[t-p+s]*(1-u)}return o}function yt(){let e=null,n,t,o,a,r,l=ye,h=null,c=null,p=null,s="none",u=null,d=!1,m={},g=(E,D)=>{let B=E.createBufferSource();return B.buffer=m[D]??=mn(E,D),B.loop=!0,B.start(),B},x=(E,D,B,w=.7)=>{let M=E.createBiquadFilter();return M.type=D,M.frequency.value=B,M.Q.value=w,M},i=(E,D)=>{let B=E.createGain();return B.gain.value=D,B},f=(E,D,B,w)=>{let M=E.createOscillator();M.frequency.value=D;let I=i(E,B);return M.connect(I).connect(w),M.start(),M};function b(E,D){if(D==="none")return null;let B=i(E,1);B.connect(t);let w=[],M,I=(C,...S)=>{let L=g(E,C);w.push(L),S.reduce((U,P)=>U.connect(P),L).connect(B)};if(D==="rain")I("white",x(E,"highpass",1400),x(E,"lowpass",9e3),i(E,.32)),I("pink",x(E,"bandpass",420,.5),i(E,.5));else if(D==="wind"){let C=x(E,"lowpass",520,1.2);w.push(f(E,.07,280,C.frequency),f(E,.19,90,C.frequency)),I("brown",C,i(E,.9))}else if(D==="room")I("brown",x(E,"lowpass",190),i(E,.7));else if(D==="water"){let C=i(E,.55);w.push(f(E,.11,.25,C.gain)),I("pink",x(E,"bandpass",760,.6),C),I("white",x(E,"highpass",4200),i(E,.05))}else{I("brown",x(E,"lowpass",480),i(E,.75));let C=i(E,0);I("white",x(E,"highpass",2600),C),M=setInterval(()=>{if(Math.random()>.55)return;let S=E.currentTime+Math.random()*.1;C.gain.setValueAtTime(.25+Math.random()*.5,S),C.gain.exponentialRampToValueAtTime(.001,S+.03+Math.random()*.06)},110)}return{stop(){M&&clearInterval(M),w.forEach(C=>{try{C.stop()}catch{}}),B.disconnect()}}}function R(){if(!e)return;let E=e.currentTime;n.gain.setTargetAtTime(d?0:l.master.gain,E,.05),t.gain.setTargetAtTime(l.ambience.gain,E,.05),o.gain.setTargetAtTime(l.music.gain,E,.05),l.ambience.kind!==s&&(u?.stop(),s=l.ambience.kind,u=b(e,s))}function F(){e&&(c&&c.src!==h&&(c.pause(),p?.disconnect(),c=null,p=null),h&&!c&&(c=new Audio(h),c.loop=!0,p=e.createMediaElementSource(c),p.connect(o),c.play().catch(()=>{})))}return{async start(){e||(e=new AudioContext,n=i(e,0),t=i(e,0),o=i(e,0),a=e.createAnalyser(),a.fftSize=512,a.smoothingTimeConstant=.82,r=new Uint8Array(a.frequencyBinCount),t.connect(n),o.connect(n),n.connect(a).connect(e.destination)),await e.resume(),R(),F(),c?.paused&&c.play().catch(()=>{})},started:()=>e!==null&&e.state==="running",setScene(E){l=E??ye,R()},setMusic(E){h=E,F()},levels(){return!e||e.state!=="running"?null:(a.getByteFrequencyData(r),vt(r))},setMuted(E){d=E,R()},stop(){u?.stop(),u=null,s="none",c?.pause(),c=null,e?.close(),e=null}}}function Ae(e,n,t,o,a,r){e.beginPath(),e.ellipse(n,t,o,a,0,0,Math.PI*2),e.fillStyle=r,e.fill()}function hn(e,n,t,o){let a=e.createRadialGradient(n*.48,t*.4,0,n*.48,t*.4,n*.75);a.addColorStop(0,"#123e55"),a.addColorStop(.5,"#071c32"),a.addColorStop(1,"#020914"),e.fillStyle=a,e.fillRect(0,0,n,t),e.save(),e.globalCompositeOperation="screen";for(let l=0;l<9;l++){let h=t*(.12+l*.095);e.beginPath();for(let c=-20;c<=n+20;c+=12){let p=h+Math.sin(c*.018+o*.7+l*.9)*6;c===-20?e.moveTo(c,p):e.lineTo(c,p)}e.strokeStyle=\`rgba(64, 199, 218, \${.035+l%3*.012})\`,e.lineWidth=3,e.stroke()}e.restore();let r=(l,h,c)=>{let p=o*(.42+l*.03)+l,s=n*.5+Math.cos(p)*n*(.22+l*.015),u=t*.5+Math.sin(p*1.35)*t*.23,d=-Math.sin(p),m=Math.cos(p)*.72,g=Math.atan2(m,d),x=Math.sin(o*5.1+l*2.7)*.22;e.save(),e.translate(s,u),e.rotate(g),e.scale(h,h),e.shadowColor=c?"#ff547f":"#4ce4f0",e.shadowBlur=24,e.save(),e.translate(-50,0),e.rotate(x),e.beginPath(),e.moveTo(0,0),e.quadraticCurveTo(-36,-38,-52,-27),e.quadraticCurveTo(-42,0,-53,28),e.quadraticCurveTo(-27,35,0,0),e.fillStyle=c?"rgba(255,76,120,.82)":"rgba(68,211,224,.8)",e.fill(),e.restore();let i=e.createLinearGradient(-45,-20,54,22);i.addColorStop(0,c?"#ff4d77":"#38d3e0"),i.addColorStop(.48,"#f7e9d1"),i.addColorStop(1,c?"#ff9a6f":"#8bf3e9"),e.beginPath(),e.moveTo(-45,0),e.bezierCurveTo(-30,-28,25,-34,55,0),e.bezierCurveTo(25,34,-30,28,-45,0),e.fillStyle=i,e.fill(),Ae(e,35,-8,3.2,3.2,"#071019"),e.restore()};r(.4,Math.max(.68,n/1050),!0),r(3,Math.max(.5,n/1350),!1)}function pn(e,n,t,o){let a=e.createLinearGradient(0,0,0,t);a.addColorStop(0,"#344b64"),a.addColorStop(.5,"#75838e"),a.addColorStop(1,"#484955"),e.fillStyle=a,e.fillRect(0,0,n,t);let r=e.createRadialGradient(n*.74,t*.26,0,n*.74,t*.26,t*.45);r.addColorStop(0,"rgba(255,231,186,.32)"),r.addColorStop(1,"rgba(255,220,180,0)"),e.fillStyle=r,e.fillRect(0,0,n,t);let l=(c,p,s,u,d)=>{let m=(o*p*n+d*137)%(n*1.5)-n*.25;e.save(),e.filter=\`blur(\${Math.max(3,n/260)}px)\`,e.globalAlpha=s,e.shadowColor=u?"#252936":"#66717d",e.shadowBlur=Math.max(10,n/70);for(let g=-2;g<9;g++){let x=(m+g*n*.19)%(n*1.5)-n*.25,i=Math.sin(o*.22+g*1.8+d)*t*.025,f=n*(.09+g%3*.015);Ae(e,x,c+i,f,f*(.48+g%2*.1),u?"#3e4352":"#aab1b4")}e.restore()};l(t*.76,.018,.94,!0,2),l(t*.56,.027,.67,!1,4),l(t*.3,.012,.38,!1,7);let h=e.createLinearGradient(0,t*.45,0,t);h.addColorStop(0,"rgba(235,220,205,0)"),h.addColorStop(1,"rgba(233,192,157,.22)"),e.fillStyle=h,e.fillRect(0,0,n,t)}function gn(e,n,t,o){let a=e.createRadialGradient(n*.5,t*.54,0,n*.5,t*.54,n*.72);a.addColorStop(0,"#273b38"),a.addColorStop(.55,"#101d22"),a.addColorStop(1,"#05090e"),e.fillStyle=a,e.fillRect(0,0,n,t);let r=.78+Math.sin(o*.55)*.14,l=n*.5+Math.sin(o*.16)*n*.02,h=t*.48+Math.cos(o*.2)*t*.015;e.save(),e.translate(l,h),e.rotate(Math.sin(o*.18)*.04),e.globalCompositeOperation="screen",e.shadowColor="#ff7895",e.shadowBlur=Math.max(20,n/30);let c=14;for(let s=0;s<c;s++){let u=s/c*Math.PI*2+o*.025,d=Math.min(n,t)*(.19+s%2*.035)*r;e.save(),e.rotate(u),e.translate(d*.56,0),e.rotate(Math.sin(o*.7+s)*.035);let m=e.createLinearGradient(0,-d*.15,d,d*.16);m.addColorStop(0,"rgba(255,189,183,.82)"),m.addColorStop(.65,s%2?"rgba(227,73,120,.68)":"rgba(255,112,139,.72)"),m.addColorStop(1,"rgba(91,32,90,.12)"),e.beginPath(),e.ellipse(d*.38,0,d*.48,d*.15*r,0,0,Math.PI*2),e.fillStyle=m,e.fill(),e.restore()}e.globalCompositeOperation="source-over";let p=e.createRadialGradient(0,0,0,0,0,t*.09);p.addColorStop(0,"#fff4b8"),p.addColorStop(.35,"#ef9e57"),p.addColorStop(1,"#55203c"),Ae(e,0,0,t*.075,t*.075,p),e.restore(),e.globalCompositeOperation="screen";for(let s=0;s<18;s++){let u=(s*137+o*(4+s%4))%(n+80)-40,d=t-(s*83+o*(10+s%5))%(t*.85);Ae(e,u,d,1.2+s%3,1.2+s%3,\`rgba(255,196,137,\${.08+s%4*.035})\`)}e.globalCompositeOperation="source-over"}var bn={"living-koi":hn,"drifting-cloud":pn,"blooming-flower":gn};function xt(e,n,t,o,a){n.save(),n.clearRect(0,0,t,o),bn[e](n,t,o,a),n.restore()}function wt(e,n,t,o){let a=e.length/4,r=new Float32Array(a),l=new Float32Array(a),h=0,c=0,p=0;for(let s=0;s<a;s++){let u=s*4,d=(e[u]*.2126+e[u+1]*.7152+e[u+2]*.0722)/255;r[s]=d;let m=o?Math.abs(d-n[s]):0;l[s]=m,h+=d,c+=m,p+=s%t*d}return{luma:r,difference:l,brightness:h/a,motion:Math.min(1,c/a*12),centroidX:h>.001&&t>1?p/h/(t-1):.5}}function Et(e,n,t,o,a,r){if(e==="motion-cells")return t[o]*r*7;let l=Math.abs(n[o+1]-n[o-1])+Math.abs(n[o+a]-n[o-a]);return e==="edge-echo"?Math.max(t[o]*r*4.5,l*r*1.35):Math.max(n[o]*.72,l*r*1.8,t[o]*r*3)}var Tt={"motion-cells":.045,"edge-echo":.045,"tracked-grid":.11};function kt(e){return e.source.kind==="procedural"||(e.treatments??[]).some(n=>n.enabled)||(e.living??[]).some(n=>n.enabled)}var re=128,ce=72,vn={light:9,balanced:13,full:18};function ze(e){return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?{w:e.videoWidth,h:e.videoHeight}:typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement?{w:e.naturalWidth,h:e.naturalHeight}:{w:e.width,h:e.height}}function yn(e,n,t,o,a,r){let{w:l,h}=ze(n);if(!l||!h)return;let c=r.kind==="none"?0:r.amount,p=Math.max(t/l,o/h)*(1+c*2),s=l*p,u=h*p,d=r.kind==="drift",m=(t-s)/2+(d?Math.sin(a*r.speed)*t*c:0),g=(o-u)/2+(d?Math.cos(a*r.speed*.5)*o*c*.55:0);if(r.kind!=="flow"){e.drawImage(n,m,g,s,u);return}let x=t*c,i=Math.PI*2,f=Math.min(Math.max(Math.ceil(i*x/.75),48),640);for(let b=0;b<f;b++){let R=Math.sin(a*r.speed*2+b*(i/f))*x;e.drawImage(n,0,h/f*b,l,h/f+1,m+R,g+u/f*b,s,u/f+1)}}function St(e=960,n=540){let t=document.createElement("canvas"),o=document.createElement("canvas"),a=document.createElement("canvas");a.width=re,a.height=ce;let r=t.getContext("2d"),l=o.getContext("2d"),h=a.getContext("2d",{willReadFrequently:!0}),c=document.createElement("canvas"),p=c.getContext("2d"),s=r,u=0,d=0,m=(w,M)=>{w===u&&M===d||(u=t.width=o.width=c.width=w,d=t.height=o.height=c.height=M)};m(e,n);let g=null,x=null,i={kind:"none",amount:0,speed:1},f=new Float32Array(re*ce),b=!1,R=-1/0,F=[],E={brightness:0,motion:0,centroidX:.5};function D(w,M){let I=w.region,C=I.x*u,S=I.y*d,L=I.width*u,U=I.height*d;if(r.save(),r.beginPath(),w.mask&&w.mask.length>=3?(w.mask.forEach((P,O)=>O?r.lineTo(P.x*u,P.y*d):r.moveTo(P.x*u,P.y*d)),r.closePath()):r.rect(C,S,L,U),r.clip(),w.kind==="rain"){r.strokeStyle=w.color??"#a9c9e8",r.globalAlpha=.12+w.intensity*.3,r.lineWidth=Math.max(1,u/1200);let P=Math.round(18+w.intensity*75);for(let O=0;O<P;O++){let j=O*.61803398875%1,_=C+(j+M*w.speed*.035)%1*L,V=S+(O*.371+M*w.speed*.42)%1*U;r.beginPath(),r.moveTo(_,V),r.lineTo(_-L*.008,V+U*.055),r.stroke()}}else if(w.kind==="fire"){r.globalAlpha=.72+w.intensity*.2;for(let O=0;O<9;O++){let j=S+U/9*O,_=U/9+1,V=Math.sin(M*w.speed*7+O*1.7)*L*.025*w.intensity*(1-O/9);r.drawImage(o,C,j,L,_,C+V,j,L,_)}}else{let P=.8+Math.sin(M*w.speed*8)*.08+Math.sin(M*w.speed*13.7)*.04,O=C+L*.5,j=S+U*.65,_=r.createRadialGradient(O,j,0,O,j,Math.max(L,U)*1.5);_.addColorStop(0,w.color??"#ff9b38"),_.addColorStop(1,"rgba(255,130,30,0)"),r.restore(),r.save(),r.globalCompositeOperation="screen",r.globalAlpha=w.intensity*.16*P,r.fillStyle=_,r.fillRect(C-L,S-U,L*3,U*3)}r.restore()}function B(w,M,I,C,S){let L=u/960,U=w.cellSize*L,P=u/re,O=d/ce,j=S==="light"?2:S==="balanced"?1.35:1,_=Math.max(w.kind==="tracked-grid"?2:1,Math.round(U/P*j)),V=w.kind==="tracked-grid"?0:w.glow*7*L;p.clearRect(0,0,u,d);let q=p;q.save(),q.fillStyle=w.color;for(let de=1;de<ce-1;de+=_)for(let le=1;le<re-1;le+=_){let fe=(le*73856093^de*19349663)>>>0;if(fe%1e3/1e3>w.density)continue;let ie=de*re+le,ae=Et(w.kind,M,I,ie,re,w.response);if(ae<Tt[w.kind])continue;q.globalAlpha=Math.min(.78,ae)*(.3+w.glow*.7);let te=U*(.55+Math.min(1,ae)*.75),Q=le*P,ne=de*O;if(w.kind==="motion-cells")q.fillRect(Q-te/2,ne-te/2,te,Math.max(2,te*.35));else if(w.kind==="edge-echo")q.beginPath(),q.arc(Q,ne,Math.max(1.5,te*.24),0,Math.PI*2),q.fill();else{let ve=\`rgb(\${C[ie*4]} \${C[ie*4+1]} \${C[ie*4+2]})\`;q.strokeStyle=fe%7<5?ve:w.color,q.fillStyle=fe%11===0?w.color:ve,q.lineWidth=Math.max(1,te*.12);let K=Math.max(1.5,te*.3);fe%3===0?(q.beginPath(),q.moveTo(Q-K,ne),q.lineTo(Q+K,ne),q.moveTo(Q,ne-K),q.lineTo(Q,ne+K),q.stroke()):fe%3===1?q.strokeRect(Q-K,ne-K,K*2,K*2):q.fillRect(Q-K*.55,ne-K*.55,K*1.1,K*1.1)}}q.restore(),s.save(),s.globalCompositeOperation="lighter",V>.5&&(s.filter=\`blur(\${V.toFixed(1)}px)\`,s.drawImage(c,0,0),s.filter="none"),s.drawImage(c,0,0),s.restore()}return{canvas:t,setMedia(w){if(g=w,b=!1,F.length=0,w){let M=ze(w);M.w&&M.h&&m(960,Math.max(2,Math.round(960*M.h/M.w)))}else m(960,540)},setScene(w,M){x=w,i=M},update(w,M=!1){if(!x)return!1;let I=x.quality??"balanced";if(!M&&b&&w>=R&&w-R<1/vn[I])return!1;let C=Math.min(.25,Math.max(0,w-R));if(R=w,g&&x.source.kind!=="procedural"){let P=ze(g);if(!P.w||!P.h)return!1;Math.abs(u/d-P.w/P.h)>.01&&m(960,Math.max(2,Math.round(960*P.h/P.w)))}if(l.clearRect(0,0,u,d),x.source.kind==="procedural")xt(x.source.ref,l,u,d,w);else if(g)yn(l,g,u,d,w,i);else return!1;h.clearRect(0,0,re,ce),h.drawImage(o,0,0,re,ce);let S;try{S=h.getImageData(0,0,re,ce).data}catch{return r.clearRect(0,0,u,d),r.drawImage(o,0,0),!0}let L=wt(S,f,re,b);E.brightness+=(L.brightness-E.brightness)*.08,E.motion+=(L.motion-E.motion)*.12,E.centroidX+=(L.centroidX-E.centroidX)*.1;let U=(x.treatments??[]).filter(P=>P.enabled);r.clearRect(0,0,u,d),r.fillStyle="#000",r.fillRect(0,0,u,d),r.save(),r.globalAlpha=U.length?Math.max(...U.map(P=>P.sourceVisibility)):1,r.drawImage(o,0,0),r.restore();for(let P of x.living??[])P.enabled&&D(P,w);return(x.treatments??[]).forEach((P,O)=>{if(!P.enabled)return;let j=F[O]??=new Float32Array(re*ce),_=Math.exp(-C/Math.max(.05,P.trail));for(let V=0;V<j.length;V++)j[V]=Math.max(L.difference[V],j[V]*_);B(P,L.luma,j,S,I)}),f=L.luma,b=!0,!0},metrics:()=>({...E})}}var Rt={light:15,balanced:30,full:60};function At(e){let n=$e(e),t=St(),o=yt(),a=null,r=null,l=!1,h=null,c=0;function p(){if(!r){a&&h!=="media"&&(n.setSource(a),h="media");return}l=kt(r),t.setScene(r,pe(r)),l?(t.update(c,!0),h!=="stage"&&(n.setSource(t.canvas),h="stage")):a&&h!=="media"&&(n.setSource(a),h="media"),n.setStaged(l)}return{renderer:n,stage:t,sound:o,setMedia(s){a=s,t.setMedia(s),h==="media"&&(h=null),p()},setScene(s){let u=n.setScene(s);return u.ok?(r=n.scene(),p(),o.setScene(r.audio),{ok:!0,scene:r}):u},render(s){return c=s,l&&t.update(s),n.setAudio(o.levels()),n.render(s)},frames(){return{render:s=>this.render(s),readGrid:()=>n.readGrid(),palette:()=>n.palette(),scene:()=>n.scene()}},shape(){if(l||!a)return{width:t.canvas.width,height:t.canvas.height};let s=a;return{width:s.videoWidth||s.naturalWidth||s.width,height:s.videoHeight||s.naturalHeight||s.height}},dispose(){o.stop(),n.dispose()}}}function xn(e){return new Promise((n,t)=>{if(e.kind==="procedural"||e.kind==="generated"){n(null);return}if(e.kind==="image"){let a=new Image;a.onload=()=>n(a),a.onerror=()=>t(new Error("The scene's picture could not be read.")),a.src=e.dataUrl;return}let o=document.createElement("video");o.muted=!0,o.loop=!0,o.playsInline=!0,o.preload="auto",o.onloadeddata=()=>{o.play().catch(()=>{}),n(o)},o.onerror=()=>t(new Error("The scene's video could not be played by this browser.")),o.src=e.dataUrl})}function wn(e){return!!e.music||(e.scene.audio?.ambience.kind??"none")!=="none"}async function Mt(e,n,t={}){let o=document.createElement("canvas");o.style.width="100%",o.style.height="100%",e.replaceChildren(o);let a=r=>{let l=document.createElement("p");l.textContent=r,l.style.cssText="color:#f2a77c;font:16px system-ui;padding:24px;margin:0",e.replaceChildren(l)};try{let r=At(o);r.setMedia(await xn(n.source));let l=r.setScene(n.scene);if(!l.ok)throw new Error(\`This scene could not be opened: \${l.errors.join("; ")}\`);let h=()=>{let m=e.getBoundingClientRect(),g=Math.min(2,window.devicePixelRatio||1);r.renderer.resize(m.width*g,m.height*g)},c=new ResizeObserver(h);if(c.observe(e),h(),t.sound!==!1&&wn(n)){n.music&&r.sound.setMusic(n.music.dataUrl);let m=document.createElement("button");m.textContent="Start sound",m.style.cssText="position:absolute;left:16px;bottom:16px;padding:8px 14px;border-radius:999px;border:1px solid rgba(255,255,255,.3);background:rgba(0,0,0,.55);color:#fff;font:13px system-ui;cursor:pointer",m.onclick=()=>{if(r.sound.started()){r.sound.setMuted(m.textContent==="Mute"),m.textContent=m.textContent==="Mute"?"Unmute":"Mute";return}r.sound.start().then(()=>{m.textContent="Mute"})},getComputedStyle(e).position==="static"&&(e.style.position="relative"),e.append(m)}let p=!0,s=-1/0,u=1e3/Rt[n.scene.quality??"full"]-2,d=m=>{p&&(m-s>=u&&(s=m,r.render(m/1e3)),requestAnimationFrame(d))};return requestAnimationFrame(d),{stop(){p=!1,c.disconnect(),r.dispose()}}}catch(r){return a(r instanceof Error?r.message:String(r)),{stop(){}}}}window.VibePlayer={start:Mt};})();
`,ji=["text mosaic","neon edges"];function We(e,n,t,o,a,s={}){return{id:e,label:n,help:t,apply:i=>{const r={...structuredClone(i),dither:{...i.dither,...o},palette:structuredClone(a)};s.tone&&(r.tone={...s.tone}),s.effect&&!r.effects.some(l=>l.name===s.effect)&&r.effects.push(structuredClone(Ze.find(l=>l.name===s.effect)));for(const l of r.effects)ji.includes(l.name)&&(l.enabled=l.name===s.effect);return r}}}const zi=Ze.find(e=>e.name==="text mosaic").params[0].value,In={brightness:.15,contrast:.3},Hi=e=>(e==null?void 0:e.brightness)===In.brightness&&e.contrast===In.contrast,Ie=[We("bayer-1bit","1-bit Bayer","Black and white in a crisp ordered pattern.",{mode:"bayer4",grid:320},{kind:"preset",name:"mono"}),We("blue-mono","Blue noise","Black and white grain with no visible pattern.",{mode:"blue-noise",grid:480},{kind:"preset",name:"mono"}),We("newsprint","Newsprint dots","Ink dots on paper, like a newspaper photo.",{mode:"halftone",grid:640,cell:6,angle:45},{kind:"preset",name:"ink-paper"}),We("atkinson","Atkinson","The soft organic dither of early desktop computers.",{mode:"atkinson",grid:320},{kind:"preset",name:"mono"}),We("dusk","Dusk, 8 colours","Purple to gold in eight colours.",{mode:"bayer8",grid:320},{kind:"preset",name:"dusk8"}),We("moss","Moss handheld","Four greens, like an old handheld console.",{mode:"bayer4",grid:240},{kind:"preset",name:"moss4"}),We("auto","Own colours","Eight colours picked from the picture itself.",{mode:"blue-noise",grid:400},{kind:"auto",count:8}),We("cinematic","Cinematic image","Fine grain and sixteen of the picture's own colours. Best general starting point.",{mode:"blue-noise",grid:720,strength:.85},{kind:"auto",count:16}),We("neon","Neon glow","Bright luminous edges on a dark background.",{mode:"bayer8",grid:480},{kind:"custom",colors:["#05030f","#2b0a57","#ff2bd6","#19e3ff","#f7ff8a"]},{effect:"neon edges"}),We("print-colour","Printed dots","A graphic print made from visible ink-like dots, in colour.",{mode:"halftone",grid:720,cell:7,angle:30},{kind:"auto",count:6}),We("text","Text mosaic","The picture rebuilt from characters.",{mode:"none",grid:zi*12},{kind:"custom",colors:["#020403","#0c4a29","#169a55","#2bff88","#d2ffe6"]},{effect:"text mosaic",tone:In})];function mn(e){var t;const n=JSON.stringify(e);return((t=Ie.find(o=>JSON.stringify(o.apply(e))===n))==null?void 0:t.id)??""}const Wi={name:"Koi pond",params:[{label:"Fish",min:1,max:7,value:5},{label:"Swim speed",min:.2,max:2,value:1},{label:"Lily pads",min:0,max:5,value:4},{label:"Light on the water",min:0,max:1,value:.6}],glsl:`
float fbm(vec2 p) {
  float a = 0.5, v = 0.0;
  for (int i = 0; i < 4; i++) { v += a * noise21(p); p = p * 2.03 + vec2(17.0, 9.0); a *= 0.5; }
  return v;
}

// Where fish i is at time t: a wide loop with a wobble, each its own size and pace.
vec2 fishAt(float i, float t) {
  float h = hash11(i * 7.31 + 1.0), g = hash11(i * 3.17 + 5.0);
  float a = t * (0.10 + 0.07 * h) * (g > 0.5 ? 1.0 : -1.0) + h * 6.283;
  vec2 r = vec2(0.40 + 0.26 * g, 0.19 + 0.13 * h);
  return vec2(cos(a) * r.x + 0.12 * sin(a * 2.3 + h * 9.0), sin(a) * r.y + 0.07 * cos(a * 1.7 + g * 5.0))
    + vec2(0.16 * (h - 0.5), 0.08 * (g - 0.5));
}

// Fish i in its own space: l.x runs tail (-1) to nose (+1), l.y across. Returns body distance; fin is 0..1 cover of the fins.
float fishShape(vec2 p, float i, float t, out vec2 l, out float fin) {
  vec2 c = fishAt(i, t);
  vec2 dir = normalize(fishAt(i, t + 0.3) - c);
  float size = 0.075 + 0.05 * hash11(i * 1.93 + 2.0);
  vec2 q = p - c;
  l = vec2(dot(q, dir), dot(q, vec2(-dir.y, dir.x))) / size;
  // The swimming wave travels head to tail and grows toward the tail.
  float back = smoothstep(0.7, -1.8, l.x);
  l.y += sin(l.x * 2.6 + t * (3.2 + 1.6 * hash11(i + 4.0)) + i * 2.1) * 0.22 * back * back;
  float x = clamp(l.x, -1.0, 1.0);
  float w = 0.29 * sqrt(max(0.0, 1.0 - x * x)) * mix(0.42, 1.0, smoothstep(-1.0, 0.25, x)) + 0.035;
  float body = length(vec2(l.x - x, max(abs(l.y) - w, 0.0))) + min(abs(l.y) - w, 0.0);
  // Forked tail.
  float u = clamp((-0.92 - l.x) / 0.85, 0.0, 1.0);
  float tail = step(l.x, -0.92) * step(-1.77, l.x)
    * smoothstep(0.02, -0.02, abs(l.y) - (0.07 + 0.40 * u))
    * smoothstep(-0.02, 0.03, abs(l.y) - 0.20 * u * u * u);
  // Two side fins that open and close.
  float flap = 0.55 + 0.25 * sin(t * 2.4 + i * 3.0);
  vec2 f = vec2(l.x - 0.28, abs(l.y) - 0.27);
  f = mat2(cos(flap), -sin(flap), sin(flap), cos(flap)) * f;
  float side = smoothstep(0.02, -0.02, length(f / vec2(0.34, 0.13)) - 1.0);
  fin = max(tail, side * step(0.0, f.y + 0.1));
  return body * size;
}

vec4 scene(vec2 uv) {
  float aspect = uResolution.x / uResolution.y;
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0);
  float px = 1.5 / uResolution.y;
  float t = uTime * uP1;

  // The pond floor: deep green-blue, mottled, darker at the edges.
  float mott = fbm(p * 3.0 + 4.0);
  vec3 col = mix(vec3(0.015, 0.085, 0.10), vec3(0.05, 0.25, 0.26), mott);
  col *= 1.0 - 0.55 * dot(p, p);
  // Pebbles.
  vec2 cell = floor(p * 26.0), inCell = fract(p * 26.0) - 0.5;
  float peb = smoothstep(0.38, 0.2, length(inCell + (vec2(hash21(cell), hash21(cell + 9.0)) - 0.5) * 0.5));
  col += peb * 0.035 * hash21(cell + 3.0);

  // Shadows first, so every fish casts onto the floor and not onto another fish.
  float shade = 0.0;
  for (int i = 0; i < 7; i++) {
    if (float(i) < uP0) {
      vec2 l; float fin;
      float d = fishShape(p - vec2(0.018, 0.026), float(i), t, l, fin);
      shade = max(shade, max(smoothstep(0.02, -0.01, d), fin * 0.6));
    }
  }
  col *= 1.0 - 0.5 * shade;

  for (int i = 0; i < 7; i++) {
    if (float(i) < uP0) {
      float fi = float(i);
      vec2 l; float fin;
      float d = fishShape(p, fi, t, l, fin);
      float kind = hash11(fi * 5.7 + 3.0);
      vec3 white = vec3(0.96, 0.93, 0.86), orange = vec3(0.95, 0.36, 0.08), ink = vec3(0.06, 0.05, 0.07);
      // Patches of colour that belong to the fish, so they bend with it.
      float blot = noise21(l * vec2(1.7, 2.6) + fi * 13.0);
      vec3 skin = mix(white, orange, smoothstep(0.42, 0.52, blot + (kind - 0.5) * 0.5));
      if (kind > 0.6) skin = mix(skin, ink, smoothstep(0.66, 0.72, noise21(l * vec2(2.4, 3.1) + fi * 31.0)));
      if (kind < 0.18) skin = mix(vec3(0.98, 0.72, 0.12), vec3(1.0, 0.9, 0.55), blot);
      // Rounded back: lighter along the spine, darker at the sides, and a row of scales.
      float across = abs(l.y) / 0.3;
      skin *= 1.08 - 0.45 * across * across;
      skin *= 0.93 + 0.07 * sin(l.x * 26.0) * sin(l.y * 30.0 + l.x * 13.0);
      // Eyes.
      skin = mix(skin, ink, smoothstep(0.05, 0.03, length(vec2(l.x - 0.70, abs(l.y) - 0.14))));
      vec3 finCol = mix(skin, white, 0.55) * (0.8 + 0.2 * sin(l.y * 60.0));
      col = mix(col, finCol, fin * 0.62);
      col = mix(col, skin, smoothstep(px, -px, d));
    }
  }

  // Light through the water: bright threads that slide and never repeat.
  float c1 = fbm(p * 2.6 + vec2(t * 0.05, -t * 0.03));
  float c2 = fbm(p * 2.6 + vec2(-t * 0.04, t * 0.045) + 7.0);
  float caustic = pow(1.0 - abs(c1 - c2) * 2.2, 9.0);
  col += vec3(0.55, 0.85, 0.75) * caustic * 0.45 * uP3 * (0.7 + 0.5 * uEnergy);

  // Rings spreading from where something touched the surface.
  for (int k = 0; k < 3; k++) {
    float fk = float(k);
    float beat = t * 0.11 + fk * 0.37;
    float age = fract(beat), n = floor(beat);
    vec2 c = (vec2(hash11(n * 3.1 + fk), hash11(n * 5.3 + fk + 8.0)) - 0.5) * vec2(aspect * 0.8, 0.8);
    float ring = abs(length(p - c) - age * 0.30);
    col += vec3(0.6, 0.9, 0.85) * smoothstep(0.012, 0.0, ring) * (1.0 - age) * (1.0 - age) * 0.5;
  }

  // Lily pads float above everything, each turning slowly, each with its shadow below.
  for (int k = 0; k < 5; k++) {
    if (float(k) < uP2) {
      float fk = float(k);
      vec2 c = (vec2(hash11(fk * 9.1 + 2.0), hash11(fk * 4.3 + 6.0)) - 0.5) * vec2(aspect * 0.86, 0.82);
      c += 0.02 * vec2(sin(t * 0.13 + fk * 2.0), cos(t * 0.11 + fk * 3.0));
      float r = 0.07 + 0.05 * hash11(fk * 2.7 + 1.0);
      vec2 q = p - c;
      float ang = atan(q.y, q.x) + fk * 2.4 + 0.05 * sin(t * 0.2 + fk);
      float notch = smoothstep(0.10, 0.16, abs(ang - 6.283 * floor(ang / 6.283 + 0.5)));
      float rr = length(q);
      float sh = smoothstep(r + 0.02, r - 0.02, length(q - vec2(0.02, 0.03)));
      col *= 1.0 - 0.45 * sh * (1.0 - smoothstep(r - px, r + px, rr) * 0.0);
      float pad = smoothstep(r + px, r - px, rr) * notch;
      vec3 green = mix(vec3(0.10, 0.36, 0.16), vec3(0.32, 0.62, 0.24), rr / r);
      green *= 0.86 + 0.14 * abs(sin(ang * 9.0));
      green *= 0.9 + 0.25 * smoothstep(r * 0.9, r, rr);
      col = mix(col, green, pad);
      // One pad carries a flower.
      if (k == 1) {
        float fa = atan(q.y, q.x) + t * 0.03;
        float petals = 0.034 * (0.55 + 0.45 * abs(cos(fa * 4.0)));
        float inner = 0.02 * (0.55 + 0.45 * abs(cos(fa * 4.0 + 0.8)));
        col = mix(col, vec3(0.98, 0.72, 0.82), smoothstep(petals + px, petals - px, rr));
        col = mix(col, vec3(1.0, 0.93, 0.95), smoothstep(inner + px, inner - px, rr));
        col = mix(col, vec3(1.0, 0.8, 0.2), smoothstep(0.008 + px, 0.008 - px, rr));
      }
    }
  }

  return vec4(clamp(col, 0.0, 1.0), 1.0);
}
`.trim()},_i={name:"Night garden",params:[{label:"Flowers",min:1,max:5,value:4},{label:"Size",min:.6,max:1.4,value:1},{label:"Bloom speed",min:.2,max:3,value:1},{label:"Pollen",min:0,max:1,value:.6}],glsl:`
float fbm(vec2 p) {
  float a = 0.5, v = 0.0;
  for (int i = 0; i < 4; i++) { v += a * noise21(p); p = p * 2.03 + vec2(17.0, 9.0); a *= 0.5; }
  return v;
}

// One ring of petals. open 0 is a tight bud, 1 is fully spread.
void ring(inout vec3 col, vec2 q, float n, float len, float rot, float open, vec3 base, vec3 tip, float px) {
  float r = length(q), a = atan(q.y, q.x) + rot;
  float s = 6.2832 / n;
  float w = (a - s * floor(a / s + 0.5)) / (s * 0.5);
  float edge = len * pow(max(0.0, 1.0 - w * w), mix(2.2, 0.42, open)) * mix(0.42, 1.0, open);
  float d = r - edge;
  float m = smoothstep(px, -px, d);
  vec3 c = mix(base, tip, smoothstep(0.0, len, r));
  c *= 0.78 + 0.22 * cos(w * 1.5708);
  c *= 0.93 + 0.07 * cos(w * 14.0);
  c += 0.12 * smoothstep(-0.03, 0.0, d);
  col *= 1.0 - 0.42 * smoothstep(0.05, 0.0, d) * (1.0 - m);
  col = mix(col, c, m);
}

void flowerAt(inout vec3 col, vec2 p, vec2 c, float size, float seed, float t, float px) {
  vec2 q = (p - c) / size;
  float ppx = px / size;
  float cyc = fract(t / 46.0 + seed);
  float b = smoothstep(0.0, 0.42, cyc) * (1.0 - smoothstep(0.72, 1.0, cyc));
  float sway = 0.06 * sin(t * 0.3 + seed * 20.0);
  float kind = hash11(seed * 31.0);
  ring(col, q, 5.0, 1.3, seed * 9.0 + sway * 0.5, 0.8, vec3(0.03, 0.17, 0.09), vec3(0.14, 0.44, 0.17), ppx);
  vec3 deep = mix(vec3(0.55, 0.05, 0.25), vec3(0.78, 0.26, 0.04), kind);
  vec3 lite = mix(vec3(1.0, 0.60, 0.74), vec3(1.0, 0.84, 0.42), kind);
  ring(col, q, 8.0, 1.0, sway, smoothstep(0.0, 0.7, b), deep, lite, ppx);
  ring(col, q, 8.0, 0.74, sway + 0.3927, smoothstep(0.15, 0.85, b), deep * 1.15, lite, ppx);
  ring(col, q, 6.0, 0.48, sway + 0.2, smoothstep(0.3, 1.0, b), mix(deep, lite, 0.35), vec3(1.0, 0.94, 0.86), ppx);
  float r = length(q);
  float heart = 0.17 * (0.4 + 0.6 * smoothstep(0.2, 1.0, b));
  vec3 hc = mix(vec3(1.0, 0.78, 0.15), vec3(0.5, 0.24, 0.02), smoothstep(0.0, heart, r));
  hc *= 0.78 + 0.34 * hash21(floor(q * 46.0));
  col = mix(col, hc, smoothstep(ppx, -ppx, r - heart) * smoothstep(0.08, 0.45, b));
}

vec4 scene(vec2 uv) {
  float aspect = uResolution.x / uResolution.y;
  vec2 p = vec2((uv.x - 0.5) * aspect, 0.5 - uv.y);
  float px = 1.5 / uResolution.y;
  float t = uTime * uP2;

  // Dark garden floor with soft out-of-focus leaves.
  float g = fbm(p * 2.2 + 3.0);
  vec3 col = mix(vec3(0.01, 0.03, 0.05), vec3(0.03, 0.13, 0.11), g);
  col += vec3(0.02, 0.09, 0.05) * smoothstep(0.55, 0.75, fbm(p * 5.0 - 8.0));
  col *= 1.0 - 0.5 * dot(p, p);

  // Smaller flowers stand around the large one in the middle, each on its own clock.
  for (int i = 0; i < 4; i++) {
    if (float(i) + 1.0 < uP0) {
      float fi = float(i) + 1.0;
      float ang = fi * 1.62 + 0.5;
      vec2 c = vec2(cos(ang) * aspect * 0.33, sin(ang) * 0.27);
      flowerAt(col, p, c, (0.13 + 0.06 * hash11(fi * 2.3)) * uP1, hash11(fi * 4.1 + 0.7), t, px);
    }
  }
  flowerAt(col, p, vec2(0.0, -0.01), 0.30 * uP1, 0.12, t, px);

  // Pollen: slow bright motes, each on its own path.
  for (int k = 0; k < 14; k++) {
    float fk = float(k);
    float h = hash11(fk * 5.3 + 1.0), h2 = hash11(fk * 9.7 + 4.0);
    float life = fract(uTime * (0.012 + 0.014 * h) + h2);
    vec2 c = vec2((h - 0.5) * aspect + 0.06 * sin(uTime * 0.21 + fk * 2.0), life * 1.2 - 0.6 + 0.03 * sin(uTime * 0.33 + fk));
    float twinkle = 0.6 + 0.4 * sin(uTime * (0.8 + h) + fk * 4.0);
    float fade = smoothstep(0.0, 0.1, life) * smoothstep(1.0, 0.9, life);
    col += vec3(1.0, 0.9, 0.55) * uP3 * fade * twinkle * (smoothstep(0.006, 0.0, length(p - c)) + 0.25 * smoothstep(0.03, 0.0, length(p - c)));
  }
  return vec4(clamp(col, 0.0, 1.0), 1.0);
}
`.trim()},Vi={name:"Deep drift",params:[{label:"Jellyfish",min:1,max:7,value:6},{label:"Pace",min:.2,max:2,value:1},{label:"Glow",min:0,max:1,value:.7},{label:"Light from above",min:0,max:1,value:.6}],glsl:`
float fbm(vec2 p) {
  float a = 0.5, v = 0.0;
  for (int i = 0; i < 4; i++) { v += a * noise21(p); p = p * 2.03 + vec2(17.0, 9.0); a *= 0.5; }
  return v;
}

vec4 scene(vec2 uv) {
  float aspect = uResolution.x / uResolution.y;
  vec2 p = vec2((uv.x - 0.5) * aspect, 0.5 - uv.y);
  float px = 1.5 / uResolution.y;
  float t = uTime * uP1;

  vec3 col = mix(vec3(0.0, 0.012, 0.045), vec3(0.02, 0.15, 0.30), smoothstep(-0.55, 0.65, p.y));
  float shaft = fbm(vec2(p.x * 5.0 + p.y * 1.6 + uTime * 0.025, p.y * 0.4 + uTime * 0.04));
  col += vec3(0.04, 0.16, 0.22) * shaft * shaft * smoothstep(-0.4, 0.5, p.y) * uP3;

  for (int i = 0; i < 7; i++) {
    if (float(i) < uP0) {
      float fi = float(i);
      float h = hash11(fi * 3.7 + 1.0), g = hash11(fi * 8.3 + 2.0);
      float depth = (fi + 1.0) / 7.0;
      float size = mix(0.045, 0.15, depth * depth);
      float beat = t * (0.9 + 0.5 * g) + h * 6.283;
      float pulse = sin(beat);
      // From just under the picture to where the last of the tentacles has left the top.
      float span = 1.0 + size * 6.0;
      float y = mod(g * span + t * (0.014 + 0.014 * h), span) - 0.5 - size * 1.2 + 0.012 * sin(beat - 1.2);
      float x = (h - 0.5) * aspect * 0.9 + 0.05 * sin(t * 0.1 + fi * 2.0);
      vec2 q = (p - vec2(x, y)) / size;
      float ppx = px / size;
      float wdt = 1.0 - 0.18 * pulse, hgt = 0.78 + 0.14 * pulse;
      vec2 e = q / vec2(wdt, hgt);
      float bell = length(e) - 1.0;
      float under = q.y + 0.12 + 0.07 * cos(q.x / wdt * 9.42);
      float d = max(bell, -under);
      vec3 tint = mix(vec3(0.25, 0.78, 1.0), vec3(0.98, 0.45, 0.88), g);
      float bright = mix(0.3, 1.0, depth);
      float m = smoothstep(ppx, -ppx, d);
      float rim = smoothstep(-0.30, 0.0, bell);
      float ribs = 0.5 + 0.5 * cos(atan(e.x, e.y + 0.35) * 10.0);
      vec3 jc = tint * (0.22 + 0.78 * rim + 0.25 * ribs * (1.0 - rim));
      col += tint * 0.16 * uP2 * bright * exp(-max(d, 0.0) * 3.0);
      col = mix(col, col * 0.45 + jc * bright, m * 0.92);
      col += vec3(1.0, 0.95, 0.9) * bright * 0.55 * m * smoothstep(0.42, 0.0, length(q - vec2(0.0, 0.22)));

      for (int k = 0; k < 6; k++) {
        float fk = float(k);
        float len = 2.4 + 1.8 * hash11(fi * 5.0 + fk);
        float yy = -q.y - 0.10;
        float xk = (fk - 2.5) / 2.5 * 0.72 * wdt * (1.0 - 0.2 * clamp(yy / len, 0.0, 1.0));
        float wave = sin(yy * 2.6 - beat + fk * 1.3) * 0.11 * yy + sin(yy * 6.5 - beat * 2.0 + fk) * 0.03 * yy;
        float dx = abs(q.x - xk - wave);
        float tm = smoothstep(0.05 + ppx, 0.012, dx) * smoothstep(0.0, 0.12, yy) * clamp(1.0 - yy / len, 0.0, 1.0);
        col += tint * bright * 0.5 * tm;
      }
    }
  }

  // Marine snow drifting down, nearer flakes larger and faster.
  for (int k = 0; k < 16; k++) {
    float fk = float(k);
    float h = hash11(fk * 6.1 + 3.0), h2 = hash11(fk * 2.9 + 7.0);
    vec2 c = vec2((h - 0.5) * aspect * 1.1 + 0.02 * sin(uTime * 0.3 + fk), 0.6 - fract(uTime * (0.01 + 0.02 * h2) + h) * 1.2);
    col += vec3(0.6, 0.8, 0.9) * (0.25 + 0.5 * h2) * smoothstep(0.003 + 0.004 * h2, 0.0, length(p - c));
  }
  return vec4(clamp(col, 0.0, 1.0), 1.0);
}
`.trim()},Xi={name:"Rain over the city",params:[{label:"Rain",min:0,max:1,value:.7},{label:"Rain speed",min:.3,max:2,value:1},{label:"Lit windows",min:0,max:1,value:.55},{label:"Haze",min:0,max:1,value:.5}],glsl:`
const float HORIZON = -0.16;

// One row of buildings. Returns 1 inside a building; lit gets its window light.
float buildings(vec2 q, float scale, float seed, float tall, float t, out vec3 lit) {
  float x = q.x * scale;
  float id = floor(x) + seed;
  float fx = fract(x);
  float h = (0.10 + 0.9 * hash11(id * 1.7) * hash11(id * 0.31 + 3.0)) * tall;
  float y = q.y - HORIZON;
  float inside = step(y, h) * step(0.06, fx) * step(fx, 0.94 - 0.2 * hash11(id * 5.1));
  // An aerial on some roofs.
  inside = max(inside, step(y, h + 0.05 * step(0.7, hash11(id * 9.3))) * step(abs(fx - 0.5), 0.02) * step(h, y));
  vec2 w = vec2(fx * (5.0 + floor(hash11(id * 2.9) * 4.0)), y * scale * 5.5);
  vec2 wc = floor(w), wf = fract(w);
  float pane = step(0.22, wf.x) * step(wf.x, 0.78) * step(0.25, wf.y) * step(wf.y, 0.75);
  float r = hash21(wc + id * 13.0);
  // Each window keeps its own hours: it fades on and off over minutes, never blinking.
  float on = smoothstep(0.0, 0.12, sin(t * (0.02 + 0.05 * r) + r * 40.0) + (uP2 * 2.0 - 1.0) + (r - 0.5));
  vec3 warm = mix(vec3(1.0, 0.72, 0.32), vec3(0.45, 0.85, 1.0), step(0.82, hash21(wc.yx + id)));
  lit = warm * pane * on * step(y, h - 0.012) * step(0.012, y);
  return inside;
}

vec3 world(vec2 q, float t) {
  float up = q.y - HORIZON;
  vec3 col = mix(vec3(0.10, 0.07, 0.17), vec3(0.01, 0.015, 0.05), smoothstep(0.0, 0.6, up));
  col += vec3(0.42, 0.18, 0.30) * uP3 * exp(-up * 7.0);
  vec2 moon = vec2(0.42, 0.30);
  float md = length(q - moon);
  col += vec3(0.9, 0.92, 1.0) * smoothstep(0.045, 0.04, md) * (0.75 + 0.25 * noise21(q * 40.0));
  col += vec3(0.25, 0.3, 0.45) * exp(-md * 7.0) * (0.4 + 0.6 * uP3);
  vec3 lit;
  float far = buildings(q, 9.0, 40.0, 0.30, t, lit);
  col = mix(col, vec3(0.05, 0.05, 0.11) + lit * 0.45, far);
  float mid = buildings(q + vec2(0.37, 0.0), 6.0, 11.0, 0.46, t, lit);
  col = mix(col, vec3(0.025, 0.028, 0.065) + lit * 0.8, mid);
  float near = buildings(q + vec2(0.11, 0.0), 3.4, 77.0, 0.62, t, lit);
  col = mix(col, vec3(0.008, 0.01, 0.028) + lit, near);
  return col;
}

vec4 scene(vec2 uv) {
  float aspect = uResolution.x / uResolution.y;
  vec2 p = vec2((uv.x - 0.5) * aspect, 0.5 - uv.y);
  float t = uTime;
  float below = step(p.y, HORIZON);
  float depth = HORIZON - p.y;
  // The street mirrors the city, pulled downward and broken up by the wet surface.
  vec2 q = p;
  if (below > 0.5) {
    float wob = (noise21(vec2(p.x * 30.0, depth * 90.0 - t * 0.8)) - 0.5) * 0.02 * (1.0 + depth * 8.0);
    q = vec2(p.x + wob, HORIZON + depth * 1.9 + abs(wob) * 2.0);
  }
  vec3 col = world(q, t);
  if (below > 0.5) {
    col = col * mix(0.75, 0.25, smoothstep(0.0, 0.34, depth)) + vec3(0.012, 0.014, 0.03);
    // Rings where drops land.
    vec2 gp = vec2(p.x, depth * 3.2) * 11.0;
    vec2 gc = floor(gp);
    float r0 = hash21(gc);
    float age = fract(t * (0.5 + 0.5 * r0) * uP1 + r0 * 7.0);
    float ring = abs(length((fract(gp) - 0.5) * vec2(1.0, 2.2)) - age * 0.45);
    col += vec3(0.35, 0.42, 0.6) * smoothstep(0.03, 0.0, ring) * (1.0 - age) * (1.0 - age) * step(r0, uP0) * 0.3;
  }
  // Three sheets of rain, the nearest longest and fastest.
  for (int l = 0; l < 3; l++) {
    float fl = float(l);
    float scale = 26.0 + fl * 22.0;
    vec2 g = vec2(p.x + p.y * 0.14, p.y);
    float cx = floor(g.x * scale);
    float h = hash11(cx * 1.3 + fl * 17.0);
    float fall = fract(g.y * (1.1 + fl * 0.5) + t * (1.3 + h * 0.9) * uP1 * (1.6 - fl * 0.3) + h * 10.0);
    float streak = smoothstep(0.80 - 0.1 * fl, 1.0, fall) * smoothstep(0.16, 0.0, abs(fract(g.x * scale) - 0.5)) * step(h, uP0);
    col += vec3(0.55, 0.65, 0.85) * streak * (0.34 - 0.08 * fl);
  }
  return vec4(clamp(col, 0.0, 1.0), 1.0);
}
`.trim()},Yi={name:"Aurora lake",params:[{label:"Brightness",min:.2,max:1.5,value:1},{label:"Drift",min:.2,max:3,value:1},{label:"Stars",min:0,max:1,value:.7},{label:"Ripples",min:0,max:1,value:.5}],glsl:`
float fbm(vec2 p) {
  float a = 0.5, v = 0.0;
  for (int i = 0; i < 4; i++) { v += a * noise21(p); p = p * 2.03 + vec2(17.0, 9.0); a *= 0.5; }
  return v;
}

const float SHORE = -0.24;

vec3 world(vec2 q, float t) {
  float up = q.y - SHORE;
  vec3 col = mix(vec3(0.04, 0.09, 0.15), vec3(0.008, 0.015, 0.05), smoothstep(0.0, 0.6, up));
  // Stars, each twinkling at its own rate.
  vec2 sc = floor(q * 64.0);
  float sh = hash21(sc);
  float star = step(0.975, sh) * smoothstep(0.32, 0.0, length(fract(q * 64.0) - 0.5));
  col += vec3(0.9, 0.95, 1.0) * star * uP2 * (0.55 + 0.45 * sin(t * (0.8 + sh * 3.0) + sh * 60.0));
  // Curtains: a sharp lower hem, long rays fading upward, folds that travel sideways.
  for (int i = 0; i < 3; i++) {
    float fi = float(i);
    float hem = 0.20 + 0.10 * fi + 0.09 * sin(q.x * 1.4 + t * 0.07 * uP1 + fi * 2.0)
      + 0.10 * (noise21(vec2(q.x * 2.2 + fi * 7.0, t * 0.05 * uP1 + fi)) - 0.5);
    float dy = up - hem;
    float body = smoothstep(-0.008, 0.008, dy) * exp(-max(dy, 0.0) * (9.0 - 1.5 * fi));
    float rays = smoothstep(0.2, 0.9, noise21(vec2(q.x * 46.0 + fi * 13.0 + t * 0.18 * uP1, fi * 3.0)));
    rays = 0.25 + 0.75 * rays * (0.4 + 0.6 * noise21(vec2(q.x * 5.0 - t * 0.09 * uP1, 3.0 + fi)));
    rays *= smoothstep(0.15, 0.6, noise21(vec2(q.x * 1.7 + fi * 5.0 + t * 0.03 * uP1, 8.0)));
    vec3 ac = mix(vec3(0.15, 1.0, 0.55), vec3(0.55, 0.25, 0.95), smoothstep(0.0, 0.32, dy));
    col += ac * body * rays * 1.1 * uP0 * (0.85 + 0.3 * uEnergy);
  }
  // Two ranges of mountains; the far one catches a little of the light on its snow.
  float farTop = 0.05 + 0.34 * abs(fbm(vec2(q.x * 1.9 + 5.0, 0.0)) - 0.42) + 0.05 * fbm(vec2(q.x * 9.0, 2.0));
  float snow = smoothstep(farTop - 0.05, farTop, up) * smoothstep(0.45, 0.6, fbm(q * vec2(9.0, 16.0)));
  col = mix(col, vec3(0.035, 0.06, 0.11) + vec3(0.16, 0.30, 0.30) * snow, step(up, farTop));
  float nearTop = 0.015 + 0.11 * fbm(vec2(q.x * 3.2 + 20.0, 1.0));
  // Pines along the near ridge.
  nearTop += 0.018 * abs(fract(q.x * 38.0) - 0.5) * step(0.4, hash11(floor(q.x * 38.0)));
  col = mix(col, vec3(0.004, 0.008, 0.018), step(up, nearTop));
  return col;
}

vec4 scene(vec2 uv) {
  float aspect = uResolution.x / uResolution.y;
  vec2 p = vec2((uv.x - 0.5) * aspect, 0.5 - uv.y);
  float t = uTime;
  float depth = SHORE - p.y;
  vec2 q = p;
  if (depth > 0.0) {
    float rip = sin(depth * 170.0 / (1.0 + depth * 6.0) - t * 1.3) * 0.004 + (noise21(vec2(p.x * 12.0, depth * 60.0 - t * 0.4)) - 0.5) * 0.012;
    q = vec2(p.x + rip * uP3 * (1.0 + depth * 6.0), SHORE + depth * 1.15);
  }
  vec3 col = world(q, t);
  if (depth > 0.0) {
    col = col * 0.72 + vec3(0.0, 0.012, 0.02);
    col *= 1.0 - 0.28 * uP3 * smoothstep(0.55, 0.9, noise21(vec2(p.x * 5.0, depth * 150.0 - t * 0.5)));
    col *= 1.0 - 0.6 * smoothstep(0.004, 0.0, depth);
  }
  return vec4(clamp(col, 0.0, 1.0), 1.0);
}
`.trim()},Ki={name:"Campfire",params:[{label:"Fire size",min:.6,max:1.5,value:1},{label:"Flicker",min:.3,max:2,value:1},{label:"Sparks",min:0,max:14,value:10},{label:"Stars",min:0,max:1,value:.7}],glsl:`
float fbm(vec2 p) {
  float a = 0.5, v = 0.0;
  for (int i = 0; i < 4; i++) { v += a * noise21(p); p = p * 2.03 + vec2(17.0, 9.0); a *= 0.5; }
  return v;
}

const float GROUND = -0.24;

float capsule(vec2 p, vec2 a, vec2 b, float r) {
  vec2 pa = p - a, ba = b - a;
  return length(pa - ba * clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0)) - r;
}

vec4 scene(vec2 uv) {
  float aspect = uResolution.x / uResolution.y;
  vec2 p = vec2((uv.x - 0.5) * aspect, 0.5 - uv.y);
  float px = 1.5 / uResolution.y;
  float t = uTime * uP1;
  float flick = 0.8 + 0.2 * noise21(vec2(t * 2.3, 4.0)) + 0.1 * (noise21(vec2(t * 6.0, 9.0)) - 0.5);
  vec2 base = vec2(0.0, GROUND + 0.02);
  float fireDist = length((p - base - vec2(0.0, 0.08)) * vec2(1.0, 1.3));

  // Sky and stars.
  vec3 col = mix(vec3(0.07, 0.10, 0.20), vec3(0.01, 0.02, 0.06), smoothstep(-0.2, 0.5, p.y));
  vec2 sc = floor(p * 60.0);
  float sh = hash21(sc);
  col += vec3(0.9, 0.93, 1.0) * uP3 * step(0.972, sh) * smoothstep(0.33, 0.0, length(fract(p * 60.0) - 0.5)) * (0.6 + 0.4 * sin(uTime * (0.7 + sh * 2.0) + sh * 50.0));

  // Pines in tiers, lit on the side that faces the fire.
  float tx = p.x * 4.2 + 0.3;
  float id = floor(tx);
  float fx = fract(tx) - 0.5;
  float top = GROUND + 0.30 + 0.30 * hash11(id * 3.1);
  float fromTop = top - p.y;
  float tier = fract(fromTop * 11.0);
  float tree = step(0.0, fromTop) * step(abs(fx), fromTop * (0.55 + 0.45 * tier) * 0.9 + 0.012) * step(0.18, abs(p.x));
  vec3 pine = vec3(0.006, 0.014, 0.02) + vec3(0.30, 0.11, 0.03) * flick * exp(-fireDist * 3.0) * (0.4 + 0.6 * tier);
  col = mix(col, pine, tree * step(GROUND, p.y));

  // Ground, warm where the fire reaches.
  if (p.y < GROUND) {
    float gd = length((p - base) * vec2(1.0, 3.2));
    col = vec3(0.012, 0.014, 0.02) + vec3(0.55, 0.20, 0.05) * flick * exp(-gd * 3.4) * (0.75 + 0.25 * noise21(p * vec2(40.0, 90.0)));
  }
  col += vec3(1.0, 0.42, 0.10) * 0.22 * flick * exp(-fireDist * 4.2) * uP0;

  // Logs.
  float logs = min(capsule(p, base + vec2(-0.12, -0.012), base + vec2(0.10, 0.03), 0.02), capsule(p, base + vec2(0.12, -0.012), base + vec2(-0.09, 0.035), 0.02));
  vec3 wood = vec3(0.06, 0.03, 0.02) + vec3(0.9, 0.28, 0.04) * smoothstep(0.012, -0.012, logs + 0.012 * noise21(p * 60.0 + t)) * 0.7 * flick;
  col = mix(col, wood, smoothstep(px, -px, logs));

  // Flames: a tapering column pushed about by rising noise, torn at the top.
  vec2 f = p - base;
  float y = f.y / (0.36 * uP0);
  float n = fbm(vec2(f.x * 7.0, f.y * 5.0 - t * 1.5));
  float n2 = noise21(vec2(f.x * 15.0 + 5.0, f.y * 10.0 - t * 2.6));
  float yc = clamp(y, 0.0, 1.2);
  float lean = (n - 0.5) * 0.22 * yc + 0.025 * sin(t * 0.7) * yc;
  // A teardrop: widest a third of the way up, closing to a point. Noise eats into it more the higher it goes, which makes the tongues.
  float wide = 0.19 * uP0 * sqrt(yc + 0.03) * (1.0 - 0.8 * yc);
  float heat = 1.0 - abs(f.x + lean) / max(wide, 0.002);
  heat -= (0.35 + 1.5 * yc) * (0.62 - n) + (n2 - 0.5) * 0.5 * yc;
  heat = clamp(heat * 1.25, 0.0, 1.0) * step(0.0, y) * step(y, 1.2);
  vec3 fc = vec3(0.95, 0.22, 0.03) * smoothstep(0.0, 0.3, heat) + vec3(0.05, 0.50, 0.05) * smoothstep(0.22, 0.6, heat) + vec3(0.0, 0.26, 0.55) * smoothstep(0.6, 1.0, heat);
  col = mix(col, fc, smoothstep(0.0, 0.14, heat));

  // Sparks: each climbs on its own wandering path and dies out.
  for (int i = 0; i < 14; i++) {
    if (float(i) < uP2) {
      float fi = float(i);
      float h = hash11(fi * 4.7 + 1.0), h2 = hash11(fi * 7.9 + 3.0);
      float life = fract(t * (0.10 + 0.10 * h) + h2);
      vec2 c = base + vec2((h - 0.5) * 0.10 + 0.07 * sin(life * 8.0 + h * 20.0) * life, 0.08 + life * (0.5 + 0.3 * h2));
      float d = length(p - c);
      col += vec3(1.0, 0.6, 0.2) * (1.0 - life) * (smoothstep(0.005, 0.0, d) + 0.3 * smoothstep(0.02, 0.0, d));
    }
  }
  return vec4(clamp(col, 0.0, 1.0), 1.0);
}
`.trim()},Ji={name:"Sunset swell",params:[{label:"Swell",min:.2,max:2,value:1},{label:"Birds",min:0,max:5,value:4},{label:"Cloud",min:0,max:1,value:.6},{label:"Sun size",min:.6,max:1.4,value:1}],glsl:`
float fbm(vec2 p) {
  float a = 0.5, v = 0.0;
  for (int i = 0; i < 4; i++) { v += a * noise21(p); p = p * 2.03 + vec2(17.0, 9.0); a *= 0.5; }
  return v;
}

const float SEA = -0.06;

vec4 scene(vec2 uv) {
  float aspect = uResolution.x / uResolution.y;
  vec2 p = vec2((uv.x - 0.5) * aspect, 0.5 - uv.y);
  float px = 1.5 / uResolution.y;
  float t = uTime;
  float up = p.y - SEA;

  vec3 col = mix(vec3(1.0, 0.55, 0.25), vec3(0.85, 0.22, 0.45), smoothstep(0.0, 0.22, up));
  col = mix(col, vec3(0.16, 0.07, 0.34), smoothstep(0.15, 0.56, up));

  // The sun: bands slide down its lower half and widen as they go.
  vec2 sun = vec2(0.0, SEA + 0.13);
  float r = 0.21 * uP3;
  float sd = length(p - sun);
  float low = clamp((sun.y - p.y) / r, 0.0, 1.0);
  float bands = smoothstep(0.0, 0.08, fract((p.y - sun.y) * 11.0 / uP3 + t * 0.05) - 0.18 - 0.5 * low);
  float disc = smoothstep(px, -px, sd - r) * mix(1.0, bands, step(p.y, sun.y));
  vec3 sunCol = mix(vec3(1.0, 0.30, 0.45), vec3(1.0, 0.93, 0.45), smoothstep(-r, r, p.y - sun.y));
  col += vec3(1.0, 0.5, 0.3) * 0.35 * exp(-max(sd - r, 0.0) * 6.0);
  col = mix(col, sunCol, disc);

  // Long thin clouds crossing in front.
  float cl = fbm(vec2(p.x * 1.4 + t * 0.012, p.y * 11.0 + 2.0));
  float cloud = smoothstep(0.56, 0.74, cl) * uP2 * smoothstep(0.02, 0.12, up);
  col = mix(col, mix(vec3(1.0, 0.62, 0.50), vec3(0.42, 0.16, 0.42), smoothstep(0.1, 0.45, up)), cloud * 0.85);

  // Birds: two wings that beat, each bird at its own pace.
  for (int i = 0; i < 5; i++) {
    if (float(i) < uP1) {
      float fi = float(i);
      float h = hash11(fi * 3.3 + 1.0), g = hash11(fi * 6.1 + 2.0);
      float span = aspect + 0.4;
      vec2 c = vec2(mod(h * span + t * (0.018 + 0.014 * g), span) - span * 0.5, SEA + 0.24 + 0.17 * g + 0.012 * sin(t * 0.6 + fi * 2.0));
      float s = 0.016 + 0.014 * g;
      vec2 q = (p - c) / s;
      float flap = sin(t * (3.0 + 1.5 * h) + fi * 2.0);
      float wing = abs(q.y - abs(q.x) * (0.25 + 0.55 * flap) + q.x * q.x * 0.35);
      col = mix(col, vec3(0.08, 0.03, 0.13), smoothstep(0.16, 0.06, wing) * step(abs(q.x), 1.0));
    }
  }

  if (up < 0.0) {
    float d = -up;
    // Rows of swell bunch up toward the horizon.
    float z = 0.06 / (d + 0.012);
    float wv = noise21(vec2(p.x * z * 13.0 + t * 0.25 * uP0, z * 8.0 + t * 0.45 * uP0));
    float crest = noise21(vec2(p.x * z * 5.0 - t * 0.12 * uP0, z * 21.0 + t * 0.5 * uP0));
    vec3 sea = mix(vec3(0.34, 0.12, 0.34), vec3(0.03, 0.02, 0.11), smoothstep(0.0, 0.3, d));
    sea += vec3(0.95, 0.42, 0.34) * 0.16 * smoothstep(0.55, 0.8, wv);
    float path = smoothstep(0.05 + d * 0.75, 0.0, abs(p.x - sun.x)) * uP3;
    sea += vec3(1.0, 0.78, 0.42) * path * smoothstep(0.42, 0.62, mix(wv, crest, 0.5)) * 1.1;
    col = sea;
  }

  // A sail, far out, rising and falling with the swell.
  vec2 boat = vec2(mod(t * 0.004 + 0.3, 1.0) * (aspect + 0.3) - (aspect + 0.3) * 0.5, SEA + 0.004 * sin(t * 0.7));
  vec2 b = (p - boat) / 0.03;
  float sail = step(0.0, b.y) * step(b.y, 1.5) * step(abs(b.x - 0.1), (1.5 - b.y) * 0.35);
  float hull = step(abs(b.y + 0.12), 0.12) * step(abs(b.x), 0.8 + b.y);
  col = mix(col, vec3(0.07, 0.03, 0.12), max(sail, hull));
  return vec4(clamp(col, 0.0, 1.0), 1.0);
}
`.trim()},Qi={name:"Lantern river",params:[{label:"Lanterns",min:1,max:14,value:11},{label:"Rise",min:.2,max:2.5,value:1},{label:"Glow",min:0,max:1,value:.7},{label:"Stars",min:0,max:1,value:.6}],glsl:`
float fbm(vec2 p) {
  float a = 0.5, v = 0.0;
  for (int i = 0; i < 4; i++) { v += a * noise21(p); p = p * 2.03 + vec2(17.0, 9.0); a *= 0.5; }
  return v;
}

const float BANK = -0.20;

vec3 world(vec2 q, float t, float aspect, float px) {
  float up = q.y - BANK;
  vec3 col = mix(vec3(0.05, 0.10, 0.17), vec3(0.01, 0.015, 0.06), smoothstep(0.0, 0.55, up));
  vec2 sc = floor(q * 62.0);
  float sh = hash21(sc);
  col += vec3(0.9, 0.93, 1.0) * uP3 * step(0.978, sh) * smoothstep(0.32, 0.0, length(fract(q * 62.0) - 0.5)) * (0.6 + 0.4 * sin(t * (0.7 + sh * 2.0) + sh * 50.0));
  float hills = 0.03 + 0.10 * fbm(vec2(q.x * 2.0 + 9.0, 0.0));
  col = mix(col, vec3(0.012, 0.022, 0.04), step(up, hills));
  // A few lit windows in a village on the far bank.
  vec2 vc = floor(vec2(q.x * 46.0, up * 46.0));
  col += vec3(1.0, 0.7, 0.3) * 0.7 * step(0.93, hash21(vc)) * step(up, hills * 0.5) * step(0.004, up);

  for (int i = 0; i < 14; i++) {
    if (float(i) < uP0) {
      float fi = float(i);
      float h = hash11(fi * 3.9 + 1.0), g = hash11(fi * 7.3 + 2.0);
      float depth = (fi + 1.0) / 14.0;
      float size = mix(0.016, 0.062, depth * depth);
      float span = 1.0 + size * 4.0;
      float lift = mod(g * span + t * (0.010 + 0.022 * depth) * uP1, span);
      vec2 c = vec2((h - 0.5) * aspect * 0.95 + 0.035 * sin(t * 0.17 + fi * 3.0) + lift * 0.06 * (g - 0.5), BANK - size + lift);
      vec2 l = (q - c) / size;
      float tilt = 0.10 * sin(t * 0.5 + fi * 2.3);
      l = mat2(cos(tilt), -sin(tilt), sin(tilt), cos(tilt)) * l;
      l.x /= 0.80 + 0.22 * (l.y + 0.8) / 1.6;
      float d = length(max(abs(l) - vec2(0.52, 0.62), 0.0)) - 0.2;
      float flick = 0.86 + 0.14 * noise21(vec2(t * 1.8 + fi * 9.0, fi));
      float near = mix(0.5, 1.0, depth);
      vec3 body = mix(vec3(1.0, 0.92, 0.55), vec3(0.95, 0.33, 0.07), smoothstep(-0.75, 0.8, l.y)) * flick;
      body *= 0.88 + 0.12 * cos(l.x * 9.0);
      body *= 1.0 - 0.35 * smoothstep(0.62, 0.8, abs(l.y));
      col += vec3(1.0, 0.5, 0.15) * 0.24 * uP2 * near * flick * exp(-max(d, 0.0) * 2.0);
      col = mix(col, body * near, smoothstep(px / size, -px / size, d));
    }
  }
  return col;
}

vec4 scene(vec2 uv) {
  float aspect = uResolution.x / uResolution.y;
  vec2 p = vec2((uv.x - 0.5) * aspect, 0.5 - uv.y);
  float px = 1.5 / uResolution.y;
  float t = uTime;
  float depth = BANK - p.y;
  vec2 q = p;
  if (depth > 0.0) {
    float rip = sin(depth * 150.0 / (1.0 + depth * 5.0) - t * 1.6) * 0.005 + (noise21(vec2(p.x * 14.0, depth * 70.0 - t * 0.5)) - 0.5) * 0.016;
    q = vec2(p.x + rip * (1.0 + depth * 7.0), BANK + depth * 1.3);
  }
  vec3 col = world(q, t, aspect, px);
  if (depth > 0.0) {
    col = col * 0.62 + vec3(0.0, 0.01, 0.02);
    col *= 1.0 - 0.3 * smoothstep(0.55, 0.9, noise21(vec2(p.x * 6.0, depth * 140.0 - t * 0.6)));
    col *= 1.0 - 0.6 * smoothstep(0.004, 0.0, depth);
  }
  return vec4(clamp(col, 0.0, 1.0), 1.0);
}
`.trim()},Zi={name:"Balloon festival",prompt:"A hot air balloon festival at sunrise over rolling hills",params:[{label:"Balloons",min:3,max:12,value:9},{label:"Wind",min:0,max:3,value:1},{label:"Sun height",min:0,max:1,value:.5},{label:"Burner glow",min:0,max:1,value:.8}],glsl:`
float fbm(vec2 p) {
  float a = 0.5, v = 0.0;
  for (int i = 0; i < 3; i++) { v += a * noise21(p); p = p * 2.07 + vec2(13.0, 7.0); a *= 0.5; }
  return v;
}
float hillF(float x) { return -0.10 + 0.035 * sin(x * 2.3 + 0.7) + 0.02 * sin(x * 5.1 + 2.0); }
float hillM(float x) { return -0.20 + 0.05 * sin(x * 1.7 + 2.5) + 0.025 * sin(x * 4.3 + 1.0); }
float hillN(float x) { return -0.34 + 0.06 * sin(x * 1.3 + 0.4) + 0.02 * sin(x * 3.7 + 1.0); }
float sdSeg(vec2 p, vec2 a, vec2 b) { vec2 pa = p - a, ba = b - a; float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0); return length(pa - ba * h); }
vec3 hue(float h) {
  if (h < 0.2) return vec3(0.86, 0.18, 0.14);
  if (h < 0.4) return vec3(0.98, 0.74, 0.18);
  if (h < 0.6) return vec3(0.10, 0.52, 0.58);
  if (h < 0.8) return vec3(0.42, 0.20, 0.55);
  return vec3(0.97, 0.93, 0.84);
}
vec3 balloon(vec3 col, vec2 p, float i, float k, float t, vec2 sun, float px) {
  float h1 = hash11(i * 7.13 + 1.3), h2 = hash11(i * 3.71 + 9.1), h3 = hash11(i * 5.37 + 4.7), h4 = hash11(i * 11.9 + 2.2);
  float asp = uResolution.x / uResolution.y;
  float sz = mix(0.03, 0.095, k * 0.5) * (0.8 + 0.4 * h1);
  float spd = (0.012 + 0.03 * k) * (0.7 + 0.6 * h2) * uP1 + 0.003;
  float W = asp + 0.6;
  float j = floor(i / 3.0);
  float x0 = (j + 0.25 + 0.5 * h3 + k * 0.33) / 4.0 * W;
  float x = mod(x0 + t * spd, W) - W * 0.5;
  float ph = t * 0.06 * (0.7 + 0.6 * h1) + h4 * 6.28;
  float y = mix(0.02, 0.26, fract(h2 + j * 0.31)) + 0.07 * sin(ph) + 0.012 * sin(t * (0.2 + 0.2 * h1) + i) + 0.008 * sin(t * 0.37 + h4 * 6.28);
  float rise = cos(ph);
  vec2 c = vec2(x, y);
  vec2 q = (p - c) / sz;
  float ang = 0.05 * sin(t * 0.5 * (0.7 + h4) + h2 * 6.0) + 0.03 * sin(t * 0.31 + i);
  float cs = cos(ang), sn = sin(ang);
  q = vec2(cs * q.x - sn * q.y, sn * q.x + cs * q.y);
  float burst = smoothstep(0.42, 0.68, noise21(vec2(t * 0.55 + i * 3.1, i * 1.7)));
  float fl = uP3 * smoothstep(-0.2, 0.5, rise) * burst * (0.85 + 0.15 * sin(t * 4.0 + i * 3.0) + 0.2 * uEnergy);
  q.x /= 1.0 + 0.025 * sin(t * 0.8 + i * 2.0) + 0.06 * fl;
  float yy = q.y; float w;
  if (yy > 0.0) { w = sqrt(max(0.0, 1.0 - yy * yy)); } else { float s = clamp(-yy / 1.4, 0.0, 1.0); w = mix(1.0, 0.22, s * s * (3.0 - 2.0 * s)); }
  float de = max(max(abs(q.x) - w, -1.4 - yy), yy - 1.0) * 0.85;
  vec2 bq = q - vec2(0.0, -1.78);
  vec2 bd = abs(bq) - vec2(0.17, 0.13);
  float db = length(max(bd, 0.0)) + min(max(bd.x, bd.y), 0.0);
  float dr = min(sdSeg(q, vec2(0.2, -1.38), vec2(0.15, -1.66)), sdSeg(q, vec2(-0.2, -1.38), vec2(-0.15, -1.66)));
  float aa = px / sz;
  vec3 haze = vec3(0.95, 0.72, 0.64);
  float fog = (1.0 - k * 0.5) * 0.45;
  float mr = smoothstep(aa, -aa, dr - 0.04);
  col = mix(col, mix(vec3(0.15, 0.1, 0.08), haze, fog), mr);
  vec3 bc = vec3(0.42, 0.26, 0.13) * (0.6 + 0.6 * smoothstep(-0.13, 0.13, bq.y));
  col = mix(col, mix(bc, haze, fog), smoothstep(aa, -aa, db));
  float u = clamp(q.x / max(w, 0.02), -1.0, 1.0);
  float m = asin(u);
  float g = abs(fract(m * (1.6 + h4 * 0.8)) - 0.5);
  float stripe = smoothstep(0.22, 0.28, g);
  vec3 ec = mix(hue(h1), hue(fract(h1 + 0.37 + h3 * 0.3)), stripe);
  if (h4 > 0.5) {
    float bnd = abs(q.y + 0.45 + 0.08 * sin(m * 12.0)) - 0.1;
    ec = mix(ec, hue(fract(h2 + 0.5)), smoothstep(0.02, -0.02, bnd));
  }
  float nz = sqrt(max(0.0, 1.0 - u * u));
  vec3 n = normalize(vec3(u, q.y * 0.5, nz));
  vec3 L = normalize(vec3(sun.x - c.x, sun.y - c.y + 0.1, 0.7));
  float dif = max(dot(n, L), 0.0);
  ec *= (0.32 + 0.9 * dif) * vec3(1.05, 0.95, 0.85);
  ec += vec3(1.0, 0.7, 0.4) * 0.5 * smoothstep(-0.18, 0.0, de) * max(dot(normalize(n.xy + 1e-4), normalize(L.xy + 1e-4)), 0.0);
  ec += vec3(1.0, 0.5, 0.15) * fl * smoothstep(-0.2, -1.4, q.y) * 0.9;
  ec = mix(ec, haze, fog);
  col = mix(col, ec, smoothstep(aa, -aa, de));
  vec2 fq = q - vec2(0.0, -1.64);
  float fh = 0.06 + 0.5 * fl;
  float df = length(vec2(fq.x * (1.0 + 2.5 * clamp(fq.y / max(fh, 0.01), 0.0, 1.0)), max(abs(fq.y - fh * 0.5) - fh * 0.5, 0.0))) - 0.09;
  vec3 flc = mix(vec3(1.0, 0.5, 0.12), vec3(1.0, 0.96, 0.65), smoothstep(0.08, 0.0, abs(fq.x)));
  col += vec3(1.0, 0.55, 0.2) * fl * 0.45 * exp(-length(fq * vec2(1.6, 1.0)) * 3.5);
  col = mix(col, flc, clamp(fl * 2.0, 0.0, 1.0) * smoothstep(aa, -aa, df));
  return col;
}
vec3 balloonPass(vec3 col, vec2 p, float pass, float t, vec2 sun, float px) {
  for (int i = 0; i < 12; i++) {
    float fi = float(i);
    float k = mod(fi, 3.0);
    if (fi < uP0 && abs(k - pass) < 0.5) { col = balloon(col, p, fi, k, t, sun, px); }
  }
  return col;
}
vec4 scene(vec2 uv) {
  vec2 p = vec2((uv.x - 0.5) * uResolution.x / uResolution.y, 0.5 - uv.y);
  float px = 1.5 / uResolution.y;
  float t = uTime;
  vec2 sun = vec2(0.35, mix(-0.08, 0.12, uP2));
  vec3 top = vec3(0.16, 0.18, 0.40), mid = vec3(0.80, 0.46, 0.50), hor = vec3(1.0, 0.72, 0.42);
  vec3 col = mix(hor, mid, smoothstep(-0.15, 0.15 + 0.1 * uP2, p.y));
  col = mix(col, top, smoothstep(0.1 + 0.1 * uP2, 0.5, p.y));
  float sd = length(p - sun);
  col += vec3(1.0, 0.55, 0.25) * exp(-sd * 9.0) * 0.35;
  col = mix(col, vec3(1.0, 0.98, 0.85), smoothstep(0.05 + px, 0.05 - px, sd));
  float cn = fbm(vec2(p.x * 2.0 - t * 0.02, p.y * 9.0 + 3.0 + t * 0.006));
  float band = smoothstep(0.1, 0.2, p.y) * smoothstep(0.5, 0.32, p.y);
  float cl = smoothstep(0.48, 0.62, cn) * band;
  vec3 cc = mix(vec3(0.92, 0.56, 0.6), vec3(1.0, 0.86, 0.7), exp(-abs(p.x - sun.x) * 2.5));
  col = mix(col, cc, cl * 0.85);
  col = balloonPass(col, p, 0.0, t, sun, px);
  float hf = hillF(p.x);
  vec3 fc = vec3(0.60, 0.42, 0.52) + vec3(0.25, 0.15, 0.05) * exp(-abs(p.x - sun.x) * 3.0);
  col = mix(col, fc, smoothstep(-px, px, hf - p.y));
  col = mix(col, vec3(1.0, 0.8, 0.62), 0.35 * exp(-abs(p.y + 0.15) * 18.0));
  col = balloonPass(col, p, 1.0, t, sun, px);
  float hm = hillM(p.x);
  vec3 mc = vec3(0.32, 0.40, 0.20) * (0.88 + 0.12 * step(0.5, fract((p.x * 1.5 + p.y * 4.0) * 5.0)));
  mc *= clamp(1.0 + 2.0 * (p.y - hm), 0.5, 1.0);
  mc += vec3(0.55, 0.32, 0.1) * smoothstep(0.03, 0.0, hm - p.y) * exp(-abs(p.x - sun.x) * 1.5);
  col = mix(col, mc, smoothstep(-px, px, hm - p.y));
  float mn = fbm(vec2(p.x * 3.0 - t * 0.03, p.y * 14.0 + t * 0.015));
  float mb = exp(-pow((p.y + 0.26) * 22.0, 2.0));
  col = mix(col, vec3(0.92, 0.76, 0.66), mb * smoothstep(0.4, 0.75, mn) * 0.4);
  float hn = hillN(p.x);
  float gn = fbm(vec2(p.x * 6.0, p.y * 16.0) + 5.0);
  vec3 nc = mix(vec3(0.10, 0.14, 0.09), vec3(0.22, 0.27, 0.13), smoothstep(0.35, 0.7, gn));
  nc *= clamp(1.0 + 1.5 * (p.y - hn), 0.6, 1.0);
  nc += vec3(0.45, 0.26, 0.1) * smoothstep(0.03, 0.0, hn - p.y) * exp(-abs(p.x - sun.x) * 1.2);
  float cell = floor(p.x / 0.07);
  float th = hash11(cell * 3.7 + 1.1);
  float cx = (cell + 0.5) * 0.07 + (th - 0.5) * 0.02;
  float tr = 0.022 * (0.7 + 0.6 * th);
  float base = hillN(cx);
  float sway = 0.003 * sin(t * 0.7 + cell);
  float dt = length(p - vec2(cx + sway, base + tr * 1.6)) - tr;
  float dk = max(abs(p.x - cx) - 0.004, max(p.y - (base + tr), base - 0.01 - p.y));
  float tree = step(0.55, th) * max(smoothstep(px, -px, dt), smoothstep(px, -px, dk));
  float ground = max(smoothstep(-px, px, hn - p.y), tree);
  vec3 tc = mix(nc, vec3(0.08, 0.11, 0.07), tree);
  col = mix(col, tc, ground);
  col = balloonPass(col, p, 2.0, t, sun, px);
  col *= 1.0 - 0.25 * dot(p, p);
  return vec4(clamp(col, 0.0, 1.0), 1.0);
}
`.trim()},er={name:"Cat at the window",prompt:"A cat asleep on a windowsill while it rains outside, a city at night beyond the glass",params:[{label:"Rain",min:0,max:1,value:.7},{label:"Breathing speed",min:.2,max:2,value:.9},{label:"City lights",min:0,max:1,value:.55},{label:"Drops on glass",min:0,max:12,value:7}],glsl:`
float smin(float a, float b, float k){ float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0); return mix(b, a, h) - k * h * (1.0 - h); }
float sdBox(vec2 p, vec2 b){ vec2 d = abs(p) - b; return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0); }
float sdCap(vec2 p, vec2 a, vec2 b, float r){ vec2 pa = p - a, ba = b - a; float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0); return length(pa - ba * h) - r; }
float sdTri(vec2 p, vec2 q){ p.x = abs(p.x); vec2 a = p - q * clamp(dot(p, q) / dot(q, q), 0.0, 1.0); vec2 b = p - q * vec2(clamp(p.x / q.x, 0.0, 1.0), 1.0); float s = -sign(q.y); vec2 d = min(vec2(dot(a, a), s * (p.x * q.y - p.y * q.x)), vec2(dot(b, b), s * (p.y - q.y))); return -sqrt(d.x) * sign(d.y); }
mat2 rot(float a){ float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }
const float CS = 1.7;
vec2 catSpace(vec2 p){ return (p - vec2(0.03, -0.24)) / CS + vec2(0.0, -0.24); }
float catD(vec2 p0, float br, float t){
  vec2 p = catSpace(p0);
  float ry = 0.072 + 0.016 * br;
  vec2 bc = vec2(0.05, -0.24 + ry);
  vec2 q = (p - bc) / vec2(0.17 + 0.006 * br, ry);
  float body = (length(q) - 1.0) * ry;
  vec2 hc = vec2(-0.13, -0.172 + 0.008 * br);
  float head = length((p - hc) * vec2(1.0, 1.12)) - 0.064;
  float d = smin(body, head, 0.035);
  float tw = pow(max(0.0, sin(t * 0.37) * sin(t * 0.23 + 1.0)), 6.0) * sin(t * 8.0) * 0.2;
  vec2 e1 = rot(0.35 + tw) * (p - hc - vec2(-0.042, 0.082));
  vec2 e2 = rot(-0.3) * (p - hc - vec2(0.03, 0.08));
  float ears = min(sdTri(vec2(e1.x, -e1.y), vec2(0.026, 0.05)), sdTri(vec2(e2.x, -e2.y), vec2(0.026, 0.05)));
  d = smin(d, ears - 0.003, 0.012);
  d = smin(d, sdCap(p, vec2(-0.08, -0.226), vec2(-0.175, -0.229), 0.014), 0.01);
  d = smin(d, sdCap(p, vec2(-0.06, -0.23), vec2(-0.14, -0.233), 0.012), 0.008);
  vec2 a0 = vec2(0.19, -0.226);
  vec2 a1 = vec2(0.235, -0.245);
  float tail = sdCap(p, a0, a1, 0.019);
  float sw = 0.3 * sin(t * 0.45 + 0.6 * sin(t * 0.13)) + 0.08 * sin(t * 1.07 + 1.0);
  vec2 pp = a1;
  float ang = 0.1;
  for (int k = 0; k < 3; k++) {
    float fk = float(k);
    ang += sw * 0.6 + 0.1;
    vec2 nx = pp + 0.036 * vec2(sin(ang), -cos(ang));
    tail = min(tail, sdCap(p, pp, nx, 0.018 - 0.002 * fk));
    pp = nx;
  }
  ang += 0.9 + 0.4 * sin(t * 0.31);
  tail = min(tail, sdCap(p, pp, pp + 0.024 * vec2(sin(ang), -cos(ang)), 0.012));
  return min(d, tail) * CS;
}
vec3 city(vec2 p, float t){
  vec3 c = mix(vec3(0.32, 0.18, 0.30), vec3(0.06, 0.07, 0.17), smoothstep(-0.15, 0.45, p.y));
  c += vec3(0.09, 0.07, 0.12) * noise21(p * vec2(3.0, 7.0) + vec2(t * 0.012, t * 0.004));
  float fid = floor((p.x + 5.0) / 0.06);
  float fh = -0.02 + 0.17 * hash11(fid + 3.0);
  if (p.y < fh) {
    vec3 b = vec3(0.16, 0.14, 0.26);
    vec2 wq = p / vec2(0.014, 0.02);
    vec2 wf = fract(wq);
    float lit = step(1.0 - 0.35 * uP2, hash21(floor(wq))) * step(0.3, wf.x) * step(0.35, wf.y);
    c = mix(b, vec3(0.65, 0.58, 0.48), lit * 0.6);
  }
  float nid = floor((p.x + 5.0) / 0.15);
  float nf = fract((p.x + 5.0) / 0.15);
  float nh = 0.02 + 0.28 * hash11(nid * 1.7);
  if (p.y < nh && nf < 0.9) {
    vec3 b = vec3(0.05, 0.05, 0.10);
    vec2 wq = vec2(nf * 0.15, p.y) / vec2(0.025, 0.032);
    vec2 wc = floor(wq) + nid * 37.0;
    vec2 wf = fract(wq);
    float on = smoothstep(0.55, 0.65, noise21(vec2(hash21(wc) * 50.0, t * 0.03)) + 0.4 * uP2 - 0.15 + 0.1 * uEnergy);
    float pane = step(0.25, wf.x) * step(wf.x, 0.8) * step(0.3, wf.y) * step(wf.y, 0.8) * step(0.04, nf) * step(nf, 0.86) * step(p.y, nh - 0.02);
    vec3 wcol = mix(vec3(1.0, 0.75, 0.35), vec3(0.6, 0.8, 1.0), step(0.75, hash21(wc + 3.0)));
    c = mix(b, wcol, on * pane);
  }
  c += vec3(0.25, 0.15, 0.2) * smoothstep(0.1, -0.25, p.y) * 0.3;
  for (int k = 0; k < 2; k++) {
    float fk = float(k);
    float sc = 70.0 + 40.0 * fk;
    vec2 rq = vec2(p.x + p.y * 0.15, p.y);
    float cx = floor(rq.x * sc);
    float hh = hash11(cx + fk * 91.0);
    float y = fract(rq.y * (2.0 + hh) + t * (1.2 + 0.6 * hh + 0.5 * fk) * (1.0 + 0.3 * uEnergy) + hh * 9.0);
    float s = smoothstep(0.25, 0.0, y) * smoothstep(0.5, 0.15, abs(fract(rq.x * sc) - 0.5)) * step(1.0 - uP0, hash11(cx * 1.3 + fk * 7.0));
    c += vec3(0.6, 0.65, 0.85) * s * (0.4 + 0.2 * fk);
  }
  return c;
}
vec4 scene(vec2 uv){
  vec2 p = vec2((uv.x - 0.5) * uResolution.x / uResolution.y, 0.5 - uv.y);
  float px = 1.5 / uResolution.y;
  float t = uTime;
  vec3 lamp = vec3(1.0, 0.78, 0.5);
  float L = 0.75 + 1.0 * exp(-length(p - vec2(-0.85, 0.25)) * 1.8);
  vec3 col = vec3(0.27, 0.16, 0.11) * L * lamp * (0.85 + 0.3 * noise21(p * vec2(40.0, 4.0)));
  if (p.y < -0.3) {
    vec3 wain = vec3(0.30, 0.18, 0.11) * L * lamp;
    float fx = mod(p.x + 0.17, 0.34) - 0.17;
    float pan = sdBox(vec2(fx, p.y + 0.41), vec2(0.13, 0.065));
    float inset = smoothstep(px, -px, pan);
    wain *= mix(1.0, 0.8, inset);
    wain *= 1.0 - 0.45 * smoothstep(0.006, 0.0, abs(pan)) * step(p.y + 0.41, 0.0);
    wain += vec3(0.25, 0.16, 0.09) * L * smoothstep(0.006, 0.0, abs(pan)) * step(0.0, p.y + 0.41) * 0.5;
    col = wain;
  }
  vec3 frameCol = vec3(0.40, 0.25, 0.15) * L * lamp;
  float fr = sdBox(p - vec2(0.0, 0.11), vec2(0.64, 0.36));
  float gl = sdBox(p - vec2(0.0, 0.11), vec2(0.6, 0.33));
  col = mix(col, frameCol, smoothstep(px, -px, fr));
  vec3 g = city(p, t);
  g = mix(g, vec3(0.18, 0.19, 0.28), 0.5 * smoothstep(-0.05, -0.22, p.y));
  g += lamp * 0.12 * exp(-length(p - vec2(-0.45, 0.3)) * 4.0);
  for (int i = 0; i < 12; i++) {
    if (float(i) < uP3) {
      float fi = float(i);
      float h1 = hash11(fi * 3.1 + 1.0), h2 = hash11(fi * 5.7 + 2.0), h3 = hash11(fi * 9.3 + 4.0);
      float prog = fract(t * (0.015 + 0.025 * h2) * (1.0 + 0.3 * uEnergy) + h3);
      float dy = 0.53 - prog * 0.88;
      float dx = -0.56 + 1.12 * h1 + 0.008 * sin(prog * 20.0 + fi);
      vec2 dp = p - vec2(dx, dy);
      float r = 0.010 + 0.008 * h2;
      float tr = sdCap(p, vec2(dx, dy), vec2(dx - 0.004 * sin(fi), dy + 0.09), 0.0035);
      g = mix(g, g * 1.3 + 0.05, 0.6 * smoothstep(px, -px, tr));
      float d = length(dp * vec2(1.0, 0.85)) - r;
      if (d < 0.01) {
        vec3 rc = city(vec2(dx, dy) - dp * 3.0, t) * 1.3 + 0.06;
        rc += vec3(0.5, 0.55, 0.7) * smoothstep(-0.004, 0.0, d) * 0.6;
        rc += vec3(1.0, 0.9, 0.75) * smoothstep(r * 0.5, 0.0, length(dp - vec2(-0.35 * r, 0.35 * r))) * 0.9;
        g = mix(g, rc, smoothstep(px, -px, d));
      }
    }
  }
  float mul = min(abs(p.x) - 0.012, abs(p.y - 0.14) - 0.01);
  g = mix(g, frameCol * 0.9, smoothstep(px, -px, mul));
  g *= 0.6 + 0.4 * smoothstep(0.0, 0.025, -gl);
  col = mix(col, g, smoothstep(px, -px, gl));
  float sTop = sdBox(p - vec2(0.0, -0.2375), vec2(0.72, 0.0175));
  float sFront = sdBox(p - vec2(0.0, -0.275), vec2(0.74, 0.02));
  col *= 1.0 - 0.5 * smoothstep(0.05, 0.0, sFront) * step(p.y, -0.29);
  vec3 topCol = vec3(0.62, 0.40, 0.24) * L * lamp * (0.9 + 0.15 * noise21(p * vec2(30.0, 200.0)));
  topCol += lamp * 0.25 * exp(-length((p - vec2(-0.35, -0.24)) * vec2(1.0, 4.0)) * 3.0);
  col = mix(col, topCol, smoothstep(px, -px, sTop));
  col = mix(col, vec3(0.36, 0.22, 0.13) * L * lamp, smoothstep(px, -px, sFront));
  col += vec3(0.5, 0.35, 0.2) * smoothstep(0.004, 0.0, abs(p.y + 0.256)) * step(abs(p.x), 0.74) * 0.4 * L;
  float br = 0.5 + 0.5 * sin(t * uP1 * 1.3 + 0.4 * sin(t * 0.21));
  if (p.y < -0.215 && p.x > 0.0 - 0.5) { col *= 1.0 - 0.5 * smoothstep(0.03, -0.01, catD(p - vec2(0.05, -0.008), br, t)); }
  float cd = catD(p, br, t);
  if (cd < 0.02) {
    float e = 0.003;
    vec2 n = normalize(vec2(catD(p + vec2(e, 0.0), br, t) - catD(p - vec2(e, 0.0), br, t), catD(p + vec2(0.0, e), br, t) - catD(p - vec2(0.0, e), br, t)) + 1e-5);
    vec2 cp = catSpace(p);
    vec2 hc = vec2(-0.13, -0.172 + 0.008 * br);
    vec2 hl = cp - hc;
    vec3 fur = vec3(0.95, 0.55, 0.22);
    float stripe = smoothstep(0.2, 0.8, sin(cp.x * 50.0 + sin(cp.y * 30.0) * 1.2));
    fur *= 1.0 - 0.4 * stripe * step(-0.07, cp.x);
    fur = mix(fur, vec3(1.0, 0.9, 0.75), smoothstep(0.035, 0.02, length(hl - vec2(-0.035, -0.035))));
    fur = mix(fur, vec3(1.0, 0.88, 0.72), smoothstep(0.03, 0.015, length((cp - vec2(-0.17, -0.23)) * vec2(0.6, 1.0))));
    float dif = 0.75 + 0.35 * dot(n, normalize(vec2(-0.6, 0.8)));
    float depth = smoothstep(0.0, -0.05, cd);
    vec3 cc = fur * lamp * L * dif * mix(0.85, 1.15, depth);
    cc *= mix(0.7, 1.0, smoothstep(-0.245, -0.19, cp.y));
    cc += vec3(0.3, 0.4, 0.65) * smoothstep(-0.015, 0.0, cd) * max(n.y, 0.0) * 0.7;
    float eye1 = abs(length(hl - vec2(-0.035, 0.022)) - 0.016) - 0.004;
    float eye2 = abs(length(hl - vec2(0.012, 0.028)) - 0.014) - 0.004;
    float eyes = min(max(eye1, hl.y - 0.012), max(eye2, hl.y - 0.018));
    cc = mix(cc, vec3(0.12, 0.05, 0.03), smoothstep(px, -px, eyes * CS));
    cc = mix(cc, vec3(0.9, 0.5, 0.5), smoothstep(px, -px, (length(hl - vec2(-0.058, -0.008)) - 0.007) * CS));
    col = mix(col, cc, smoothstep(px, -px, cd));
  }
  float edge = -0.6 + 0.04 * sin(p.y * 5.0 + t * 0.25) + 0.015 * sin(p.y * 11.0 - t * 0.17);
  float cu = p.x - edge;
  float fold = 0.5 + 0.5 * sin(p.x * 70.0 + 2.0 * sin(p.y * 2.0 + t * 0.2));
  vec3 cur = vec3(0.55, 0.09, 0.11) * lamp * L * (0.45 + 0.75 * fold) * mix(0.6, 1.0, smoothstep(-0.5, 0.4, p.y));
  col = mix(col, cur, smoothstep(px, -px, cu));
  col *= 1.0 - 0.3 * smoothstep(0.03, 0.0, abs(cu - 0.01)) * step(0.0, cu);
  return vec4(clamp(col, 0.0, 1.0), 1.0);
}
`.trim()},tr={name:"Desert road",prompt:"A desert road at dusk with cacti, a thunderstorm far off on the horizon",params:[{label:"Drive speed",min:0,max:2,value:.7},{label:"Storm",min:0,max:1,value:.75},{label:"Cacti",min:0,max:12,value:9},{label:"Dusk glow",min:0,max:1,value:.7}],glsl:`
float fbm(vec2 p){ float a=0.5, v=0.0; for(int i=0;i<4;i++){ v+=a*noise21(p); p=p*2.03+vec2(17.0,9.0); a*=0.5; } return v; }
float sgm(vec2 p, vec2 a, vec2 b, float r){ vec2 pa=p-a, ba=b-a; float k=clamp(dot(pa,ba)/dot(ba,ba),0.0,1.0); return length(pa-ba*k)-r; }
float smin(float a, float b, float k){ float h=clamp(0.5+0.5*(b-a)/k,0.0,1.0); return mix(b,a,h)-k*h*(1.0-h); }
float cactus(vec2 q, float hh, float sw){
  float d=sgm(q,vec2(0.0,-0.1),vec2(sw*0.5,1.0),0.11);
  float y1=0.30+0.18*hh; float y2=0.46+0.2*fract(hh*7.13);
  float a=min(sgm(q,vec2(0.0,y1),vec2(-0.27,y1+0.02),0.075), sgm(q,vec2(-0.27,y1+0.02),vec2(-0.29+sw,y1+0.36),0.075));
  float b=min(sgm(q,vec2(0.0,y2),vec2(0.24,y2+0.02),0.07), sgm(q,vec2(0.24,y2+0.02),vec2(0.25+sw,y2+0.30),0.07));
  d=smin(d,a,0.05); d=smin(d,b,0.05); return d; }
vec4 scene(vec2 uv){
  vec2 p=vec2((uv.x-0.5)*uResolution.x/uResolution.y, 0.5-uv.y);
  float px=1.5/uResolution.y;
  float h=-0.04;
  float T=uTime*uP0*0.25;
  float sy=clamp((p.y-h)/0.55,0.0,1.0);
  vec3 hor=mix(vec3(0.75,0.42,0.40),vec3(1.0,0.55,0.25),uP3);
  vec3 col=mix(hor,vec3(0.52,0.22,0.38),smoothstep(0.0,0.35,sy));
  col=mix(col,vec3(0.10,0.07,0.20),smoothstep(0.3,1.0,sy));
  vec2 sd=(p-vec2(-0.55,h))*vec2(0.7,2.2);
  col+=vec3(1.0,0.6,0.3)*exp(-length(sd)*4.0)*0.6*uP3;
  float wc=fbm(vec2(p.x*1.5+uTime*0.01,p.y*6.0-uTime*0.004));
  col=mix(col,vec3(0.95,0.5,0.45),smoothstep(0.55,0.75,wc)*smoothstep(0.12,0.3,p.y)*0.5);
  float lt=uTime/2.3; float n=floor(lt); float ph=fract(lt)*2.3;
  float st=0.3+1.2*hash11(n*1.7+0.3);
  float on=step(hash11(n*5.1+2.0),uP1);
  float e=ph-st;
  float flash=on*smoothstep(0.0,0.05,e)*exp(-max(e,0.0)*3.5);
  float cx=0.35; float S=0.6+0.5*uP1;
  float bx=cx-0.15*S+0.3*S*hash11(n*3.3+1.0);
  col+=vec3(0.25,0.25,0.4)*flash*exp(-length(p-vec2(bx,0.08))*3.5);
  float sway=0.03*sin(uTime*0.13)+0.02*sin(uTime*0.071+2.0);
  float rp=p.x-sway*(0.1-p.y)*6.0;
  float rx=noise21(vec2(rp*7.0+uTime*0.03,2.0));
  float streak=noise21(vec2((rp+p.y*0.3)*90.0,p.y*3.0+uTime*1.2));
  float rainA=smoothstep(0.3,0.6,rx)*(1.0-smoothstep(0.5,1.0,abs(rp-cx)/(0.32*S)))*smoothstep(0.1,0.05,p.y)*step(h,p.y)*(0.55+0.45*streak)*uP1;
  col=mix(col,vec3(0.28,0.2,0.32)+flash*0.35,rainA*0.85);
  float cn=fbm(vec2(p.x*4.0+uTime*0.02,p.y*5.0-uTime*0.12));
  float cn2=fbm(vec2(p.x*9.0-uTime*0.03,p.y*9.0-uTime*0.16)+5.0);
  float wob=(cn-0.5)*0.6+(cn2-0.5)*0.3;
  float grow=0.035*sin(uTime*0.09)+0.025*sin(uTime*0.053+1.0)+0.01*uEnergy;
  float body=1.0-length(vec2((p.x-cx)/(0.30*S),(p.y-0.13)/0.08));
  float tower=1.0-length(vec2((p.x-cx+0.02)/(0.14*S+0.12*max(p.y-0.1,0.0)),(p.y-0.22-grow*0.5)/(0.15+grow)));
  float anvil=1.0-length(vec2((p.x-cx-0.05*S)/(0.42*S),(p.y-0.35-grow*1.3)/0.05));
  float sh=max(body,max(tower,anvil));
  float cloud=smoothstep(0.0,0.15,sh+wob)*smoothstep(0.0,0.15,uP1+0.05);
  float lit=smoothstep(-0.05,0.3,(cn2-0.5)*0.8+(cx-p.x)*0.9+(p.y-0.12)*0.7);
  vec3 cc=mix(vec3(0.13,0.10,0.2),vec3(0.88,0.47,0.42)*(0.55+0.45*uP3),lit*0.85);
  cc*=0.7+0.3*smoothstep(0.04,0.14,p.y);
  cc*=1.0-0.35*smoothstep(0.3,0.36+grow*1.3,p.y)*smoothstep(0.42,0.3,p.y)*step(0.0,anvil);
  cc+=vec3(0.7,0.7,0.95)*flash*exp(-length(p-vec2(bx,0.13))*6.0)*(0.4+cn);
  col=mix(col,cc,cloud);
  float jx=bx+(noise21(vec2(p.y*18.0,n))-0.5)*0.08+(noise21(vec2(p.y*70.0,n+5.0))-0.5)*0.02;
  float bd=abs(p.x-jx);
  float by=0.07-p.y;
  float br=abs(p.x-(jx+by*(0.6*hash11(n*9.1)-0.3)*2.0-(noise21(vec2(p.y*60.0,n+9.0))-0.5)*0.015));
  float bolt=smoothstep(0.011,0.004,bd)+0.7*smoothstep(0.007,0.002,br)*smoothstep(0.035,0.0,by-0.02)*step(0.0,by);
  col+=vec3(0.95,0.95,1.0)*flash*(bolt+0.35*exp(-bd*45.0))*step(h,p.y)*smoothstep(0.1,0.07,p.y);
  float mh=h+0.008+0.055*smoothstep(0.5,0.62,noise21(vec2(p.x*2.2+3.0,1.0)))+0.006*noise21(vec2(p.x*30.0,2.0));
  vec3 mc=vec3(0.28,0.13,0.2)+vec3(0.08,0.08,0.12)*flash;
  col=mix(col,mc,smoothstep(px,-px,p.y-mh));
  if(p.y<h){
    float D=max(h-p.y,1e-4); float s=D/0.06; float Z=1.0/s; float X=p.x*Z; float wz=Z+T;
    float g=fbm(vec2(X*6.0,wz*6.0));
    vec3 sand=mix(vec3(0.55,0.3,0.24),vec3(0.75,0.42,0.28),g);
    sand=mix(sand,vec3(0.22,0.13,0.12),smoothstep(0.80,0.86,noise21(vec2(X*40.0,wz*40.0)))*smoothstep(0.0,0.1,D));
    sand*=mix(1.0,0.6,smoothstep(0.0,0.45,D));
    sand=mix(sand,hor*0.9,exp(-D*25.0)*0.8);
    vec3 asph=vec3(0.16,0.12,0.16)*(0.93+0.12*noise21(vec2(X*40.0,wz*40.0)));
    asph=mix(asph,hor*0.7,exp(-D*20.0)*0.6);
    float ew=0.018*D;
    float edl=1.0-smoothstep(ew,ew+px,abs(abs(p.x)-0.9*D));
    asph=mix(asph,vec3(0.85,0.75,0.7),edl*0.8);
    float dash=(1.0-smoothstep(ew,ew+px,abs(p.x)))*smoothstep(0.48,0.42,fract(wz*4.0))*smoothstep(0.0,0.04,D);
    asph=mix(asph,vec3(0.95,0.8,0.35),dash);
    vec3 gc=mix(sand,asph,smoothstep(px,-px,abs(p.x)-D));
    gc+=vec3(0.06,0.06,0.09)*flash;
    col=gc;
  }
  for(int i=0;i<12;i++){
    if(float(i)<uP2){
      float fi=float(i);
      float h1=hash11(fi*12.9+1.0), h2=hash11(fi*4.7+3.0), h3=hash11(fi*8.3+7.0), h4=hash11(fi*2.1+5.0);
      float side=h1<0.5?-1.0:1.0;
      float Xw=side*(0.12+0.3*h2);
      float Zc=0.05+fract(h3-T/3.0)*3.0;
      float sc=1.0/Zc;
      vec2 base=vec2(Xw*sc,h-0.06*sc);
      float Hs=(0.05+0.04*h4)*sc;
      vec2 q=(p-base)/Hs;
      float sw=0.03*sin(uTime*0.8+fi*2.3)+0.02*sin(uTime*0.37+fi);
      float fade=smoothstep(3.05,2.4,Zc);
      float shd=length(vec2((q.x-0.8)/0.8,q.y/0.07))-1.0;
      col*=1.0-0.45*fade*smoothstep(0.1,-0.1,shd)*step(p.y,h)*(0.3+0.7*uP3);
      float d=cactus(q,h4,sw);
      float lc=clamp((d-cactus(q+vec2(0.06,0.0),h4,sw))/0.06,0.0,1.0);
      vec3 kc=vec3(0.1,0.17,0.12)*(0.9+0.2*sin(q.x*25.0));
      kc=mix(kc,vec3(1.0,0.55,0.3),lc*0.75*uP3*smoothstep(-0.08,0.0,d));
      kc+=vec3(0.15,0.15,0.25)*flash*smoothstep(-0.05,0.0,d);
      kc=mix(kc,vec3(0.6,0.35,0.38),smoothstep(0.5,3.0,Zc)*0.7);
      col=mix(col,kc,fade*smoothstep(px,-px,d*Hs));
    }
  }
  float du=fbm(vec2(p.x*2.5-uTime*(0.25+0.3*uEnergy)*(0.5+uP0),p.y*6.0+3.0));
  col=mix(col,vec3(0.8,0.5,0.38),smoothstep(0.5,0.8,du)*smoothstep(-0.15,-0.5,p.y)*0.35);
  return vec4(clamp(col,0.0,1.0),1.0);
}
`.trim()},nr={name:"Orbital sunrise",prompt:"A space station orbiting Earth, the sun rising over the edge of the planet",params:[{label:"Sunrise",min:0,max:1,value:.6},{label:"Orbit speed",min:.2,max:3,value:1},{label:"Station size",min:.5,max:1.5,value:1},{label:"Stars",min:0,max:1,value:.6}],glsl:`
float fbm(vec2 p){float a=0.5,v=0.0;for(int i=0;i<4;i++){v+=a*noise21(p);p=p*2.03+vec2(17.0,9.0);a*=0.5;}return v;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
float sdBox(vec2 p,vec2 b){vec2 d=abs(p)-b;return length(max(d,0.0))+min(max(d.x,d.y),0.0);}
float sdCap(vec2 p,vec2 a,vec2 b,float r){vec2 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.0,1.0);return length(pa-ba*h)-r;}
float panFace(float fi,float t){return abs(cos(t*0.11+fi*0.4+0.3*sin(t*0.037+fi)));}
float station(vec2 s,float t,out float mat){
 float body=sdCap(s,vec2(-0.35,0.0),vec2(0.3,0.0),0.075);
 body=min(body,sdCap(s,vec2(0.05,-0.25),vec2(0.05,0.2),0.055));
 body=min(body,length(s-vec2(0.38,0.0))-0.1);
 body=min(body,sdBox(s,vec2(1.05,0.025)));
 body=min(body,sdBox(s-vec2(-0.15,-0.27),vec2(0.12,0.025)));
 float pan=1e5;float id=0.0;
 for(int i=0;i<4;i++){float fi=float(i);float side=i<2?-1.0:1.0;float xx=side*(0.62+0.3*mod(fi,2.0));float w=0.13*(0.3+0.7*panFace(fi,t));float pb=min(sdBox(s-vec2(xx,0.36),vec2(w,0.25)),sdBox(s-vec2(xx,-0.36),vec2(w,0.25)));if(pb<pan){pan=pb;id=fi;}body=min(body,sdBox(s-vec2(xx,0.0),vec2(0.012,0.12)));}
 mat=pan<body?id:-1.0;return min(body,pan);}
vec4 scene(vec2 uv){
 vec2 p=vec2((uv.x-0.5)*uResolution.x/uResolution.y,0.5-uv.y);
 float px=1.5/uResolution.y;float t=uTime*uP1;
 float boost=1.0+0.25*uEnergy+0.15*audio(1);
 vec2 C=vec2(0.25,-1.55);float R=1.3;vec2 sdir=normalize(vec2(-0.28,0.96));
 float h=mix(-0.03,0.08,uP0)+0.03*sin(uTime*0.031-1.2)+0.012*sin(uTime*0.0091+2.0);
 vec2 sunP=C+sdir*(R+h);float ds=length(p-sunP);
 float up=smoothstep(-0.04,0.08,h);
 vec3 col=mix(vec3(0.01,0.012,0.04),vec3(0.03,0.045,0.12),smoothstep(0.5,-0.4,p.y));
 vec2 sp=p*55.0+vec2(t*0.25,0.0);vec2 cell=floor(sp);float hs=hash21(cell);
 if(hs>1.0-uP3*0.25){vec2 o=vec2(hash21(cell+3.1),hash21(cell+7.7))*0.6+0.2;float d=length(fract(sp)-o);float tw=0.7+0.3*sin(uTime*(0.3+hs)+hs*40.0);col+=vec3(0.85,0.9,1.0)*smoothstep(0.2,0.0,d)*tw*(0.4+0.6*hash21(cell+1.3))*smoothstep(0.2,0.7,ds);}
 vec3 sunCol=vec3(1.0,0.8,0.5);
 col+=sunCol*(0.08*exp(-ds*4.0)+0.85*exp(-ds*18.0))*boost*(0.6+0.4*up);
 vec2 tg=vec2(sdir.y,-sdir.x);
 col+=sunCol*0.55*exp(-abs(dot(p-sunP,sdir))*90.0)*exp(-abs(dot(p-sunP,tg))*2.5)*boost;
 vec2 dq=p-sunP;float ang=atan(dq.y,dq.x);
 float rays=pow(abs(cos(ang*4.0+uTime*0.02)),30.0)+0.6*pow(abs(cos(ang*4.0+0.785-uTime*0.013)),40.0);
 col+=sunCol*rays*0.55*exp(-ds*10.0)*boost*(0.5+0.5*up);
 col=mix(col,vec3(1.0,0.98,0.9),smoothstep(0.05+px,0.05-px,ds));
 vec2 q=p-C;float r=length(q);float ca=dot(q/r,sdir);
 float sunward=smoothstep(0.7,1.0,ca);
 vec3 atmC=mix(vec3(0.25,0.5,1.0),vec3(1.0,0.6,0.25),sunward*sunward);
 float atmI=(0.35+1.4*sunward*sunward*(0.6+0.4*up))*boost;
 float inE=smoothstep(R+px,R-px,r);
 col+=atmC*atmI*exp(-max(r-R,0.0)/0.03)*(1.0-inE);
 if(r<R+px){
  float rr=min(r/R,1.0);vec3 n=vec3(q/R,sqrt(max(0.0,1.0-rr*rr)));
  vec3 L=normalize(vec3(sdir,-1.1+2.0*h));float diff=dot(n,L);
  float lon=atan(n.x,n.z)+t*0.12;float lat=asin(clamp(n.y,-1.0,1.0))+t*0.02;
  vec2 mp=vec2(lon*2.5,lat*3.0);
  float land=smoothstep(0.5,0.54,fbm(mp+3.0));
  vec3 surf=mix(vec3(0.03,0.12,0.36),vec3(0.2,0.33,0.12),land);
  float cl=smoothstep(0.5,0.7,fbm(mp*1.7+vec2(t*0.03,0.0)+11.0));
  surf=mix(surf,vec3(0.95),cl*0.85);
  float day=smoothstep(-0.05,0.3,diff);
  vec3 ec=surf*(0.06+1.1*day)+vec3(0.01,0.02,0.05);
  ec+=vec3(0.7,0.28,0.08)*smoothstep(-0.12,0.04,diff)*smoothstep(0.25,0.0,diff)*0.6*sunward;
  vec2 cs=mp*30.0;vec2 cg=floor(cs);float ch=hash21(cg);
  float dot0=smoothstep(0.3,0.1,length(fract(cs)-0.5));
  ec+=vec3(1.0,0.7,0.3)*step(0.75,ch)*dot0*land*(1.0-cl)*smoothstep(-0.02,-0.15,diff)*0.8;
  ec+=atmC*atmI*0.6*exp(-(R-r)/0.02);
  col=mix(col,ec,inE);
 }
 float limbArc=exp(-abs(r-R)/0.006)*exp(-ds*7.0);
 col+=vec3(1.0,0.95,0.8)*limbArc*1.2*boost;
 col+=sunCol*0.1*exp(-ds*10.0)*boost;
 vec2 c=vec2(-0.05+0.1*sin(t*0.05)+0.03*sin(t*0.017+1.3),0.15+0.04*sin(t*0.037+1.0));
 float sz=0.3*uP2;float a=0.2+0.18*sin(t*0.031)+0.1*sin(t*0.013+2.0);
 mat2 Rm=rot(-a);vec2 s=Rm*(p-c)/sz;float mt;float d=station(s,t,mt);
 vec2 Ls=Rm*normalize(sunP-c);float mt2;float dl=station(s+Ls*0.05,t,mt2);
 float lit=clamp((dl-d)/0.05,0.0,1.0);
 vec3 bodyC=mix(vec3(0.06,0.06,0.1),vec3(1.0,0.88,0.7),lit)+vec3(0.03,0.05,0.11);
 vec2 g=abs(fract(s*vec2(10.0,8.0))-0.5);float grid=smoothstep(0.42,0.48,max(g.x,g.y));
 float mi=max(mt,0.0);float face=panFace(mi,t);
 float glint=pow(face,10.0)*smoothstep(0.0,0.6,dot(Ls,vec2(0.0,-1.0))*0.5+0.6);
 vec3 panC=mix(vec3(0.05,0.09,0.27),vec3(1.0,0.74,0.42),glint*0.8*boost)*(1.0-0.5*grid)*(0.55+0.45*face)+lit*vec3(0.15,0.11,0.07);
 vec3 stC=mt<0.0?bodyC:panC;
 stC*=0.75+0.25*smoothstep(0.0,-0.03,d);
 float rim=smoothstep(-0.05,-0.01,d)*smoothstep(0.3,0.9,lit);
 stC+=sunCol*rim*0.6;
 col=mix(col,stC,smoothstep(px/sz,-px/sz,d));
 float beacon=0.5+0.5*sin(uTime*1.3);
 col+=vec3(1.0,0.3,0.2)*smoothstep(0.08,0.0,length(s-vec2(1.05,0.0)))*beacon*0.9;
 vec2 g1=sunP*-0.7,g2=sunP*-1.3;
 col+=vec3(0.7,0.55,0.35)*0.07*smoothstep(0.07,0.05,length(p-g1))*boost*up;
 col+=vec3(0.6,0.4,0.3)*0.06*smoothstep(0.12,0.09,length(p-g2))*boost*up;
 return vec4(clamp(col,0.0,1.0),1.0);}
`.trim()},or={name:"Viaduct crossing",prompt:"A steam train crossing a stone viaduct in the mountains, smoke trailing behind it",params:[{label:"Train speed",min:0,max:3,value:1},{label:"Smoke",min:.3,max:2,value:1},{label:"Wind",min:0,max:1.5,value:.6},{label:"Valley mist",min:0,max:1.5,value:.8}],glsl:`
float rdg(float x, float sd){float v=0.0,a=0.5;for(int i=0;i<5;i++){v+=a*noise21(vec2(x,sd+float(i)*3.1));x*=2.07;a*=0.5;}return v;}
float mt(float x,float s){return 0.16*(1.0-abs(sin(x*2.1+s)))+0.09*(1.0-abs(sin(x*4.9+s*2.3)))+0.025*(1.0-abs(sin(x*13.0+s*1.7)))+0.02*noise21(vec2(x*25.0,s));}
float sbox(vec2 p, vec2 b){vec2 d=abs(p)-b;return length(max(d,0.0))+min(max(d.x,d.y),0.0);}
float headX(float t,float A){float span=A+1.6;return -A*0.5-0.05+mod(t*0.09*uP0,span);}
vec3 lay(vec3 c,float d,vec3 k,float px){return mix(c,k,smoothstep(px,-px,d));}
vec3 wheel(vec3 c,vec2 q,float r,float roll,float px,vec3 tint){float L=length(q);float a=atan(q.y,q.x)+roll/r;vec3 k=mix(vec3(0.06,0.06,0.07),tint,smoothstep(r*0.8,r*0.65,L)*(0.6+0.4*cos(a*5.0)));return mix(c,k,smoothstep(px,-px,L-r));}
vec4 scene(vec2 uv){vec2 p=vec2((uv.x-0.5)*uResolution.x/uResolution.y,0.5-uv.y);float A=uResolution.x/uResolution.y;float px=1.5/uResolution.y;float T=uTime;vec3 hor=vec3(0.98,0.80,0.60);vec3 col=mix(hor,vec3(0.30,0.48,0.78),smoothstep(-0.1,0.5,p.y));vec2 sunP=vec2(-0.5,0.3);float sdn=length(p-sunP);float hal=smoothstep(0.42,0.0,sdn);col+=vec3(1.0,0.78,0.5)*0.32*hal*hal;col=mix(col,vec3(1.0,0.88,0.62),smoothstep(0.075+px,0.075-px,sdn)*0.6);col=mix(col,vec3(1.0,0.97,0.86),smoothstep(0.055+px,0.055-px,sdn));float cl=0.6*noise21(vec2(p.x*2.5+T*0.012*uP2,p.y*7.0+T*0.004))+0.4*noise21(vec2(p.x*5.3-T*0.008,p.y*13.0+T*0.01));col=mix(col,vec3(1.0,0.94,0.88),smoothstep(0.55,0.72,cl)*smoothstep(0.2,0.32,p.y)*0.85);
float h1=0.04+mt(p.x,0.7);float s1=clamp((mt(p.x+0.01,0.7)-mt(p.x-0.01,0.7))*12.0,-1.0,1.0);vec3 c1=vec3(0.48,0.52,0.72)*(0.88+0.18*s1);float sn=smoothstep(0.16,0.19,p.y+0.04*noise21(p*vec2(10.0,10.0)));c1=mix(c1,vec3(0.97,0.95,0.97)*(0.85+0.15*s1),sn);c1=mix(c1,hor*0.9,smoothstep(0.1,-0.1,p.y)*0.5);col=mix(col,c1,smoothstep(px,-px,p.y-h1));
float h2=-0.13+0.62*mt(p.x*1.3+5.0,3.9);float s2=clamp((mt(p.x*1.3+5.013,3.9)-mt(p.x*1.3+4.987,3.9))*12.0,-1.0,1.0);vec3 c2=vec3(0.24,0.34,0.32)*(0.85+0.25*s2)*(0.85+0.3*noise21(p*vec2(40.0,25.0)));c2=mix(c2,vec3(0.7,0.72,0.8),smoothstep(-0.05,-0.3,p.y)*0.4);col=mix(col,c2,smoothstep(px,-px,p.y-h2));
float h3=-0.33+0.1*rdg(p.x*2.0+11.0,4.0);vec3 c3=vec3(0.16,0.25,0.19)*(0.85+0.3*noise21(p*vec2(30.0,20.0)));col=mix(col,c3,smoothstep(px,-px,p.y-h3));float m=noise21(vec2(p.x*3.0+T*0.03*uP2,p.y*9.0-T*0.01));col=mix(col,vec3(0.86,0.85,0.9),clamp(uP3*smoothstep(-0.02,-0.38,p.y)*(0.45+0.55*m),0.0,0.9));
float rail=-0.02;float P=0.24;float fx=mod(p.x+0.05,P)-P*0.5;float aw=0.085;float ys=-0.15;float ad=min(max(abs(fx)-aw,p.y-ys),length(vec2(fx,p.y-ys))-aw);float row=floor(p.y*55.0);float bx=p.x*26.0+0.5*mod(row,2.0);float tone=0.88+0.2*hash21(vec2(floor(bx),row));float mort=min(min(fract(p.y*55.0),1.0-fract(p.y*55.0)),min(fract(bx),1.0-fract(bx))*0.5);vec3 st=vec3(0.68,0.56,0.43)*tone*(0.8+0.2*smoothstep(0.0,0.12,mort));st*=0.55+0.45*smoothstep(0.0,0.035,ad);st*=mix(1.0,1.18,smoothstep(-0.035,-0.022,p.y));st*=1.0-0.35*smoothstep(0.006,0.0,abs(p.y+0.06));st=mix(st,vec3(0.86,0.84,0.9),clamp(uP3*smoothstep(-0.2,-0.45,p.y)*0.6,0.0,0.8));float vm=smoothstep(-px,px,ad)*smoothstep(px,-px,p.y-rail);col=mix(col,st,vm);col=lay(col,abs(p.y-rail-0.004)-0.0035,vec3(0.22,0.2,0.2),px);
float S=1.75;
for(int i=0;i<24;i++){float fi=float(i);float cyc=T*0.3+fi/24.0;float age=fract(cyc);float te=T-age*3.333;float hx=headX(te,A);vec2 c=vec2(hx-0.025*S-uP2*age*0.35+0.025*sin(age*6.0+fi*1.3),rail+0.13*S+age*0.3+age*age*0.05);float sz=0.75+0.5*hash11(fi*1.7+24.0*floor(cyc));float r=max((0.018+age*0.1)*sz*uP1*(1.0+0.25*uEnergy+0.15*audio(1)),0.001);vec2 sq=p-c;float n=noise21(sq/r*1.6+fi*7.1+T*0.2);float d=length(sq)-r*(0.75+0.5*n);float a=smoothstep(r*0.25,-r*0.25,d)*pow(1.0-age,1.3)*smoothstep(0.0,0.04,age);float lit=clamp(0.5+0.6*dot(sq/r,vec2(-0.6,0.8)),0.0,1.0);vec3 sc=mix(vec3(0.35,0.34,0.38),vec3(0.97,0.95,0.92),lit);sc=mix(vec3(0.2,0.19,0.2),sc,smoothstep(0.0,0.35,age));col=mix(col,sc,a*0.9);}
float h=headX(T,A);vec2 q=(p-vec2(h,rail))/S;float lp=px/S;float roll=T*0.09*uP0/S;vec3 gL=vec3(0.13,0.26,0.19);float topl=smoothstep(0.03,0.11,q.y);for(int k=0;k<3;k++){float cx=-0.37-float(k)*0.165;col=wheel(col,q-vec2(cx-0.045,0.016),0.016,roll,lp,vec3(0.3,0.1,0.08));col=wheel(col,q-vec2(cx+0.045,0.016),0.016,roll,lp,vec3(0.3,0.1,0.08));col=lay(col,sbox(q-vec2(cx+0.08,0.04),vec2(0.014,0.003)),vec3(0.07),lp);vec3 cc=vec3(0.50,0.13,0.10)*(0.7+0.6*smoothstep(0.045,0.105,q.y));col=lay(col,sbox(q-vec2(cx,0.075),vec2(0.065,0.027))-0.005,cc,lp);float wi=max(max(abs(q.y-0.083)-0.011,abs(fract((q.x-cx)/0.026)-0.5)*0.026-0.008),abs(q.x-cx)-0.058);col=lay(col,wi,vec3(1.0,0.84,0.52),lp);col=lay(col,sbox(q-vec2(cx,0.112),vec2(0.07,0.004))-0.003,vec3(0.16,0.15,0.17),lp);}col=wheel(col,q-vec2(-0.265,0.016),0.016,roll,lp,vec3(0.5,0.12,0.08));col=wheel(col,q-vec2(-0.215,0.016),0.016,roll,lp,vec3(0.5,0.12,0.08));col=lay(col,sbox(q-vec2(-0.29,0.04),vec2(0.02,0.003)),vec3(0.07),lp);col=lay(col,sbox(q-vec2(-0.24,0.1),vec2(0.03,0.006))-0.004,vec3(0.07),lp);col=lay(col,sbox(q-vec2(-0.24,0.07),vec2(0.034,0.024))-0.004,gL*(0.7+0.7*topl),lp);col=wheel(col,q-vec2(-0.125,0.02),0.02,roll,lp,vec3(0.55,0.12,0.08));col=wheel(col,q-vec2(-0.08,0.02),0.02,roll,lp,vec3(0.55,0.12,0.08));col=wheel(col,q-vec2(-0.035,0.02),0.02,roll,lp,vec3(0.55,0.12,0.08));vec2 off=0.011*vec2(cos(-roll/0.02),sin(-roll/0.02));vec2 a0=vec2(-0.125,0.02)+off;vec2 ba=vec2(0.09,0.0);vec2 pa=q-a0;float hh=clamp(dot(pa,ba)/dot(ba,ba),0.0,1.0);col=lay(col,length(pa-ba*hh)-0.004,vec3(0.78,0.78,0.8),lp);col=lay(col,sbox(q-vec2(-0.1,0.044),vec2(0.105,0.004)),vec3(0.6,0.13,0.09),lp);col=lay(col,sbox(q-vec2(-0.17,0.08),vec2(0.028,0.04)),gL*(0.7+0.7*topl),lp);col=lay(col,sbox(q-vec2(-0.17,0.092),vec2(0.013,0.012)),vec3(1.0,0.62,0.25),lp);col=lay(col,sbox(q-vec2(-0.17,0.124),vec2(0.036,0.005)),vec3(0.08,0.08,0.09),lp);col=lay(col,length(q-vec2(-0.09,0.096))-0.013,vec3(0.9,0.7,0.3),lp);col=lay(col,sbox(q-vec2(-0.025,0.11),vec2(0.008,0.02)),vec3(0.07,0.07,0.08),lp);col=lay(col,sbox(q-vec2(-0.025,0.128),vec2(0.012,0.004)),vec3(0.07,0.07,0.08),lp);float bd=sbox(q-vec2(-0.075,0.07),vec2(0.065,0.012))-0.012;col=lay(col,bd,gL*(0.6+0.9*smoothstep(0.05,0.09,q.y)),lp);col=lay(col,max(abs(q.x+0.11)-0.004,bd),vec3(0.9,0.7,0.3),lp);col=lay(col,max(-(q.x+0.03),bd),vec3(0.08,0.08,0.09)*(0.8+0.8*topl),lp);col=lay(col,sbox(q-vec2(0.002,0.04),vec2(0.007,0.008)),vec3(0.75,0.15,0.1),lp);col=lay(col,length(q-vec2(0.004,0.062))-0.006,vec3(1.0,0.95,0.75),lp);col+=vec3(1.0,0.85,0.5)*exp(-length(q-vec2(0.01,0.062))*40.0)*0.4;
float hf=-0.41+0.07*rdg(p.x*1.4+20.0,2.0);vec3 fg=vec3(0.07,0.12,0.1)*(1.0+0.9*smoothstep(-0.03,0.0,p.y-hf)*(0.6+0.4*noise21(vec2(p.x*20.0,1.0))));col=lay(col,p.y-hf,fg,px);for(int i=0;i<11;i++){float fi=float(i);float x=-A*0.5+(fi+0.2+0.6*hash11(fi*3.7))*A/10.0-0.05;float H=0.16+0.18*hash11(fi*5.1+2.0);float yy=p.y+0.5;float tH=clamp(yy/H,0.0,1.0);float dx=sin(T*0.6+fi*1.7)*0.01*tH*tH*(0.3+uP2);float w=(0.055*(1.0-tH)+0.006)*(0.55+0.45*(1.0-fract(tH*4.0+0.2)));float d=max(abs(p.x-x-dx)-w,max(-yy,yy-H));vec3 tc=vec3(0.05,0.10,0.09)*(1.0+0.7*smoothstep(0.0,-w,p.x-x-dx));col=lay(col,d,tc,px);}col=mix(col,vec3(0.8,0.8,0.86),clamp(uP3*0.35*smoothstep(-0.3,-0.5,p.y)*noise21(vec2(p.x*2.0-T*0.04*uP2,p.y*5.0)),0.0,0.6));return vec4(clamp(col,0.0,1.0),1.0);}
`.trim()},ar={name:"Windmill in the wheat",prompt:"A windmill in a field of wheat swaying in the wind, clouds passing overhead",params:[{label:"Wind",min:0,max:1.5,value:.7},{label:"Cloud cover",min:0,max:1,value:.6},{label:"Golden hour",min:0,max:1,value:.4}],glsl:`
float fbm(vec2 q){float a=0.5,v=0.0;for(int i=0;i<4;i++){v+=a*noise21(q);q=q*2.03+vec2(17.0,9.0);a*=0.5;}return v;}
float box(vec2 q,vec2 b){vec2 d=abs(q)-b;return length(max(d,0.0))+min(max(d.x,d.y),0.0);}
float smin(float a,float b,float k){float h=clamp(0.5+0.5*(b-a)/k,0.0,1.0);return mix(b,a,h)-k*h*(1.0-h);}
vec4 scene(vec2 uv){
 vec2 p=vec2((uv.x-0.5)*uResolution.x/uResolution.y,0.5-uv.y);
 float A=uResolution.x/uResolution.y;float px=1.5/uResolution.y;float t=uTime;float W=0.3+uP0;
 float gust=0.75+0.3*sin(t*0.11)*sin(t*0.067+2.0)+0.25*uEnergy;
 vec3 top=vec3(0.16,0.33,0.68);vec3 hor=mix(vec3(0.6,0.75,0.9),vec3(0.98,0.72,0.46),uP2);
 vec3 col=mix(hor,top,smoothstep(-0.08,0.28,p.y));
 vec2 sun=vec2(0.33*A,0.3);float sd=length(p-sun);
 col+=vec3(1.0,0.82,0.5)*0.35*exp(-sd*9.0)*(0.5+uP2);
 col=mix(col,vec3(1.0,0.95,0.78),smoothstep(0.05+px,0.05-px,sd));
 float span=A+1.0;
 vec3 lc=mix(vec3(1.0),vec3(1.0,0.88,0.72),uP2);
 for(int i=0;i<7;i++){
  float fi=float(i);
  if(fi<2.0+5.0*uP1){
   float h1=hash11(fi*5.17+2.0),h2=hash11(fi*8.31+7.0),h3=hash11(fi*2.93+11.0);
   float z=mix(0.4,1.0,h1);
   float s=(0.06+0.09*z)*(0.75+0.5*uP1);
   float cx=mod(h2*span+t*(0.01+0.03*z)*W,span)-span*0.5;
   float cy=0.06+0.3*z+0.05*h3;
   vec2 cq=p-vec2(cx,cy);
   float dc=1000.0;
   for(int j=0;j<5;j++){
    float fj=float(j);float o=fj-2.0;
    vec2 bc=vec2(o*0.5*s*(1.0+0.3*h3),(0.3-0.12*abs(o))*s*(1.0+0.4*sin(t*0.05+fi*3.0+fj*1.7)));
    float br=s*(0.5-0.07*abs(o))*(0.85+0.2*sin(t*(0.06+0.03*h2)+fj*2.3+fi));
    dc=smin(dc,length(cq-bc)-br,0.4*s);
   }
   dc=max(dc,-cq.y-0.12*s);
   dc+=(noise21(cq/s*3.0+fi*7.0+vec2(t*0.05,0.0))-0.5)*0.12*s;
   vec2 sdir=normalize(sun-vec2(cx,cy));
   float sh=clamp(cq.y/s*1.1+0.4+0.3*clamp(dot(sdir,cq)/s,-1.0,1.0),0.0,1.0);
   vec3 cc=mix(vec3(0.52,0.55,0.72),lc,sh);
   cc=mix(cc,hor,0.35*(1.0-z));
   col=mix(col,cc,smoothstep(px,-px,dc));
  }
 }
 float hy=0.0+0.03*sin(p.x*2.1+0.5)+0.025*noise21(vec2(p.x*3.0,1.0));
 vec3 hc=mix(vec3(0.42,0.55,0.68),hor,0.45)*(0.92+0.1*noise21(p*vec2(14.0,6.0)));
 col=mix(col,hc,smoothstep(px,-px,p.y-hy));
 float tr=smoothstep(0.42,0.8,noise21(vec2(p.x*7.0,4.0)))*(0.6+0.4*noise21(vec2(p.x*45.0,2.0)));
 float hy2=-0.065+0.018*sin(p.x*3.3+2.0)+0.03*tr;
 vec3 nc=vec3(0.28,0.4,0.3)*(0.8+0.3*smoothstep(hy2-0.025,hy2,p.y));
 nc=mix(nc,hor,0.2);
 col=mix(col,nc,smoothstep(px,-px,p.y-hy2));
 vec2 q=p-vec2(-0.3*A+0.12,-0.12);
 float h01=clamp(q.y/0.3,0.0,1.0);float w=mix(0.085,0.05,h01);
 float dT=max(abs(q.x)-w,max(-q.y-0.05,q.y-0.3));
 vec3 tc=vec3(0.92,0.87,0.76)*(0.5+0.6*smoothstep(-w,w,q.x));
 tc*=1.0-0.35*smoothstep(0.25,0.3,q.y);
 tc=mix(tc,vec3(0.2,0.12,0.08),smoothstep(px,-px,box(q-vec2(0.0,0.03),vec2(0.018,0.03))));
 tc=mix(tc,vec3(0.15,0.12,0.12),smoothstep(px,-px,box(q-vec2(0.012,0.18),vec2(0.012,0.016))));
 col=mix(col,tc,smoothstep(px,-px,dT));
 float dC=max(length(q-vec2(0.0,0.3))-0.065,-(q.y-0.29));
 vec3 capc=vec3(0.6,0.24,0.15)*(0.6+0.6*smoothstep(-0.05,0.06,q.x+q.y-0.33));
 col=mix(col,capc,smoothstep(px,-px,dC));
 vec2 hub=vec2(0.0,0.31);
 float rot=-(t*(0.2+0.6*uP0)+0.5*sin(t*0.09));
 for(int i=0;i<4;i++){
  float a=rot+float(i)*1.5708;vec2 dr=vec2(cos(a),sin(a));
  vec2 r=q-hub;vec2 s=vec2(dot(r,dr),dot(r,vec2(-dr.y,dr.x)));
  float dB=box(s-vec2(0.175,0.032),vec2(0.125,0.028));
  vec3 canv=vec3(0.95,0.9,0.8)*(0.8+0.2*step(0.5,fract(s.x*14.0)));
  canv*=0.85+0.2*dr.y;
  col=mix(col,canv,smoothstep(px,-px,dB));
  float dS=box(s-vec2(0.15,0.0),vec2(0.15,0.006));
  col=mix(col,vec3(0.3,0.18,0.1),smoothstep(px,-px,dS));
 }
 col=mix(col,vec3(0.18,0.1,0.07),smoothstep(px,-px,length(q-hub)-0.016));
 float fy=-0.1+0.008*sin(p.x*4.0+1.0);
 float d=fy-p.y;
 float zz=1.0/(max(d,0.0)+0.03);float fx=p.x*zz;
 float wave=fbm(vec2(fx*0.6-t*0.5*W*gust,zz*0.25+0.1*sin(t*0.05)));
 vec3 fc=mix(vec3(0.5,0.33,0.1),vec3(1.0,0.82,0.4),clamp(wave*1.6-0.35,0.0,1.0));
 fc*=0.82+0.18*noise21(vec2(fx*30.0,zz*2.0));
 float csh=noise21(vec2(fx*0.25-t*0.03*W,zz*0.08+3.0));
 fc*=1.0-0.3*smoothstep(0.55-uP1*0.3,0.75-uP1*0.3,csh);
 fc=mix(fc,hor,exp(-d*25.0)*0.35);
 col=mix(col,fc,smoothstep(-px,px,d));
 for(int k=0;k<2;k++){
  float fk=float(k);
  float sp=mix(0.03,0.05,fk);float base=-0.54;float L=mix(0.2,0.3,fk);
  float hw=0.010+0.007*fk;float hl=0.035+0.02*fk;
  for(int j=0;j<3;j++){
   float cell=floor(p.x/sp)+float(j-1);
   float hh=hash11(cell*1.7+fk*31.0);
   float cx=(cell+0.2+0.6*hh)*sp;
   float Ls=L*(0.8+0.3*hash11(cell*3.1+fk*7.0));
   float y01=(p.y-base)/Ls;
   float sway=W*0.06*gust*(noise21(vec2(cx*3.0-t*0.9*W,fk*5.0))-0.35+0.25*sin(t*(1.3+0.4*hh)+hh*6.28));
   float xo=sway*y01*y01;
   float dS=max(abs(p.x-cx-xo)-0.0025*(1.0+fk),max(-y01,y01-0.88)*Ls);
   vec3 stc=vec3(0.62,0.46,0.18)*mix(0.85,0.55,fk);
   col=mix(col,stc,smoothstep(px,-px,dS));
   vec2 hc2=vec2(cx+sway*0.81,base+0.9*Ls);
   vec2 tg=normalize(vec2(2.0*sway*0.9/Ls,1.0));
   vec2 r=p-hc2;vec2 e=vec2(dot(r,vec2(tg.y,-tg.x)),dot(r,tg));
   float dH=(length(e/vec2(hw,hl))-1.0)*hw;
   float lt=0.7+0.4*clamp(e.x/hw,-1.0,1.0);
   vec3 hcol=vec3(0.98,0.75,0.32)*lt*mix(0.98,0.72,fk)*(0.85+0.15*step(0.5,fract(e.y/hl*3.0)));
   col=mix(col,hcol,smoothstep(px,-px,dH));
  }
 }
 return vec4(clamp(col,0.0,1.0),1.0);
}
`.trim()},sr={name:"Firefly pond",prompt:"Fireflies over a pond at night with reeds and a full moon",params:[{label:"Fireflies",min:0,max:16,value:12},{label:"Wind",min:0,max:2,value:1},{label:"Moonlight",min:0,max:2,value:1.2},{label:"Ripples",min:0,max:2,value:1}],glsl:`
float fbm(vec2 p){float a=0.5,v=0.0;for(int i=0;i<4;i++){v+=a*noise21(p);p=p*2.03+vec2(17.0,9.0);a*=0.5;}return v;}
const float LINE=-0.1;
vec3 world(vec2 q,float t){
  float px=1.5/uResolution.y;
  vec3 col=mix(vec3(0.04,0.06,0.15),vec3(0.20,0.26,0.45),smoothstep(0.5,-0.1,q.y));
  vec2 m=vec2(0.36,0.24);float dm=length(q-m);
  col+=vec3(0.45,0.5,0.6)*exp(-dm*4.0)*0.55*uP2;
  col+=vec3(0.35,0.38,0.5)*exp(-dm*12.0)*0.7*uP2;
  float cl=fbm(vec2(q.x*2.0-t*0.02,q.y*5.0+t*0.01));
  col=mix(col,vec3(0.22,0.26,0.40)*(0.7+0.9*exp(-dm*3.0)*uP2),smoothstep(0.55,0.75,cl)*smoothstep(0.0,0.2,q.y)*0.7);
  vec2 g=floor(q*45.0);float h=hash21(g);
  vec2 sc=(g+0.5+0.3*(vec2(hash21(g+3.1),hash21(g+7.7))-0.5))/45.0;
  float tw=0.6+0.4*sin(t*(0.5+h*1.5)+h*40.0);
  col+=vec3(0.8,0.85,1.0)*step(0.965,h)*smoothstep(0.006,0.0,length(q-sc))*tw*smoothstep(0.05,0.2,q.y);
  float sh=0.82+0.18*noise21((q-m)*22.0)-0.1*noise21((q-m)*9.0+3.0);
  vec3 moon=vec3(1.0,0.96,0.82)*sh;
  col=mix(col,moon,smoothstep(0.085+px,0.085-px,dm));
  float far=LINE+0.07+0.05*noise21(vec2(q.x*2.5,1.0))+0.02*noise21(vec2(q.x*8.0,4.0));
  col=mix(col,vec3(0.10,0.13,0.23)+vec3(0.05,0.06,0.08)*exp(-abs(q.x-m.x)*3.0)*uP2,smoothstep(px,-px,q.y-far));
  float near=LINE+0.03+0.05*noise21(vec2(q.x*4.0+9.0,2.0))+0.025*noise21(vec2(q.x*14.0,6.0));
  col=mix(col,vec3(0.04,0.06,0.10),smoothstep(px,-px,q.y-near));
  return col;
}
float ring(vec2 p,float k,float t,float asp){
  float P=6.0+3.0*hash11(k*3.7+1.0);
  float u=t/P+hash11(k*5.3+2.0);
  float cyc=floor(u),ph=fract(u);
  vec2 c=vec2((hash11(cyc*1.37+k*11.0)-0.5)*asp*0.8,LINE-0.08-0.3*hash11(cyc*2.71+k*7.0));
  float r=0.02+ph*0.2;
  vec2 e=(p-c)*vec2(1.0,3.0);
  float d=abs(length(e)-r);
  return smoothstep(0.014,0.0,d)*(1.0-ph)*smoothstep(0.0,0.1,ph);
}
vec4 scene(vec2 uv){
  vec2 p=vec2((uv.x-0.5)*uResolution.x/uResolution.y,0.5-uv.y);
  float asp=uResolution.x/uResolution.y;
  float px=1.5/uResolution.y;
  float t=uTime;
  vec3 col;
  float d=LINE-p.y;
  if(d<0.0){col=world(p,t);}else{
    float r=(noise21(vec2(p.x*6.0,d*70.0-t*1.2))-0.5)+0.5*(noise21(vec2(p.x*15.0+t*0.3,d*140.0+t))-0.5);
    float band=noise21(vec2(p.x*3.0,d*90.0-t*0.8));
    r*=0.09*uP3*(0.15+d*3.0)*(0.8+0.4*uEnergy);
    vec2 q=vec2(p.x+r,LINE+d*1.35+0.01*uP3*(band-0.5));
    col=world(q,t)*vec3(0.70,0.80,0.95);
    float br=noise21(vec2(p.x*2.5+t*0.05,d*110.0-t*0.6));
    col*=mix(1.0,0.45+1.0*smoothstep(0.35,0.65,br),clamp(uP3,0.0,1.0));
    col*=1.0-0.35*smoothstep(0.0,0.4,d);
    col+=vec3(0.03,0.05,0.09);
    col+=vec3(0.10,0.12,0.18)*exp(-d*60.0)*0.6;
    float rg=ring(p,0.0,t,asp)+ring(p,1.0,t*0.83+5.0,asp);
    col+=vec3(0.14,0.17,0.26)*rg*uP3*(0.8+0.4*uEnergy);
    for(int i=0;i<4;i++){
      float fi=float(i);
      vec2 c=vec2((hash11(fi*3.3+1.0)-0.5)*asp*0.8,LINE-0.12-0.25*hash11(fi*5.1+2.0));
      c.x+=0.02*sin(t*0.1+fi)+0.01*sin(t*0.23+fi*2.0);
      c.y+=0.004*sin(t*0.7+fi*1.9);
      vec2 e=(p-c)*vec2(1.0,2.6+fi*0.4);
      float pd=length(e)-0.07-0.02*hash11(fi+9.0);
      float notch=max(abs(atan(e.y,e.x)-0.5-fi)-0.25,0.0);
      pd=max(pd,-(notch>0.0?1.0:-1.0)*0.01);
      vec3 pc=mix(vec3(0.05,0.13,0.09),vec3(0.17,0.32,0.22),smoothstep(-0.03,0.03,e.y));
      pc+=vec3(0.15,0.2,0.2)*smoothstep(-0.012,0.0,pd)*step(0.0,e.y)*uP2;
      col*=1.0-0.4*smoothstep(0.02,-0.01,length((p-c-vec2(-0.01,-0.012))*vec2(1.0,2.6+fi*0.4))-0.07);
      col=mix(col,pc,smoothstep(px,-px,pd));
    }
  }
  vec3 fl=vec3(0.0);
  for(int i=0;i<16;i++){
    float fi=float(i);
    if(fi<uP0){
      float h1=hash11(fi*7.31+1.0),h2=hash11(fi*3.17+5.0),h3=hash11(fi*5.53+8.0),z=hash11(fi*2.11+3.0);
      vec2 c=vec2((h1-0.5)*asp*0.95,LINE-0.02+0.32*h2);
      c+=vec2(noise21(vec2(t*0.12+fi*3.1,fi))-0.5,noise21(vec2(fi*1.7,t*0.1+fi*5.7))-0.5)*vec2(0.4,0.2);
      c.y=max(c.y,LINE+0.015);
      float w=0.5+0.5*sin(t*(0.35+0.45*h3)+h3*6.283+0.6*sin(t*0.13+fi));
      float b=smoothstep(0.6,0.97,w);
      b=min(1.2,b*(1.0+0.6*audio(int(mod(fi,8.0)))));
      float rr=0.007+0.009*z;
      vec3 fc=mix(vec3(0.75,1.0,0.35),vec3(1.0,0.85,0.35),h2);
      float dist=length(p-c);
      fl+=fc*b*(0.22*exp(-dist/0.035)+0.6*exp(-dist/(rr*2.5)));
      col+=fc*b*smoothstep(rr+px,rr-px,dist)*1.4;
      col=mix(col,vec3(0.22,0.20,0.08),(1.0-b)*0.7*smoothstep(rr*0.6+px,rr*0.6-px,dist));
      if(p.y<LINE){
        vec2 mc=vec2(c.x,2.0*LINE-c.y);
        vec2 e=(p-mc)*vec2(1.6,0.7);
        e.x+=0.006*uP3*sin(p.y*120.0+t*2.0+fi);
        float dm=length(e);
        col+=fc*b*0.5*(smoothstep(rr*1.2,0.0,dm)+0.4*exp(-dm/(rr*3.0)));
      }
    }
  }
  for(int i=0;i<14;i++){
    float fi=float(i);
    float h=hash11(fi*4.7+2.0),h2=hash11(fi*9.1+5.0),h3=hash11(fi*1.9+11.0);
    float side=h<0.5?-1.0:1.0;
    float bx=side*(0.25+0.75*h2)*asp*0.5;
    float base=-0.58;
    float H=0.35+0.35*h3;
    float sway=(sin(t*0.6*(0.7+0.5*uP1)+fi*1.3)+0.5*sin(t*1.07+fi*2.7)+0.3*(noise21(vec2(t*0.3,fi))-0.5))*0.05*uP1*(1.0+0.3*uEnergy)-side*0.03;
    float s=clamp((p.y-base)/H,0.0,1.0);
    float cx=bx+sway*s*s;
    float w=0.012*(1.0-s*0.75);
    float dd=max(abs(p.x-cx)-w,p.y-(base+H));
    float s2=clamp((p.y-base)/(H*0.75),0.0,1.0);
    float cx2=bx+(sway*1.4-side*0.12*(h2-0.3))*s2*s2;
    float dl=max(abs(p.x-cx2)-0.015*(1.0-s2),p.y-(base+H*0.75));
    vec2 hc=vec2(bx+sway*0.68,base+H*0.82);
    vec2 a=p-hc;a.y-=clamp(a.y,-0.045,0.045);
    float dh=h3>0.35?length(a)-0.018:1.0;
    float dr=min(min(dd,dl),dh);
    vec3 rc=vec3(0.015,0.025,0.03);
    float rim=smoothstep(-0.008,0.0,dr)*smoothstep(cx-0.004,cx+0.01,p.x);
    rc+=vec3(0.25,0.30,0.38)*rim*uP2*0.8;
    rc+=vec3(0.12,0.07,0.035)*smoothstep(0.0,-0.012,dh);
    rc+=fl*0.35*smoothstep(-0.01,0.0,dr);
    col=mix(col,rc,smoothstep(px,-px,dr));
  }
  col+=fl;
  col*=1.0-0.2*dot(p,p);
  return vec4(clamp(col,0.0,1.0),1.0);
}
`.trim()},ir={name:"Storm-tossed galleon",prompt:"An old sailing ship on heavy seas under a stormy sky",params:[{label:"Sea state",min:.3,max:2,value:1.2},{label:"Wind",min:.3,max:2,value:1},{label:"Rain",min:0,max:1,value:.6},{label:"Moonlight",min:0,max:1.5,value:.9}],glsl:`
float fbm(vec2 p){float a=0.5,v=0.0;for(int i=0;i<4;i++){v+=a*noise21(p);p=p*2.03+vec2(17.0,9.0);a*=0.5;}return v;}
float sdSeg(vec2 p,vec2 a,vec2 b){vec2 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.0,1.0);return length(pa-ba*h);}
float sea(float x,float t,float a){
 float y=-0.10;
 y+=a*(0.045*sin(x*3.1-t*1.1)+0.028*sin(x*5.3+t*1.5+1.3)+0.014*sin(x*10.7-t*2.4+0.4));
 y+=a*0.04*(noise21(vec2(x*2.5-t*0.4,t*0.13))-0.5);
 return y;
}
vec3 sky(vec2 q,float t){
 vec2 m=vec2(0.42,0.27);
 float md=length(q-m);
 vec3 col=mix(vec3(0.26,0.28,0.31),vec3(0.07,0.08,0.11),smoothstep(-0.1,0.5,q.y));
 col+=vec3(0.8,0.76,0.62)*uP3*exp(-md*4.5)*0.7;
 col=mix(col,vec3(0.95,0.93,0.82),smoothstep(0.045,0.038,md)*min(uP3,1.0));
 float c=fbm(q*vec2(1.8,3.2)+vec2(t*0.05,0.0));
 float c2=fbm(q*vec2(4.0,6.0)+vec2(t*0.09,-t*0.015)+3.0);
 float cl=smoothstep(0.38,0.62,c*0.75+c2*0.35+0.1*q.y);
 vec3 cc=vec3(0.06,0.07,0.09)+vec3(0.55,0.53,0.46)*uP3*exp(-md*3.0)*(0.3+c2);
 cc+=vec3(0.10,0.11,0.12)*smoothstep(0.5,0.3,c2);
 return mix(col,cc,cl*0.92);
}
vec4 ship(vec2 q,float t,float px){
 vec3 col=vec3(0.0);float a=0.0;
 float mast=min(sdSeg(q,vec2(-0.22,0.0),vec2(-0.22,0.55)),min(sdSeg(q,vec2(0.04,0.0),vec2(0.04,0.70)),sdSeg(q,vec2(0.28,0.0),vec2(0.28,0.56))))-0.014;
 float rig=min(sdSeg(q,vec2(0.72,0.14),vec2(0.28,0.56)),sdSeg(q,vec2(0.28,0.56),vec2(0.04,0.70)));
 rig=min(rig,min(sdSeg(q,vec2(0.04,0.70),vec2(-0.22,0.55)),sdSeg(q,vec2(-0.22,0.55),vec2(-0.5,0.14))))-0.006;
 float ma=smoothstep(px,-px,min(mast,rig));
 col=mix(col,vec3(0.10,0.07,0.05),ma);a=max(a,ma);
 for(int i=0;i<3;i++){
  float fi=float(i);
  float mx=i==0?-0.22:(i==1?0.04:0.28);
  float hgt=i==0?0.55:(i==1?0.70:0.56);
  float gust=0.03+0.018*sin(t*0.7+fi*1.3)+0.01*sin(t*1.9+fi*2.7);
  for(int j=0;j<2;j++){
   float y0=j==0?0.13:hgt*0.58;
   float y1=j==0?hgt*0.52:hgt*0.92;
   float halfw=(j==0?0.12:0.09)*(hgt/0.6);
   float v=clamp((q.y-y0)/(y1-y0),0.0,1.0);
   float xo=gust*sin(3.1416*v);
   float hw=halfw*(1.0-0.12*v);
   float d=max(abs(q.x-mx-xo)-hw,abs(q.y-(y0+y1)*0.5)-(y1-y0)*0.5);
   float sh=0.72+0.3*sin(3.1416*v)+0.14*(q.x-mx-xo)/hw;
   vec3 sc=vec3(0.86,0.82,0.70)*sh*(0.75+0.25*smoothstep(0.0,0.02,-d));
   float sa=smoothstep(px,-px,d);
   col=mix(col,sc,sa);a=max(a,sa);
   float yd=sdSeg(q,vec2(mx-hw-0.02,y1),vec2(mx+hw+0.02,y1))-0.01;
   float ya=smoothstep(px,-px,yd);
   col=mix(col,vec3(0.12,0.08,0.05),ya);a=max(a,ya);
  }
 }
 float fx=q.x-0.04;
 float fy=q.y-0.66-0.015*sin(fx*40.0-t*6.0)*fx*8.0;
 float fd=max(abs(fy)-0.03*(1.0-fx/0.14),max(-fx,fx-0.14));
 float fa=smoothstep(px,-px,fd);
 col=mix(col,vec3(0.75,0.12,0.08),fa);a=max(a,fa);
 float w=mix(0.36,0.52,clamp((q.y+0.12)/0.17,0.0,1.0));
 float hull=max(abs(q.x-0.02)-w,max(q.y-0.05,-0.16-q.y));
 float castle=max(abs(q.x+0.40)-0.12,abs(q.y-0.08)-0.05);
 hull=min(hull,castle);
 hull=min(hull,sdSeg(q,vec2(0.45,0.04),vec2(0.72,0.14))-0.014);
 vec3 hc=vec3(0.20,0.12,0.07)*(0.8+0.5*smoothstep(-0.12,0.05,q.y));
 hc=mix(hc,vec3(0.55,0.38,0.16),smoothstep(0.014,0.006,abs(q.y-0.035)));
 float ports=step(fract(q.x*9.0),0.45)*smoothstep(0.022,0.012,abs(q.y+0.03));
 hc=mix(hc,vec3(0.04,0.03,0.02),ports*0.8);
 hc*=0.85+0.3*clamp(q.x+0.5,0.0,1.0);
 float win=step(fract(q.x*14.0),0.5)*smoothstep(0.025,0.015,abs(q.y-0.085))*step(abs(q.x+0.40),0.08);
 hc=mix(hc,vec3(1.0,0.72,0.30),win*(0.85+0.15*sin(t*1.3)));
 float ha=smoothstep(px,-px,hull);
 col=mix(col,hc,ha);a=max(a,ha);
 return vec4(col,a);
}
vec4 scene(vec2 uv){
 vec2 p=vec2((uv.x-0.5)*uResolution.x/uResolution.y,0.5-uv.y);
 float px=1.5/uResolution.y;
 float t=uTime*uP1;
 float amp=uP0*(1.0+0.25*uEnergy);
 vec3 col=sky(p,t);
 float yh=0.01+0.004*sin(p.x*17.0-t*0.5)+0.003*sin(p.x*31.0+t*0.8+1.0);
 float dh=max(yh-p.y,0.0);
 float rn=noise21(vec2(p.x*12.0,dh*90.0-t*0.6));
 vec3 frefl=sky(vec2(p.x+(rn-0.5)*0.03*(1.0+dh*25.0),yh+dh*1.3),t);
 float glit=smoothstep(0.35,0.75,noise21(vec2(p.x*40.0+t*0.4,p.y*260.0)));
 vec3 far=mix(vec3(0.09,0.13,0.15),frefl*0.9,0.35+0.5*glit);
 far=mix(far,vec3(0.05,0.08,0.10),smoothstep(0.0,0.12,dh)*0.6);
 col=mix(col,far,smoothstep(px,-px,p.y-yh));
 float sx=0.06*sin(t*0.031)+0.05*sin(t*0.017+1.0);
 float sl=sea(sx-0.12,t,amp),sr=sea(sx+0.12,t,amp);
 float ys=0.5*(sl+sr);
 float ang=atan(sr-sl,0.24)*0.85+0.04*sin(t*0.6)+0.02*sin(t*0.23+2.0);
 float scl=0.47;
 vec2 org=vec2(sx,ys+0.004);
 vec2 d=p-org;
 float ca=cos(ang),sa=sin(ang);
 vec2 q=vec2(ca*d.x+sa*d.y,-sa*d.x+ca*d.y)/scl;
 vec4 sh=ship(q,t,px/scl);
 col=mix(col,sh.rgb,sh.a);
 float ysea=sea(p.x,t,amp);
 float dd=max(ysea-p.y,0.0);
 vec3 water=mix(vec3(0.07,0.17,0.19),vec3(0.02,0.05,0.07),smoothstep(0.0,0.25,dd));
 float rip=noise21(vec2(p.x*9.0,dd*40.0-t*0.8));
 vec3 refl=sky(vec2(p.x+(rip-0.5)*0.08*(0.2+dd*3.0),ysea+dd*1.4),t);
 water=mix(water,refl*0.8,0.55*exp(-dd*3.0));
 water+=vec3(0.05,0.08,0.08)*smoothstep(0.6,0.8,noise21(vec2(p.x*14.0+t*0.3,p.y*55.0)));
 water+=vec3(0.12,0.18,0.17)*exp(-dd*30.0);
 float crestH=clamp((ysea+0.10)/max(amp*0.08,0.01),0.0,1.5);
 float streak=noise21(vec2(p.x*6.0-t*0.6,dd*80.0))*0.6+noise21(vec2(p.x*15.0+t*0.3,dd*30.0))*0.4;
 float foam=smoothstep(0.55,0.8,streak*0.6+crestH*0.45)*exp(-dd*14.0);
 foam=max(foam,smoothstep(0.012,0.0,dd)*smoothstep(0.4,1.0,crestH));
 float churn=noise21(vec2(p.x*30.0-t*1.5,dd*60.0+t*0.7));
 foam=max(foam,smoothstep(0.28,0.12,abs(p.x-sx-0.02))*exp(-dd*28.0)*smoothstep(0.35,0.65,churn));
 water=mix(water,vec3(0.78,0.82,0.80),foam*0.85);
 col=mix(col,water,smoothstep(px,-px,p.y-ysea));
 vec2 bq=vec2(0.56,0.02)*scl;
 vec2 bow=org+vec2(ca*bq.x-sa*bq.y,sa*bq.x+ca*bq.y);
 float sp=smoothstep(0.1,0.9,sin(bow.x*3.1-t*1.1+0.6))*clamp(uP0,0.0,1.5)*(0.8+0.4*uEnergy);
 for(int i=0;i<14;i++){
  float fi=float(i);
  float h1=hash11(fi*3.7+1.0),h2=hash11(fi*5.1+2.0);
  float s=fract(t*0.45+h1);
  vec2 vel=vec2(0.05+0.14*h2,0.08+0.12*h1)*1.5;
  vec2 pos=bow+vec2(vel.x*s-0.03+0.04*h1,vel.y*s-0.42*s*s);
  float r=0.009+0.016*s*(0.5+h2);
  float dr=smoothstep(r,r*0.4,length((p-pos)*vec2(1.0,1.3)));
  col=mix(col,vec3(0.82,0.86,0.85),dr*(1.0-s)*sp*0.9);
 }
 float yf=-0.33+amp*(0.06*sin(p.x*2.1-t*1.3+0.5)+0.03*sin(p.x*4.7+t*1.9+2.0))+0.03*amp*(noise21(vec2(p.x*3.0-t*0.5,3.0))-0.5);
 float df=max(yf-p.y,0.0);
 vec3 fw=mix(vec3(0.05,0.12,0.14),vec3(0.01,0.03,0.05),smoothstep(0.0,0.15,df));
 fw+=vec3(0.15,0.2,0.2)*exp(-df*25.0);
 float crestF=clamp((yf+0.33)/max(amp*0.09,0.01),-1.0,1.2);
 float st2=noise21(vec2(p.x*5.0-t*0.9,df*60.0))*0.6+noise21(vec2(p.x*12.0+t*0.4,df*25.0+5.0))*0.4;
 float foam2=smoothstep(0.55,0.8,st2*0.6+crestF*0.4+0.1)*exp(-df*10.0);
 foam2=max(foam2,smoothstep(0.015,0.0,df)*smoothstep(0.2,0.9,crestF));
 float lace=smoothstep(0.62,0.72,noise21(vec2(p.x*8.0-t*0.5,p.y*22.0+t*0.2)))*smoothstep(0.25,0.05,df);
 fw=mix(fw,vec3(0.8,0.85,0.83),max(foam2,lace*0.5));
 col=mix(col,fw,smoothstep(px,-px,p.y-yf));
 for(int i=0;i<2;i++){
  float fi=float(i);
  float dens=70.0-fi*30.0;
  vec2 rp=vec2(p.x+p.y*0.35,p.y);
  float cell=floor(rp.x*dens);
  float h=hash11(cell+fi*91.0);
  float ph=fract(p.y*(1.2-fi*0.3)+uTime*(1.1+0.6*h+fi*0.5)*(0.6+0.4*uP1)+h*7.0);
  float fx=fract(rp.x*dens);
  float drop=smoothstep(0.12,0.0,ph)*smoothstep(0.5,0.2,abs(fx-0.5))*step(h,uP2*0.6);
  col=mix(col,vec3(0.62,0.67,0.72),drop*(0.35+0.2*fi));
 }
 return vec4(clamp(col,0.0,1.0),1.0);
}
`.trim()},wa=(e,n)=>Ie.find(t=>t.id===e).apply(n),pn=(e,n=1)=>({...structuredClone(Ze.find(t=>t.name===e)),enabled:!0,intensity:n}),gn=(e,n,t={})=>({kind:e,enabled:!0,cellSize:12,trail:.8,glow:.75,density:.72,response:1.1,color:n,sourceVisibility:.82,...t}),ke=e=>({ambience:{kind:e,gain:.4},music:{gain:.65},master:{gain:.8}});function nt(e,n,t,o,a,s){const i=wa(a,Ye(o));return s(i),{id:e,name:n,description:t,source:o.kind==="image"?"sample":"procedural",scene:i}}const qo={kind:"procedural",ref:"living-koi"},No={kind:"procedural",ref:"drifting-cloud"},$o={kind:"procedural",ref:"blooming-flower"};function Le(e,n,t,o,a=()=>{}){const s=wa(o,{...Ye({kind:"generated",ref:e}),generator:{glsl:t.glsl,params:structuredClone(t.params)}});return a(s),{id:e,name:t.name,description:n,source:"procedural",scene:s,...t.prompt?{prompt:t.prompt}:{}}}const Fo={kind:"image",ref:"sample.jpg"};var Wo;const Uo=(Wo=Ze.find(e=>/ember/.test(e.name)))==null?void 0:Wo.name;var _o;const Oo=(_o=Ze.find(e=>/caustic/.test(e.name)))==null?void 0:_o.name,rr=[Le("balloons","Hot air balloons rising over rolling hills at sunrise.",Zi,"cinematic",e=>{e.audio=ke("wind")}),Le("fireflies","Fireflies over a pond at night, reeds and a full moon.",sr,"cinematic",e=>{e.audio=ke("water")}),Le("windmill","A windmill turning over a field of swaying wheat.",ar,"cinematic",e=>{e.audio=ke("wind")}),Le("orbit","A space station over the Earth as the sun comes up over its edge.",nr,"cinematic",e=>{e.audio=ke("room")}),Le("galleon","An old sailing ship on heavy seas under a stormy sky.",ir,"cinematic",e=>{e.audio=ke("rain")}),Le("cat","A cat asleep on a windowsill while it rains on the city outside.",er,"cinematic",e=>{e.audio=ke("rain")}),Le("viaduct","A steam train crossing a stone viaduct in the mountains.",or,"cinematic",e=>{e.audio=ke("wind")}),Le("desert-road","A road through the desert at dusk, a storm far off on the horizon.",tr,"cinematic",e=>{e.audio=ke("wind")}),Le("koi-pond","Koi seen from above, bending as they swim under lily pads. Drawn live by code.",Wi,"cinematic",e=>{e.audio=ke("water")}),Le("night-garden","Flowers that open ring by ring, rest, and fold again.",_i,"cinematic",e=>{e.audio=ke("room")}),Le("deep-drift","Jellyfish pulsing upward through deep water, trailing their tentacles.",Vi,"cinematic",e=>{e.audio=ke("water")}),Le("rain-city","A city at night in the rain, mirrored in the wet street.",Xi,"cinematic",e=>{e.audio=ke("rain")}),Le("aurora-lake","Northern lights over mountains and a still lake.",Yi,"cinematic",e=>{e.audio=ke("wind")}),Le("campfire","A campfire under the stars, with sparks and the sound of the fire.",Ki,"cinematic",e=>{e.audio=ke("fire")}),Le("sunset-swell","A striped sun setting over the sea in eight dusk colours.",Ji,"dusk",e=>{e.audio=ke("water")}),Le("lantern-river","Paper lanterns rising over a river at night.",Qi,"cinematic",e=>{e.audio=ke("wind")}),nt("koi-dusk","Koi pond at dusk","Two koi circling in eight dusk colours, with water sound.",qo,"dusk",e=>{e.audio=ke("water"),e.feel={...Jt,glow:.5},Oo&&e.effects.push(pn(Oo,.5))}),nt("cloud-terminal","Cloud terminal","Drifting clouds rebuilt from green characters, with wind.",No,"text",e=>{e.audio=ke("wind")}),nt("bloom-press","Bloom press","A flower opening in newsprint dots on paper.",$o,"newsprint",e=>{e.dither.animate=.15,e.audio=ke("room")}),nt("signal-koi","Signal koi","Koi traced in neon, leaving cells of light where they move.",qo,"neon",e=>{e.treatments=[gn("motion-cells","#19e3ff",{trail:1.4,cellSize:14})],e.effects.push({...pn("sound pulse",.8)}),e.audio=ke("water")}),nt("tracked-garden","Tracked garden","A field of pluses and squares that follows the flower.",$o,"auto",e=>{e.treatments=[gn("tracked-grid","#ffd36b",{cellSize:10,density:.85,sourceVisibility:.35})],e.dither.grid=560}),nt("echo-sky","Echo sky","Cloud edges echoed in moss green, like an old handheld.",No,"moss",e=>{e.treatments=[gn("edge-echo","#c8ffb0",{trail:1.8,response:1.6,sourceVisibility:.6})],e.dither.grid=320,e.audio=ke("wind")}),nt("night-fish","Night fish in the rain","The sample photo in 1-bit Atkinson, with rain falling across it.",Fo,"atkinson",e=>{e.tone={brightness:.6,contrast:.2},e.living=[{kind:"rain",enabled:!0,region:{x:0,y:0,width:1,height:1},intensity:.7,speed:1.2,color:"#ffffff"}],e.audio=ke("rain")}),nt("ember-fish","Ember fish","The sample photo in four ember colours, flowing, by a fire.",Fo,"cinematic",e=>{e.palette={kind:"preset",name:"ember4"},e.dither={...e.dither,mode:"bayer8",grid:360,strength:1},e.tone={brightness:.3,contrast:.1},e.motion={kind:"flow",amount:.03,speed:1.2},Uo&&e.effects.push(pn(Uo,.7)),e.audio=ke("fire")})],lr=["Living scenes","Clips","Pictures"];function cr(e){return e.source.kind==="procedural"||e.source.kind==="generated"?"Living scenes":e.source.kind==="video"?"Clips":"Pictures"}function ur(e){var o;const n=e.scene,t=[e.source.kind==="generated"?"generated scene":e.source.kind==="procedural"?"living scene":e.source.kind==="video"?"clip":"picture",n.dither.mode];return(n.treatments??[]).some(a=>a.enabled)&&t.push("treatment"),(n.living??[]).some(a=>a.enabled)&&t.push("living"),n.effects.some(a=>a.enabled)&&t.push("effects"),(((o=n.audio)==null?void 0:o.ambience.kind)??"none")!=="none"&&t.push("sound"),e.music&&t.push("music"),t}function fr(e,n){const t=(n.query??"").trim().toLowerCase();return e.filter(o=>(n.folder===void 0||o.folder===n.folder)&&(!t||o.name.toLowerCase().includes(t)||o.tags.some(a=>a.toLowerCase().includes(t)))).sort((o,a)=>a.updatedAt-o.updatedAt)}function ka(e,n){if(!n.includes(e))return e;for(let t=2;;t++)if(!n.includes(`${e} ${t}`))return`${e} ${t}`}function Ea(){return`p_${Date.now().toString(36)}_${Math.random().toString(36).slice(2,8)}`}const dr="vibe-curator",vn="projects";function jt(e){return new Promise((n,t)=>{const o=indexedDB.open(dr,1);o.onupgradeneeded=()=>o.result.createObjectStore(vn,{keyPath:"id"}),o.onsuccess=()=>n(o.result.transaction(vn,e).objectStore(vn)),o.onerror=()=>t(new Error("This browser would not open its storage, so projects cannot be saved here."))})}function zt(e){return new Promise((n,t)=>{e.onsuccess=()=>n(e.result),e.onerror=()=>{var o;return t(new Error(((o=e.error)==null?void 0:o.name)==="QuotaExceededError"?"This browser is out of room for projects. Delete some, or save scene files instead.":"The project could not be saved."))}})}const it={async all(){return zt((await jt("readonly")).getAll())},async get(e){return zt((await jt("readonly")).get(e))},async put(e){await zt((await jt("readwrite")).put(e))},async remove(e){await zt((await jt("readwrite")).delete(e))}};function hr(e,n){let t="gallery",o="",a,s=[],i="";const r=new Map,l=(g,x,y,m)=>{const w=h("img",{alt:"",class:"card-thumb"});return typeof g=="string"?w.src=g:g.then(k=>{w.src=k}).catch(()=>{}),h("article",{class:"card"},[w,h("h3",{textContent:x}),...y,h("div",{class:"card-actions"},m)])};function f(g){const x=n(),y=h("div",{class:"card-extra"}),m=(k,B,Y)=>{const T=h("input",{type:"text",value:B});T.setAttribute("aria-label",k);const H=async()=>{await Y(T.value.trim()),await p()};T.addEventListener("keydown",ee=>{ee.key==="Enter"&&H(),ee.key==="Escape"&&y.replaceChildren()}),y.replaceChildren(h("span",{class:"sub",textContent:k}),T,q("OK",()=>void H()),q("Cancel",()=>y.replaceChildren())),T.focus()},w=k=>it.put({...k,updatedAt:Date.now()});return l(g.thumb,g.name,[h("p",{class:"tags",textContent:[g.folder?`in ${g.folder}`:"",...g.tags].filter(Boolean).join(" · ")}),y],[q("Open",()=>x.openProject(g,!1),"primary"),q("Play",()=>x.openProject(g,!0)),q("Rename",()=>m("New name",g.name,async k=>{k&&await w({...g,name:k})})),q("Folder",()=>m("Folder name (empty for none)",g.folder??"",async k=>{await w({...g,folder:k||void 0})})),q("Copy",async()=>{await it.put({...structuredClone(g),id:Ea(),name:ka(g.name,s.map(k=>k.name)),createdAt:Date.now(),updatedAt:Date.now()}),await p()}),q("Scene file",()=>Xt(new Blob([JSON.stringify(g.bundle)],{type:"application/json"}),`${g.name}.vibe.json`)),q("Delete",()=>{y.replaceChildren(h("span",{class:"sub",textContent:`Delete "${g.name}" from this browser? This cannot be undone.`}),q("Delete it",async()=>{await it.remove(g.id),await p()}),q("Keep",()=>y.replaceChildren()))})])}function u(g){const x=n(),y=r.get(g.id)??x.galleryThumb(g).then(m=>(r.set(g.id,m),m));return l(y,g.name,[h("p",{class:"sub",textContent:g.prompt?`Drawn from: “${g.prompt}”`:g.description})],[q("Open and remix",()=>x.openGallery(g,!1),"primary"),q("Play",()=>x.openGallery(g,!0))])}function d(){const g=n(),x=h("div",{class:"tabs"},[q("Gallery",()=>{t="gallery",d()},t==="gallery"?"tab active":"tab"),q(`Your projects${s.length?` (${s.length})`:""}`,()=>{t="projects",d()},t==="projects"?"tab active":"tab")]),y=h("textarea",{rows:2,class:"ask-text",placeholder:"A cat asleep on a windowsill while it rains on the city outside"});y.setAttribute("aria-label","Describe a scene");const m=()=>g.describeScene(y.value);y.addEventListener("keydown",Y=>{Y.key==="Enter"&&!Y.shiftKey&&(Y.preventDefault(),m())});const w=h("section",{class:"hero"},[h("div",{class:"ask"},[y,q("Draw it",m,"primary")]),h("ol",{class:"steps"},[h("li",{},[h("strong",{textContent:"Describe it. "}),"Your own AI writes the picture as code: your coding agent for free, or a key of your own."]),h("li",{},[h("strong",{textContent:"Watch it get it right. "}),"It is shown its own frames and fixes what it sees. Then change anything, in words or with sliders."]),h("li",{},[h("strong",{textContent:"Live with it. "}),"One press makes it your new tab. Or save a page, a GIF or a video."])])]),k=h("div",{class:"start"},[h("span",{class:"sub",textContent:"Or bring a picture or clip to life"}),q("A file",()=>g.chooseFile()),q("The sample photo",()=>g.useSample()),q("Describe a picture…",()=>g.describePicture()),...g.backToEditor?[q("Back to the editor",g.backToEditor,"primary")]:[]]),B=h("div",{class:"home-body"});if(t==="gallery")B.append(h("p",{class:"sub",textContent:'Every scene here is running live. The ones marked "Drawn from" were written by a model from that one sentence and are shown exactly as they came out. Open one to change anything about it.'}),h("div",{class:"cards"},rr.map(u)));else{const Y=[...new Set(s.map(G=>G.folder).filter(G=>!!G))].sort(),T=h("input",{type:"search",placeholder:"Search by name or tag",value:o});T.setAttribute("aria-label","Search projects"),T.addEventListener("input",()=>{o=T.value,L()});const H=h("select",{},[h("option",{value:"",textContent:"All folders",selected:a===void 0}),...Y.map(G=>h("option",{value:G,textContent:G,selected:G===a}))]);H.setAttribute("aria-label","Folder"),H.addEventListener("change",()=>{a=H.value||void 0,L()});const ee=h("div",{}),L=()=>{const G=fr(s,{query:o,folder:a});if(i){ee.replaceChildren(h("p",{class:"notice",textContent:i}));return}if(!s.length){ee.replaceChildren(h("p",{class:"sub",textContent:"Nothing saved yet. Open a gallery scene or start from a file, then press Save in the editor. Projects stay in this browser on this device."}));return}if(!G.length){ee.replaceChildren(h("p",{class:"sub",textContent:"No project matches that search."}));return}ee.replaceChildren(...lr.flatMap(K=>{const Z=G.filter(O=>cr(O.bundle)===K);return Z.length?[h("h2",{textContent:K}),h("div",{class:"cards"},Z.map(f))]:[]}))};L(),B.append(h("div",{class:"filters"},[T,H]),ee)}e.replaceChildren(h("header",{class:"home-head"},[h("p",{class:"brand",textContent:"Vibe Curator"}),h("h1",{textContent:"Describe a scene. Your own AI draws it, live."}),h("p",{class:"sub",textContent:"Living pictures drawn entirely by code, for your new tab. Free and open source. Everything runs and stays on this device."})]),w,k,x,B)}async function p(){try{s=await it.all(),i=""}catch(g){s=[],i=g instanceof Error?g.message:String(g)}d()}return{refresh:p,show(g){g&&(t=g),d()}}}const Un="niamjnjkmfnlpcejieffodipboacfdnm",mr=`https://chromewebstore.google.com/detail/vibe-curator/${Un}`,pr="efpihgaplhabcjgienedleiljpkgoplj",gr="vibe.extensionId",vr="The Vibe Curator extension (0.2.0 or newer) did not answer from this browser.";function br(e=typeof localStorage>"u"?void 0:localStorage){let n=null;try{n=(e==null?void 0:e.getItem(gr))??null}catch{}return n&&/^[a-p]{32}$/.test(n)?n:Un}function Ta(e){return[...new Set([br(e),Un,pr])]}function yr(){var n;const e=(n=globalThis.chrome)==null?void 0:n.runtime;return e!=null&&e.sendMessage?(t,o)=>e.sendMessage(t,o):void 0}const dt={dither:["none","bayer2","bayer4","bayer8","blue-noise","halftone","floyd-steinberg","atkinson"],palettes:["mono","ink-paper","greys4","moss4","ember4","dusk8"],motion:["none","drift","flow"],treatments:["motion-cells","edge-echo","tracked-grid"],living:["rain","fire","light-flicker"],ambience:["none","rain","wind","fire","room","water"],quality:["light","balanced","full"]};function xr(e){const{music:n,...t}=structuredClone(e),o=t.scene;if(dt.dither.includes(o.dither.mode)||(o.dither.mode="blue-noise"),o.palette.kind==="preset"&&!dt.palettes.includes(o.palette.name)){const a=vt[o.palette.name];o.palette=a?{kind:"custom",colors:a.slice(0,16)}:{kind:"auto",count:8}}return dt.motion.includes(o.motion.kind)||(o.motion.kind="drift"),o.treatments&&(o.treatments=o.treatments.filter(a=>dt.treatments.includes(a.kind))),o.living&&(o.living=o.living.filter(a=>dt.living.includes(a.kind))),o.audio&&!dt.ambience.includes(o.audio.ambience.kind)&&(o.audio.ambience.kind="none"),o.quality&&!dt.quality.includes(o.quality)&&(o.quality="full"),o.effects=o.effects.filter(a=>a.enabled),t}async function wr(e,n=yr(),t=Ta()){var s;const o={ok:!1,reason:"unreachable",message:vr};if(!n)return o;const a=JSON.stringify(xr(e));for(const i of[t].flat()){let r;try{r=await n(i,{v:1,type:"scene-file:set",requestId:`web_${crypto.randomUUID().replaceAll("-","")}`,file:a})}catch{continue}const l=r;if((l==null?void 0:l.ok)===!0)return{ok:!0};if(((s=l==null?void 0:l.error)==null?void 0:s.code)==="rejected_scene_file")return{ok:!1,reason:"refused",message:l.error.message??"The extension refused this scene."}}return o}function kr(e){return e.source.kind!=="image"?e:{...e,motion:{kind:"drift",amount:.02,speed:.75}}}const Er=e=>!e||e.brightness===0&&e.contrast===0;function Tr(e){return e.palette.kind==="preset"&&Er(e.tone)}function Sr(e){return{...structuredClone(e),effects:e.effects.map(n=>({...n,enabled:!1})),tone:{brightness:0,contrast:0},dither:{...e.dither,mode:"bayer8",grid:96,strength:1},palette:{kind:"preset",name:"greys4"}}}function Ar(e){const n=a=>a/255<=.04045?a/255/12.92:((a/255+.055)/1.055)**2.4;let t=0;const o=e.width*e.height;for(let a=0;a<o;a++)t+=.2126*n(e.data[a*4])+.7152*n(e.data[a*4+1])+.0722*n(e.data[a*4+2]);return o?t/o:0}const Cr=e=>e<=2?.24:.13;function Mr(e,n){const t=Cr(n);if(e>=t)return null;const o=Math.log(t)/Math.log(Math.max(e,.002));return{brightness:Math.min(.6,Math.round(-Math.log2(o)/3*100)/100),contrast:n<=2?.15:.1}}const Pr=["bayer-1bit","dusk","moss","newsprint"],Sa=12,Bo={width:1080,height:1350},Rr="github.com/shubhamjoshipromail-svg/vibe-curator";function Lr(e,n=Sa){const t=Math.min(30,Math.max(9,n)),o=Pr.filter(l=>l!==e).slice(0,3),a=Math.max(1.5,t/7),s=Math.max(1,t/10),r=[{from:0,to:t-s-a*o.length,look:""}];for(const l of o)r.push({from:r[r.length-1].to,to:r[r.length-1].to+a,look:l});return r.push({from:r[r.length-1].to,to:t,look:""}),r}function Ir(e,n){var t;return((t=e.find(o=>n>=o.from&&n<o.to))==null?void 0:t.look)??""}function Dr(e,n){const t=Math.max(22,e.length/2.5);return e.slice(0,Math.max(0,Math.floor((n-.25)*t)))}function qr(e,n){const t=[];for(const o of e.split(/\s+/).filter(Boolean)){const a=t[t.length-1];a!==void 0&&`${a} ${o}`.length<=n?t[t.length-1]=`${a} ${o}`:t.push(o)}return t}function Nr(e,n){var o,a;const t=Ie.find(s=>s.id===n).apply(e);return t.palette.kind==="preset"&&(t.palette.name==="mono"||t.palette.name==="ink-paper")&&(t.tone={...t.tone,brightness:Math.max(((o=t.tone)==null?void 0:o.brightness)??0,.3),contrast:Math.max(((a=t.tone)==null?void 0:a.contrast)??0,.25)}),t}function $r(e){return e==="generated"?{top:"I TYPED ONE SENTENCE",bottom:"DRAWN LIVE BY CODE. NOT A VIDEO."}:e==="image"?{top:"ONE STILL PICTURE",bottom:"BROUGHT TO LIFE IN PIXELS."}:{top:"A LIVING SCENE",bottom:"REDRAWN LIVE IN PIXELS."}}const bn="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",Go='system-ui, -apple-system, "Segoe UI", sans-serif';async function Fr(e){var L;if(typeof MediaRecorder>"u")throw new Error("This browser cannot record video.");const n=["video/mp4;codecs=avc1.640028","video/mp4","video/webm;codecs=vp9","video/webm"].find(G=>MediaRecorder.isTypeSupported(G));if(!n)throw new Error("This browser has no video format it can record.");const t=30,o=Lr(e.worn,e.seconds??Sa),a=o[o.length-1].to,s=Bo.width,i=document.createElement("canvas"),r=qr(e.caption,30).slice(0,4),l=62,f=60,u=150+r.length*l+30,d=e.frame(5),p={width:s-f*2,height:Math.min(Bo.height-u-180,Math.round((s-f*2)*d.height/d.width))},g=Math.ceil((u+p.height+180)/2)*2,x=document.createElement("canvas");x.width=s,x.height=g;const y=x.getContext("2d"),m=x.captureStream(0),w=m.getVideoTracks()[0],k=new MediaRecorder(m,{mimeType:n,videoBitsPerSecond:14e6}),B=[];k.ondataavailable=G=>{G.data.size&&B.push(G.data)};const Y=new Promise(G=>{k.onstop=()=>G()}),T=$r(e.scene.source.kind);let H="",ee=0;try{k.start();const G=performance.now();for(let K=0;K<a;K=(performance.now()-G)/1e3){const Z=Ir(o,K);Z!==H&&(H=Z,e.show(Z?Nr(e.scene,Z):e.scene));const O=e.frame(K+5);(i.width!==O.width||i.height!==O.height)&&(i.width=O.width,i.height=O.height),i.getContext("2d").putImageData(new ImageData(new Uint8ClampedArray(O.data),O.width,O.height),0,0),y.fillStyle="#08070c",y.fillRect(0,0,s,g),y.textBaseline="alphabetic",y.fillStyle="rgba(236,230,221,0.55)",y.font=`500 26px ${bn}`,y.fillText(T.top,f,96),y.fillStyle="#ece6dd",y.font=`600 50px ${Go}`;let Q=Dr(e.caption,K).length,ue={x:f,y:150+l-14};r.forEach((te,J)=>{const F=te.slice(0,Math.max(0,Q));Q-=te.length+1;const U=150+(J+1)*l-14;y.fillText(F,f,U),(F.length||J===0)&&(ue={x:f+y.measureText(F).width+6,y:U})}),K<o[0].to&&Math.floor(K*2.5)%2===0&&y.fillRect(ue.x,ue.y-40,22,46);const E=Math.min(p.width/O.width,p.height/O.height),A=Math.round(O.width*E),C=Math.round(O.height*E),$=Math.round((s-A)/2),N=u+Math.round((p.height-C)/2);y.imageSmoothingEnabled=E<2&&Math.abs(E-Math.round(E))>.02,y.drawImage(i,$,N,A,C),y.strokeStyle="rgba(236,230,221,0.14)",y.lineWidth=2,y.strokeRect($-1,N-1,A+2,C+2),y.font=`500 26px ${bn}`,y.fillStyle="rgba(236,230,221,0.55)";const R=Z?`LOOK: ${Ie.find(te=>te.id===Z).label.toUpperCase()}`:T.bottom;y.fillText(R,f,g-122),y.fillStyle="#ece6dd",y.font=`600 30px ${Go}`,y.fillText("Vibe Curator: free, open source, runs on your machine",f,g-76),y.fillStyle="rgba(236,230,221,0.55)",y.font=`400 24px ${bn}`,y.fillText(Rr,f,g-38),(L=w.requestFrame)==null||L.call(w),ee++,await la(Math.max(0,(K+1/t)*1e3-(performance.now()-G)))}k.stop(),await Y,Bs(ee,a,t)}finally{w.stop(),e.show(e.scene)}return new Blob(B,{type:n.split(";")[0]})}const Ur="That file type is not supported. Use an image, a video, a music file, or a .vibe.json scene file.";function Or(e,n=""){return e.startsWith("image/")?"image":e.startsWith("video/")?"video":e.startsWith("audio/")?"audio":e==="application/json"||n.toLowerCase().endsWith(".json")?"scene":"unsupported"}function jo(e){return e.split(/[\s,]+/).filter(Boolean)}function Br(e){const n=e.trim().replace(/^```[a-z]*\s*\n?/i,"").replace(/\n?```\s*$/,"").trim();if(!n)throw new Error("Paste an effect first.");if(n.startsWith("{")){let t;try{t=JSON.parse(n)}catch{throw new Error("That looks like JSON but could not be read. Paste the whole reply, or just the shader code.")}if(typeof t.glsl!="string")throw new Error('The pasted JSON has no "glsl" field.');return{name:typeof t.name=="string"?t.name:"pasted-effect",glsl:t.glsl,params:Array.isArray(t.params)?t.params:[],intensity:typeof t.intensity=="number"?t.intensity:1,enabled:!0}}return{name:"pasted-effect",glsl:n,params:[],intensity:1,enabled:!0}}function Gr(e,n,t,o){if(!t||!o)return{width:e,height:n};const a=Math.min(e/t,n/o);return{width:Math.round(t*a),height:Math.round(o*a)}}function jr(){let e=0,n=null;return{begin(){return++e},accept(t,o){return t!==e?(o.release(),!1):(n==null||n.release(),n=o,!0)},isLatest(t){return t===e},current(){return n}}}function zo(e){return new Promise((n,t)=>{const o=new Image;o.onload=()=>o.naturalWidth?n(o):t(new Error("That image has no size of its own, so it cannot be shown.")),o.onerror=()=>t(new Error("That image could not be read.")),o.src=e})}function zr(e){return new Promise((n,t)=>{const o=document.createElement("video");o.muted=!0,o.loop=!0,o.playsInline=!0,o.preload="auto";const a=setTimeout(()=>t(new Error("That video took too long to start.")),15e3);o.onloadeddata=()=>{if(clearTimeout(a),!o.videoWidth){t(new Error("That file has no picture track."));return}o.play().catch(()=>{}),n(o)},o.onerror=()=>{clearTimeout(a),t(new Error("That video could not be played by this browser."))},o.src=e})}async function Dn(e,n){const t=URL.createObjectURL(e);try{if(n==="image"&&e.type==="image/svg+xml"){const a=await zo(t),s=1920/Math.max(a.naturalWidth,a.naturalHeight),i=document.createElement("canvas");i.width=Math.max(1,Math.round(a.naturalWidth*s)),i.height=Math.max(1,Math.round(a.naturalHeight*s)),i.getContext("2d").drawImage(a,0,0,i.width,i.height);const r=await new Promise(l=>i.toBlob(l,"image/png"));if(!r)throw new Error("That drawing could not be read.");return URL.revokeObjectURL(t),Dn(r,"image")}if(n==="image")return{kind:n,element:await zo(t),blob:e,release:()=>URL.revokeObjectURL(t)};const o=await zr(t);return{kind:n,element:o,blob:e,release:()=>{o.pause(),o.removeAttribute("src"),o.load(),URL.revokeObjectURL(t)}}}catch(o){throw URL.revokeObjectURL(t),o}}function pt(e){return new Promise((n,t)=>{const o=new FileReader;o.onload=()=>n(o.result),o.onerror=()=>t(new Error("The file could not be read.")),o.readAsDataURL(e)})}async function Ho(e){return(await fetch(e)).blob()}const ot=document.getElementById("app");async function Hr(){try{const e=await Ns(),n=e.every(o=>o.ok);window.__selftest=e,document.title=n?"selftest: pass":"selftest: fail";const t=h("table",{class:"selftest"});for(const o of e){const a=t.insertRow();a.insertCell().textContent=o.ok?"ok":"FAIL",a.insertCell().textContent=o.name,a.insertCell().textContent=o.detail}ot.replaceChildren(t)}catch(e){document.title="selftest: fail",ot.textContent=e instanceof Error?e.message:String(e)}}const Wr=[{value:"bayer2",label:"Bayer 2×2"},{value:"bayer4",label:"Bayer 4×4"},{value:"bayer8",label:"Bayer 8×8"},{value:"blue-noise",label:"Blue noise"},{value:"halftone",label:"Halftone dots"},{value:"floyd-steinberg",label:"Floyd-Steinberg"},{value:"atkinson",label:"Atkinson"},{value:"none",label:"No pattern"}],_r={mono:"Black and white","ink-paper":"Ink on paper",greys4:"Four greys",moss4:"Moss, 4 colours",ember4:"Ember, 4 colours",dusk8:"Dusk, 8 colours"},Vr={mood:["Mood","cool","warm"],motion:["Motion","still","alive"],depth:["Depth","flat","deep"],glow:["Glow","dim","radiant"],atmosphere:["Atmosphere","clear","hazy"],intensity:["Intensity","subtle","bold"]},Ht={"motion-cells":["Motion cells","Cells of light appear where the picture moves, then fade."],"edge-echo":["Edge echo","A glowing trace follows edges and anything that changes."],"tracked-grid":["Tracked grid","Pluses, squares and pixels follow the subject and its movement."]},Wt={rain:["Rain","Falling streaks inside the area you choose."],fire:["Flame sway","Makes the picture's own flame or candle flicker sideways."],"light-flicker":["Light flicker","A warm pulsing glow around a lamp or fire."]},Xr={none:"None",rain:"Rain",wind:"Wind",fire:"Fire",room:"Quiet room",water:"Water"},Yr={"living-koi":"Koi pond","drifting-cloud":"Drifting clouds","blooming-flower":"Blooming flower"};function St(e){const n=structuredClone(e);for(const t of Ze){if(n.effects.length>=16)break;n.effects.some(o=>o.name===t.name)||n.effects.push(structuredClone(t))}return n}function Kr(e,n,t=!1,o=""){const a=h("details",{open:t});return a.dataset.section=e,a.append(h("summary",{},[e,...o?[h("span",{class:"fold-note",textContent:o})]:[]]),...n),a}function Jr(){const e=h("canvas"),n=h("main",{class:"stage"},[e]),t=h("aside",{class:"panel"}),o=h("div",{class:"home"}),a=h("div",{class:"play-chrome"}),s=h("div",{class:"errors"});s.setAttribute("role","status"),ot.replaceChildren(t,n,o),n.append(a);let i;try{i=dn(e)}catch(c){ot.replaceChildren(h("p",{class:"fatal",textContent:c instanceof Error?c.message:String(c)}));return}let r=St(Ye({kind:"image",ref:""})),l="#0d0b1e, #5a2d82, #f26a5b, #fde9b8",f=!1,u=[],d=Ie[0].id,p="mono",g="home",x=null,y=null,m="Untitled scene",w=!1,k=null;const B=new Set(["This scene","Look","Use it"]);let Y=null,T=!1,H="";const ee=h("p",{class:"agent-status"});let L=null,G=0,K=0;const Z=h("div",{class:"agent-box"}),O=h("p",{class:"sub"});O.setAttribute("role","status");async function Q(c){if(!(!L||!c.trim()))try{O.textContent=await L.ask(c)?"Your agent has it. Watch the picture.":'Kept for your agent. It is not looking here right now, so say "check the studio" in the chat.'}catch(b){O.textContent=b instanceof Error?b.message:String(b)}}function ue(){const c=h("textarea",{rows:2,class:"prose",placeholder:"Make the light warmer. Add fog. Draw a lighthouse in a storm."});c.setAttribute("aria-label","Ask your agent");const b=()=>{const S=c.value;S.trim()&&(c.value="",Q(S))};c.addEventListener("keydown",S=>{S.key==="Enter"&&!S.shiftKey&&(S.preventDefault(),b())}),Z.replaceChildren(h("h3",{textContent:"Ask your agent"}),c,h("div",{class:"row end"},[q("Send",b,"primary")]),O)}const E=h("div",{class:"meter"},Array.from({length:8},()=>h("span")));E.setAttribute("aria-hidden","true");const A=c=>c.kind==="preset"?c.name:c.kind,C=jr();let $=null;const N=()=>$??($=fetch("./sample.jpg").then(c=>c.blob()));function R(c){const b=i.setScene(c);return b.ok?(r=c,w=!0,G++,s.replaceChildren(),!0):(u=b.errors,s.replaceChildren(...b.errors.map(S=>h("p",{textContent:S}))),!1)}let te=null;function J(c,b){const S=Hi(b.tone)||te&&JSON.stringify(b.tone)===JSON.stringify(te),D=c.apply(S?{...b,tone:{brightness:0,contrast:0}}:b);return te=null,!Tr(D)||!i.setScene(Sr(D)).ok?D:(i.render(performance.now()/1e3),te=Mr(Ar(i.renderer.readGrid()),bt(D.palette).length),te?{...D,tone:{...te}}:D)}function F(c,b=!1){const S=structuredClone(r);c(S),R(S),b&&ae()}function U(c,b){const S=c.textContent;c.textContent=b,setTimeout(()=>{c.textContent=S},1400)}async function ie(c,b){try{await navigator.clipboard.writeText(b),U(c,"Copied")}catch{U(c,"Copy was blocked")}}const fe=c=>s.replaceChildren(h("p",{textContent:c})),de=(c,b=2)=>c.toFixed(b),re=(c,b,S,D=0,W=1,_=.01)=>je(c,{min:D,max:W,step:_,value:b,format:se=>de(se,_>=1?0:2)},se=>F(be=>S(be,se)));function ae(){const c=r.dither,b=r.motion,S=h("div",{class:"looks"},Ie.map(v=>{const M=q(v.label,()=>{d=v.id,R(J(v,r))&&(p=A(r.palette)),ae()},v.id===d?"look active":"look");return M.title=v.help,M})),D=r.feel,W=D?[...Xo.map(v=>{const[M,ne,ce]=Vr[v],oe=re(M,D[v],(he,Be)=>{he.feel={...he.feel??Jt,[v]:Be}});return oe.append(h("span",{class:"ends"},[h("span",{textContent:ne}),h("span",{textContent:ce})])),oe}),q("Switch feel off",()=>F(v=>{delete v.feel},!0))]:[h("p",{class:"sub",textContent:"Six controls named for a feeling: warmer, deeper, hazier, more alive."}),q("Use feel controls",()=>F(v=>{v.feel={...Jt}},!0))],_=r.tone??{brightness:0,contrast:0},se=[re("Brightness",_.brightness,(v,M)=>{v.tone={...v.tone??_,brightness:M}},-1,1),re("Contrast",_.contrast,(v,M)=>{v.tone={...v.tone??_,contrast:M}},-1,1)],be=[at("Pattern",Wr,c.mode,v=>F(M=>{M.dither.mode=v},!0)),je("Pixel size",{min:64,max:1024,step:1,value:c.grid,format:v=>`${v} wide`},v=>F(M=>{M.dither.grid=v})),re("Strength",c.strength,(v,M)=>{v.dither.strength=M}),re("Grain motion",c.animate,(v,M)=>{v.dither.animate=M})];c.mode==="halftone"&&be.push(je("Dot size",{min:2,max:32,step:.5,value:c.cell,format:v=>v.toFixed(1)},v=>F(M=>{M.dither.cell=v})),je("Dot angle",{min:0,max:180,step:1,value:c.angle,format:v=>`${v}°`},v=>F(M=>{M.dither.angle=v})));const ye=[at("Colours",[...Object.keys(vt).map(v=>({value:v,label:_r[v]??v})),{value:"auto",label:"Own colours, from the picture"},{value:"custom",label:"Custom"}],p,v=>{p=v,F(M=>{v==="auto"?M.palette={kind:"auto",count:8}:v==="custom"?M.palette={kind:"custom",colors:jo(l)}:M.palette={kind:"preset",name:v}},!0)})];if(r.palette.kind==="auto"&&ye.push(je("How many",{min:2,max:16,step:1,value:r.palette.count},v=>F(M=>{M.palette={kind:"auto",count:v}}))),p==="custom"){r.palette.kind==="custom"&&(l=r.palette.colors.join(", "));const v=h("input",{type:"text",value:l,spellcheck:!1});v.setAttribute("aria-label","Custom colours, as #rrggbb separated by commas"),v.addEventListener("input",()=>{l=v.value,F(M=>{M.palette={kind:"custom",colors:jo(l)}})}),ye.push(h("label",{class:"field"},[h("span",{class:"field-head"},["2 to 16 colours, like #1a2b3c"]),v]))}const Ee=r.source.kind==="procedural"||r.source.kind==="generated",Se=Ee?[h("p",{class:"sub",textContent:"This scene moves by itself."})]:[at("Movement",[{value:"none",label:"Still"},{value:"drift",label:"Drift"},{value:"flow",label:"Flow"}],b.kind,v=>F(M=>{M.motion.kind=v},!0))];b.kind!=="none"&&!Ee&&Se.push(je("Amount",{min:0,max:.2,step:.005,value:b.amount,format:v=>v.toFixed(3)},v=>F(M=>{M.motion.amount=v})),re("Speed",b.speed,(v,M)=>{v.motion.speed=M},0,4,.05));const Ue=(v,M,ne)=>{const ce=h("input",{type:"color",value:M});return ce.addEventListener("input",()=>F(oe=>ne(oe,ce.value))),h("label",{class:"field row"},[h("span",{class:"field-head"},[v]),ce])},ge=(v,M,ne)=>{const ce=h("input",{type:"checkbox",checked:M});return ce.addEventListener("change",()=>F(oe=>ne(oe,ce.checked),!0)),h("label",{class:"check"},[ce,v])},Oe=r.treatments??[],Je=Oe.flatMap((v,M)=>{const ne=oe=>oe.treatments[M],ce=[ge(Ht[v.kind][0],v.enabled,(oe,he)=>{ne(oe).enabled=he})];return v.enabled&&ce.push(h("div",{class:"nested"},[re("Cell size",v.cellSize,(oe,he)=>{ne(oe).cellSize=he},4,48,1),re("Trail",v.trail,(oe,he)=>{ne(oe).trail=he},.05,4),re("Density",v.density,(oe,he)=>{ne(oe).density=he}),re("Response",v.response,(oe,he)=>{ne(oe).response=he},0,3),re("Glow",v.glow,(oe,he)=>{ne(oe).glow=he}),re("Picture underneath",v.sourceVisibility,(oe,he)=>{ne(oe).sourceVisibility=he}),Ue("Tint",v.color,(oe,he)=>{ne(oe).color=he}),q("Remove",()=>F(oe=>{oe.treatments.splice(M,1)},!0))])),ce});Oe.length<4&&Je.push(h("div",{class:"adders"},yn.map(v=>{const M=q(`+ ${Ht[v][0]}`,()=>F(ne=>{(ne.treatments??(ne.treatments=[])).push({kind:v,enabled:!0,cellSize:12,trail:.8,glow:.75,density:.72,response:1.1,color:"#ffd36b",sourceVisibility:.82})},!0));return M.title=Ht[v][1],M})));const et=r.living??[],Wn=et.flatMap((v,M)=>{const ne=oe=>oe.living[M],ce=[ge(Wt[v.kind][0],v.enabled,(oe,he)=>{ne(oe).enabled=he})];if(v.enabled){const oe=q(k===M?"Now drag on the picture…":"Draw its area on the picture",()=>{k=k===M?null:M,ae()});ce.push(h("div",{class:"nested"},[oe,re("Strength",v.intensity,(he,Be)=>{ne(he).intensity=Be}),re("Speed",v.speed,(he,Be)=>{ne(he).speed=Be},0,4,.05),Ue("Colour",v.color??(v.kind==="rain"?"#a9c9e8":"#ff9b38"),(he,Be)=>{ne(he).color=Be}),q("Remove",()=>F(he=>{he.living.splice(M,1)},!0))]))}return ce});et.length<8&&Wn.push(h("div",{class:"adders"},At.map(v=>{const M=q(`+ ${Wt[v][0]}`,()=>{var ne;F(ce=>{(ce.living??(ce.living=[])).push({kind:v,enabled:!0,region:v==="rain"?{x:0,y:0,width:1,height:1}:{x:.4,y:.4,width:.2,height:.3},intensity:.6,speed:1})}),k=v==="rain"?null:(((ne=r.living)==null?void 0:ne.length)??1)-1,ae()});return M.title=Wt[v][1],M})));const wt=r.audio??Qe,It=(v,M=!1)=>F(ne=>{ne.audio=structuredClone(ne.audio??Qe),v(ne.audio)},M),Pa=q(i.sound.started()?"Stop sound":"Start sound",async()=>{i.sound.started()?(i.sound.stop(),x&&i.sound.setMusic(x.url),i.sound.setScene(r.audio)):await i.sound.start(),ae()},i.sound.started()?"":"primary"),Dt=h("input",{type:"file",accept:"audio/*",hidden:!0});Dt.addEventListener("change",()=>{var M;const v=(M=Dt.files)==null?void 0:M[0];v&&X.setMusic(v,v.name).then(ae)});const Ra=[h("p",{class:"sub",textContent:"Sound never starts by itself. Effects can react to it once it is on."}),h("div",{class:"row"},[Pa,E]),at("Ambience",Mt.map(v=>({value:v,label:Xr[v]})),wt.ambience.kind,v=>It(M=>{M.ambience.kind=v},!0)),je("Ambience volume",{min:0,max:1,step:.01,value:wt.ambience.gain,format:de},v=>It(M=>{M.ambience.gain=v})),x?h("div",{class:"row"},[h("span",{class:"sub",textContent:`Music: ${x.name}`}),q("Remove",()=>void X.setMusic(null).then(ae))]):q("Add a music file",()=>Dt.click()),Dt,je("Music volume",{min:0,max:1,step:.01,value:wt.music.gain,format:de},v=>It(M=>{M.music.gain=v})),je("Master volume",{min:0,max:1,step:.01,value:wt.master.gain,format:de},v=>It(M=>{M.master.gain=v}))],La=r.effects.flatMap((v,M)=>{const ne=[ge(v.name.replace(/-/g," "),v.enabled,(ce,oe)=>{ce.effects[M].enabled=oe})];return v.enabled&&ne.push(h("div",{class:"nested"},[re("Intensity",v.intensity,(ce,oe)=>{ce.effects[M].intensity=oe}),...v.params.map((ce,oe)=>je(ce.label,{min:ce.min,max:ce.max,step:(ce.max-ce.min)/200,value:ce.value,format:de},he=>F(Be=>{Be.effects[M].params[oe].value=he})))])),ne}),rn=h("textarea",{rows:3,spellcheck:!1,placeholder:"Paste the effect your agent wrote"});rn.setAttribute("aria-label","Effect from your agent");const Ia=q("Add this effect",()=>{try{X.addEffect(Br(rn.value)).ok&&ae()}catch(v){fe(v instanceof Error?v.message:String(v))}}),_n=q("Copy prompt for your agent",()=>ie(_n,ki(r))),kt=(v,M,ne,ce="Working…")=>{const oe=q(v,async()=>{oe.disabled=!0;const he=oe.textContent;oe.textContent=ce;try{Xt(await X.exportAs(M),ne)}catch(Be){fe(Be instanceof Error?Be.message:String(Be))}finally{oe.textContent=he,oe.disabled=!f}});return oe.disabled=!f,oe},ct=m.replace(/[^\w\- ]+/g,"").trim()||"vibe-curator",Vn=q("Copy scene",()=>ie(Vn,JSON.stringify(r,null,2))),qt=h("input",{type:"text",value:m,class:"name"});qt.setAttribute("aria-label","Scene name"),qt.addEventListener("input",()=>{m=qt.value,w=!0});const ln=q(y?"Save":"Save to your projects",async()=>{try{await X.saveProject(),U(ln,"Saved")}catch(v){fe(v instanceof Error?v.message:String(v))}},"primary");ln.disabled=!f;const Xn=q("Play full screen",()=>Ve("play"));Xn.disabled=!f;const Da=q("Save a copy",async()=>{try{await X.saveProject(void 0,!0),ae()}catch(v){fe(v instanceof Error?v.message:String(v))}}),Ae=r.source.kind==="generated"?r.generator:void 0,Yn=q("Copy its code",()=>ie(Yn,(Ae==null?void 0:Ae.glsl)??""));Ae&&(Y==null?void 0:Y.ref)!==r.source.ref&&(Y={ref:r.source.ref,glsl:Ae.glsl});let Et=null;const Kn=v=>{Et===null&&requestAnimationFrame(()=>{const M=Et;Et=null,F(ne=>{ne.generator.glsl=M})}),Et=v},Jn=()=>Et??r.generator.glsl,Qn=Ae?di(Ae.glsl):[],Zn=(Ae?mi(Ae.glsl).slice(0,12):[]).map(v=>{let M=v.hex;const ne=h("input",{type:"color",value:v.hex,title:`Used ${v.uses} time${v.uses===1?"":"s"}`});return ne.addEventListener("input",()=>{Kn(pi(Jn(),M,ne.value)),M=ne.value}),ne}),Nt=h("textarea",{class:"code",rows:14,spellcheck:!1,value:(Ae==null?void 0:Ae.glsl)??""}),$t=h("p",{class:"sub",textContent:"Changes run as you type. If the code has a mistake, the picture stays as it was."});$t.setAttribute("role","status");let eo=0;Nt.addEventListener("input",()=>{clearTimeout(eo),eo=window.setTimeout(()=>{const v=i.renderer.checkGenerator(Nt.value);$t.className=v.ok?"sub":"notice",$t.textContent=v.ok?"Running.":v.log.trim().split(`
`).slice(0,4).join(`
`),v.ok&&F(M=>{M.generator.glsl=Nt.value})},350)});const Ft=h("details",{class:"making-fold"},[h("summary",{textContent:"Edit the code"}),Nt,$t,h("div",{class:"row"},[q("Show sliders for my changes",()=>ae()),Yn])]);Ft.open=T,Ft.addEventListener("toggle",()=>{T=Ft.open});const qa=!!(Ae&&Y&&Y.glsl!==Ae.glsl),Na=Ae?[h("p",{class:"sub",textContent:"This whole picture is drawn by code, live. Adjust it here; nothing is redrawn from scratch."}),...Ae.params.map((v,M)=>je(v.label,{min:v.min,max:v.max,step:(v.max-v.min)/200,value:v.value,format:de},ne=>F(ce=>{ce.generator.params[M].value=ne}))),...Qn.length?[h("h3",{textContent:"Fine-tune"}),...Qn.map(v=>je(v.label,{min:v.min,max:v.max,step:(v.max-v.min)/300,value:v.value,format:M=>String(Number(M.toPrecision(3)))},M=>Kn(hi(Jn(),v.name,M))))]:[],...Zn.length?[h("h3",{textContent:"Its colours"}),h("div",{class:"swatches"},Zn)]:[],...Ne.sceneFields(),Ft,...qa?[q("Back to how it was made",()=>{const v=Y.glsl;F(M=>{M.generator.glsl=v},!0)})]:[]]:[],Tt=h("p",{class:"sub"});Tt.setAttribute("role","status");const Ut=q("Use as my new tab",async()=>{Ut.disabled=!0;try{const v=await X.useAsNewTab();if(v.ok)Tt.textContent="Done. Open a new tab to see it. It stays on this device.";else if(v.reason==="refused")Tt.textContent=v.message;else{Xt(await X.exportAs("scene"),`${ct}.vibe.json`);const M=h("a",{href:mr,target:"_blank",rel:"noreferrer",textContent:"Vibe Curator extension"});Tt.replaceChildren("The scene file was saved instead, because the extension did not answer from this browser. Add the ",M,' to Chrome, open a new tab, and choose "Use a scene file".')}}catch(v){fe(v instanceof Error?v.message:String(v))}finally{Ut.disabled=!f}},"primary");Ut.disabled=!f;const $a=Ne.available().text||Ne.available().image||Ne.available().music,ut=q("Make a clip to share",async()=>{ut.disabled=!0,ut.textContent="Recording, 12 seconds…";try{const v=await X.exportAs("clip");Xt(v,`${ct}-clip.${v.type.includes("mp4")?"mp4":"webm"}`)}catch(v){fe(v instanceof Error?v.message:String(v))}finally{ut.textContent="Make a clip to share",ut.disabled=!f}});ut.disabled=!f,ut.title="A 12-second tall video: what you typed, the scene playing, and three other looks.";const to=["Use it",[Ut,Tt,h("div",{class:"actions"},[ut]),h("p",{class:"sub",textContent:"Or take it with you:"}),h("div",{class:"actions"},[kt("Web page that plays by itself","html",`${ct}.html`),kt("GIF loop","gif",`${ct}.gif`),kt("Video loop","video",`${ct}.webm`,"Recording…"),kt("PNG picture","png",`${ct}.png`),kt("Scene file","scene",`${ct}.vibe.json`),Vn])]],no=["Look",[S]],oo=["Sound",Ra,wt.ambience.kind!=="none"||x?"set":""],ao=["Create with AI",Ne.section(),$a?"ready":"optional"],so=[["Feel",W,D?"on":""],["Tone",se],["Dither",be],["Colours",ye]],io=["Effects",[...La,_n,rn,Ia],r.effects.filter(v=>v.enabled).length?`${r.effects.filter(v=>v.enabled).length} on`:""],ro=["Performance",[at("Work rate",[{value:"light",label:"Light, 15 frames a second"},{value:"balanced",label:"Balanced, 30 frames a second"},{value:"full",label:"Full, 60 frames a second"}],r.quality??"full",v=>F(M=>{M.quality=v}))]],Fa=Ae?[["This scene",Na,"made by code"],no,oo,to]:[no,ao,...so,["Movement",Se],["Treatments",[h("p",{class:"sub",textContent:"Redraw the picture from its own movement and edges."}),...Je],Oe.filter(v=>v.enabled).length?`${Oe.filter(v=>v.enabled).length} on`:""],["Living effects",[h("p",{class:"sub",textContent:"Bring part of a still to life: rain in the sky, sway in a flame."}),...Wn],et.filter(v=>v.enabled).length?`${et.filter(v=>v.enabled).length} on`:""],oo,io,ro,to],lo=Ae?[...so,io,ro,ao]:[],cn=([v,M,ne])=>{const ce=Kr(v,M,B.has(v),ne??"");return ce.addEventListener("toggle",()=>{ce.open?B.add(v):B.delete(v)}),ce},Ua=t.scrollTop;t.replaceChildren(h("header",{},[q("← Library",()=>Ve("home"),"link"),qt,h("div",{class:"row"},[ln,...y?[Da]:[],Xn]),ee,Z]),s,...Fa.map(cn),...lo.length?[cn(["More controls",[h("p",{class:"sub",textContent:"Fine-tune the dithering, colour and tone, add effects, or write new ones."}),...lo.map(cn)]])]:[]),t.scrollTop=Ua}const we=h("input",{type:"file",accept:"image/*,video/*,audio/*,.json,application/json",hidden:!0}),Ke=h("p",{class:"notice"});Ke.setAttribute("role","alert");const qe=h("div",{class:"drop"},[h("p",{class:"drop-title",textContent:"Drop an image or video"}),h("p",{class:"sub",textContent:"or a .vibe.json scene file"}),h("div",{class:"drop-actions"},[q("Try the sample",()=>void Pe(),"primary"),q("Choose a file",()=>we.click())]),Ke]);n.append(qe,we);function lt(){f=!0,qe.hidden=!0,Ke.textContent="",Ge()}function P(c){g==="home"&&Ve("edit"),Ke.textContent=c,qe.hidden=!1,qe.classList.toggle("over-picture",f)}function I(c){G++,x&&URL.revokeObjectURL(x.url),x=c,i.sound.setMusic(c?c.url:null)}function j(c){y=null,m=c,H="",I(null),k=null}async function V(){const c=C.current(),b={version:1,scene:structuredClone(r),source:r.source.kind==="generated"?{kind:"generated"}:r.source.kind==="procedural"||!c?{kind:"procedural"}:{kind:c.kind,dataUrl:await pt(c.blob)},meta:{name:m}};if(b.source.kind==="procedural"&&r.source.kind!=="procedural")throw new Error("There is no picture yet. Create a scene first.");return x&&(b.music={name:x.name,dataUrl:await pt(x.blob)}),b.meta.tags=ur(b),b}const me=()=>({ok:!0,scene:structuredClone(r)}),z=c=>({ok:!1,errors:c}),le=c=>(c.split(/[\\/]/).pop()??c).replace(/\.[^.]+$/,"")||"Untitled scene";function pe(c){return c&&(p=A(r.palette)),g==="home"&&Ve("edit"),ae(),c?me():z(u)}const X={async loadBlob(c,b,S,D,W){const _=Ie.find(ge=>ge.id===D);if(D&&!_)return z([`There is no look called "${D}". Use one of: ${Ie.map(ge=>ge.id).join(", ")}.`]);const se=C.begin(),be=await Dn(c,b);if(!C.accept(se,be))return z(["Another file was opened before this one finished loading."]);i.setMedia(be.element),j(le(S));const ye=St({...kr(Ye({kind:b,ref:W??S})),dither:r.dither,palette:r.palette,effects:r.effects}),Ee=_??Ie.find(ge=>ge.id===d&&ge.id===mn(r)),Se=Ee?J(Ee,ye):ye;_&&(d=_.id);const Ue=R(Se);return lt(),pe(Ue)},openBuiltin(c,b){if(!_t.includes(c))return z([`There is no built-in scene called "${c}". Use one of: ${_t.join(", ")}.`]);const S=Ie.find(W=>W.id===(b??"dusk"));if(!S)return z([`There is no look called "${b}". Use one of: ${Ie.map(W=>W.id).join(", ")}.`]);C.begin(),i.setMedia(null),j(Yr[c]??c),d=S.id;const D=R(S.apply(St(Ye({kind:"procedural",ref:c}))));return lt(),pe(D)},createGenerated(c,b){const S=c??{},D=String(S.glsl??""),W=i.renderer.checkGenerator(D);if(!W.ok)return z([`The scene did not compile:
${W.log}`]);const _=String(S.name??"").trim()||"Generated scene",se=_.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")||"generated-scene",be={glsl:D,params:Array.isArray(S.params)?S.params:[]};if(f&&r.source.kind==="generated"&&r.source.ref===se&&!b)return X.setScene({...r,generator:be});const ye=Ie.find(ge=>ge.id===(b??"cinematic"));if(!ye)return z([`There is no look called "${b}". Use one of: ${Ie.map(ge=>ge.id).join(", ")}.`]);const Ee=ye.apply(St({...Ye({kind:"generated",ref:se}),generator:be})),Se=xn(Ee);if(!Se.ok)return Se;C.begin(),i.setMedia(null),j(_),d=ye.id;const Ue=R(Ee);return Ue&&lt(),pe(Ue)},async openBundle(c){var W;const b=c;if(!b||b.version!==1||!b.scene||!b.source||b.source.kind!=="procedural"&&b.source.kind!=="generated"&&typeof b.source.dataUrl!="string")return z(["That file is not a Vibe Curator scene file."]);const S=xn(b.scene);if(!S.ok)return S;if(b.source.kind==="procedural"||b.source.kind==="generated"){if(b.source.kind!==S.scene.source.kind)return z(["That scene file does not match its own picture."]);C.begin(),i.setMedia(null)}else{const _=C.begin(),se=await Dn(await Ho(b.source.dataUrl),b.source.kind==="video"?"video":"image");if(!C.accept(_,se))return z(["Another file was opened before this one finished loading."]);i.setMedia(se.element)}if(j(((W=b.meta)==null?void 0:W.name)??le(S.scene.source.ref)),b.music){const _=await Ho(b.music.dataUrl);I({name:b.music.name,blob:_,url:URL.createObjectURL(_)})}const D=R(St(S.scene));return D&&(d=mn(r)),lt(),pe(D)},getScene:me,setScene(c){const b=R(c);return b&&(p=A(r.palette)),ae(),b?me():z(u)},patchScene(c){return X.setScene($s(r,c))},addEffect(c){const b=c,S=i.renderer.checkEffect(String((b==null?void 0:b.glsl)??""));if(!S.ok){const se=[`The effect did not compile:
${S.log}`];return s.replaceChildren(...se.map(be=>h("p",{textContent:be}))),z(se)}const D=structuredClone(r),W={name:b.name||"effect",glsl:b.glsl,params:b.params??[],intensity:b.intensity??1,enabled:!0},_=D.effects.findIndex(se=>se.name===W.name);if(_>=0)D.effects[_]=W;else{if(D.effects.length>=16){const se=D.effects.findIndex(be=>!be.enabled&&Ze.some(ye=>ye.name===be.name));se>=0&&D.effects.splice(se,1)}D.effects.push(W)}return B.add("Effects"),X.setScene(D)},async screenshot(){if(!f)throw new Error("There is no picture yet. Create a scene first.");return i.render(performance.now()/1e3),i.renderer.toPNG(Math.max(1,Math.floor(1024/i.renderer.readGrid().width)))},async bundleForChat(){const{music:c,...b}=await V();if(b.source.kind==="video")throw new Error("A clip is too large to show inside the chat. It is playing in the studio.");const S=C.current();if(b.source.kind==="image"&&S&&"naturalWidth"in S.element){const D=S.element,W=Math.min(1,1280/Math.max(D.naturalWidth,D.naturalHeight)),_=h("canvas",{width:Math.max(1,Math.round(D.naturalWidth*W)),height:Math.max(1,Math.round(D.naturalHeight*W))});_.getContext("2d").drawImage(D,0,0,_.width,_.height),b.source={kind:"image",dataUrl:_.toDataURL("image/jpeg",.85)}}return b},async frames(){if(!f)throw new Error("There is no picture yet. Create a scene first.");const c=r.source.kind==="video",b=performance.now()/1e3,S=[];let D=null;for(const[W,_]of(c?[0,.4,.8,1.2]:[0,.4,18,61]).entries()){c&&W&&await new Promise(Oe=>setTimeout(Oe,400)),i.render(b+_);const se=i.renderer.readGrid();S.push(se);const be=Math.max(1,Math.floor(640/se.width)),ye=se.width*be,Ee=se.height*be;D??(D=h("canvas",{width:ye*2+4,height:Ee*2+4}));const Se=D.getContext("2d");Se.imageSmoothingEnabled=!1;const Ue=W%2*(ye+4),ge=Math.floor(W/2)*(Ee+4);Se.drawImage(await createImageBitmap(new ImageData(new Uint8ClampedArray(se.data),se.width,se.height)),Ue,ge,ye,Ee),Se.fillStyle="rgba(0,0,0,0.6)",Se.fillRect(Ue+6,ge+6,66,22),Se.fillStyle="#fff",Se.font="14px sans-serif",Se.fillText(W?`+${_} s`:"now",Ue+14,ge+22)}return i.render(performance.now()/1e3),{mime:"image/jpeg",base64:D.toDataURL("image/jpeg",.9).split(",")[1],notes:To(Eo(S),r.source.kind!=="generated")}},async exportAs(c,b){if(!f)throw new Error("There is no picture yet. Create a scene first.");if(i.render(performance.now()/1e3),c==="png")return i.renderer.toPNG(b==null?void 0:b.scale);const S={...b,seconds:(b==null?void 0:b.seconds)??wn(r)};if(c==="gif")return Os(i.frames(),S);if(c==="video"||c==="webm"||c==="mp4")return Gs(i.frames(),S);if(c==="clip"){const W=i.frames(),_=String((b==null?void 0:b.caption)??"").trim()||H||m;return Fr({scene:r,worn:mn(r),caption:_,seconds:b==null?void 0:b.seconds,show:se=>{i.setScene(se)},frame:se=>(W.render(se),W.readGrid())})}const D=await V();if(c==="html")return new Blob([js(D,Gi)],{type:"text/html"});if(c==="scene")return new Blob([JSON.stringify(D)],{type:"application/json"});throw new Error(`Unknown format "${c}". Use png, gif, video, clip, html or scene.`)},async setMusic(c,b){return I(c?{name:b??"music",blob:c,url:URL.createObjectURL(c)}:null),c&&!r.audio&&F(S=>{S.audio=structuredClone(Qe)}),w=!0,B.add("Sound"),ae(),{music:(x==null?void 0:x.name)??null}},async saveProject(c,b){var be;if(!f)throw new Error("There is no picture yet. Create a scene first.");c&&(m=c);const D=(await it.all()).filter(ye=>b||ye.id!==(y==null?void 0:y.id)).map(ye=>ye.name);(b||!y)&&(m=ka(m.trim()||"Untitled scene",D),y={id:Ea(),createdAt:Date.now(),folder:b?y==null?void 0:y.folder:void 0});const W=await V();i.render(performance.now()/1e3);const _=await pt(await i.renderer.toPNG(1)),se={id:y.id,name:m.trim()||"Untitled scene",tags:((be=W.meta)==null?void 0:be.tags)??[],folder:y.folder,createdAt:y.createdAt,updatedAt:Date.now(),thumb:_,bundle:W};return await it.put(se),w=!1,Gn.refresh(),ae(),{id:se.id,name:se.name}},async listProjects(){return(await it.all()).sort((c,b)=>b.updatedAt-c.updatedAt).map(c=>({id:c.id,name:c.name,tags:c.tags,folder:c.folder}))},async openProject(c){const b=await it.get(c);if(!b)return z([`There is no saved project with the id "${c}". Use list_projects to see them.`]);const S=await X.openBundle(b.bundle);return S.ok&&(y={id:b.id,createdAt:b.createdAt,folder:b.folder},m=b.name,w=!1,ae()),S},async useAsNewTab(c){if(!f)return{ok:!1,reason:"refused",message:"There is no scene open yet."};if(c&&/^[a-p]{32}$/.test(c))try{localStorage.setItem("vibe.extensionId",c)}catch{}return wr(await V(),void 0,Ta(typeof localStorage>"u"?void 0:localStorage))},say(c){O.textContent=c},editGenerated(c,b){if(!f||r.source.kind!=="generated"||!r.generator)return z(["The open scene is not a generated one. Use create_generated_scene first."]);const S=structuredClone(r.generator.params);for(const[_,se]of Object.entries(b??{})){const be=S.find(ye=>ye.label.toLowerCase()===_.toLowerCase());if(!be||typeof se!="number")return z([be?`The slider "${_}" needs a number.`:`There is no slider called "${_}". This scene has: ${S.map(ye=>ye.label).join(", ")||"none"}.`]);be.value=se}if(Array.isArray(c)&&!c.length)return X.setScene({...r,generator:{...r.generator,params:S}});const D=ma(r.generator.glsl,c);if(!D.ok)return z([D.error]);const W=i.renderer.checkGenerator(D.glsl);return W.ok?X.setScene({...r,generator:{glsl:D.glsl,params:S}}):z([`After the edit the scene did not compile, so nothing changed:
${W.log}`])},aiAvailable:()=>Ne.available(),generateImage:(c,b)=>Ne.generateImage(c,b),generateScene:c=>Ne.generateScene(c).then(b=>(H=c.trim(),b)).then(b=>({name:b.name,notes:b.notes,attempts:b.attempts,reviews:b.reviews})),generateMusic:c=>Ne.generateMusic(c),directScene:c=>Ne.directScene(c),describe(){return{generation:{...Ne.available(),note:"Only what keys the person added allow; null is normal and nothing is missing. Never ask for a key: make pictures with your own image tool if you have one, and draw or write everything else yourself."},looks:Ie.map(c=>({id:c.id,label:c.label,what:c.help})),builtInScenes:_t,ditherModes:Vo,palettes:vt,builtInEffects:Ze.map(c=>({name:c.name,params:c.params})),treatments:Object.fromEntries(yn.map(c=>[c,Ht[c][1]])),livingEffects:Object.fromEntries(At.map(c=>[c,Wt[c][1]])),ambience:Mt,loopSeconds:wn(r),effectContract:qn,generatedSceneContract:Ct,sceneFields:{"motion.kind":"none | drift | flow","motion.amount":"0 to 0.2","motion.speed":"0 to 4","dither.grid":"whole number 16 to 1024 (pixels across)","dither.strength":"0 to 1","dither.animate":"0 to 1","dither.cell":"2 to 32 (halftone dot size)","dither.angle":"0 to 180 (halftone)",palette:'{kind:"preset",name} | {kind:"custom",colors:["#rrggbb",...2 to 16]} | {kind:"auto",count:2 to 16}',"tone.brightness":"-1 to 1","tone.contrast":"-1 to 1",feel:"{mood, motion, depth, glow, atmosphere, intensity} each 0 to 1; leave out for none. mood 0.5 and motion 0.5 are neutral","treatments[]":'{kind, enabled, cellSize 4-48, trail 0.05-4, glow 0-1, density 0-1, response 0-3, color "#rrggbb", sourceVisibility 0-1}; at most 4. Send the whole list',"living[]":"{kind, enabled, region:{x,y,width,height} as 0-1 fractions of the picture from its top left, mask?:[{x,y}] 3-64 points, intensity 0-1, speed 0-4, color?}; at most 8. Look at a screenshot to place the region",audio:"{ambience:{kind,gain 0-1}, music:{gain 0-1}, master:{gain 0-1}}. Sound only plays after the person presses Start sound",quality:"light | balanced | full",generator:'{glsl, params:[{label,min,max,value}] up to 4}: the code of a generated scene. Present only when source.kind is "generated"; change it with create_generated_scene, or patch generator.params to move a slider',"effects[]":"{name, glsl, params:[{label,min,max,value}] up to 4, intensity 0 to 1, enabled}; at most 16"}}}};async function ve(c){try{const b=await c();return b.ok||P(b.errors.join(" ")),b.ok}catch(b){return P(b instanceof Error?b.message:String(b)),!1}}async function xe(c){const b=Or(c.type,c.name);if(b==="unsupported"){P(Ur);return}if(b==="audio"){if(!f){P("Open a picture or clip first, then add the music to it.");return}await X.setMusic(c,c.name);return}if(b==="scene"){await ve(async()=>{let S;try{S=JSON.parse(await c.text())}catch{return z(["That file is not a Vibe Curator scene file."])}return X.openBundle(S)});return}await ve(()=>X.loadBlob(c,b,c.name))}async function Pe(){await ve(async()=>X.loadBlob(await N(),"image","sample.jpg"))}async function Ce(c){return{version:1,scene:structuredClone(c.scene),source:c.scene.source.kind==="generated"?{kind:"generated"}:c.source==="procedural"?{kind:"procedural"}:{kind:"image",dataUrl:await pt(await N())},meta:{name:c.name,description:c.description}}}we.addEventListener("change",()=>{var b;const c=(b=we.files)==null?void 0:b[0];c&&xe(c),we.value=""}),window.addEventListener("dragover",c=>{c.preventDefault(),n.classList.add("dragging")}),window.addEventListener("dragleave",()=>n.classList.remove("dragging")),window.addEventListener("drop",c=>{var S;c.preventDefault(),n.classList.remove("dragging");const b=(S=c.dataTransfer)==null?void 0:S.files[0];b&&xe(b)}),qe.addEventListener("click",c=>{f&&c.target===qe&&(qe.hidden=!0)});let Me=null;const xt=c=>{const b=e.getBoundingClientRect();return{x:Math.min(1,Math.max(0,(c.clientX-b.left)/b.width)),y:Math.min(1,Math.max(0,(c.clientY-b.top)/b.height))}},Re=c=>{if(!Me||k===null)return;const b=xt(c),S=k,D={x:Math.min(b.x,Me.x),y:Math.min(b.y,Me.y),width:Math.max(.02,Math.abs(b.x-Me.x)),height:Math.max(.02,Math.abs(b.y-Me.y))};F(W=>{var _;(_=W.living)!=null&&_[S]&&(W.living[S].region=D,delete W.living[S].mask)})};e.addEventListener("pointerdown",c=>{k!==null&&g==="edit"&&(Me=xt(c),e.setPointerCapture(c.pointerId))}),e.addEventListener("pointermove",Re),e.addEventListener("pointerup",c=>{Me&&(Re(c),Me=null,k=null,ae())});function Ge(){const c=Math.min(2,window.devicePixelRatio||1),b=n.getBoundingClientRect();if(g==="play"){e.style.width="100%",e.style.height="100%",i.renderer.resize(b.width*c,b.height*c);return}const S=i.shape(),D=Gr(b.width,b.height,S.width,S.height);e.style.width=`${D.width}px`,e.style.height=`${D.height}px`,i.renderer.resize(D.width*c,D.height*c)}new ResizeObserver(Ge).observe(n);let On;const sn=()=>{g==="play"&&(ot.classList.remove("idle"),clearTimeout(On),On=setTimeout(()=>ot.classList.add("idle"),2500))};window.addEventListener("pointermove",sn),window.addEventListener("keydown",c=>{c.key==="Escape"&&g==="play"?history.back():sn()});function Aa(){const c=r.audio??Qe,b=c.ambience.kind!=="none"||x!==null,S=q(i.sound.started()?"Sound on":"Start sound",async()=>{i.sound.started()?(D=!D,i.sound.setMuted(D),S.textContent=D?"Sound muted":"Sound on"):(await i.sound.start(),S.textContent="Sound on")},i.sound.started()?"":"primary");let D=!1;const W=h("input",{type:"range",min:"0",max:"1",step:"0.01",value:String(c.master.gain)});W.setAttribute("aria-label","Master volume"),W.addEventListener("input",()=>F(_=>{_.audio=structuredClone(_.audio??Qe),_.audio.master.gain=Number(W.value)})),a.replaceChildren(h("div",{class:"chrome-top"},[q("← Back",()=>history.back()),h("span",{class:"chrome-name",textContent:m})]),h("div",{class:"chrome-bottom"},[...b?[S,W]:[h("span",{class:"sub",textContent:"This scene has no sound. Add some in the editor."})],q("Full screen",()=>{document.fullscreenElement?document.exitFullscreen():ot.requestFullscreen().catch(()=>{})})]))}function Ve(c,b=!0){c!=="home"&&!f&&c==="play"&&(c="edit"),g==="play"&&c!=="play"&&document.fullscreenElement&&document.exitFullscreen(),g=c,ot.className=`view-${c}`,b&&history.pushState({view:c},""),c==="home"&&Gn.refresh(),c==="play"&&(Aa(),sn()),c==="edit"&&ae(),Ge()}window.addEventListener("popstate",c=>{var b;return Ve(((b=c.state)==null?void 0:b.view)??"home",!1)});let Pt=Promise.resolve(),Rt=null;function Ca(c){const D=[3,3.4,21,64],W=Pt.then(async()=>{Rt??(Rt=dn(h("canvas",{width:480,height:270})));const _=Rt;_.setMedia(null);const se=Ie.find(ge=>ge.id==="cinematic"),be=_.setScene({...se.apply({...Ye({kind:"generated",ref:"preview"}),generator:structuredClone(c)}),dither:{...se.apply(Ye({kind:"generated",ref:"preview"})).dither,grid:640}});if(!be.ok)throw new Error(be.errors.join("; "));_.renderer.resize(640,360);const ye=h("canvas",{width:640*2,height:360*2}),Ee=ye.getContext("2d"),Se=[];for(let ge=0;ge<D.length;ge++){_.render(D[ge]);const Oe=_.renderer.readGrid();Se.push(Oe);const Je=ge%2*640,et=Math.floor(ge/2)*360;Ee.drawImage(await createImageBitmap(new ImageData(new Uint8ClampedArray(Oe.data),Oe.width,Oe.height)),Je,et,640,360),Ee.fillStyle="rgba(0,0,0,0.6)",Ee.fillRect(Je+6,et+6,66,22),Ee.fillStyle="#fff",Ee.font="14px sans-serif",Ee.fillText(`${D[ge].toFixed(1)} s`,Je+14,et+22)}const Ue=await new Promise((ge,Oe)=>ye.toBlob(Je=>Je?ge(Je):Oe(new Error("Could not picture the scene.")),"image/jpeg",.88));return{image:{mime:"image/jpeg",base64:(await pt(Ue)).split(",")[1]},notes:To(Eo(Se))}});return Pt=W.catch(()=>{}),W}function Ma(c){const b=Pt.then(async()=>{Rt??(Rt=dn(h("canvas",{width:480,height:270})));const S=Rt;if(c.source==="sample"){const W=new Image;W.src=URL.createObjectURL(await N()),await W.decode(),S.setMedia(W)}else S.setMedia(null);const D=S.setScene({...c.scene,dither:{...c.scene.dither,grid:Math.min(c.scene.dither.grid,480)}});if(!D.ok)throw new Error(D.errors.join("; "));S.renderer.resize(480,270);for(const W of[3,3.1,3.2,3.3])S.render(W);return pt(await S.renderer.toPNG(1))});return Pt=b.catch(()=>{}),b}const Bn=async(c,b,S)=>{Ve("edit"),await ve(()=>X.openBundle(c))&&(S==null||S(),w=!1,b&&Ve("play"))},Ne=Bi({checkEffect:c=>i.renderer.checkEffect(c),checkGenerator:c=>i.renderer.checkGenerator(c),lookAtGenerated:c=>Ca(c),openGenerated:c=>X.createGenerated(c),addEffect:c=>X.addEffect(c),scene:()=>f?r:null,paletteHex:()=>i.renderer.palette().map(gt),loadPicture:(c,b)=>X.loadBlob(c,"image",b),setMusic:(c,b)=>X.setMusic(c,b),patchScene:c=>X.patchScene(c),async sourcePicture(){const c=C.current();if(!c)return null;const b=c.element,S="videoWidth"in b?b.videoWidth:b.naturalWidth,D="videoHeight"in b?b.videoHeight:b.naturalHeight;if(!S||!D)return null;const W=Math.min(1,1024/Math.max(S,D)),_=h("canvas",{width:Math.round(S*W),height:Math.round(D*W)});return _.getContext("2d").drawImage(b,0,0,_.width,_.height),{mime:"image/jpeg",base64:_.toDataURL("image/jpeg",.85).split(",")[1]}},rebuild:()=>ae(),agent:()=>L?c=>{g==="home"&&Ve("edit"),Q(c)}:null},localStorage),Gn=hr(o,()=>({openProject:(c,b)=>void Bn(c.bundle,b,()=>{y={id:c.id,createdAt:c.createdAt,folder:c.folder},m=c.name,ae()}),openGallery:(c,b)=>void Ce(c).then(S=>Bn(S,b)).then(()=>{H=c.prompt??""}),chooseFile:()=>we.click(),useSample:()=>void Pe(),useBuiltin:c=>void ve(()=>X.openBuiltin(c)),describePicture:()=>Ne.openPicture(),describeScene:c=>Ne.openScene(c),galleryThumb:Ma,backToEditor:f?()=>Ve("edit"):void 0}));window.addEventListener("beforeunload",c=>{w&&f&&y&&c.preventDefault()});let jn=-1/0;const zn=c=>{const b=1e3/ai[r.quality??"full"]-2;if(f&&g!=="home"&&c-jn>=b&&(jn=c,i.render(c/1e3),E.isConnected)){const S=i.sound.levels();E.classList.toggle("live",S!==null);for(let D=0;D<8;D++)E.children[D].style.height=`${Math.round(Math.min(1,((S==null?void 0:S.bands[D])??0)*1.6)*100)}%`}requestAnimationFrame(zn)};requestAnimationFrame(zn),R(Ie[0].apply(r)),w=!1,ae();const Hn=new URLSearchParams(location.hash.slice(1)),Lt=Hn.get("agent");history.replaceState({view:Lt?"edit":"home"},""),Ve(Lt?"edit":"home",!1),Lt&&(L=ri(Lt,Hn.get("from")??"",{api:X,onStatus:c=>{ee.textContent=c},onKeys:c=>Ne.useSessionKeys(c),onReplaced(){L=null,Z.replaceChildren(h("p",{class:"sub",textContent:"The studio is open in another window now, with this scene in it."}),q("Use this one instead",()=>location.reload())),ae()},async changedBundle(){if(!f||K===G)return null;const c=G,b=await V();return K=c,b},restore:async c=>{f||(await X.openBundle(c),K=G)}}),ue(),ae()),window.vibe=X}new URLSearchParams(location.search).has("selftest")?Hr():Jr();
