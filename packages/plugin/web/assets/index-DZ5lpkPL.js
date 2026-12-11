var Lo=Object.defineProperty;var Io=(e,n,t)=>n in e?Lo(e,n,{enumerable:!0,configurable:!0,writable:!0,value:t}):e[n]=t;var vn=(e,n,t)=>Io(e,typeof n!="symbol"?n+"":n,t);(function(){const n=document.createElement("link").relList;if(n&&n.supports&&n.supports("modulepreload"))return;for(const a of document.querySelectorAll('link[rel="modulepreload"]'))o(a);new MutationObserver(a=>{for(const r of a)if(r.type==="childList")for(const i of r.addedNodes)i.tagName==="LINK"&&i.rel==="modulepreload"&&o(i)}).observe(document,{childList:!0,subtree:!0});function t(a){const r={};return a.integrity&&(r.integrity=a.integrity),a.referrerPolicy&&(r.referrerPolicy=a.referrerPolicy),a.crossOrigin==="use-credentials"?r.credentials="include":a.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function o(a){if(a.ep)return;a.ep=!0;const r=t(a);fetch(a.href,r)}})();const Yn=["none","bayer2","bayer4","bayer8","blue-noise","halftone","floyd-steinberg","atkinson"],_t=["motion-cells","edge-echo","tracked-grid"],vt=["rain","fire","light-flicker"],Qn=["mood","motion","depth","glow","atmosphere","intensity"],Kt={mood:.5,motion:.5,depth:.25,glow:.3,atmosphere:.2,intensity:.6},We={ambience:{kind:"none",gain:.4},music:{gain:.65},master:{gain:.8}},It=["living-koi","drifting-cloud","blooming-flower"],bn=4e4,Do=["light","balanced","full"],No=["mono","ink-paper","greys4","moss4","ember4","dusk8"],yn=/^#[0-9a-fA-F]{6}$/;function me(e){return typeof e=="object"&&e!==null&&!Array.isArray(e)}function Ae(e){return typeof e=="string"?JSON.stringify(e):String(e)}function Yt(e){const n=[];if(!me(e))return{ok:!1,errors:["scene must be an object"]};const t=(f,v,x,G)=>{(typeof f!="number"||!Number.isFinite(f)||f<x||f>G)&&n.push(`${v} must be a number from ${x} to ${G} (got ${Ae(f)})`)},o=(f,v,x,G)=>{(typeof f!="number"||!Number.isInteger(f)||f<x||f>G)&&n.push(`${v} must be a whole number from ${x} to ${G} (got ${Ae(f)})`)},a=(f,v,x)=>{(typeof f!="string"||!x.includes(f))&&n.push(`${v} must be one of ${x.join(", ")} (got ${Ae(f)})`)};e.version!==1&&n.push(`version must be 1 (got ${Ae(e.version)})`);const r=e.source;me(r)?(a(r.kind,"source.kind",["image","video","procedural","generated"]),r.kind==="procedural"&&a(r.ref,"source.ref",It),typeof r.ref!="string"&&n.push(`source.ref must be text (got ${Ae(r.ref)})`)):n.push("source must be an object");const i=(f,v)=>{if(!me(f)){n.push(`${v} must be an object`);return}typeof f.label!="string"&&n.push(`${v}.label must be text (got ${Ae(f.label)})`);const{min:x,max:G,value:X}=f;typeof x!="number"||typeof G!="number"||typeof X!="number"||!Number.isFinite(x)||!Number.isFinite(G)||!Number.isFinite(X)?n.push(`${v} needs numeric min, max and value`):(x>G||X<x||X>G)&&n.push(`${v}.value must be between its min ${x} and max ${G} (got ${X})`)},s=e.motion;me(s)?(a(s.kind,"motion.kind",["none","drift","flow"]),t(s.amount,"motion.amount",0,.2),t(s.speed,"motion.speed",0,4)):n.push("motion must be an object");const l=e.effects;Array.isArray(l)?(l.length>16&&n.push(`effects can hold at most 16 entries (got ${l.length})`),l.forEach((f,v)=>{const x=`effects[${v}]`;if(!me(f)){n.push(`${x} must be an object`);return}if(typeof f.name!="string"&&n.push(`${x}.name must be text (got ${Ae(f.name)})`),typeof f.glsl!="string"&&n.push(`${x}.glsl must be text (got ${Ae(f.glsl)})`),typeof f.enabled!="boolean"&&n.push(`${x}.enabled must be true or false (got ${Ae(f.enabled)})`),t(f.intensity,`${x}.intensity`,0,1),!Array.isArray(f.params)){n.push(`${x}.params must be a list`);return}f.params.length>4&&n.push(`${x}.params can hold at most 4 entries (got ${f.params.length})`),f.params.forEach((G,X)=>i(G,`${x}.params[${X}]`))})):n.push("effects must be a list");const d=me(r)&&r.kind==="generated",u=e.generator;if(d){me(u)?(typeof u.glsl!="string"?n.push(`generator.glsl must be text (got ${Ae(u.glsl)})`):u.glsl.length>bn&&n.push(`generator.glsl can be at most ${bn} characters (got ${u.glsl.length})`),Array.isArray(u.params)?(u.params.length>4&&n.push(`generator.params can hold at most 4 entries (got ${u.params.length})`),u.params.forEach((v,x)=>i(v,`generator.params[${x}]`))):n.push("generator.params must be a list")):n.push('generator must be an object with glsl and params when source.kind is "generated"');const f=v=>Array.isArray(v)&&v.some(x=>me(x)&&x.enabled===!0);f(e.treatments)&&n.push("treatments need a picture, clip or built-in scene; a generated scene draws its own movement"),f(e.living)&&n.push("living effects need a picture, clip or built-in scene; a generated scene draws its own movement")}else u!==void 0&&n.push('generator is only used when source.kind is "generated"');const h=e.dither;me(h)?(a(h.mode,"dither.mode",Yn),o(h.grid,"dither.grid",16,1024),t(h.strength,"dither.strength",0,1),t(h.animate,"dither.animate",0,1),t(h.cell,"dither.cell",2,32),t(h.angle,"dither.angle",0,180)):n.push("dither must be an object");const y=e.palette;if(!me(y))n.push("palette must be an object");else if(y.kind==="preset")a(y.name,"palette.name",No);else if(y.kind==="custom"){const f=y.colors;Array.isArray(f)?((f.length<2||f.length>16)&&n.push(`palette.colors needs 2 to 16 colours (got ${f.length})`),f.forEach((v,x)=>{(typeof v!="string"||!yn.test(v))&&n.push(`palette.colors[${x}] must look like #rrggbb (got ${Ae(v)})`)})):n.push("palette.colors must be a list")}else y.kind==="auto"?o(y.count,"palette.count",2,16):n.push(`palette.kind must be one of preset, custom, auto (got ${Ae(y.kind)})`);const g=(f,v)=>{(typeof f!="string"||!yn.test(f))&&n.push(`${v} must be a colour like "#a1b2c3" (got ${Ae(f)})`)},E=(f,v)=>{typeof f!="boolean"&&n.push(`${v} must be true or false (got ${Ae(f)})`)},k=(f,v,x,G)=>{if(f!==void 0){if(!Array.isArray(f)){n.push(`${v} must be a list`);return}f.length>x&&n.push(`${v} can hold at most ${x} entries (got ${f.length})`),f.forEach((X,M)=>me(X)?G(X,`${v}[${M}]`):n.push(`${v}[${M}] must be an object`))}};if(k(e.treatments,"treatments",4,(f,v)=>{a(f.kind,`${v}.kind`,_t),E(f.enabled,`${v}.enabled`),t(f.cellSize,`${v}.cellSize`,4,48),t(f.trail,`${v}.trail`,.05,4),t(f.glow,`${v}.glow`,0,1),t(f.density,`${v}.density`,0,1),t(f.response,`${v}.response`,0,3),g(f.color,`${v}.color`),t(f.sourceVisibility,`${v}.sourceVisibility`,0,1)}),k(e.living,"living",8,(f,v)=>{if(a(f.kind,`${v}.kind`,vt),E(f.enabled,`${v}.enabled`),t(f.intensity,`${v}.intensity`,0,1),t(f.speed,`${v}.speed`,0,4),f.color!==void 0&&g(f.color,`${v}.color`),!me(f.region))n.push(`${v}.region must be an object with x, y, width and height`);else for(const x of["x","y","width","height"])t(f.region[x],`${v}.region.${x}`,0,1);f.mask!==void 0&&(!Array.isArray(f.mask)||f.mask.length<3||f.mask.length>64?n.push(`${v}.mask must be a list of 3 to 64 points`):f.mask.forEach((x,G)=>{me(x)?(t(x.x,`${v}.mask[${G}].x`,0,1),t(x.y,`${v}.mask[${G}].y`,0,1)):n.push(`${v}.mask[${G}] must be an object with x and y`)}))}),e.feel!==void 0){const f=e.feel;if(!me(f))n.push("feel must be an object");else for(const v of Qn)t(f[v],`feel.${v}`,0,1)}if(e.audio!==void 0){const f=e.audio;!me(f)||!me(f.ambience)||!me(f.music)||!me(f.master)?n.push("audio must be an object with ambience, music and master"):(a(f.ambience.kind,"audio.ambience.kind",["none","rain","wind","fire","room","water"]),t(f.ambience.gain,"audio.ambience.gain",0,1),t(f.music.gain,"audio.music.gain",0,1),t(f.master.gain,"audio.master.gain",0,1))}if(e.quality!==void 0&&a(e.quality,"quality",Do),e.tone!==void 0){const f=e.tone;me(f)?(t(f.brightness,"tone.brightness",-1,1),t(f.contrast,"tone.contrast",-1,1)):n.push("tone must be an object")}return n.length?{ok:!1,errors:n}:{ok:!0,scene:e}}function Ve(e){return{version:1,source:e,motion:{kind:"none",amount:.03,speed:.75},effects:[],dither:{mode:"bayer4",grid:320,strength:1,animate:0,cell:6,angle:45},palette:{kind:"preset",name:"mono"},tone:{brightness:0,contrast:0}}}function Qt(e){const{kind:n,speed:t}=e.motion;if(n==="none"||t<=0)return 4;const o=(n==="flow"?2*Math.PI:4*Math.PI)/t;return Math.min(8,o)}function jt(e){if(!/^#[0-9a-fA-F]{6}$/.test(e))throw new Error(`Not a #rrggbb colour: ${e}`);const n=parseInt(e.slice(1),16);return[n>>16&255,n>>8&255,n&255]}function at(e){return"#"+e.map(n=>Math.max(0,Math.min(255,Math.round(n))).toString(16).padStart(2,"0")).join("")}function $e(e){return e<=.04045?e/12.92:Math.pow((e+.055)/1.055,2.4)}function Fo(e,n,t){return $o($e(e),$e(n),$e(t))}function $o(e,n,t){const o=Math.cbrt(.4122214708*e+.5363325363*n+.0514459929*t),a=Math.cbrt(.2119034982*e+.6806995451*n+.1073969566*t),r=Math.cbrt(.0883024619*e+.2817188376*n+.6299787005*t);return[.2104542553*o+.793617785*a-.0040720468*r,1.9779984951*o-2.428592205*a+.4505937099*r,.0259040371*o+.7827717662*a-.808675766*r]}function rt(e){return Fo(e[0]/255,e[1]/255,e[2]/255)}const pt={mono:["#000000","#ffffff"],"ink-paper":["#1b1a17","#f2ead8"],greys4:["#000000","#555555","#aaaaaa","#ffffff"],moss4:["#0f2a1d","#2f5d3a","#7fa650","#d7e8a0"],ember4:["#1a0f1f","#7a1f3d","#e2622b","#ffd9a0"],dusk8:["#0d0b1e","#2a1f4e","#5a2d82","#b0408c","#f26a5b","#f9b26a","#fde9b8","#ffffff"]},Uo=16384;function wn(e,n){const t=rt(e),o=rt(n);return(t[0]-o[0])**2+(t[1]-o[1])**2+(t[2]-o[2])**2}function Bo(e,n){const t=e.width*e.height,o=Math.max(1,Math.ceil(t/Uo)),a=[];for(let h=0;h<t;h+=o){const y=h*4,g=e.data[y+3]/255;a.push([Math.round(e.data[y]*g),Math.round(e.data[y+1]*g),Math.round(e.data[y+2]*g)])}const r=h=>{let y=0,g=0;for(let E=0;E<3;E++){let k=255,f=0;for(const v of h)v[E]<k&&(k=v[E]),v[E]>f&&(f=v[E]);f-k>y&&(y=f-k,g=E)}return{widest:y,channel:g}},i=a.length?[a]:[];for(;i.length&&i.length<n;){let h=-1,y={widest:0,channel:0};if(i.forEach((f,v)=>{const x=r(f);x.widest>y.widest&&(h=v,y=x)}),h<0)break;const g=i[h],E=y.channel;g.sort((f,v)=>f[E]-v[E]);let k=g.length>>1;for(;k>1&&g[k][E]===g[k-1][E]&&g[k][E]!==g[0][E];)k--;g[k][E]===g[0][E]&&(k=g.findIndex(f=>f[E]!==g[0][E])),i.splice(h,1,g.slice(0,k),g.slice(k))}const s=new Set,l=[];for(const h of i){const y=[0,0,0];for(const k of h)y[0]+=k[0],y[1]+=k[1],y[2]+=k[2];const g=[Math.round(y[0]/h.length),Math.round(y[1]/h.length),Math.round(y[2]/h.length)],E=at(g);s.has(E)||(s.add(E),l.push(g))}const d=[0,0,0],u=[255,255,255];return l.length===0?[d,u]:(l.length===1&&l.push(wn(l[0],d)>=wn(l[0],u)?d:u),l)}function gt(e,n){return e.kind==="custom"?e.colors.map(jt):e.kind==="auto"?n?Bo(n,e.count):pt.mono.map(jt):(pt[e.name]??pt.mono).map(jt)}function Go(e){const n=[...e].sort((t,o)=>rt(t)[0]-rt(o)[0]);return Array.from({length:8},(t,o)=>n[Math.round(o*(n.length-1)/7)])}const Oo="vu4STdC7Wim0BqN/O26qyDdnzJTrtUyaezv4mDXlQxrSO/qezjxuD4fhOXr6Wa4HZLo3HJFhv/tWj2bx0rRhGXU9suAEPf+ITeJmG9D8EHsi9wxAXgHYKL1oHoDRY6t3ik+uLBe89y/OHbyeDzCF7SR726zyMEmmKeSjIVQBiOOgKIVkm3GpFcI277BKlGDns1CAweJ1ilbuCNyxTQn+K8EF11+BolSWd1zrSdRw3E7AlwxZdMkDd9UTRHqsMNZIDPnFHOsu012ZdSaJAcEvQ43WH6EssRjNnUSQL3a9lVjrcJDzQeQB3D6oB4q2HKY5bP5Dixnrlrhfi8Pc/pltuV+TQVe0kEb0CtrJVPR33qcIbPNYkEL/MW64XPUU3z4XojoSwyJpsCfA/mszWPaOAssgtd+iOlEk9zhuCFs/HOYv03bbEHkit4Q6Z6winBVazDS0E+Zkv4IN6CPJnmB/0GXjr1J7049Ofxmc4r8pYuecUngtZNWA5BGcsyyRza2AvwSmKfvJZt9QoQ/nQmq4+H6YSNN7BZ9R0aiJSzG08ybAgi6b6g0272PXQ4ULerBFg9oN9cMGrmjKVdX0dw/vRlbzaYo4mAKpKPJ3vpHcLkwf4XMppsol9DxlEnjXDlGUA0z9Fl+8o8sHsSXIT+/MEDC9qFmRRyuVPIQdS6ReJZ56ILVOwFrtQ4zGGzVcCYbHowO+Ve0/Yo0a4738jGipNt+2ccmEQiN1i1j1p2w3j135bEAheuK6/Qmr5zTC4IrXxz/qCuJ8GLluWNaf/a5y5mFA/IgXl9q5c6BTOSHix3xinD4g2Zb6SuMwkxDbH6PiGpbM8KQSV3PZYHmSAm47EGGlknEloNgw9gaDSSPPOhaVtWwyxXcISi7UAJW4RQr3KRHxrlkEa7YXxmNGg8JyQ7d9B2I10oshQ8cVtu1Trvx/GNg1ykpjka0/4LhmkFTxK9sNqetZ4qj4gF7ub6FbibnRT3rpoDfco3zqr/0xANFWKd+ev0vstJov+Ugj0JgtSO1YsYf/DcwicpgY7QGqwYBYjUginTlrHcAryxPmL9pCapExHMyGDFU9JwubXeaMqftIhhx1AmffflykiHMJw5C7AmkdpzuB6U/HNH7WbkURz/K5esgP0JVEsItPfqsdmwLlqb1IY+yZ1b11SLV4OhVsuTDP96g7HboL2DTqXt4geD7xwXXdW7oP9V6jPiX5n3E3AmH6h1PsdAf1OtNj/HvLWRRw/ia2G2eN3RjOJO2X1AtlmleJyVLvjWq9G7E4+6rSmC1OB50tqYkfweaMu1IorNyTQiq6GNlZoyK5CU21OPKIPJfRfET5MFfwhmPBT4LvQN4VK+ZyqyRG+FSdaolRDl/litDzakTadU4IYhrhh8hNG6XjaKsykM1pheEra58kw90FVqcRya8EnUCsBzKlIrF/v0udCTjHlAB91xHkLL5/F649HoLMDPyYstJ2pwll6HfDBoJG/3kU8EWXyO4LgEurdi/pj1CDbcUg33L6WsltBf5o0ob1XtmpLcNBdJbXROxvw16ZtjFnPyDxL0f/O5kt9Vadyw62US2tEHlXsehiG/a5adUj5Dj3fkvMjxPlSZk0rR9CuRRwSvFhtPQFaKgkkwL4SRbmpst+VpTFfboSsm053SVikuDFYNs+IY011plGiA08obgVXrEOpDt6oCfdg1jqeqIo6IQQkh9XyTf9Vd01qNJ7WooD468QZyDaXo7PDIut7zp0HIOi+bnPbAG+J8xf/XdOz4Yv62gh9MJftxfEB9VPkb87z6g1hbOcEojLeGQn7Ty8K29D0eydT/YiRexzTsQApfQ0CWhNFaXyVHTkqyGSA/GcxFTTs0YBcjn3lG82+mUE4lBu2+4eSnC1Qgy9kA+i3VT1oieCOwGqesGfGC+EXM5HupfZhzndgTGRCUPB22ZBI3MHkHzcluyJUSanxxezeZ4kuQlhfOfSLOWf803GaxiYfAy/V7bUZjHkWrv82Zshbd9VJsaeXR22+Z9ZfjOo5rVM/zgaXC7OD7DlYIdJ6jJa/4lAxy6jA2CCGl0yf/5HzTXabPyPFvGXCD6PZws/6owOfP0Ec+lJ0WMXzuoOixx92Jqu7b+hTG3GPgrYI5HTrRTXnfZTuo37SdevzgCmJbRekxtGK3NOuIHRH695xliyMqZFty+oEoY3qytquFHPXxAqZ0N3Fukqf5r5dLpkDYFNcRuFEG05w5socpLoY4ngBu6lwuCfzCNg4VL0K6IU89Jl4onWavW+c++ORPubOum8ic0I2oezWdwbUjGl9D7J7jKxQ+bWIXkK5EMWUzW9cE2DOFt8BT/rpxKXQs6IcEwjmRJaHD2TBVDUGcgAdiWjcUv2mF8x+wanv4vQAFabIZBfxSePpVrwsmPC+KrUEfojr8oU97VpjDZ1u2UC3Ta9fclA96DOXeEloGOBst1Y8g00rBzGR5J0PGTvR4Hjb7jgBXjzTQzMPpQui3YhmHtCktpmLpBK3Q78yiXrslr+kQvlcbh/Kat4tzjmTi6QGsSF0lV36LcezuUoEbQtxRU4T6nQn2u6gxveUATbPVrrwFcJ6qHVHX2vXEmReT0ZoSpTpzEGTuwQSP6GEsD3bK09YeYpjQBqn1GDpG6S/VukiPdjGT7dMPpwobz0Z7TQDi+qgT91U8QzlyDZDKnNhGrH7GXUk8Rn2ZYczGabB0namAi3of9C1zTzCsjeUBp21Am+LITFAVusRxN/LJUafqBszPQluwH2Z+a8b/YsTu+tGEGCHvs8h7MzcVLeOrl9KPNwTRplwIUWs19CL76fO+ZMcZrsbrSWJdDlXcZK2Dj/TRWVXOCOpUQRgzueYtgON9ybvE+pFlgD8r6lJovoWssUiOPPLZtV3XSZ+IAD7ocfqcoRRYge8miNOqoI7m2sA4vbNK4cbyrPs1XUA8B/llZzAPAqbuKa0n5EDvhyGa8zoL44gK4L7zwlxRlmrlfQaTP7W+E11lDED/x3mCOFWOe5ZHrHTu2GYf0ijvBEH7T7xI1e1oC1MGYhntVhxUuP/WZQBfVEbseKsEzXlt9BD7OSfSSnvAl4QLAtVNu3MsobRSfwnBPXOQahcDSqeN9oLEcZsD4J9knE6FWKN6sB0nYX3qNg1ZMVXukIhTUge/HFTgPNZJPwo96KaccVSPeRcqPTBkByr5LFSti7FVScDc2E5ZrKWYwWd68I8R9/7UAplcV9HLoq+jZ2p1j+vaJhLdyg9ERvKloavQLpfqJkCuVSfraN+lYn6nsNYOfIOeupYjRxJ+qk0yySQr5s2Jtes+lGMu9TebSa3CLLbARGixlyNoUWq+GDNvhQlzrQJazDMfRfLcoUaLU99ZWCJHKMTQb4wBB5PWf/W96hMFETy4MMa6uQAuNBDFK3Ppjo06r5vlzlxgVBzZxvrh5041WHQhGdHuRDn9yLHKQvSbL/G9m2nkuP2rMCwB58EPm3dCX3T9ohymSi0W6K7Q9/Jlk4gQmmJ1P+t2AM1S3wwge1/3feyGuGu3gDT9RcyuEBWMRrPB9m8DBVgp1J0WSSQd2nN5S6fP8zhR72KmLVsGjHF99K0nqacIwk6kiIZUySNhxjkUysDVfpNvx1uBNqiaYxl/OCy6QXxuk387ArwwOIWsYIYEETWcJJqMiTGkX6jLZtkx3sNRZOyHSfvhDebaDUvQAw7NMnpsORI0CZ8iTWdRRV3wRDYowjcgmFUehr9Bl77qXhjq/pDXg5VOigMQZR8jyxYb+V8ag4Hfs/rCbrWT/1nmlAjW4XYKjkfFG8QezGqCm6eta04Fyo3BuYOK5O1DEec8sqa5nXvACBzXLknSnNhArXLGUA435dkMl8FIqwIH+4E/jNSO4G0DIOoV8IhklqkfwzC0qWyD14us8njqFnu08D9z1WIP1osCRbu30Wp1XnRbmCzVCy2Qgz9EvNatlR5FyiLYW4clfB+YTbtTP10A9WoXHxFCn9VA5j4AX7PonaoIKs3o00nEfwDzrbZvwxdKBZ+hiTJkV2uWWnBTeZEDLGdQ3WOpsoj2k8IW+ZF6VA5CaxhLtnjqvqhkd5vhPrLF8dwgp2uBTTjMSYSrUHkMQR2z+nb7/2nuQjjuh2/bOLRvCVU/wa4rER5sdS335dv3jYXjnlR9ggNqHKKVurS8l58EVl7VDhYCxt9R6BzkfuJq97LtUKYTkVVtZEwB1i4AStI2apf89IW6aNA7ss6h2XAMUenQd9wm8K8Y7kc5cGtDGa0SiJPauADK1d6DepaYkEXepMjt+DzLNwK6JQgSrCbefHRAFtK+97NP9Iqms98VKP+WvRVvZDtlUYNtQg+lnagxGlwQb7ylLhLp10F1LR+JjDFbgmSJoN+YcK7dWdSoU0EZLywou3DWnOlhOH1bEte0a1KKQYlNyBpcFmRYqoGUpu8lR3JppBisYF1vC8NEYfgWr/qnjtZT+sxmg8FPqmXN6uVDkZ1UatIVvtvApcossL6DuEwGEkPP0PnOd1NMblti+U2mLnErdrTYQok3bJ4aU8WwA1uhzXVzKUt3HJGtFwKIHgn133hN11MkyA/BvfX5dv1QLvec5sUyq6CPRkjAFDzhmuM3zTHf6vXBKyCFQq2JTL41GXeucf9gBTjjBHm/0TvHQnkzgVv57RJJlwM7IW+EetMpoLrOJ+00KZIFCj+miHTPOgWzCaP8/sZ4f2eLEThmwlxweiYs983a/vfQeyYz3uBMiwV/UCaudAyIpMwyaAXedQw0WOElyqccDgfSfBDLlvBNuG4xd7Lp89vBpL8Teq+4I6tkiMK0ERYMHWUY/NpE9t4n1EjrVWpw7zZJPgpBLShx32M7fwLdkNOrJa6pY3yimyR27CpE/UZJbncMRgDEzTZ/IVwqTldJofOekqFn7aLhKhI+szGd98KtEFOXK9KGulX891GYVMlfVvEEbSd1P3lRHuWgD5Ht4LNY8k3Jy9G5Yu2WxWIr3zWISmcfhAlMD+Wc9xw2KVu0J2sf5Lj/E64wGVR6Tjyl0kxIamIuQUf2HONY28gK9No85XsH0/celSroAE/ohLDrDeA8hbrQplNoOtCor7SgvZnlsiyQtVs3PBKv9mNQR5oNgz/miRrcI/oiDYQmsoiP15F+MC9iuMC+E/y6s215UsZTyWH+B6tuwbSeE7IaZs8xiE6Wqc2RqLTdcPu46s8kQYV7sCSy/bB/x7qQ7uxQVjQb6UT8ytYcF0nV0easB4+rt+7k7EKUWQ055dstuByzdQvjOqQX35MqNegutTH79p5pd6zfBec5RKZOJXnDuq2SLyMmmfE0H5MBPojO8GRhhT1g6kh2LlBXMr8m0BVSazk+IE1CBgxQbptD4Wc94uhgqyPiabtx7osCzCGHbQUo5tpoMd53nUj1TYuChRnOCJrCdwNvsWzKpTvxSIxJvsaRJ2WI3rsUuZaSLIlNBFnvhS0m/hD4A7yguCQJL4Lg==",Jn=Uint8Array.from(atob(Oo),e=>e.charCodeAt(0));function Zn(e){let n=2,t=[0,2,3,1];for(;n<e;){const o=new Array(n*n*4),a=n*2;for(let r=0;r<n;r++)for(let i=0;i<n;i++){const s=4*t[r*n+i];o[r*a+i]=s,o[r*a+i+n]=s+2,o[(r+n)*a+i]=s+3,o[(r+n)*a+i+n]=s+1}t=o,n=a}return Float32Array.from(t,o=>(o+.5)/(e*e))}function Jt(e,n){return Math.floor(e*24*n)}function qo(e){let n=Math.PI*e*e;return e>.5&&(n-=4*(e*e*Math.acos(.5/e)-.5*Math.sqrt(e*e-.25))),Math.min(.9999,n)}function eo(e){const n=(t,o)=>(t%o+o)%o;return{x:n(7*n(e,64),64),y:n(13*n(e,64),64),cells:.37*n(e,4096)}}function jo(e,n){const t=eo(Jt(n,e.animate));if(e.mode==="bayer2"||e.mode==="bayer4"||e.mode==="bayer8"){const o=e.mode==="bayer2"?2:e.mode==="bayer4"?4:8,a=Zn(o);return(r,i)=>a[(i+t.y)%o*o+(r+t.x)%o]}if(e.mode==="blue-noise")return(o,a)=>(Jn[(a+t.y)%64*64+(o+t.x)%64]+.5)/256;if(e.mode==="halftone"){const o=e.angle*Math.PI/180,a=Math.cos(o),r=Math.sin(o),i=t.cells*e.cell;return(s,l)=>{const d=s+i,u=(d*a+l*r)/e.cell,h=(-d*r+l*a)/e.cell,y=u-Math.floor(u)-.5,g=h-Math.floor(h)-.5;return qo(Math.sqrt(y*y+g*g))}}return()=>.5}const Ft=.2126,$t=.7152,Ut=.0722,zo=e=>e<0?0:e>1?1:e,zt=Float32Array.from({length:256},(e,n)=>$e(n/255));function to(e,n){const t=e.width*e.height,o=new Float32Array(t*3),a=e.data;for(let u=0;u<t;u++){const h=u*4;if(a[h+3]===255)o[u*3]=zt[a[h]],o[u*3+1]=zt[a[h+1]],o[u*3+2]=zt[a[h+2]];else{const y=a[h+3]/255;o[u*3]=$e(a[h]/255*y),o[u*3+1]=$e(a[h+1]/255*y),o[u*3+2]=$e(a[h+2]/255*y)}}const r=n.length,i=new Float32Array(r*3),s=new Float32Array(r*3),l=new Float32Array(r);n.forEach((u,h)=>{const y=$e(u[0]/255),g=$e(u[1]/255),E=$e(u[2]/255);i.set([y,g,E],h*3),s.set(rt(u),h*3),l[h]=Ft*y+$t*g+Ut*E});const d={width:e.width,height:e.height,data:new Uint8ClampedArray(t*4)};return{n:t,lin:o,count:r,palLin:i,palLab:s,palLum:l,out:d}}function no(e,n,t){e.data[n*4]=t[0],e.data[n*4+1]=t[1],e.data[n*4+2]=t[2],e.data[n*4+3]=255}const Ce={dark:0,light:0,q:0,nearestIsDark:!0};function oo(e,n,t,o){const{palLab:a,palLin:r,palLum:i,count:s}=e;let l=0,d=0;if(s===2&&i[0]!==i[1]){Ho(e,n,t,o);return}const u=Math.cbrt(.4122214708*n+.5363325363*t+.0514459929*o),h=Math.cbrt(.2119034982*n+.6806995451*t+.1073969566*o),y=Math.cbrt(.0883024619*n+.2817188376*t+.6299787005*o),g=.2104542553*u+.793617785*h-.0040720468*y,E=1.9779984951*u-2.428592205*h+.4505937099*y,k=.0259040371*u+.7827717662*h-.808675766*y;let f=1/0;for(let x=0;x<s;x++){const G=g-a[x*3],X=E-a[x*3+1],M=k-a[x*3+2],j=G*G+X*X+M*M;j<f&&(f=j,l=x)}d=l;let v=1/0;for(let x=0;x<s;x++){const G=r[x*3]-r[l*3],X=r[x*3+1]-r[l*3+1],M=r[x*3+2]-r[l*3+2];if(G*G+X*X+M*M===0)continue;const j=g-a[x*3],W=E-a[x*3+1],w=k-a[x*3+2],T=j*j+W*W+w*w;T<v&&(v=T,d=x)}Zt(e,l,d,n,t,o)}function Zt(e,n,t,o,a,r){const{palLin:i,palLum:s}=e,l=s[t]>=s[n],d=l?n:t,u=l?t:n,h=i[d*3],y=i[d*3+1],g=i[d*3+2],E=i[u*3]-h,k=i[u*3+1]-y,f=i[u*3+2]-g,v=Ft*E*E+$t*k*k+Ut*f*f;Ce.dark=d,Ce.light=u,Ce.nearestIsDark=l,Ce.q=v>0?zo((Ft*(o-h)*E+$t*(a-y)*k+Ut*(r-g)*f)/v):0}function Ho(e,n,t,o){const{palLab:a}=e,r=Math.cbrt(.4122214708*n+.5363325363*t+.0514459929*o),i=Math.cbrt(.2119034982*n+.6806995451*t+.1073969566*o),s=Math.cbrt(.0883024619*n+.2817188376*t+.6299787005*o),l=.2104542553*r+.793617785*i-.0040720468*s,d=1.9779984951*r-2.428592205*i+.4505937099*s,u=.0259040371*r+.7827717662*i-.808675766*s,h=(l-a[0])**2+(d-a[1])**2+(u-a[2])**2;(l-a[3])**2+(d-a[4])**2+(u-a[5])**2<h?Zt(e,1,0,n,t,o):Zt(e,0,1,n,t,o)}function Wo(e,n,t,o){const a=to(e,n),{lin:r,out:i}=a;for(let s=0;s<e.height;s++)for(let l=0;l<e.width;l++){const d=s*e.width+l;oo(a,r[d*3],r[d*3+1],r[d*3+2]);const u=Ce.nearestIsDark?Ce.q*o:1-(1-Ce.q)*o;no(i,d,n[t(l,s)<u?Ce.light:Ce.dark])}return i}const Xo={"floyd-steinberg":[1,0,7/16,-1,1,3/16,0,1,5/16,1,1,1/16],atkinson:[1,0,1/8,2,0,1/8,-1,1,1/8,0,1,1/8,1,1,1/8,0,2,1/8]};function Vo(e,n,t,o){const a=to(e,n),{lin:r,palLin:i,count:s,out:l,n:d}=a,u=Xo[t],h=new Float32Array(d*3),y=e.width,g=e.height;for(let E=0;E<g;E++)for(let k=0;k<y;k++){const f=E*y+k;oo(a,r[f*3],r[f*3+1],r[f*3+2]);const v=Ce.dark*3,x=Ce.light*3,G=Ce.q,X=i[v]+G*(i[x]-i[v])+h[f*3],M=i[v+1]+G*(i[x+1]-i[v+1])+h[f*3+1],j=i[v+2]+G*(i[x+2]-i[v+2])+h[f*3+2];let W=0,w=1/0;for(let A=0;A<s;A++){const N=X-i[A*3],z=M-i[A*3+1],I=j-i[A*3+2],$=Ft*N*N+$t*z*z+Ut*I*I;$<w&&(w=$,W=A)}no(l,f,n[W]);const T=(X-i[W*3])*o,L=(M-i[W*3+1])*o,S=(j-i[W*3+2])*o;for(let A=0;A<u.length;A+=3){const N=k+u[A],z=E+u[A+1];if(N<0||N>=y||z>=g)continue;const I=(z*y+N)*3;h[I]+=T*u[A+2],h[I+1]+=L*u[A+2],h[I+2]+=S*u[A+2]}}return l}const ln=["You write GLSL ES 3.0-syntax fragment-shader effects for an ambient desktop-background renderer.","The user describes an effect in plain language; you return the code.","","You write exactly one function, plus any helpers it needs:","","    vec4 effect(vec2 uv, vec4 src)","","- uv is the texture coordinate, 0..1.","- src is the already-composited scene colour at uv (premultiplied alpha).","- Return the modified colour, also premultiplied.","","You may NOT define main(), declare uniforms, or use preprocessor directives.","The harness supplies all of that and inserts your code into it verbatim.","","The harness already declares these, ready to use:","","    uniform sampler2D uTexture;   // the scene; prefer the src argument","    uniform float uTime;          // seconds since session start, always rising","    uniform vec2  uResolution;    // render size in pixels","    uniform float uEnergy;        // session arc energy, 0..1","    uniform float uIntensity;     // the user's Intensity slider, 0..1","    uniform float uP0, uP1, uP2, uP3;  // your own tunable knobs","    uniform mat4  uPaletteLo/Hi;  // scene colour ramp — use palette(), not these","    uniform vec4  uAudioLo/Hi;    // spectrum — use audio(), not these","","    vec3  palette(int i)   // ramp colour, index 0..7 (dark -> light)","    float audio(int i)     // spectrum band, index 0..7, 0..1","    // audio() is live once the scene's sound is started (0 = bass .. 7 = treble) and 0 before,","    // so add it on top of motion driven by uTime; never make it the only thing that moves.","    float hash11(float), hash21(vec2), noise21(vec2)","","HARD CONSTRAINTS — violating these gets your code rejected before it compiles:","- No while loops and no do loops. GPU hangs take the whole tab down.","- Write every loop exactly as: for (int i = 0; i < N; i++) { ... } with N a whole number, at most 64 steps,","  braces around the body, and the counter never changed inside it. Float loops are not accepted.","- All loop counts in the effect multiplied together must not exceed 4096.","- No uniform declarations, no main(), and no line starting with # of any kind.","","STYLE:","- This runs behind someone working, for hours. Subtle beats spectacular.","  Prefer low-amplitude, slow, non-repeating motion over strobing or fast cycles.","- Explicit intent overrides that ambient default. If the user asks for bold,","  psychedelic, kaleidoscopic, fractal, acid, trippy, or full-screen motion,","  make the transformation clearly visible while still avoiding rapid flashes.","- Drive motion from uTime and scale amplitude by uEnergy so the effect settles","  as the session does.","- Take colour from palette() rather than inventing hex values. That is what","  keeps a generated effect looking like it belongs to the scene it lands on.","- Never fully replace src unless the user explicitly asks for that; an effect","  that erases the scene underneath is almost never what was wanted.","","MAKE IT TUNABLE — this is what turns a one-off generation into a usable tool:","- Multiply your overall effect strength by uIntensity so the global Intensity","  slider works without you doing anything special.","- Expose 2 to 4 of the effect's most expressive qualities as uP0..uP3, and",'  describe each in the params list with a human label ("Drift Speed", "Ripple','  Scale", "Bloom"), a sensible min/max, and a good default in value.',"- Use them in the shader. A declared-but-unused knob is a dead slider.",'- Pick qualities someone would actually want to change. Not "constant 3".',"","Return the function in the glsl field. Put a one-line human description in","notes, and a short kebab-case identifier in name."].join(`
`),_o=`
float fbm(vec2 p) {
  float a = 0.5, v = 0.0;
  for (int i = 0; i < 4; i++) { v += a * noise21(p); p = p * 2.03 + vec2(17.0, 9.0); a *= 0.5; }
  return v;
}

// Fish i at time t. Returns the distance to its body; l is the point in the fish's own space
// (l.x runs tail -1 to nose +1), so markings drawn with l bend with the fish.
float fish(vec2 p, float i, float t, out vec2 l) {
  float h = hash11(i * 7.31 + 1.0), g = hash11(i * 3.17 + 5.0);
  float a = t * (0.10 + 0.07 * h) + h * 6.283;
  vec2 c = vec2(cos(a) * (0.40 + 0.25 * g), sin(a) * (0.20 + 0.12 * h) + 0.06 * cos(a * 1.7));
  float b = a + 0.03;
  vec2 ahead = vec2(cos(b) * (0.40 + 0.25 * g), sin(b) * (0.20 + 0.12 * h) + 0.06 * cos(b * 1.7));
  vec2 dir = normalize(ahead - c);
  float size = 0.08 + 0.05 * g;
  vec2 q = p - c;
  l = vec2(dot(q, dir), dot(q, vec2(-dir.y, dir.x))) / size;
  // The swimming wave: travels head to tail and grows toward the tail.
  float back = smoothstep(0.7, -1.8, l.x);
  l.y += sin(l.x * 2.6 + t * 4.0 + i * 2.1) * 0.22 * back * back;
  float x = clamp(l.x, -1.0, 1.0);
  float w = 0.29 * sqrt(max(0.0, 1.0 - x * x)) * mix(0.42, 1.0, smoothstep(-1.0, 0.25, x)) + 0.035;
  float body = length(vec2(l.x - x, max(abs(l.y) - w, 0.0))) + min(abs(l.y) - w, 0.0);
  float u = clamp((-0.92 - l.x) / 0.85, 0.0, 1.0);
  float tail = max(abs(l.y) - (0.07 + 0.40 * u), max(-0.92 - l.x - 0.85, l.x + 0.92));
  return min(body, tail) * size;
}

vec4 scene(vec2 uv) {
  vec2 p = (uv - 0.5) * vec2(uResolution.x / uResolution.y, 1.0);
  float px = 1.5 / uResolution.y;
  float t = uTime * uP1;
  // Far layer: a mottled floor, darker at the edges.
  vec3 col = mix(vec3(0.015, 0.085, 0.10), vec3(0.05, 0.25, 0.26), fbm(p * 3.0 + 4.0)) * (1.0 - 0.55 * dot(p, p));
  vec2 l;
  // Shadows first, offset away from the light, so no fish shadows another.
  for (int i = 0; i < 6; i++) {
    if (float(i) < uP0) { col *= 1.0 - 0.45 * smoothstep(0.02, -0.01, fish(p - vec2(0.018, 0.026), float(i), t, l)); }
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
`.trim(),ao=["You write a complete animated picture as one GLSL ES 3.0 function. There is no photo underneath:","every pixel is yours. The result is then dithered into a small grid of pixels in a short palette,","so you are making living pixel art, not a film frame.","","    vec4 scene(vec2 uv)","","- uv is 0..1 across the picture. uv.y = 0 is the TOP.","- Return the colour, alpha 1.0.","- The picture is not square. Correct for it before drawing shapes:","      vec2 p = (uv - 0.5) * vec2(uResolution.x / uResolution.y, 1.0);   // p.y is -0.5..0.5, positive is DOWN","","The harness already declares these. Do not declare uniforms, main(), or any line with #.","","    uniform float uTime;          // seconds, always rising","    uniform vec2  uResolution;    // size in pixels of the picture you are drawing","    uniform float uEnergy;        // slow 0..1 swell; follows the sound once it is started","    uniform float uP0, uP1, uP2, uP3;  // your sliders, described in params","    vec3  palette(int i)   // the palette the picture is reduced to. Rarely useful here; see Colour","    float audio(int i)     // sound spectrum band 0..7, each 0..1; all 0 until sound is started","    float hash11(float), hash21(vec2), noise21(vec2)   // value noise, 0..1","","HARD LIMITS, checked before your code compiles:","- No while or do loops. Every loop is exactly: for (int i = 0; i < N; i++) { ... } with N a whole","  number of at most 64, braces around the body, and the counter never changed inside it.","- Every loop count in your code multiplied together must not exceed 4096, nested or not. A 4-step","  noise, 7 fish, 6 tentacles each and 16 specks is 4 x 7 x 6 x 16 = 2688. Keep loops few and short.","- GLSL keeps many ordinary words for itself. Do not name anything patch, sample, filter, input,","  output, active, common, half, flat, smooth, fixed, layout, resource, partition, cast or packed.","","WHAT MAKES ONE GOOD. Most first attempts are a blob on a gradient. Do better:","- Draw things, not noise. Build each subject from signed distances (circle, capsule, tapered","  segment, smooth union with smin) so it has a readable silhouette: a fish is a tapered body, a","  forked tail that swings, two fins and an eye. A flower is petals laid out by angle around a","  centre, each one a shaped distance, opening as a 0..1 bloom value rises.","- Animate the anatomy, not just the position. A fish bends: offset the body sideways by a sine","  wave that travels from head to tail and is larger at the tail. A petal unfolds from its base.","  Clouds change shape as they drift. Something that only slides looks like a sticker.","- Give each of many things its own life from a hash of its index: its own speed, phase, size,","  depth and colour. Never let two move in step.","- Layer for depth: a far layer (slow, dim, small), a middle layer with the subject, and a near","  layer (fast, large, soft or dark). Three layers read as a place; one reads as a diagram.","- Light it. Pick a light direction and keep to it: a lighter top edge, a darker belly, a soft","  shadow under things, a glow around what is bright. Use the distance field for an edge highlight.","- Edges: smoothstep across about one pixel (1.5 / uResolution.y), never a hard step.","- Design for the dither. Large shapes and strong differences in brightness survive a 200-pixel","  grid and four colours; hairlines, tiny text and subtle gradients turn to mud. Aim for a clear","  dark, a clear light and one or two tones between. Check the screenshot at the real grid.","- Colour: Return real colours of your own, chosen like a painter: a dark, a light, two or three","  related hues and one accent. Do NOT build the picture from palette(): by default the palette is","  picked FROM your picture, so a picture made of palette() comes out grey. Not a rainbow either.","- Motion is for hours of looking. Slow, continuous, never repeating on a short obvious cycle:","  mix two or three sine waves with unrelated periods, or drive paths with noise21 of time.","  No flashing, no fast strobing.","- Something should always be moving, and nothing should ever jump. When a cycle restarts (a","  flower that blooms again), fade or reverse into it.",'- Expose two to four sliders people will actually want ("Fish", "Current", "Bloom speed",','  "Depth of water") and use every one of them. Use uEnergy and audio() only to add to motion',"  that already exists.","","A WORKED EXAMPLE, to show the level expected: not to copy. Note the body that bends, the shadow","drawn before the fish, the light that never repeats, and that every slider is used.","",..._o.split(`
`).map(e=>`    ${e}`),"    // end of example","","Return the code in glsl, the sliders in params (label, min, max, value), and a short name."].join(`
`),Ko=`// Rebuilds the picture from characters. Each character is a 5x5 bitmap packed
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
  vec3 text = ink * glyphBit(n, inCell);
  return vec4(mix(src.rgb, text, uIntensity), src.a);
}`,Yo=`// Traces the picture's edges in light on a dark ground.
float lum(vec2 p) { return dot(texture(uTexture, p).rgb, vec3(0.2126, 0.7152, 0.0722)); }
vec4 effect(vec2 uv, vec4 src) {
  vec2 d = uP1 / uResolution;
  float gx = lum(uv + vec2(d.x, 0.0)) - lum(uv - vec2(d.x, 0.0));
  float gy = lum(uv + vec2(0.0, d.y)) - lum(uv - vec2(0.0, d.y));
  float edge = smoothstep(0.02, 0.22, length(vec2(gx, gy)) * uP0);
  float pulse = 0.85 + 0.15 * sin(uTime * 1.3 + uv.y * 6.0) + audio(1) * 0.6;
  vec3 hue = src.rgb / max(0.12, max(src.r, max(src.g, src.b)));
  vec3 neon = hue * edge * pulse * 1.6 + src.rgb * uP2;
  return vec4(mix(src.rgb, clamp(neon, 0.0, 1.0), uIntensity), src.a);
}`,Qo=`// Breathes with the scene's sound: bass swells the light, treble adds sparkle.
// With sound off it follows the slow built-in swell instead.
vec4 effect(vec2 uv, vec4 src) {
  float bass = max(audio(0), audio(1));
  float air = max(audio(5), audio(6));
  float r = length(uv - 0.5);
  float swell = (bass * uP0 + (uEnergy - 0.5) * 0.3) * smoothstep(0.9, 0.1, r);
  float spark = step(0.985 - air * 0.05 * uP1, hash21(floor(uv * 180.0) + floor(uTime * 12.0))) * air * uP1;
  vec3 c = src.rgb * (1.0 + swell) + spark;
  return vec4(mix(src.rgb, clamp(c, 0.0, 1.0), uIntensity), src.a);
}`,Jo=[{name:"text mosaic",glsl:Ko,intensity:1,enabled:!1,params:[{label:"Columns",min:40,max:120,value:80},{label:"Lift shadows",min:0,max:1,value:.5},{label:"Colour",min:0,max:1,value:0}]},{name:"neon edges",glsl:Yo,intensity:1,enabled:!1,params:[{label:"Sensitivity",min:.5,max:8,value:3},{label:"Line width",min:.5,max:4,value:1.5},{label:"Picture underneath",min:0,max:1,value:.12}]},{name:"sound pulse",glsl:Qo,intensity:1,enabled:!1,params:[{label:"Bass swell",min:0,max:2,value:1},{label:"Sparkle",min:0,max:1,value:.5}]}],Zo=JSON.parse('[{"name":"psychedelic-fractal-vortex","notes":"A bold kaleidoscopic fractal vortex bends the source into rotating color symmetry, with bass expansion, midrange rotation and high-frequency sparkles.","glsl":"mat2 psyRotate(float a) {\\n    float c = cos(a);\\n    float s = sin(a);\\n    return mat2(c, -s, s, c);\\n}\\n\\nvec3 psySpectrum(float h) {\\n    vec3 wheel = 0.54 + 0.46 * cos(6.2831853 * (h + vec3(0.00, 0.67, 0.33)));\\n    vec3 ramp = mix(palette(4), palette(6), 0.5 + 0.5 * sin(h * 6.2831853));\\n    ramp = mix(ramp, palette(7), 0.22 + 0.18 * cos(h * 12.5663706));\\n    return mix(ramp, wheel, 0.58);\\n}\\n\\nvec4 effect(vec2 uv, vec4 src) {\\n    float aspect = uResolution.x / max(uResolution.y, 1.0);\\n    float bass = 0.65 * audio(0) + 0.35 * audio(1);\\n    float mids = 0.55 * audio(3) + 0.45 * audio(4);\\n    float highs = 0.55 * audio(6) + 0.45 * audio(7);\\n    float response = uP3;\\n    float t = uTime * (0.10 + uP1 * 0.28) + mids * response * 0.55;\\n\\n    vec2 p = (uv - 0.5) * vec2(aspect, 1.0);\\n    float radius = length(p);\\n    float symmetry = max(3.0, floor(uP0 + 0.5));\\n    float sector = 6.2831853 / symmetry;\\n    float angle = atan(p.y, p.x) + t;\\n    angle = abs(mod(angle + sector * 0.5, sector) - sector * 0.5);\\n    float pulse = 1.0 + bass * response * 0.16;\\n    vec2 fold = vec2(cos(angle), sin(angle)) * radius * pulse;\\n\\n    vec2 z = fold * (2.25 + 0.22 * sin(t * 0.7));\\n    vec2 constant = vec2(-0.48 + 0.08 * sin(t * 0.31), 0.56 + 0.08 * cos(t * 0.23));\\n    float trap = 10.0;\\n    float escaped = 0.0;\\n    float depth = clamp(uP2, 4.0, 18.0);\\n    for (int i = 0; i < 18; i++) {\\n        if (float(i) < depth && escaped < 0.5) {\\n            z = vec2(z.x * z.x - z.y * z.y, 2.0 * z.x * z.y) + constant;\\n            trap = min(trap, abs(length(z) - 0.72));\\n            if (dot(z, z) > 9.0) escaped = 1.0;\\n        }\\n    }\\n\\n    float filaments = exp(-trap * (18.0 + depth * 0.8));\\n    float tunnel = 0.5 + 0.5 * sin(22.0 * log(radius + 0.055) - t * 5.0 + filaments * 4.0);\\n    float spokes = 0.5 + 0.5 * cos(angle * symmetry * 2.0 + t * 1.7);\\n    float pattern = clamp(filaments * 1.15 + tunnel * 0.32 + spokes * 0.18, 0.0, 1.0);\\n\\n    vec2 warp = vec2(cos(angle), sin(angle)) * (0.025 + 0.035 * pattern);\\n    warp *= uIntensity * (0.55 + 0.45 * uEnergy);\\n    vec2 sampleUv = clamp(uv + warp * psyRotate(t * 0.25), vec2(0.002), vec2(0.998));\\n    float split = (0.0015 + highs * response * 0.006) * uIntensity;\\n    vec3 bent;\\n    bent.r = texture(uTexture, clamp(sampleUv + warp * split * 18.0, vec2(0.002), vec2(0.998))).r;\\n    bent.g = texture(uTexture, sampleUv).g;\\n    bent.b = texture(uTexture, clamp(sampleUv - warp * split * 18.0, vec2(0.002), vec2(0.998))).b;\\n\\n    float hue = fract(radius * 1.85 - t * 0.12 + pattern * 0.48 + mids * 0.18);\\n    vec3 color = psySpectrum(hue);\\n    float sparkle = pow(max(0.0, sin((angle + radius * 9.0) * symmetry + t * 3.0)), 18.0);\\n    sparkle *= highs * response;\\n    vec3 psychedelic = mix(bent, color * (0.52 + pattern * 0.92), 0.35 + pattern * 0.48);\\n    psychedelic += palette(7) * sparkle * 0.75;\\n    psychedelic += color * filaments * (0.20 + bass * response * 0.32);\\n\\n    float vignette = smoothstep(1.05, 0.18, radius);\\n    float strength = clamp(uIntensity * (0.72 + 0.28 * uEnergy), 0.0, 1.0);\\n    vec3 outRgb = mix(src.rgb, psychedelic, strength * (0.58 + 0.34 * vignette));\\n    return vec4(outRgb, src.a);\\n}","params":[{"label":"Kaleidoscope Symmetry","min":3,"max":12,"value":8},{"label":"Rotation Speed","min":0,"max":2,"value":0.62},{"label":"Fractal Depth","min":4,"max":18,"value":13},{"label":"Audio Response","min":0,"max":2,"value":1.35}],"slug":"psychedelic-fractal","prompt":"bold audio-reactive psychedelic fractal tunnel over the image with rotating kaleidoscopic symmetry, liquid radial distortion, rainbow cycling, recursive-looking geometry and glowing trails; bass expands, mids rotate and highs sparkle","provider":"codex","model":"hand-authored-v1"},{"name":"drifting-embers","notes":"Sparse, softly glowing motes rise slowly behind the scene with parallax layers, gentle sway and slow twinkle.","glsl":"vec3 emberLayer(vec2 uv, float aspect, float seed, float dens, float speed, float glowSize, float thresh) {\\n    vec2 st = uv * vec2(aspect, 1.0) * dens;\\n    st.x += sin(uTime * 0.043 + seed * 3.17) * 0.45;\\n    st.y += uTime * speed;\\n    vec2 cell = floor(st);\\n    vec2 f = st - cell;\\n    vec3 acc = vec3(0.0);\\n    for (int j = -1; j <= 1; j++) {\\n        for (int i = -1; i <= 1; i++) {\\n            vec2 g = vec2(float(i), float(j));\\n            vec2 id = cell + g;\\n            float r = hash21(id + vec2(seed * 17.3, seed * 5.1));\\n            if (r < thresh) continue;\\n            vec2 off = vec2(hash21(id + vec2(3.7, 1.9)), hash21(id + vec2(9.1, 5.3)));\\n            off.x += 0.14 * sin(uTime * 0.19 + r * 24.0);\\n            off.y += 0.06 * sin(uTime * 0.11 + r * 11.0);\\n            vec2 d2 = f - g - off;\\n            float d = length(d2);\\n            float sv = max(glowSize * (0.55 + 0.9 * hash21(id + vec2(2.2, 8.8))), 0.002);\\n            float core = exp(-(d * d) / (sv * sv) * 2.6);\\n            float halo = exp(-d / (sv * 3.0));\\n            float tw = 0.62 + 0.38 * sin(uTime * 0.33 + r * 31.0);\\n            vec3 col = mix(palette(5), palette(7), hash21(id + vec2(4.4, 6.6)));\\n            acc += col * (core + halo * 0.30) * tw;\\n        }\\n    }\\n    return acc;\\n}\\n\\nvec4 effect(vec2 uv, vec4 src) {\\n    float aspect = uResolution.x / max(uResolution.y, 1.0);\\n    float dens = max(uP0, 2.0);\\n    float spd = uP1;\\n    float gs = uP2;\\n\\n    vec3 g = vec3(0.0);\\n    g += emberLayer(uv, aspect, 1.0, dens, spd, gs, 0.80) * 1.00;\\n    g += emberLayer(uv, aspect, 2.0, dens * 1.63, spd * 0.62, gs * 0.72, 0.84) * 0.55;\\n    g += emberLayer(uv, aspect, 3.0, dens * 0.71, spd * 1.41, gs * 1.35, 0.88) * 0.35;\\n\\n    // soft vertical fade so motes appear and dissolve rather than pop at edges\\n    float fade = smoothstep(0.0, 0.22, uv.y) * smoothstep(1.0, 0.72, uv.y);\\n    float breath = 0.85 + 0.15 * sin(uTime * 0.07);\\n    float lift = 0.30 + 0.70 * uEnergy;\\n    float snd = 1.0 + 0.25 * audio(1);\\n\\n    g *= uP3 * uIntensity * fade * breath * lift * snd;\\n\\n    // mostly behind the scene, with a faint bleed through solid areas\\n    float behind = 1.0 - src.a * 0.85;\\n    return vec4(src.rgb + g * behind, src.a);\\n}","params":[{"label":"Density","min":3,"max":20,"value":8},{"label":"Drift Speed","min":0,"max":0.3,"value":0.055},{"label":"Glow Size","min":0.02,"max":0.35,"value":0.1},{"label":"Brightness","min":0,"max":1.5,"value":0.6}],"slug":"drifting-motes","prompt":"slow glowing particles drifting upward behind the scene, like embers or dust catching light, sparse and calm","provider":"anthropic","model":"claude-opus-5","elapsedMs":39829,"usage":{"input":1964,"output":3299}},{"name":"submerged-caustics","notes":"Slow layered caustic ripples with gentle refractive lensing and palette-tinted underwater light bands.","glsl":"float causticField(vec2 p, float t){\\n    float v = 0.0;\\n    float amp = 1.0;\\n    float sum = 0.0;\\n    for (int i = 0; i < 4; i++) {\\n        float fi = float(i);\\n        vec2 q = p * (1.0 + fi * 0.75);\\n        q += vec2(sin(t * 0.13 + fi * 1.7), cos(t * 0.11 + fi * 2.3)) * 0.7;\\n        float n = noise21(q + vec2(t * 0.06 * (1.0 + fi * 0.25), -t * 0.045 - fi * 3.1));\\n        v += amp * sin(6.2831853 * (n * 1.4 + t * 0.035 * (1.0 + fi * 0.3) + fi * 0.21));\\n        sum += amp;\\n        amp *= 0.55;\\n    }\\n    return v / max(sum, 0.0001);\\n}\\n\\nvec4 effect(vec2 uv, vec4 src) {\\n    float aspect = uResolution.x / max(uResolution.y, 1.0);\\n    float scale = mix(1.5, 9.0, clamp(uP0, 0.0, 1.0));\\n    float t = uTime * mix(0.15, 1.2, clamp(uP1, 0.0, 1.0));\\n\\n    vec2 p = vec2(uv.x * aspect, uv.y) * scale;\\n\\n    float e = 0.055;\\n    float c  = causticField(p, t);\\n    float cx = causticField(p + vec2(e, 0.0), t);\\n    float cy = causticField(p + vec2(0.0, e), t);\\n\\n    float amp = uIntensity * (0.35 + 0.65 * uEnergy);\\n\\n    // gentle lensing along the caustic gradient\\n    vec2 grad = vec2(cx - c, cy - c) / e;\\n    float lens = uP2 * 0.006 * amp;\\n    vec2 off = grad * lens;\\n    off += vec2(sin(t * 0.21 + uv.y * 3.1), cos(t * 0.17 + uv.x * 2.7)) * lens * 0.35;\\n\\n    vec2 uv2 = clamp(uv + off, vec2(0.001), vec2(0.999));\\n    vec4 bent = texture(uTexture, uv2);\\n\\n    // slight chromatic spread for a watery feel\\n    float ca = lens * 0.5;\\n    bent.r = texture(uTexture, clamp(uv + off * (1.0 + ca * 40.0), vec2(0.001), vec2(0.999))).r;\\n    bent.b = texture(uTexture, clamp(uv + off * (1.0 - ca * 40.0), vec2(0.001), vec2(0.999))).b;\\n\\n    vec4 col = mix(src, bent, clamp(uIntensity, 0.0, 1.0));\\n\\n    // caustic light bands: ridged, sharpened\\n    float ridge = 1.0 - abs(c);\\n    ridge = pow(clamp(ridge, 0.0, 1.0), mix(2.0, 9.0, clamp(uP3, 0.0, 1.0)));\\n\\n    float band = ridge * (0.55 + 0.45 * audio(2));\\n    vec3 lightCol = mix(palette(5), palette(7), 0.55 + 0.45 * ridge);\\n    vec3 shade = palette(2);\\n\\n    float glow = band * amp * 0.55;\\n    float dip = (1.0 - ridge) * amp * 0.05;\\n\\n    vec3 rgb = col.rgb + lightCol * glow * col.a + lightCol * glow * 0.25;\\n    rgb = mix(rgb, shade * col.a, dip);\\n\\n    return vec4(rgb, col.a);\\n}","params":[{"label":"Ripple Scale","min":0,"max":1,"value":0.42},{"label":"Drift Speed","min":0,"max":1,"value":0.3},{"label":"Lens Strength","min":0,"max":2,"value":0.8},{"label":"Caustic Sharpness","min":0,"max":1,"value":0.55}],"slug":"underwater-light","prompt":"make the background look like light refracting underwater: slow caustic ripples playing across everything, gentle lensing","provider":"anthropic","model":"claude-opus-5","elapsedMs":24181,"usage":{"input":1963,"output":2036}},{"name":"crt-phosphor-drift","notes":"Emulates an old CRT: slow rolling scanlines with a drifting bright band, radial chromatic fringing, soft phosphor bloom and a gentle vignette.","glsl":"vec3 tapRGB(vec2 p){ return texture(uTexture, clamp(p, vec2(0.0), vec2(1.0))).rgb; }\\n\\nvec3 phosphorGlow(vec2 uv, float rad){\\n    vec3 g = vec3(0.0);\\n    for(int i = 0; i < 12; i++){\\n        float a = float(i) * 0.5235988;\\n        float ring = (i < 6) ? 1.0 : 2.0;\\n        g += tapRGB(uv + vec2(cos(a), sin(a)) * rad * ring);\\n    }\\n    return g / 12.0;\\n}\\n\\nvec4 effect(vec2 uv, vec4 src){\\n    vec2 c = uv - 0.5;\\n    float r2 = dot(c, c);\\n    float amp = uIntensity * (0.35 + 0.65 * uEnergy);\\n\\n    // --- chromatic aberration, strongest toward the edges ---\\n    float ab = uP2 * 0.006 * (0.15 + r2 * 3.0) * uIntensity;\\n    vec3 col;\\n    col.r = tapRGB(uv + c * ab).r;\\n    col.g = src.g;\\n    col.b = tapRGB(uv - c * ab).b;\\n\\n    // --- soft phosphor bloom, tinted by the light end of the ramp ---\\n    float rad = 0.0015 + uP3 * 0.006;\\n    vec3 g = phosphorGlow(uv, rad);\\n    float lum = dot(g, vec3(0.299, 0.587, 0.114));\\n    vec3 tint = mix(palette(5), palette(7), 0.5 + 0.5 * lum);\\n    col += g * tint * uP3 * 0.55 * (0.6 + 0.4 * uEnergy) * uIntensity;\\n\\n    // --- rolling scanlines ---\\n    float lines = uResolution.y * 0.28;\\n    float roll = uTime * uP1 * 0.035;\\n    float scan = sin((uv.y - roll) * lines * 6.2831853);\\n    float depth = uP0 * 0.5 * amp;\\n    col *= 1.0 - depth * (0.5 + 0.5 * scan);\\n\\n    // --- slow drifting retrace band ---\\n    float bandPos = fract(uv.y * 0.5 - uTime * uP1 * 0.012);\\n    float band = exp(-pow((bandPos - 0.5) * 7.0, 2.0));\\n    col += palette(4) * band * 0.05 * amp;\\n    col *= 1.0 + band * 0.06 * amp;\\n\\n    // --- gentle vignette toward the darkest ramp step ---\\n    float vig = smoothstep(0.95, 0.18, r2 * 1.9);\\n    col = mix(palette(0) * src.a, col, mix(1.0, vig, 0.75 * uIntensity));\\n\\n    // faint interference shimmer, settles as energy drops\\n    float sh = (noise21(vec2(uv.y * 180.0, uTime * 1.7)) - 0.5) * 0.02 * amp;\\n    col += sh * src.a;\\n\\n    vec4 outc = vec4(col, src.a);\\n    return mix(src, outc, uIntensity);\\n}","params":[{"label":"Scanline Depth","min":0,"max":1,"value":0.35},{"label":"Roll Speed","min":0,"max":3,"value":0.8},{"label":"Edge Aberration","min":0,"max":2,"value":0.7},{"label":"Phosphor Glow","min":0,"max":1.5,"value":0.45}],"slug":"crt-phosphor","prompt":"old CRT monitor: rolling scanlines, slight chromatic aberration at the edges, soft phosphor glow and a gentle vignette","provider":"anthropic","model":"claude-opus-5","elapsedMs":27070,"usage":{"input":1976,"output":2159}},{"name":"high-window-lightshaft","notes":"A soft diagonal sun shaft with slowly turning dust motes drifting inside it, added over the scene without hiding it.","glsl":"float shaftFall(float t){\\n    return smoothstep(0.85, -0.75, t);\\n}\\n\\nvec4 effect(vec2 uv, vec4 src){\\n    float asp = uResolution.x / max(uResolution.y, 1.0);\\n    vec2 p = (uv - 0.5) * vec2(asp, 1.0);\\n\\n    // shaft orientation: falls downward, tilted by uP0 degrees\\n    float a = radians(uP0);\\n    vec2 dir = vec2(sin(a), -cos(a));\\n    vec2 nrm = vec2(cos(a), sin(a));\\n\\n    // very slow non-repeating sway of the beam\\n    float sway = sin(uTime * 0.033) * 0.055 + sin(uTime * 0.0187 + 1.7) * 0.032;\\n    float d = dot(p, nrm) + sway * (0.35 + 0.9 * uEnergy);\\n\\n    float w = max(uP1, 0.02);\\n    float core = exp(-(d * d) / (w * w));\\n    float halo = exp(-(d * d) / (w * w * 7.0)) * 0.45;\\n\\n    float t = dot(p, dir);\\n    float fall = shaftFall(t);\\n\\n    // gentle internal banding, barely visible\\n    float band = 1.0 + 0.10 * sin(d * 9.0 + uTime * 0.11) * fall;\\n\\n    float shaft = (core + halo) * fall * band;\\n    shaft *= 1.0 + 0.18 * audio(1) * uEnergy;\\n\\n    // drifting dust motes, only lit where the shaft is\\n    float dust = 0.0;\\n    for(int i = 0; i < 3; i++){\\n        float fi = float(i);\\n        float sc = 26.0 + fi * 17.0;\\n        vec2 drift = vec2(0.014 + 0.006 * fi, -0.007 - 0.004 * fi) * uTime * max(uP3, 0.0);\\n        vec2 q = (p + drift) * sc + fi * 13.7;\\n        vec2 cell = floor(q);\\n        vec2 f = fract(q) - 0.5;\\n        float r1 = hash21(cell + fi * 31.0);\\n        float r2 = hash21(cell + fi * 17.0 + 5.3);\\n        vec2 c = (vec2(r1, r2) - 0.5) * 0.72;\\n        float dd = length(f - c);\\n        float breath = 0.55 + 0.45 * sin(uTime * (0.25 + r1 * 0.45) + r2 * 6.2831);\\n        float m = smoothstep(0.17, 0.0, dd) * step(0.74, r1) * breath;\\n        dust += m * (1.0 - fi * 0.26);\\n    }\\n    dust *= max(uP2, 0.0);\\n\\n    vec3 glow = palette(5) * shaft * 0.26\\n              + palette(6) * shaft * 0.22\\n              + palette(7) * shaft * shaft * 0.20;\\n    glow += palette(7) * dust * shaft * 1.15;\\n\\n    float amp = uIntensity * (0.35 + 0.65 * uEnergy);\\n    return vec4(src.rgb + glow * amp, src.a);\\n}","params":[{"label":"Shaft Angle","min":-70,"max":70,"value":32},{"label":"Shaft Width","min":0.03,"max":0.5,"value":0.14},{"label":"Dust Amount","min":0,"max":1.5,"value":0.6},{"label":"Dust Drift","min":0,"max":2,"value":0.6}],"slug":"volumetric-shaft","prompt":"a soft shaft of light falling diagonally across the scene with slow dust turning inside it, like sun through a high window","provider":"anthropic","model":"claude-opus-5","elapsedMs":36520,"usage":{"input":1966,"output":3094}},{"name":"aurora-veil-curtains","notes":"Soft vertical aurora curtains breathe slowly across the upper part of the scene, tinted from the palette and added as gentle light.","glsl":"float auroraFbm(vec2 p){\\n    float s = 0.0;\\n    float a = 0.5;\\n    for (int i = 0; i < 4; i++) {\\n        s += a * noise21(p);\\n        p = p * 2.03 + vec2(1.7, -0.9);\\n        a *= 0.5;\\n    }\\n    return s;\\n}\\n\\nvec4 effect(vec2 uv, vec4 src) {\\n    float density = uP0;\\n    float speed   = uP1;\\n    float height  = uP2;\\n    float glowAmt = uP3;\\n\\n    float t = uTime * speed;\\n\\n    // slow lateral sway of the whole veil\\n    float sway = sin(t * 0.031 + uv.y * 1.4) * 0.12\\n               + sin(t * 0.017 - uv.y * 2.7) * 0.06;\\n\\n    // y strongly compressed -> features elongate into vertical curtains\\n    vec2 q = vec2(uv.x * density + sway, uv.y * 0.30 - t * 0.012);\\n    float n1 = auroraFbm(q);\\n    float n2 = auroraFbm(q * 1.83 + vec2(4.2, t * 0.019));\\n\\n    float curtain = max(n1 * 0.75 + n2 * 0.45 - 0.34, 0.0);\\n    curtain = pow(curtain, 1.7) * 2.2;\\n\\n    // fine filaments inside the curtains\\n    float fil = auroraFbm(vec2(uv.x * density * 3.1 + sway * 2.0, uv.y * 0.9 - t * 0.02));\\n    curtain *= 0.72 + 0.55 * fil;\\n\\n    // vertical placement: fade in from the horizon line, soften near the top\\n    float base = 1.0 - clamp(height, 0.05, 1.0);\\n    float mask = smoothstep(base, base + 0.28, uv.y);\\n    mask *= 1.0 - 0.45 * smoothstep(0.80, 1.0, uv.y);\\n\\n    // slow, non-repeating breath\\n    float breath = 0.62\\n                 + 0.24 * sin(uTime * 0.061)\\n                 + 0.14 * sin(uTime * 0.023 + 1.9);\\n\\n    float band = 0.85 + 0.30 * audio(1) + 0.18 * audio(4);\\n\\n    float g = curtain * mask * breath * band;\\n    g *= glowAmt * uIntensity * (0.30 + 0.70 * uEnergy);\\n    g = clamp(g, 0.0, 1.0);\\n\\n    // palette-derived cool veil colour, brighter in the dense cores\\n    vec3 col = mix(palette(3), palette(5), smoothstep(0.0, 0.55, curtain));\\n    col = mix(col, palette(7), smoothstep(0.60, 1.30, curtain) * 0.55);\\n    col = mix(col, palette(4), 0.25 * (1.0 - uv.y));\\n\\n    vec3 outRgb = src.rgb + col * g * 0.85;\\n    float outA = min(1.0, src.a + g * 0.5);\\n    return vec4(outRgb, outA);\\n}","params":[{"label":"Curtain Scale","min":1,"max":12,"value":4.5},{"label":"Drift Speed","min":0,"max":2.5,"value":0.8},{"label":"Veil Height","min":0.2,"max":1,"value":0.55},{"label":"Glow","min":0,"max":1.5,"value":0.6}],"slug":"aurora-veil","prompt":"a faint aurora veil breathing slowly across the upper half of the scene, soft vertical curtains, never harsh","provider":"anthropic","model":"claude-opus-5","elapsedMs":33285,"usage":{"input":1967,"output":2673}},{"name":"rain-streaked-glass","notes":"Droplets and slow-running trails on a pane of glass, refracting the scene through soft defocus with palette-tinted highlights.","glsl":"float dropsLayer(vec2 p, float t, float scale, float seed, float trailAmt){\\n    vec2 q = vec2(p.x*scale, p.y*scale*0.6);\\n    float col = floor(q.x);\\n    float cr = hash11(col*7.31 + seed*3.7);\\n    float yy = q.y + t*(0.35 + 0.85*cr);\\n    float row = floor(yy);\\n    float h = 0.0;\\n    for(int k=0;k<2;k++){\\n        float rw = row - float(k);\\n        float rr = hash21(vec2(col*1.7 + seed, rw*2.3));\\n        float rx = col + 0.5 + (rr - 0.5)*0.5;\\n        float ry = rw + 0.5 + (hash11(rr*31.7 + seed) - 0.5)*0.5;\\n        vec2 d = vec2(q.x - rx, yy - ry);\\n        float rad = 0.13 + 0.18*rr;\\n        float drop = smoothstep(rad, rad*0.2, length(d*vec2(1.0,1.3)));\\n        float wob = 0.03*sin(d.y*9.0 + rr*22.0 + t*1.1);\\n        float tw = 0.03 + 0.045*rr;\\n        float trail = smoothstep(tw, 0.0, abs(d.x + wob));\\n        trail *= smoothstep(1.15, 0.04, d.y) * step(0.0, d.y);\\n        trail *= 0.55 + 0.45*sin(d.y*14.0 - rr*11.0);\\n        h = max(h, max(drop, trail*trailAmt));\\n    }\\n    return h;\\n}\\n\\nfloat glassHeight(vec2 p, float t, float dens, float trailAmt){\\n    float h = dropsLayer(p, t, 7.0*dens, 0.0, trailAmt);\\n    h = max(h, dropsLayer(p, t*1.27, 11.0*dens, 4.7, trailAmt)*0.8);\\n    h = max(h, dropsLayer(p, t*0.81, 17.0*dens, 9.1, trailAmt)*0.55);\\n    return h;\\n}\\n\\nvec4 effect(vec2 uv, vec4 src){\\n    float amp = uIntensity*(0.35 + 0.65*uEnergy);\\n    float ar  = uResolution.x/max(uResolution.y, 1.0);\\n    vec2  p   = vec2(uv.x*ar, uv.y);\\n    float t   = uTime*uP0;\\n    float dens = max(uP1, 0.2);\\n\\n    float px = 1.4/max(uResolution.y, 1.0);\\n    float h  = glassHeight(p, t, dens, 0.8);\\n    float hx = glassHeight(p + vec2(px,0.0), t, dens, 0.8) - glassHeight(p - vec2(px,0.0), t, dens, 0.8);\\n    float hy = glassHeight(p + vec2(0.0,px), t, dens, 0.8) - glassHeight(p - vec2(0.0,px), t, dens, 0.8);\\n    vec2  g  = clamp(vec2(hx,hy)/(2.0*px), -60.0, 60.0);\\n\\n    // soft defocus between the droplets\\n    float br = uP3*0.011*(1.0 - 0.65*h);\\n    vec4 blur = vec4(0.0);\\n    for(int i=0;i<8;i++){\\n        float fi = float(i);\\n        float a  = fi*2.3999 + uTime*0.04;\\n        float r  = br*sqrt((fi + 0.5)/8.0);\\n        vec2 o   = vec2(cos(a)/ar, sin(a))*r;\\n        blur += texture(uTexture, clamp(uv + o, 0.002, 0.998));\\n    }\\n    blur /= 8.0;\\n\\n    vec4 base = mix(src, blur, clamp(uIntensity, 0.0, 1.0)*0.9);\\n\\n    // refraction through each bead\\n    vec2 ro = -g*uP2*0.0055*amp;\\n    ro.x /= ar;\\n    vec4 refr = texture(uTexture, clamp(uv + ro, 0.002, 0.998));\\n\\n    float m   = smoothstep(0.06, 0.45, h);\\n    float rim = clamp(length(g)*0.012, 0.0, 1.0)*smoothstep(0.04, 0.5, h);\\n\\n    vec4 col = mix(base, refr*1.04, clamp(m*amp, 0.0, 1.0));\\n    col.rgb += palette(7)*rim*0.09*amp;\\n    col.rgb += palette(6)*h*0.025*amp;\\n    col.rgb = mix(col.rgb, col.rgb*0.95 + palette(1)*0.05, uIntensity*0.45);\\n    col.a = src.a;\\n    return col;\\n}","params":[{"label":"Rain Speed","min":0,"max":0.5,"value":0.12},{"label":"Droplet Density","min":0.4,"max":2.5,"value":1.15},{"label":"Refraction","min":0,"max":2,"value":1},{"label":"Defocus","min":0,"max":2,"value":0.8}],"slug":"rain-on-glass","prompt":"looking through a rain-streaked window: droplets refracting the scene, slow trails running down, soft defocus between them","provider":"anthropic","model":"claude-opus-5","elapsedMs":74126,"usage":{"input":1966,"output":6449}}]'),ea={effects:Zo},cn=`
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
`.trim(),ta=`
void main() {
  vec4 src = texture(uTexture, vUv);
  outColor = effect(vUv, src);
}
`.trim(),na=`
void main() {
  outColor = scene(vUv);
}
`.trim();function oa(e){return`${cn}

${e.trim()}

${na}
`}const aa=cn.split(`
`).length+1;function ra(e){return`${cn}

${e.trim()}

${ta}
`}const xn=64,kn=4096;function ia(e){return e.replace(/\\\r?\n/g,"").replace(/\/\*[\s\S]*?\*\//g," ").replace(/\/\/[^\n]*/g," ")}function En(e,n,t,o){let a=0;for(let r=n;r<e.length;r++)if(e[r]===t)a++;else if(e[r]===o&&--a===0)return r+1;return-1}const sa=/^\s*int\s+([A-Za-z_]\w*)\s*=\s*(-?\d+)\s*;\s*\1\s*(<=?)\s*(-?\d+)\s*;\s*(?:\1\s*\+\+|\+\+\s*\1)\s*$/;function la(e,n="effect"){var i;const t=[],o=ia(e);n==="scene"?/vec4\s+scene\s*\(/.test(o)||t.push("Must define `vec4 scene(vec2 uv)`."):/vec4\s+effect\s*\(/.test(o)||t.push("Must define `vec4 effect(vec2 uv, vec4 src)`."),(/\bwhile\b/.test(o)||/\bdo\b/.test(o))&&t.push("`while` and `do` loops are not allowed: they can hang the GPU. Use `for (int i = 0; i < N; i++) { ... }`."),/\bvoid\s+main\s*\(/.test(o)&&t.push("Do not define main(): the harness provides it."),o.includes("#")&&t.push("Preprocessor directives (any line with #) are not allowed."),/\buniform\b/.test(o)&&t.push("Do not declare uniforms: use the ones the harness provides.");let a=1;const r=/\bfor\b/g;for(let s=r.exec(o);s;s=r.exec(o)){const l=o.indexOf("(",s.index),d=l>=0&&/^\s*$/.test(o.slice(s.index+3,l))?En(o,l,"(",")"):-1;if(d<0){t.push("A `for` loop has no readable header.");continue}const u=o.slice(l+1,d-1),h=`for (${u.trim()})`,y=sa.exec(u);if(!y){t.push(`Loop \`${h}\` is not in the accepted form. Write it as \`for (int i = 0; i < N; i++) { ... }\` with whole numbers.`);continue}const[,g,E,k,f]=y,v=Number(f)-Number(E)+(k==="<="?1:0);v>xn&&t.push(`Loop \`${h}\` takes ${v} steps; the cap is ${xn}.`),a*=Math.max(1,v);const x=d+(((i=/^\s*/.exec(o.slice(d)))==null?void 0:i[0].length)??0),G=o[x]==="{"?En(o,x,"{","}"):-1;if(G<0){t.push(`Loop \`${h}\` needs braces around its body.`);continue}const X=o.slice(x,G);new RegExp(`(?:\\+\\+|--)\\s*${g}\\b|\\b${g}\\s*(?:\\+\\+|--|<<=|>>=|[-+*/%&|^]?=(?!=))`).test(X)&&t.push(`Loop \`${h}\` changes its counter \`${g}\` inside the body, so its length cannot be counted.`)}return a>kn&&t.push(`The loops multiply to ${a} steps; the budget is ${kn}. Loops in helper functions count as nested.`),{ok:t.length===0,errors:t}}const Ge=ea.effects.map(e=>({name:e.name,glsl:e.glsl,params:e.params.map(n=>({label:n.label,min:n.min,max:n.max,value:n.value})),intensity:1,enabled:!1})).concat(Jo),ca={brightness:0,contrast:0};function ro(e){return{slope:Math.pow(2,e.contrast*1.5),gamma:Math.pow(2,-e.brightness*3)}}function io(e){return!e||e.brightness===0&&e.contrast===0}function Tn(e,n){if(io(n))return e;const{slope:t,gamma:o}=ro(n),a=Math.pow(Math.min(1,Math.max(0,e)),o);return Math.min(1,Math.max(0,(a-.5)*t+.5))}function ua(e,n){const t=n??ca,o=Float32Array.from({length:256},(r,i)=>Tn(i/255,t)*255),a=new Uint8ClampedArray(e.data.length);for(let r=0;r<e.data.length;r+=4){const i=e.data[r+3];for(let s=0;s<3;s++)a[r+s]=Math.round(i===255?o[e.data[r+s]]:Tn(e.data[r+s]/255*(i/255),t)*255);a[r+3]=255}return{width:e.width,height:e.height,data:a}}function da(e){return e?{on:!0,warmth:(e.mood-.5)*2,vignette:e.depth,glow:e.glow,haze:e.atmosphere}:{on:!1,warmth:0,vignette:0,glow:0,haze:0}}function en(e){return e.feel?{...e.motion,amount:Math.min(.2,e.motion.amount*e.feel.motion*2)}:e.motion}function fa(e){return e?Math.min(1.5,e.intensity/.6):1}function tn(e,n,t){const o=e.createShader(n);if(!o)return{shader:null,log:"Could not create a shader (the graphics context may be lost)."};if(e.shaderSource(o,t),e.compileShader(o),!e.getShaderParameter(o,e.COMPILE_STATUS)){const a=e.getShaderInfoLog(o)??"Unknown compile error.";return e.deleteShader(o),{shader:null,log:a}}return{shader:o,log:""}}function ha(e,n){const{shader:t,log:o}=tn(e,e.FRAGMENT_SHADER,n);return t&&e.deleteShader(t),{ok:t!==null,log:o}}function St(e,n,t){const o=tn(e,e.VERTEX_SHADER,n);if(!o.shader)throw new Error(`Vertex shader failed: ${o.log}`);const a=tn(e,e.FRAGMENT_SHADER,t);if(!a.shader)throw e.deleteShader(o.shader),new Error(`Fragment shader failed: ${a.log}`);const r=e.createProgram();if(e.attachShader(r,o.shader),e.attachShader(r,a.shader),e.bindAttribLocation(r,0,"aPos"),e.linkProgram(r),e.deleteShader(o.shader),e.deleteShader(a.shader),!e.getProgramParameter(r,e.LINK_STATUS)){const l=e.getProgramInfoLog(r)??"Unknown link error.";throw e.deleteProgram(r),new Error(`Program failed to link: ${l}`)}const i={},s=e.getProgramParameter(r,e.ACTIVE_UNIFORMS);for(let l=0;l<s;l++){const d=e.getActiveUniform(r,l);if(!d)continue;const u=d.name.replace(/\[0\]$/,""),h=e.getUniformLocation(r,d.name);h&&(i[u]=h)}return{program:r,uniforms:i}}const At=`#version 300 es
in vec2 aPos;
out vec2 vUv;
uniform float uFlipY;
void main() {
  vUv = aPos * 0.5 + 0.5;
  if (uFlipY > 0.5) vUv.y = 1.0 - vUv.y;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`,ma=`#version 300 es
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
`,pa=`#version 300 es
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
`,ga=`#version 300 es
precision highp float;
in vec2 vUv;
out vec4 outColor;
uniform sampler2D uTexture;
void main() {
  outColor = vec4(texture(uTexture, vUv).rgb, 1.0);
}
`,nn={"webgl2-unavailable":"This browser does not support WebGL2, which Vibe Curator needs to render.","context-lost":"The graphics context was lost. Rendering resumes when the browser restores it."};class va extends Error{constructor(t){super(nn[t]);vn(this,"code");this.name="EngineError",this.code=t}}const Sn=4096;function ba(e,n,t){const o=Math.max(1,Math.min(e,n));return{width:o,height:Math.max(1,Math.round(o*t/n))}}function ya(e,n,t){const o=Math.max(e,n);if(o<=t)return{width:e,height:n};const a=t/o;return{width:Math.max(1,Math.round(e*a)),height:Math.max(1,Math.round(n*a))}}function wa(e){return Math.max(1,Math.ceil(1600/e))}function xa(e){return .5+.25*Math.sin(e*.0524)}function An(e){return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?{width:e.videoWidth,height:e.videoHeight}:typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement?{width:e.naturalWidth,height:e.naturalHeight}:{width:e.width,height:e.height}}function Mt(e,n){const t=document.createElement("canvas");return t.width=e,t.height=n,t}function ka(e){return e.replace(/(ERROR|WARNING): (\d+):(\d+)/g,(n,t,o,a)=>`${t}: ${o}:${Math.max(1,Number(a)-aa)}`)}function so(e){const n=e.getContext("webgl2",{alpha:!1,antialias:!1,premultipliedAlpha:!1});if(!n)throw new va("webgl2-unavailable");const t=n;let o=Ve({kind:"image",ref:""}),a=gt(o.palette),r=null,i=!1,s=!1,l={width:1,height:1},d=!1,u=!1,h=null,y=0,g=0,E=null,k=null,f=!1,v=null,x,G,X,M,j,W,w,T,L=null,S=null,A=null,N=null,z=null,I=Sn;function $(P){const C=t.createTexture();return t.bindTexture(t.TEXTURE_2D,C),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,P),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,P),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE),C}function R(P,C,U){const O=$(U);t.texImage2D(t.TEXTURE_2D,0,t.RGBA8,P,C,0,t.RGBA,t.UNSIGNED_BYTE,null);const re=t.createFramebuffer();return t.bindFramebuffer(t.FRAMEBUFFER,re),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,O,0),t.bindFramebuffer(t.FRAMEBUFFER,null),{texture:O,framebuffer:re,width:P,height:C}}function H(P){P&&(t.deleteTexture(P.texture),t.deleteFramebuffer(P.framebuffer))}function oe(P,C,U){const O=$(t.NEAREST);return t.pixelStorei(t.UNPACK_ALIGNMENT,1),t.texImage2D(t.TEXTURE_2D,0,t.R8,C,C,0,t.RED,t.UNSIGNED_BYTE,P),t.pixelStorei(t.UNPACK_ALIGNMENT,4),{texture:O,size:C,levels:U}}function Q(){I=Math.min(Sn,t.getParameter(t.MAX_TEXTURE_SIZE)),x=t.createVertexArray(),t.bindVertexArray(x);const P=t.createBuffer();t.bindBuffer(t.ARRAY_BUFFER,P),t.bufferData(t.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),t.STATIC_DRAW),t.enableVertexAttribArray(0),t.vertexAttribPointer(0,2,t.FLOAT,!1,0,0),G=St(t,At,ma),X=St(t,At,pa),M=St(t,At,ga),T=new Map,j=$(t.LINEAR),W=$(t.NEAREST);const C=U=>Uint8Array.from(Zn(U),O=>Math.round(O*U*U-.5));w={bayer2:oe(C(2),2,4),bayer4:oe(C(4),4,16),bayer8:oe(C(8),8,64),"blue-noise":oe(Jn,64,256)},L=S=A=N=null,z=null,s=!1,u=!1,E=null}function he(){const P=e.width,C=e.height;(!L||L.width!==P||L.height!==C)&&(H(L),H(S),L=R(P,C,t.LINEAR),S=R(P,C,t.LINEAR));const U=ba(o.dither.grid,P,C);(!A||A.width!==U.width||A.height!==U.height)&&(H(A),A=R(U.width,U.height,t.NEAREST),h=null)}function de(){if(!r)return!1;const P=An(r);if(!P.width||!P.height)return!1;const C=ya(P.width,P.height,I);let U=r;if(C.width!==P.width||C.height!==P.height){const O=Mt(C.width,C.height);O.getContext("2d").drawImage(r,0,0,C.width,C.height),U=O}return t.bindTexture(t.TEXTURE_2D,j),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,t.RGBA,t.UNSIGNED_BYTE,U),l=C,s=!0,!0}function Re(P){var V;if(o.source.kind==="generated"){if(!N||z!==((V=o.generator)==null?void 0:V.glsl))return;const J=K(N),se=Math.min(P,J.width),ne=Math.max(1,Math.round(J.height*se/J.width)),ce=new Uint8ClampedArray(se*ne*4);for(let le=0;le<ne;le++){const ke=Math.min(J.height-1,Math.floor(le*J.height/ne));for(let pe=0;pe<se;pe++){const fe=Math.min(J.width-1,Math.floor(pe*J.width/se));ce.set(J.data.subarray((ke*J.width+fe)*4,(ke*J.width+fe)*4+4),(le*se+pe)*4)}}return{width:se,height:ne,data:ce}}if(!r)return;const C=An(r);if(!C.width||!C.height)return;const U=Math.min(P,C.width),O=Math.max(1,Math.round(U*C.height/C.width)),re=Mt(U,O).getContext("2d",{willReadFrequently:!0});return re.drawImage(r,0,0,U,O),{width:U,height:O,data:re.getImageData(0,0,U,O).data}}function ve(){var V;if(o.palette.kind!=="auto"){a=gt(o.palette),v=null;return}const P=o.tone??{brightness:0,contrast:0},U=`${o.source.kind==="generated"?`g${((V=o.generator)==null?void 0:V.glsl)??""}`:y}:${o.palette.count}:${P.brightness}:${P.contrast}`;if(U===v)return;const O=Re(128),re=O&&ua(O,o.tone);a=gt(o.palette,re),v=re?U:null,g++}function be(P,C="effect"){const U=C==="scene"?`scene
${P}`:P,O=T.get(U);if(O)return{program:O,log:""};const re=la(P,C);if(!re.ok)return{log:re.errors.join(`
`)};const V=C==="scene"?oa(P):ra(P),J=ha(t,V);if(!J.ok)return{log:ka(J.log)};try{const se=St(t,At,V);return T.set(U,se),{program:se,log:""}}catch(se){return{log:se instanceof Error?se.message:String(se)}}}function ye(P,C,U){t.bindFramebuffer(t.FRAMEBUFFER,P?P.framebuffer:null),t.viewport(0,0,C,U),t.drawArrays(t.TRIANGLES,0,3)}function ie(P,C){t.useProgram(P.program),t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,C);const U=P.uniforms;U.uTexture&&t.uniform1i(U.uTexture,0),U.uFlipY&&t.uniform1f(U.uFlipY,0)}function Se(P,C,U,O,re){var ce;ie(C,U.texture);const V=C.uniforms;V.uTime&&t.uniform1f(V.uTime,re),V.uResolution&&t.uniform2f(V.uResolution,O.width,O.height),V.uEnergy&&t.uniform1f(V.uEnergy,k?Math.min(1,.25+k.energy*1.5):xa(re)),V.uIntensity&&t.uniform1f(V.uIntensity,Math.min(1,P.intensity*fa(o.feel)));for(let le=0;le<4;le++){const ke=V[`uP${le}`];ke&&t.uniform1f(ke,((ce=P.params[le])==null?void 0:ce.value)??0)}const J=Go(a),se=le=>{const ke=new Float32Array(16);return le.forEach((pe,fe)=>ke.set([pe[0]/255,pe[1]/255,pe[2]/255,1],fe*4)),ke};V.uPaletteLo&&t.uniformMatrix4fv(V.uPaletteLo,!1,se(J.slice(0,4))),V.uPaletteHi&&t.uniformMatrix4fv(V.uPaletteHi,!1,se(J.slice(4,8)));const ne=(k==null?void 0:k.bands)??[];V.uAudioLo&&t.uniform4f(V.uAudioLo,ne[0]??0,ne[1]??0,ne[2]??0,ne[3]??0),V.uAudioHi&&t.uniform4f(V.uAudioHi,ne[4]??0,ne[5]??0,ne[6]??0,ne[7]??0),ye(O,O.width,O.height)}function Ue(P,C){const U=o.dither,O=X.uniforms,re=U.mode==="floyd-steinberg"||U.mode==="atkinson",V=w[U.mode];ie(X,P.texture),t.generateMipmap(t.TEXTURE_2D),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR_MIPMAP_LINEAR),t.activeTexture(t.TEXTURE1),t.bindTexture(t.TEXTURE_2D,(V??w.bayer2).texture),t.activeTexture(t.TEXTURE0),t.uniform1i(O.uPattern,1),t.uniform1i(O.uMode,re?0:U.mode==="none"?1:U.mode==="halftone"?3:2),t.uniform1i(O.uPatSize,(V==null?void 0:V.size)??2),t.uniform1f(O.uPatLevels,(V==null?void 0:V.levels)??4);const J=eo(Jt(C,U.animate));t.uniform2i(O.uShift,J.x,J.y),t.uniform1f(O.uShiftCells,J.cells),t.uniform1f(O.uStrength,U.strength),t.uniform1f(O.uCell,U.cell);const se=U.angle*Math.PI/180;t.uniform2f(O.uRot,Math.cos(se),Math.sin(se));const ne=ce=>{const le=new Float32Array(48);return ce.forEach((ke,pe)=>le.set(ke,pe*3)),le};if(t.uniform3fv(O.uPal,ne(a.map(ce=>[ce[0]/255,ce[1]/255,ce[2]/255]))),t.uniform3fv(O.uPalLin,ne(a.map(ce=>ce.map(le=>$e(le/255))))),t.uniform3fv(O.uPalLab,ne(a.map(ce=>rt(ce)))),t.uniform1i(O.uPalCount,a.length),ye(A,A.width,A.height),t.bindTexture(t.TEXTURE_2D,P.texture),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR),re){const ce=K(A);h=Vo(ce,a,U.mode,U.strength),t.bindTexture(t.TEXTURE_2D,W),t.texImage2D(t.TEXTURE_2D,0,t.RGBA8,h.width,h.height,0,t.RGBA,t.UNSIGNED_BYTE,h.data)}else h=null}function K(P){const C=new Uint8ClampedArray(P.width*P.height*4);return t.bindFramebuffer(t.FRAMEBUFFER,P.framebuffer),t.readPixels(0,0,P.width,P.height,t.RGBA,t.UNSIGNED_BYTE,C),t.bindFramebuffer(t.FRAMEBUFFER,null),{width:P.width,height:P.height,data:C}}function Qe(P){var lt;if(d||!e.width||!e.height)return!1;const C=o.source.kind==="generated"?be(((lt=o.generator)==null?void 0:lt.glsl)??"","scene").program:void 0;if(o.source.kind==="generated"&&!C||!C&&(i||f||!s)&&!de()&&!s)return!1;o.palette.kind==="auto"&&v===null&&ve();const U=o.dither,O=U.mode!=="none"&&U.mode!=="floyd-steinberg"&&U.mode!=="atkinson",V=!!C||i||f||en(o).kind!=="none"||o.effects.some(we=>we.enabled)?null:`${g}|${y}|${e.width}x${e.height}|${O?Jt(P,U.animate):0}`;if(V!==null&&V===E&&u)return!1;if(E=V,he(),t.bindVertexArray(x),t.disable(t.BLEND),C){const we=Math.min(e.width,Math.max(A.width*2,480)),Le=Math.max(1,Math.round(we*e.height/e.width));(!N||N.width!==we||N.height!==Le)&&(H(N),N=R(we,Le,t.LINEAR)),Se({name:o.source.ref,params:o.generator.params,intensity:1},C,{texture:j},N,P),z=o.generator.glsl,o.palette.kind==="auto"&&v===null&&ve(),l={width:we,height:Le}}ie(G,C?N.texture:j);const J=G.uniforms,se=e.width/e.height,ne=l.width/l.height;t.uniform2f(J.uCover,ne>se?se/ne:1,ne>se?1:ne/se);const ce=f?{kind:"none",amount:0,speed:1}:en(o);t.uniform1i(J.uMotion,ce.kind==="drift"?1:ce.kind==="flow"?2:0),t.uniform1f(J.uAmount,ce.amount),t.uniform1f(J.uSpeed,ce.speed),t.uniform1f(J.uTime,P);const le=da(o.feel);t.uniform1i(J.uGradeOn,le.on?1:0),le.on&&t.uniform4f(J.uGrade,le.warmth,le.vignette,le.glow,le.haze);const ke=!io(o.tone);if(t.uniform1i(J.uToneOn,ke?1:0),ke){const{slope:we,gamma:Le}=ro(o.tone);t.uniform1f(J.uToneSlope,we),t.uniform1f(J.uToneGamma,Le)}ye(L,L.width,L.height);let pe=L,fe=S;for(const we of o.effects){if(!we.enabled)continue;const{program:Le}=be(we.glsl);Le&&(Se(we,Le,pe,fe,P),[pe,fe]=[fe,pe])}return Ue(pe,P),ie(M,h?W:A.texture),t.uniform1f(M.uniforms.uFlipY,1),ye(null,e.width,e.height),u=!0,!0}const it=P=>{P.preventDefault(),d=!0},st=()=>{d=!1,Q()};return e.addEventListener("webglcontextlost",it),e.addEventListener("webglcontextrestored",st),Q(),{setSource(P){r=P,i=typeof HTMLVideoElement<"u"&&P instanceof HTMLVideoElement,s=!1,y++,d||de(),ve()},setScene(P){const C=Yt(P);if(!C.ok)return C;if(!d){const U=[];if(C.scene.effects.forEach((O,re)=>{if(!O.enabled)return;const{program:V,log:J}=be(O.glsl);V||U.push(`effects[${re}]: ${J}`)}),C.scene.source.kind==="generated"){const{program:O,log:re}=be(C.scene.generator.glsl,"scene");O||U.push(`generator: ${re}`)}if(U.length)return{ok:!1,errors:U}}return o=structuredClone(C.scene),g++,ve(),{ok:!0}},checkEffect(P){if(d)return{ok:!1,log:nn["context-lost"]};const{program:C,log:U}=be(P);return{ok:!!C,log:U}},checkGenerator(P){if(d)return{ok:!1,log:nn["context-lost"]};const{program:C,log:U}=be(P,"scene");return{ok:!!C,log:U}},render:Qe,readGrid(){return!u||!A||d?{width:1,height:1,data:new Uint8ClampedArray(4)}:h?{width:h.width,height:h.height,data:new Uint8ClampedArray(h.data)}:K(A)},setAudio(P){k=P},setStaged(P){f=P,E=null},palette:()=>a.map(P=>[...P]),scene:()=>structuredClone(o),toPNG(P){const C=this.readGrid(),U=Math.max(1,Math.floor(P??wa(C.width))),O=Mt(C.width,C.height);O.getContext("2d").putImageData(new ImageData(new Uint8ClampedArray(C.data),C.width,C.height),0,0);const re=Mt(C.width*U,C.height*U),V=re.getContext("2d");return V.imageSmoothingEnabled=!1,V.drawImage(O,0,0,re.width,re.height),new Promise((J,se)=>{re.toBlob(ne=>ne?J(ne):se(new Error("The browser could not encode the PNG.")),"image/png")})},resize(P,C){e.width=Math.max(1,Math.round(P)),e.height=Math.max(1,Math.round(C))},dispose(){var P;e.removeEventListener("webglcontextlost",it),e.removeEventListener("webglcontextrestored",st),(P=t.getExtension("WEBGL_lose_context"))==null||P.loseContext()}}}const Te=256,Me=144;function Dt(e){const n=document.createElement("canvas");return n.width=Te,n.height=Me,e(n.getContext("2d",{willReadFrequently:!0})),n}function Ea(){return Dt(e=>{const n=e.createImageData(Te,Me);for(let t=0;t<Me;t++)for(let o=0;o<Te;o++){const a=o,r=t/(Me-1);n.data.set([Math.round(a*(1-.3*r)),Math.round(a*.7),Math.round(a*(.7+.3*r)),255],(t*Te+o)*4)}e.putImageData(n,0,0)})}function Ta(e){return{width:Te,height:Me,data:e.getContext("2d").getImageData(0,0,Te,Me).data}}function tt(e,n){const t=Ve({kind:"image",ref:"selftest"});return t.dither={...t.dither,mode:e,grid:Te,cell:6,angle:30},t.palette={kind:"preset",name:n},t}async function Sa(){const e=[],n=document.createElement("canvas");n.width=Te,n.height=Me;const t=so(n),o=(s,l)=>{try{e.push({name:s,...l()})}catch(d){e.push({name:s,ok:!1,detail:`threw: ${d instanceof Error?d.message:String(d)}`})}},a=Ea(),r=Ta(a);t.setSource(a);for(const s of["bayer2","bayer4","bayer8","blue-noise","halftone"])for(const l of["mono","dusk8"])o(`${s} / ${l}: GPU matches reference`,()=>{const d=tt(s,l),u=t.setScene(d);if(!u.ok)return{ok:!1,detail:u.errors.join("; ")};t.render(0);const h=t.readGrid(),y=Wo(r,gt(d.palette),jo(d.dither,0),d.dither.strength);if(h.width!==Te||h.height!==Me)return{ok:!1,detail:`grid was ${h.width}x${h.height}`};let g=0;for(let k=0;k<Te*Me;k++)(h.data[k*4]!==y.data[k*4]||h.data[k*4+1]!==y.data[k*4+1]||h.data[k*4+2]!==y.data[k*4+2])&&g++;const E=g/(Te*Me)*100;return{ok:E<=1,detail:`${g} of ${Te*Me} pixels differ (${E.toFixed(2)}%)`}});for(const s of Ge)o(`built-in effect compiles: ${s.name}`,()=>{const l=t.checkEffect(s.glsl);return{ok:l.ok,detail:l.ok?"ok":l.log}});for(const s of["floyd-steinberg","atkinson"])o(`${s} / dusk8: only palette colours`,()=>{const l=tt(s,"dusk8"),d=t.setScene(l);if(!d.ok)return{ok:!1,detail:d.errors.join("; ")};t.render(0);const u=t.readGrid(),h=new Set(gt(l.palette).map(at)),y=new Set;for(let E=0;E<u.width*u.height;E++)y.add(at([u.data[E*4],u.data[E*4+1],u.data[E*4+2]]));const g=[...y].filter(E=>!h.has(E));return{ok:g.length===0&&y.size>2,detail:g.length?`stray colours: ${g.slice(0,4).join(", ")}`:`${y.size} palette colours used`}});o("transparent source renders as the darkest colour",()=>{t.setSource(Dt(()=>{}));const s=tt("bayer4","dusk8");t.setScene(s),t.render(0);const l=t.readGrid(),d=new Set;for(let u=0;u<l.width*l.height;u++)d.add(at([l.data[u*4],l.data[u*4+1],l.data[u*4+2]]));return{ok:d.size===1&&d.has("#0d0b1e"),detail:[...d].slice(0,4).join(", ")}}),o("broken effect is refused with a log",()=>{const s="vec4 effect(vec2 uv, vec4 src){ return nope; }",l=t.checkEffect(s),d=tt("bayer4","mono");d.effects=[{name:"broken",glsl:s,params:[],intensity:1,enabled:!0}];const u=t.setScene(d);return{ok:!l.ok&&l.log.length>0&&!u.ok&&u.errors[0].startsWith("effects[0]:"),detail:l.log.trim().split(`
`)[0]||"no log"}});const i=()=>{const s=t.readGrid(),l=new Set;for(let d=0;d<s.width*s.height;d++)l.add(at([s.data[d*4],s.data[d*4+1],s.data[d*4+2]]));return l};return o("own colours: a logo on a transparent background keeps its black backdrop",()=>{t.setSource(Dt(d=>{d.fillStyle="#101040",d.fillRect(64,36,128,72)}));const s=tt("bayer4","mono");s.palette={kind:"auto",count:2},t.setScene(s),t.render(0);const l=i();return{ok:l.has("#000000")&&l.has("#101040"),detail:[...l].join(", ")}}),o("own colours are picked once per source, not on every scene change",()=>{const s=Dt(y=>{y.fillStyle="#204080",y.fillRect(0,0,Te,Me),y.fillStyle="#e0e0e0",y.fillRect(0,0,Te/2,Me)});t.setSource(s);const l=tt("bayer4","mono");l.palette={kind:"auto",count:2},t.setScene(l),t.render(0);const d=[...i()].sort().join(","),u=s.getContext("2d");u.fillStyle="#ff0000",u.fillRect(0,0,Te,Me),l.dither.strength=.9,t.setScene(l),l.dither.strength=1,t.setScene(l),t.render(0);const h=[...i()].sort().join(",");return{ok:d===h&&!h.includes("#ff0000"),detail:`${d} -> ${h}`}}),o("a still scene is drawn once, then skipped until something changes",()=>{t.setSource(a);const s=tt("atkinson","mono");t.setScene(s);const l=t.render(0),d=t.render(1);s.dither.grid=128,t.setScene(s);const u=t.render(2);s.dither.mode="bayer4",s.dither.animate=1,t.setScene(s);const h=[t.render(3),t.render(3.5)];return{ok:l===!0&&d===!1&&u===!0&&h.every(y=>y===!0),detail:`${l}, ${d}, ${u}, ${h.join(", ")}`}}),t.dispose(),e}function lo(e,n){if(typeof n!="object"||n===null||Array.isArray(n))return structuredClone(n);const t=typeof e=="object"&&e!==null&&!Array.isArray(e)?e:{},o=n,a="kind"in o&&o.kind!==t.kind?{}:{...t};for(const[r,i]of Object.entries(n))i===null?delete a[r]:a[r]=lo(a[r],i);return a}function Aa(e,n,t){const o=new Map;n.forEach((l,d)=>{const u=l[0]<<16|l[1]<<8|l[2];o.has(u)||o.set(u,d)});const{width:a,height:r,data:i}=e,s=new Uint8Array(a*t*r*t);for(let l=0;l<r;l++){const d=l*t*a*t;for(let u=0;u<a;u++){const h=(l*a+u)*4,y=o.get(i[h]<<16|i[h+1]<<8|i[h+2])??0;s.fill(y,d+u*t,d+(u+1)*t)}for(let u=1;u<t;u++)s.copyWithin(d+u*a*t,d,d+a*t)}return s}function Ma(e,n,t){const o=1<<n,a=o+1;let r=n+1,i=a+1,s=new Map,l=0,d=0;const u=[],h=()=>{u.length&&(t.push(u.length,...u),u.length=0)},y=E=>{for(l|=E<<d,d+=r;d>=8;)u.push(l&255),u.length===255&&h(),l>>>=8,d-=8};y(o);let g=e[0];for(let E=1;E<e.length;E++){const k=e[E],f=g<<8|k,v=s.get(f);if(v!==void 0){g=v;continue}y(g),i===4096?(y(o),i=a+1,r=n+1,s=new Map):(i>=1<<r&&r++,s.set(f,i++)),g=k}y(g),y(a),d>0&&u.push(l&255),h(),t.push(0)}function Ra(e,n,t,o,a){const r=Math.max(1,Math.ceil(Math.log2(Math.max(2,o.length)))),i=[],s=l=>i.push(l&255,l>>8&255);i.push(...[..."GIF89a"].map(l=>l.charCodeAt(0))),s(n),s(t),i.push(128|r-1<<4|r-1,0,0);for(let l=0;l<1<<r;l++)i.push(...o[l]??[0,0,0]);i.push(33,255,11,...[..."NETSCAPE2.0"].map(l=>l.charCodeAt(0)),3,1,0,0,0);for(const l of e){i.push(33,249,4,0),s(a),i.push(0,0),i.push(44),s(0),s(0),s(n),s(t),i.push(0);const d=Math.max(2,r);i.push(d),Ma(l,d,i)}return i.push(59),Uint8Array.from(i)}function co(e,n,t){const o=e.readGrid(),a=Math.min(60,Math.max(1,n.fps??t)),r=Math.min(20,Math.max(.1,n.seconds??Qt(e.scene()))),i=Math.max(1,Math.floor(n.scale??Math.ceil(640/o.width)));return{fps:a,seconds:r,scale:i,frames:Math.max(1,Math.round(r*a))}}function Pa(e,n={}){e.render(0);const{fps:t,scale:o,frames:a}=co(e,n,12),r=e.palette(),i=[];let s={width:1,height:1};for(let d=0;d<a;d++){e.render(d/t);const u=e.readGrid();s={width:u.width*o,height:u.height*o},i.push(Aa(u,r,o))}const l=Ra(i,s.width,s.height,r,Math.max(2,Math.round(100/t)));return new Blob([l.buffer],{type:"image/gif"})}async function Ca(e,n={}){var k;if(typeof MediaRecorder>"u")throw new Error("This browser cannot record video.");e.render(0);const{fps:t,scale:o,frames:a}=co(e,n,30),r=e.readGrid(),i=document.createElement("canvas");i.width=r.width,i.height=r.height;const s=document.createElement("canvas");s.width=r.width*o,s.height=r.height*o;const l=s.getContext("2d");l.imageSmoothingEnabled=!1;const d=["video/webm;codecs=vp9","video/webm","video/mp4"].find(f=>MediaRecorder.isTypeSupported(f));if(!d)throw new Error("This browser has no video format it can record.");const u=s.captureStream(0),h=u.getVideoTracks()[0],y=new MediaRecorder(u,{mimeType:d,videoBitsPerSecond:12e6}),g=[];y.ondataavailable=f=>{f.data.size&&g.push(f.data)};const E=new Promise(f=>{y.onstop=()=>f()});y.start();for(let f=0;f<a;f++){e.render(f/t);const v=e.readGrid();i.getContext("2d").putImageData(new ImageData(new Uint8ClampedArray(v.data),v.width,v.height),0,0),l.drawImage(i,0,0,s.width,s.height),(k=h.requestFrame)==null||k.call(h),await new Promise(x=>setTimeout(x,1e3/t))}return y.stop(),await E,h.stop(),new Blob(g,{type:d.split(";")[0]})}function La(e,n){const t=JSON.stringify(e).replace(/</g,"\\u003c"),o=n.replace(/<\/script/gi,"<\\/script");return["<!doctype html>",'<html lang="en"><head><meta charset="utf-8">','<meta name="viewport" content="width=device-width, initial-scale=1">',"<title>Vibe Curator scene</title>","<style>html,body{margin:0;height:100%;background:#000;overflow:hidden}#vibe{position:fixed;inset:0}canvas{display:block;image-rendering:pixelated}</style>",'</head><body><div id="vibe"></div>',`<script type="application/json" id="vibe-bundle">${t}<\/script>`,`<script>${o}<\/script>`,'<script>VibePlayer.start(document.getElementById("vibe"), JSON.parse(document.getElementById("vibe-bundle").textContent));<\/script>',"</body></html>"].join(`
`)}const bt=["none","rain","wind","fire","room","water"];function Ia(e){const n=[],t=e.length;let o=0,a=0;for(let r=0;r<8;r++){const i=r===7?t:Math.max(o+1,Math.round(t*Math.pow(2,r-7)*.9));let s=0;for(let d=o;d<i;d++)s+=e[d];const l=s/(Math.max(1,i-o)*255);n.push(l),a+=l,o=i}return{energy:a/8,bands:n}}function Da(e,n){const t=e.sampleRate*4,o=e.createBuffer(1,t,e.sampleRate),a=o.getChannelData(0);let r=0,i=0,s=0,l=0;for(let u=0;u<t;u++){const h=Math.random()*2-1;n==="white"?a[u]=h*.5:n==="pink"?(r=.99765*r+h*.099046,i=.963*i+h*.2965164,s=.57*s+h*1.0526913,a[u]=(r+i+s+h*.1848)*.12):(l=(l+.02*h)/1.02,a[u]=l*3.2)}const d=Math.floor(e.sampleRate*.05);for(let u=0;u<d;u++){const h=u/d;a[u]=a[u]*h+a[t-d+u]*(1-h)}return o}function Na(){let e=null,n,t,o,a,r,i=We,s=null,l=null,d=null,u="none",h=null,y=!1;const g={},E=(M,j)=>{const W=M.createBufferSource();return W.buffer=g[j]??(g[j]=Da(M,j)),W.loop=!0,W.start(),W},k=(M,j,W,w=.7)=>{const T=M.createBiquadFilter();return T.type=j,T.frequency.value=W,T.Q.value=w,T},f=(M,j)=>{const W=M.createGain();return W.gain.value=j,W},v=(M,j,W,w)=>{const T=M.createOscillator();T.frequency.value=j;const L=f(M,W);return T.connect(L).connect(w),T.start(),T};function x(M,j){if(j==="none")return null;const W=f(M,1);W.connect(t);const w=[];let T;const L=(S,...A)=>{const N=E(M,S);w.push(N),A.reduce((z,I)=>z.connect(I),N).connect(W)};if(j==="rain")L("white",k(M,"highpass",1400),k(M,"lowpass",9e3),f(M,.32)),L("pink",k(M,"bandpass",420,.5),f(M,.5));else if(j==="wind"){const S=k(M,"lowpass",520,1.2);w.push(v(M,.07,280,S.frequency),v(M,.19,90,S.frequency)),L("brown",S,f(M,.9))}else if(j==="room")L("brown",k(M,"lowpass",190),f(M,.7));else if(j==="water"){const S=f(M,.55);w.push(v(M,.11,.25,S.gain)),L("pink",k(M,"bandpass",760,.6),S),L("white",k(M,"highpass",4200),f(M,.05))}else{L("brown",k(M,"lowpass",480),f(M,.75));const S=f(M,0);L("white",k(M,"highpass",2600),S),T=setInterval(()=>{if(Math.random()>.55)return;const A=M.currentTime+Math.random()*.1;S.gain.setValueAtTime(.25+Math.random()*.5,A),S.gain.exponentialRampToValueAtTime(.001,A+.03+Math.random()*.06)},110)}return{stop(){T&&clearInterval(T),w.forEach(S=>{try{S.stop()}catch{}}),W.disconnect()}}}function G(){if(!e)return;const M=e.currentTime;n.gain.setTargetAtTime(y?0:i.master.gain,M,.05),t.gain.setTargetAtTime(i.ambience.gain,M,.05),o.gain.setTargetAtTime(i.music.gain,M,.05),i.ambience.kind!==u&&(h==null||h.stop(),u=i.ambience.kind,h=x(e,u))}function X(){e&&(l&&l.src!==s&&(l.pause(),d==null||d.disconnect(),l=null,d=null),s&&!l&&(l=new Audio(s),l.loop=!0,d=e.createMediaElementSource(l),d.connect(o),l.play().catch(()=>{})))}return{async start(){e||(e=new AudioContext,n=f(e,0),t=f(e,0),o=f(e,0),a=e.createAnalyser(),a.fftSize=512,a.smoothingTimeConstant=.82,r=new Uint8Array(a.frequencyBinCount),t.connect(n),o.connect(n),n.connect(a).connect(e.destination)),await e.resume(),G(),X(),l!=null&&l.paused&&l.play().catch(()=>{})},started:()=>e!==null&&e.state==="running",setScene(M){i=M??We,G()},setMusic(M){s=M,X()},levels(){return!e||e.state!=="running"?null:(a.getByteFrequencyData(r),Ia(r))},setMuted(M){y=M,G()},stop(){h==null||h.stop(),h=null,u="none",l==null||l.pause(),l=null,e==null||e.close(),e=null}}}function Bt(e,n,t,o,a,r){e.beginPath(),e.ellipse(n,t,o,a,0,0,Math.PI*2),e.fillStyle=r,e.fill()}function Fa(e,n,t,o){const a=e.createRadialGradient(n*.48,t*.4,0,n*.48,t*.4,n*.75);a.addColorStop(0,"#123e55"),a.addColorStop(.5,"#071c32"),a.addColorStop(1,"#020914"),e.fillStyle=a,e.fillRect(0,0,n,t),e.save(),e.globalCompositeOperation="screen";for(let i=0;i<9;i++){const s=t*(.12+i*.095);e.beginPath();for(let l=-20;l<=n+20;l+=12){const d=s+Math.sin(l*.018+o*.7+i*.9)*6;l===-20?e.moveTo(l,d):e.lineTo(l,d)}e.strokeStyle=`rgba(64, 199, 218, ${.035+i%3*.012})`,e.lineWidth=3,e.stroke()}e.restore();const r=(i,s,l)=>{const d=o*(.42+i*.03)+i,u=n*.5+Math.cos(d)*n*(.22+i*.015),h=t*.5+Math.sin(d*1.35)*t*.23,y=-Math.sin(d),g=Math.cos(d)*.72,E=Math.atan2(g,y),k=Math.sin(o*5.1+i*2.7)*.22;e.save(),e.translate(u,h),e.rotate(E),e.scale(s,s),e.shadowColor=l?"#ff547f":"#4ce4f0",e.shadowBlur=24,e.save(),e.translate(-50,0),e.rotate(k),e.beginPath(),e.moveTo(0,0),e.quadraticCurveTo(-36,-38,-52,-27),e.quadraticCurveTo(-42,0,-53,28),e.quadraticCurveTo(-27,35,0,0),e.fillStyle=l?"rgba(255,76,120,.82)":"rgba(68,211,224,.8)",e.fill(),e.restore();const f=e.createLinearGradient(-45,-20,54,22);f.addColorStop(0,l?"#ff4d77":"#38d3e0"),f.addColorStop(.48,"#f7e9d1"),f.addColorStop(1,l?"#ff9a6f":"#8bf3e9"),e.beginPath(),e.moveTo(-45,0),e.bezierCurveTo(-30,-28,25,-34,55,0),e.bezierCurveTo(25,34,-30,28,-45,0),e.fillStyle=f,e.fill(),Bt(e,35,-8,3.2,3.2,"#071019"),e.restore()};r(.4,Math.max(.68,n/1050),!0),r(3,Math.max(.5,n/1350),!1)}function $a(e,n,t,o){const a=e.createLinearGradient(0,0,0,t);a.addColorStop(0,"#344b64"),a.addColorStop(.5,"#75838e"),a.addColorStop(1,"#484955"),e.fillStyle=a,e.fillRect(0,0,n,t);const r=e.createRadialGradient(n*.74,t*.26,0,n*.74,t*.26,t*.45);r.addColorStop(0,"rgba(255,231,186,.32)"),r.addColorStop(1,"rgba(255,220,180,0)"),e.fillStyle=r,e.fillRect(0,0,n,t);const i=(l,d,u,h,y)=>{const g=(o*d*n+y*137)%(n*1.5)-n*.25;e.save(),e.filter=`blur(${Math.max(3,n/260)}px)`,e.globalAlpha=u,e.shadowColor=h?"#252936":"#66717d",e.shadowBlur=Math.max(10,n/70);for(let E=-2;E<9;E++){const k=(g+E*n*.19)%(n*1.5)-n*.25,f=Math.sin(o*.22+E*1.8+y)*t*.025,v=n*(.09+E%3*.015);Bt(e,k,l+f,v,v*(.48+E%2*.1),h?"#3e4352":"#aab1b4")}e.restore()};i(t*.76,.018,.94,!0,2),i(t*.56,.027,.67,!1,4),i(t*.3,.012,.38,!1,7);const s=e.createLinearGradient(0,t*.45,0,t);s.addColorStop(0,"rgba(235,220,205,0)"),s.addColorStop(1,"rgba(233,192,157,.22)"),e.fillStyle=s,e.fillRect(0,0,n,t)}function Ua(e,n,t,o){const a=e.createRadialGradient(n*.5,t*.54,0,n*.5,t*.54,n*.72);a.addColorStop(0,"#273b38"),a.addColorStop(.55,"#101d22"),a.addColorStop(1,"#05090e"),e.fillStyle=a,e.fillRect(0,0,n,t);const r=.78+Math.sin(o*.55)*.14,i=n*.5+Math.sin(o*.16)*n*.02,s=t*.48+Math.cos(o*.2)*t*.015;e.save(),e.translate(i,s),e.rotate(Math.sin(o*.18)*.04),e.globalCompositeOperation="screen",e.shadowColor="#ff7895",e.shadowBlur=Math.max(20,n/30);const l=14;for(let u=0;u<l;u++){const h=u/l*Math.PI*2+o*.025,y=Math.min(n,t)*(.19+u%2*.035)*r;e.save(),e.rotate(h),e.translate(y*.56,0),e.rotate(Math.sin(o*.7+u)*.035);const g=e.createLinearGradient(0,-y*.15,y,y*.16);g.addColorStop(0,"rgba(255,189,183,.82)"),g.addColorStop(.65,u%2?"rgba(227,73,120,.68)":"rgba(255,112,139,.72)"),g.addColorStop(1,"rgba(91,32,90,.12)"),e.beginPath(),e.ellipse(y*.38,0,y*.48,y*.15*r,0,0,Math.PI*2),e.fillStyle=g,e.fill(),e.restore()}e.globalCompositeOperation="source-over";const d=e.createRadialGradient(0,0,0,0,0,t*.09);d.addColorStop(0,"#fff4b8"),d.addColorStop(.35,"#ef9e57"),d.addColorStop(1,"#55203c"),Bt(e,0,0,t*.075,t*.075,d),e.restore(),e.globalCompositeOperation="screen";for(let u=0;u<18;u++){const h=(u*137+o*(4+u%4))%(n+80)-40,y=t-(u*83+o*(10+u%5))%(t*.85);Bt(e,h,y,1.2+u%3,1.2+u%3,`rgba(255,196,137,${.08+u%4*.035})`)}e.globalCompositeOperation="source-over"}const Ba={"living-koi":Fa,"drifting-cloud":$a,"blooming-flower":Ua};function Ga(e,n,t,o,a){n.save(),n.clearRect(0,0,t,o),Ba[e](n,t,o,a),n.restore()}function Oa(e,n,t,o){const a=e.length/4,r=new Float32Array(a),i=new Float32Array(a);let s=0,l=0,d=0;for(let u=0;u<a;u++){const h=u*4,y=(e[h]*.2126+e[h+1]*.7152+e[h+2]*.0722)/255;r[u]=y;const g=o?Math.abs(y-n[u]):0;i[u]=g,s+=y,l+=g,d+=u%t*y}return{luma:r,difference:i,brightness:s/a,motion:Math.min(1,l/a*12),centroidX:s>.001&&t>1?d/s/(t-1):.5}}function qa(e,n,t,o,a,r){if(e==="motion-cells")return t[o]*r*7;const i=Math.abs(n[o+1]-n[o-1])+Math.abs(n[o+a]-n[o-a]);return e==="edge-echo"?Math.max(t[o]*r*4.5,i*r*1.35):Math.max(n[o]*.72,i*r*1.8,t[o]*r*3)}const ja={"motion-cells":.045,"edge-echo":.045,"tracked-grid":.11};function za(e){return e.source.kind==="procedural"||(e.treatments??[]).some(n=>n.enabled)||(e.living??[]).some(n=>n.enabled)}const Ie=128,Oe=72,Ha={light:9,balanced:13,full:18};function on(e){return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?{w:e.videoWidth,h:e.videoHeight}:typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement?{w:e.naturalWidth,h:e.naturalHeight}:{w:e.width,h:e.height}}function Wa(e,n,t,o,a,r){const{w:i,h:s}=on(n);if(!i||!s)return;const l=r.kind==="none"?0:r.amount,d=Math.max(t/i,o/s)*(1+l*2),u=i*d,h=s*d,y=r.kind==="drift",g=(t-u)/2+(y?Math.sin(a*r.speed)*t*l:0),E=(o-h)/2+(y?Math.cos(a*r.speed*.5)*o*l*.55:0);if(r.kind!=="flow"){e.drawImage(n,g,E,u,h);return}const k=t*l,f=Math.PI*2,v=Math.min(Math.max(Math.ceil(f*k/.75),48),640);for(let x=0;x<v;x++){const G=Math.sin(a*r.speed*2+x*(f/v))*k;e.drawImage(n,0,s/v*x,i,s/v+1,g+G,E+h/v*x,u,h/v+1)}}function Xa(e=960,n=540){const t=document.createElement("canvas"),o=document.createElement("canvas"),a=document.createElement("canvas");a.width=Ie,a.height=Oe;const r=t.getContext("2d"),i=o.getContext("2d"),s=a.getContext("2d",{willReadFrequently:!0}),l=document.createElement("canvas"),d=l.getContext("2d"),u=r;let h=0,y=0;const g=(w,T)=>{w===h&&T===y||(h=t.width=o.width=l.width=w,y=t.height=o.height=l.height=T)};g(e,n);let E=null,k=null,f={kind:"none",amount:0,speed:1},v=new Float32Array(Ie*Oe),x=!1,G=-1/0;const X=[],M={brightness:0,motion:0,centroidX:.5};function j(w,T){const L=w.region,S=L.x*h,A=L.y*y,N=L.width*h,z=L.height*y;if(r.save(),r.beginPath(),w.mask&&w.mask.length>=3?(w.mask.forEach((I,$)=>$?r.lineTo(I.x*h,I.y*y):r.moveTo(I.x*h,I.y*y)),r.closePath()):r.rect(S,A,N,z),r.clip(),w.kind==="rain"){r.strokeStyle=w.color??"#a9c9e8",r.globalAlpha=.12+w.intensity*.3,r.lineWidth=Math.max(1,h/1200);const I=Math.round(18+w.intensity*75);for(let $=0;$<I;$++){const R=$*.61803398875%1,H=S+(R+T*w.speed*.035)%1*N,oe=A+($*.371+T*w.speed*.42)%1*z;r.beginPath(),r.moveTo(H,oe),r.lineTo(H-N*.008,oe+z*.055),r.stroke()}}else if(w.kind==="fire"){r.globalAlpha=.72+w.intensity*.2;for(let $=0;$<9;$++){const R=A+z/9*$,H=z/9+1,oe=Math.sin(T*w.speed*7+$*1.7)*N*.025*w.intensity*(1-$/9);r.drawImage(o,S,R,N,H,S+oe,R,N,H)}}else{const I=.8+Math.sin(T*w.speed*8)*.08+Math.sin(T*w.speed*13.7)*.04,$=S+N*.5,R=A+z*.65,H=r.createRadialGradient($,R,0,$,R,Math.max(N,z)*1.5);H.addColorStop(0,w.color??"#ff9b38"),H.addColorStop(1,"rgba(255,130,30,0)"),r.restore(),r.save(),r.globalCompositeOperation="screen",r.globalAlpha=w.intensity*.16*I,r.fillStyle=H,r.fillRect(S-N,A-z,N*3,z*3)}r.restore()}function W(w,T,L,S,A){const N=h/960,z=w.cellSize*N,I=h/Ie,$=y/Oe,R=A==="light"?2:A==="balanced"?1.35:1,H=Math.max(w.kind==="tracked-grid"?2:1,Math.round(z/I*R)),oe=w.kind==="tracked-grid"?0:w.glow*7*N;d.clearRect(0,0,h,y);const Q=d;Q.save(),Q.fillStyle=w.color;for(let he=1;he<Oe-1;he+=H)for(let de=1;de<Ie-1;de+=H){const Re=(de*73856093^he*19349663)>>>0;if(Re%1e3/1e3>w.density)continue;const ve=he*Ie+de,be=qa(w.kind,T,L,ve,Ie,w.response);if(be<ja[w.kind])continue;Q.globalAlpha=Math.min(.78,be)*(.3+w.glow*.7);const ye=z*(.55+Math.min(1,be)*.75),ie=de*I,Se=he*$;if(w.kind==="motion-cells")Q.fillRect(ie-ye/2,Se-ye/2,ye,Math.max(2,ye*.35));else if(w.kind==="edge-echo")Q.beginPath(),Q.arc(ie,Se,Math.max(1.5,ye*.24),0,Math.PI*2),Q.fill();else{const Ue=`rgb(${S[ve*4]} ${S[ve*4+1]} ${S[ve*4+2]})`;Q.strokeStyle=Re%7<5?Ue:w.color,Q.fillStyle=Re%11===0?w.color:Ue,Q.lineWidth=Math.max(1,ye*.12);const K=Math.max(1.5,ye*.3);Re%3===0?(Q.beginPath(),Q.moveTo(ie-K,Se),Q.lineTo(ie+K,Se),Q.moveTo(ie,Se-K),Q.lineTo(ie,Se+K),Q.stroke()):Re%3===1?Q.strokeRect(ie-K,Se-K,K*2,K*2):Q.fillRect(ie-K*.55,Se-K*.55,K*1.1,K*1.1)}}Q.restore(),u.save(),u.globalCompositeOperation="lighter",oe>.5&&(u.filter=`blur(${oe.toFixed(1)}px)`,u.drawImage(l,0,0),u.filter="none"),u.drawImage(l,0,0),u.restore()}return{canvas:t,setMedia(w){if(E=w,x=!1,X.length=0,w){const T=on(w);T.w&&T.h&&g(960,Math.max(2,Math.round(960*T.h/T.w)))}else g(960,540)},setScene(w,T){k=w,f=T},update(w,T=!1){if(!k)return!1;const L=k.quality??"balanced";if(!T&&x&&w>=G&&w-G<1/Ha[L])return!1;const S=Math.min(.25,Math.max(0,w-G));if(G=w,E&&k.source.kind!=="procedural"){const I=on(E);if(!I.w||!I.h)return!1;Math.abs(h/y-I.w/I.h)>.01&&g(960,Math.max(2,Math.round(960*I.h/I.w)))}if(i.clearRect(0,0,h,y),k.source.kind==="procedural")Ga(k.source.ref,i,h,y,w);else if(E)Wa(i,E,h,y,w,f);else return!1;s.clearRect(0,0,Ie,Oe),s.drawImage(o,0,0,Ie,Oe);let A;try{A=s.getImageData(0,0,Ie,Oe).data}catch{return r.clearRect(0,0,h,y),r.drawImage(o,0,0),!0}const N=Oa(A,v,Ie,x);M.brightness+=(N.brightness-M.brightness)*.08,M.motion+=(N.motion-M.motion)*.12,M.centroidX+=(N.centroidX-M.centroidX)*.1;const z=(k.treatments??[]).filter(I=>I.enabled);r.clearRect(0,0,h,y),r.fillStyle="#000",r.fillRect(0,0,h,y),r.save(),r.globalAlpha=z.length?Math.max(...z.map(I=>I.sourceVisibility)):1,r.drawImage(o,0,0),r.restore();for(const I of k.living??[])I.enabled&&j(I,w);return(k.treatments??[]).forEach((I,$)=>{if(!I.enabled)return;const R=X[$]??(X[$]=new Float32Array(Ie*Oe)),H=Math.exp(-S/Math.max(.05,I.trail));for(let oe=0;oe<R.length;oe++)R[oe]=Math.max(N.difference[oe],R[oe]*H);W(I,N.luma,R,A,L)}),v=N.luma,x=!0,!0},metrics:()=>({...M})}}const Va={light:15,balanced:30,full:60};function Mn(e){const n=so(e),t=Xa(),o=Na();let a=null,r=null,i=!1,s=null,l=0;function d(){if(!r){a&&s!=="media"&&(n.setSource(a),s="media");return}i=za(r),t.setScene(r,en(r)),i?(t.update(l,!0),s!=="stage"&&(n.setSource(t.canvas),s="stage")):a&&s!=="media"&&(n.setSource(a),s="media"),n.setStaged(i)}return{renderer:n,stage:t,sound:o,setMedia(u){a=u,t.setMedia(u),s==="media"&&(s=null),d()},setScene(u){const h=n.setScene(u);return h.ok?(r=n.scene(),d(),o.setScene(r.audio),{ok:!0,scene:r}):h},render(u){return l=u,i&&t.update(u),n.setAudio(o.levels()),n.render(u)},frames(){return{render:u=>this.render(u),readGrid:()=>n.readGrid(),palette:()=>n.palette(),scene:()=>n.scene()}},shape(){if(i||!a)return{width:t.canvas.width,height:t.canvas.height};const u=a;return{width:u.videoWidth||u.naturalWidth||u.width,height:u.videoHeight||u.naturalHeight||u.height}},dispose(){o.stop(),n.dispose()}}}async function Rn(e){const n=new Uint8Array(await e.arrayBuffer());let t="";for(let o=0;o<n.length;o+=32768)t+=String.fromCharCode(...n.subarray(o,o+32768));return btoa(t)}async function _a(e,n,t){switch(n.type){case"load":{const o=await fetch(String(n.fileUrl),{headers:{"X-Vibe-Token":t}});if(!o.ok)throw new Error(`The local server could not hand over the file (${o.status}).`);return e.loadBlob(await o.blob(),n.kind,String(n.name),n.look,String(n.ref??n.name))}case"open_bundle":return e.openBundle(n.bundle);case"get_scene":return e.getScene();case"set_scene":return e.setScene(n.scene);case"patch":return e.patchScene(n.patch);case"add_effect":return e.addEffect(n.effect);case"describe":return e.describe();case"open_builtin":return e.openBuiltin(String(n.ref),n.look);case"set_music":{if(!n.fileUrl)return e.setMusic(null);const o=await fetch(String(n.fileUrl),{headers:{"X-Vibe-Token":t}});if(!o.ok)throw new Error(`The local server could not hand over the file (${o.status}).`);return e.setMusic(await o.blob(),String(n.name))}case"save_project":return e.saveProject(n.name,!!n.copy);case"list_projects":return e.listProjects();case"open_project":return e.openProject(String(n.id));case"create_generated":return e.createGenerated(n.generated,n.look);case"generate_scene":return e.generateScene(String(n.prompt??""));case"generate_image":return e.generateImage(String(n.prompt??""),n.style);case"generate_music":return e.generateMusic(String(n.prompt??""));case"direct_scene":return e.directScene(n.hint);case"screenshot":{const o=await e.screenshot();return{mime:o.type,base64:await Rn(o)}}case"export":{const o=await e.exportAs(String(n.format),n.options);return{mime:o.type,base64:await Rn(o)}}default:throw new Error(`Unknown command: ${n.type}`)}}const Ka=e=>new Promise(n=>setTimeout(n,e));function Ya(e,n,t,o){const a={"X-Vibe-Token":e,"Content-Type":"application/json"};o&&fetch("/agent/keys",{headers:a}).then(i=>i.ok?i.json():{}).then(i=>{i&&Object.keys(i).length&&o(i)}).catch(()=>{}),window.addEventListener("hashchange",()=>location.reload()),(async()=>{for(;;){let i=null;try{const l=await fetch("/agent/next",{method:"POST",headers:a});if(l.status===403){t("This tab belongs to an earlier run of your agent. Use the new tab it opened.");return}t("Connected to your agent"),l.status===200&&(i=await l.json())}catch{t("Waiting for your agent to come back…"),await Ka(2e3);continue}if(!i)continue;let s;try{s={id:i.id,ok:!0,data:await _a(n,i,e)}}catch(l){s={id:i.id,ok:!1,error:l instanceof Error?l.message:String(l)}}try{await fetch("/agent/result",{method:"POST",headers:a,body:JSON.stringify(s)})}catch{}}})()}function b(e,n={},t=[]){const o=document.createElement(e),{class:a,...r}=n;return a&&(o.className=a),Object.assign(o,r),o.append(...t),o}function De(e,n,t){const o=n.format??(i=>String(i)),a=b("span",{class:"readout",textContent:o(n.value)}),r=b("input",{type:"range",min:String(n.min),max:String(n.max),step:String(n.step),value:String(n.value)});return r.addEventListener("input",()=>{const i=Number(r.value);a.textContent=o(i),t(i)}),b("label",{class:"field"},[b("span",{class:"field-head"},[e,a]),r])}function Xe(e,n,t,o){const a=b("select",{},n.map(r=>b("option",{value:r.value,textContent:r.label,selected:r.value===t})));return a.addEventListener("change",()=>o(a.value)),b("label",{class:"field"},[b("span",{class:"field-head"},[e]),a])}function B(e,n,t=""){const o=b("button",{type:"button",textContent:e,class:t});return o.addEventListener("click",n),o}function uo(e,n){const t=URL.createObjectURL(e),o=b("a",{href:t,download:n});document.body.append(o),o.click(),o.remove(),setTimeout(()=>URL.revokeObjectURL(t),1e3)}const Qa=["You are the scene director for a subtle living-background app.","Inspect the image and the user intention. Select only visible, appropriate regions for the trusted effects.","Regions are rectangles in normalized image coordinates: x and y are the top-left corner, measured from the top-left of the image, each 0 to 1.","rain belongs only in visibly exterior or open-sky regions. Exclude sheltered interiors and people.","fire sways the picture's own flame, so its region must sit tightly on a visible flame, candle or fire. light-flicker must be centred on a visible lamp, flame or other luminous source.","Prefer one to three effects. Protect faces, bodies, text and focal objects. Never invent a target that is not visible. An empty list is a good answer for a picture with nothing to animate.","intensity is 0 to 1. speed is 0 to 4, where 1 is natural. color is #rrggbb.",`ambience is one of: ${bt.join(", ")}. Choose the bed of sound the scene implies, or none.`,"Do not make dark imagery feel happy. Match the emotional valence you actually see.","rationale is one short sentence saying what you saw and chose."].join(" "),Ja={type:"object",properties:{rationale:{type:"string"},ambience:{type:"string",enum:bt},effects:{type:"array",items:{type:"object",properties:{kind:{type:"string",enum:vt},x:{type:"number"},y:{type:"number"},width:{type:"number"},height:{type:"number"},intensity:{type:"number"},speed:{type:"number"},color:{type:"string"}},required:["kind","x","y","width","height","intensity","speed","color"],additionalProperties:!1}}},required:["rationale","ambience","effects"],additionalProperties:!1},ot=(e,n,t,o)=>{const a=Number(e);return Number.isFinite(a)?Math.min(t,Math.max(n,a)):o};function Za(e,n){const t=(Array.isArray(e.effects)?e.effects:[]).filter(a=>vt.includes(String(a.kind))).slice(0,8).map(a=>{const r=ot(a.x,0,.98,0),i=ot(a.y,0,.98,0),s={kind:a.kind,enabled:!0,region:{x:r,y:i,width:Number(ot(a.width,.02,1-r,.2).toFixed(4)),height:Number(ot(a.height,.02,1-i,.2).toFixed(4))},intensity:ot(a.intensity,0,1,.6),speed:ot(a.speed,0,4,1)};return typeof a.color=="string"&&/^#[0-9a-f]{6}$/i.test(a.color)&&(s.color=a.color),s}),o=structuredClone(n.audio??We);return bt.includes(e.ambience)&&(o.ambience.kind=e.ambience),{living:t,audio:o}}function an(e){const n=e.indexOf("{");if(n>=0){let t=0,o=!1,a=!1;for(let r=n;r<e.length;r++){const i=e[r];if(o)a?a=!1:i==="\\"?a=!0:i==='"'&&(o=!1);else if(i==='"')o=!0;else if(i==="{")t++;else if(i==="}"&&--t===0)try{return JSON.parse(e.slice(n,r+1))}catch{break}}}throw new Error("The model did not answer in the expected form. Try again, or pick another model under Keys.")}const Pn={type:"object",properties:{name:{type:"string",description:'Short kebab-case identifier, e.g. "drifting-scanlines".'},notes:{type:"string",description:"One line describing what the effect does."},glsl:{type:"string",description:"The vec4 effect(vec2 uv, vec4 src) function and any helpers."},params:{type:"array",description:"Two to four tunable knobs, in uP0..uP3 order, that the shader actually uses.",items:{type:"object",properties:{label:{type:"string"},min:{type:"number"},max:{type:"number"},value:{type:"number"}},required:["label","min","max","value"],additionalProperties:!1}}},required:["name","notes","glsl","params"],additionalProperties:!1},fo=3;function ho(e,n){const t=an(e);if(typeof t.glsl!="string"||!t.glsl.trim())throw new Error("The model did not answer in the expected form. Try again, or pick another model under Keys.");const o=(Array.isArray(t.params)?t.params:[]).slice(0,4).flatMap(r=>{const i=r,s=Number(i.min),l=Number(i.max);if(!Number.isFinite(s)||!Number.isFinite(l)||l<=s)return[];const d=Number(i.value);return[{label:String(i.label??"Amount").slice(0,40),min:s,max:l,value:Math.min(l,Math.max(s,Number.isFinite(d)?d:s))}]});return{effect:{name:n??(String(t.name??"effect").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,48)||"effect"),glsl:t.glsl,params:o,intensity:1,enabled:!0},notes:String(t.notes??"")}}async function er(e,n){var a,r;const t=[e.previous?`Change this existing effect as asked: ${e.prompt}

The effect now:

${e.previous.glsl}

Its sliders, in uP0..uP3 order: ${JSON.stringify(e.previous.params)}

Return the whole corrected function, not a diff.`:`Effect requested: ${e.prompt}`,e.palette.length?`
The scene's palette ramp (dark to light), available via palette(0..7):
${e.palette.join(", ")}`:""].join(`
`);let o;for(let i=1;i<=fo;i++){(a=n.onAttempt)==null||a.call(n,i);const s=o?`${t}

Your previous attempt was rejected. Here it is:

${o.glsl}

It failed with:

${o.error}

Line numbers refer to your code, not the harness. Fix the cause and return the corrected function.`:t,l=ho(await n.ask(ln,s),(r=e.previous)==null?void 0:r.name),d=n.check(l.effect.glsl);if(d.ok)return{...l,attempts:i};o={glsl:l.effect.glsl,error:d.log}}throw new Error(`The model could not write an effect that compiles in three tries. The last complaint was:
${(o==null?void 0:o.error)??""}`)}async function tr(e,n){var a,r;const t=e.previous?`Change this existing scene as asked: ${e.prompt}

The scene now:

${e.previous.glsl}

Its sliders, in uP0..uP3 order: ${JSON.stringify(e.previous.params)}

Return the whole corrected code, not a diff.`:`Scene requested: ${e.prompt}`;let o;for(let i=1;i<=fo;i++){(a=n.onAttempt)==null||a.call(n,i);const s=o?`${t}

Your previous attempt was rejected. Here it is:

${o.glsl}

It failed with:

${o.error}

Line numbers refer to your code, not the harness. Fix the cause and return the whole corrected code.`:t,{effect:l,notes:d}=ho(await n.ask(ao,s),(r=e.previous)==null?void 0:r.name),u=n.check(l.glsl);if(u.ok)return{name:l.name,generator:{glsl:l.glsl,params:l.params},notes:d,attempts:i};o={glsl:l.glsl,error:u.log}}throw new Error(`The model could not write a scene that compiles in three tries. The last complaint was:
${(o==null?void 0:o.error)??""}`)}const rn={"anthropic.text":"claude-haiku-5-5","anthropic.scene":"claude-opus-5-5","openai.text":"gpt-5.6-luna","gemini.text":"gemini-flash-latest","openai.image":"gpt-image-2","gemini.image":"gemini-3.1-flash-image","gemini.music":"lyria-3-clip-preview","elevenlabs.music":"music_v2"},ft={anthropic:"Claude",openai:"OpenAI",gemini:"Gemini",custom:"Your own endpoint"},un="vibe-curator.ai",Ht=()=>({keys:{},models:{}});function Cn(e){try{const n=JSON.parse(e.getItem(un)??"null");return!n||typeof n!="object"?Ht():{...Ht(),...n,keys:{...n.keys},models:{...n.models}}}catch{return Ht()}}function nr(e,n){e.setItem(un,JSON.stringify(n))}function or(e){e.removeItem(un)}function ar(e,n){return{...e,keys:{...n,...rr(e.keys)}}}const rr=e=>Object.fromEntries(Object.entries(e).filter(([,n])=>typeof n=="string"&&n.trim()));function Ln(e,n){var t,o;return n==="custom"?!!((t=e.custom)!=null&&t.url.trim()&&e.custom.model.trim()):!!((o=e.keys[n])!=null&&o.trim())}function qe(e){var a,r;const n=["anthropic","openai","gemini","custom"],t=e.text&&Ln(e,e.text)?e.text:n.find(i=>Ln(e,i))??null,o=(a=e.keys.openai)!=null&&a.trim()?"openai":(r=e.keys.gemini)!=null&&r.trim()?"gemini":null;return{text:t,image:o,music:mo(e)[0]??null}}function mo(e){return["gemini","elevenlabs"].filter(n=>{var t;return(t=e.keys[n])==null?void 0:t.trim()})}function Ye(e,n){var t;return((t=e.models[n])==null?void 0:t.trim())||rn[n]}function po(e){const n=e.toLowerCase();return/\b(instrumental|no (vocals?|singing|lyrics|voice))\b/.test(n)?!0:!/\b(vocals?|sing(s|ing|er)?|sung|lyrics?|choir|rap(ping|per)?|voice)\b/.test(n)}function ir(e){return po(e)?`Create a 30-second instrumental music track. No vocals, vocal samples, speech, or environmental ambience. ${e}`:`Create a 30-second song with prominent vocals. ${e}`}const sr=["Convert a user music request into a concise production prompt for a music-generation model.","Infer musical DNA from any named artists, bands, songs, albums, producers, or eras: instrumentation, tempo, groove, harmony, arrangement, production texture, performance feel, dynamics, and emotional arc.","The output prompt must contain no artist, band, song, album, label, producer, celebrity, or other proper-name references from the request.",'Never write "in the style of", "inspired by", "sounds like", or equivalent comparison language.',"Do not reproduce lyrics, melodies, titles, or signature phrases associated with a removed reference. Describe transferable musical characteristics only.","Shape a restrained bed that can repeat invisibly. Begin immediately at the established texture: no count-in, opening swell, fanfare, or long fade-in. Maintain stable harmony, dynamics and instrumentation. End in the same musical state it began in.","Match the emotional valence asked for exactly. Dark, lonely, ominous, contemplative or melancholic requests must not become cheerful, jaunty, triumphant or whimsical.","Write 45 to 110 words, usable directly as a music generation prompt."].join(" "),lr={type:"object",properties:{prompt:{type:"string"},removedReferences:{type:"array",items:{type:"string"}}},required:["prompt","removedReferences"],additionalProperties:!1},_e=(e,n,t)=>({url:e,init:{method:"POST",headers:{"content-type":"application/json",...n},body:JSON.stringify(t)}}),Gt="https://generativelanguage.googleapis.com/v1beta/models",In=e=>`

Answer with one JSON object and nothing else, matching this JSON Schema:
${JSON.stringify(e)}`;function cr(e,n,t){var r;if(e==="anthropic")return _e("https://api.anthropic.com/v1/messages",{"x-api-key":n.keys.anthropic??"","anthropic-version":"2026-10-21","anthropic-dangerous-direct-browser-access":"true"},{model:Ye(n,t.job==="scene"?"anthropic.scene":"anthropic.text"),max_tokens:t.job==="scene"?32e3:16e3,system:t.system,output_config:{format:{type:"json_schema",schema:t.schema}},messages:[{role:"user",content:[...t.image?[{type:"image",source:{type:"base64",media_type:t.image.mime,data:t.image.base64}}]:[],{type:"text",text:t.user}]}]});if(e==="gemini")return _e(`${Gt}/${Ye(n,"gemini.text")}:generateContent`,{"x-goog-api-key":n.keys.gemini??""},{systemInstruction:{parts:[{text:t.system+In(t.schema)}]},contents:[{role:"user",parts:[...t.image?[{inlineData:{mimeType:t.image.mime,data:t.image.base64}}]:[],{text:t.user}]}],generationConfig:{responseMimeType:"application/json"}});const o=t.image?[{type:"text",text:t.user},{type:"image_url",image_url:{url:`data:${t.image.mime};base64,${t.image.base64}`}}]:t.user;if(e==="openai")return _e("https://api.openai.com/v1/chat/completions",{authorization:`Bearer ${n.keys.openai??""}`},{model:Ye(n,"openai.text"),messages:[{role:"system",content:t.system},{role:"user",content:o}],response_format:{type:"json_schema",json_schema:{name:"answer",strict:!0,schema:t.schema}}});const a=n.custom??{url:"",model:""};return _e(`${a.url.trim().replace(/\/+$/,"")}/chat/completions`,(r=a.key)!=null&&r.trim()?{authorization:`Bearer ${a.key.trim()}`}:{},{model:a.model.trim(),messages:[{role:"system",content:t.system+In(t.schema)},{role:"user",content:o}]})}const sn="The model declined this request. Try describing it differently.",go=e=>{var t,o,a,r,i,s;const n=(a=(o=(t=e.candidates)==null?void 0:t[0])==null?void 0:o.content)==null?void 0:a.parts;if(!Array.isArray(n)||!n.length){if((r=e.promptFeedback)!=null&&r.blockReason||((s=(i=e.candidates)==null?void 0:i[0])==null?void 0:s.finishReason)==="SAFETY")throw new Error(sn);return[]}return n};function ur(e,n){var o,a;let t="";if(e==="anthropic"){if(n.stop_reason==="refusal")throw new Error(sn);if(t=(n.content??[]).filter(r=>r.type==="text").map(r=>r.text).join(""),n.stop_reason==="max_tokens")throw new Error("The answer was cut off before it finished. Ask for something simpler.")}else if(e==="gemini")t=go(n).map(r=>r.text??"").join("");else{const r=(a=(o=n.choices)==null?void 0:o[0])==null?void 0:a.message;if(r!=null&&r.refusal)throw new Error(sn);t=typeof(r==null?void 0:r.content)=="string"?r.content:""}if(!t.trim())throw new Error("The model sent back an empty answer. Try again.");return t}const dr=(e,n="cinematic digital art")=>[`Create a production-quality widescreen source image for a living visual environment. Subject: ${e}.`,`Art direction: ${n}. Desktop 16:9 composition, strong subject separation, rich fine detail, coherent anatomy and lighting, no text, no border, no UI, no watermark-like lettering.`,"Compose it so realtime grid, ASCII, halftone, glow, and motion treatments can track the subject without destroying its identity."].join(" ");function fr(e,n,t,o){const a=dr(t,o);return e==="openai"?_e("https://api.openai.com/v1/images/generations",{authorization:`Bearer ${n.keys.openai??""}`},{model:Ye(n,"openai.image"),prompt:a,size:"1536x1024",quality:"low",output_format:"png",n:1}):_e(`${Gt}/${Ye(n,"gemini.image")}:generateContent`,{"x-goog-api-key":n.keys.gemini??""},{contents:[{role:"user",parts:[{text:a}]}],generationConfig:{responseModalities:["IMAGE"],imageConfig:{aspectRatio:"16:9"}}})}const vo=(e,n)=>{const t=go(e).find(o=>{var a;return typeof((a=o.inlineData)==null?void 0:a.data)=="string"&&String(o.inlineData.mimeType??"").startsWith(`${n}/`)});return t?{mime:t.inlineData.mimeType,base64:t.inlineData.data}:void 0};function hr(e,n){var o,a;const t=e==="openai"?typeof((a=(o=n.data)==null?void 0:o[0])==null?void 0:a.b64_json)=="string"?{mime:"image/png",base64:n.data[0].b64_json}:void 0:vo(n,"image");if(!t)throw new Error("The provider sent back no picture. Try again, or describe it differently.");return t}function Dn(e,n,t,o=!0){return e==="elevenlabs"?_e("https://api.elevenlabs.io/v1/music",{"xi-api-key":n.keys.elevenlabs??""},{prompt:t,music_length_ms:3e4,model_id:Ye(n,"elevenlabs.music"),force_instrumental:o}):_e(`${Gt}/${Ye(n,"gemini.music")}:generateContent`,{"x-goog-api-key":n.keys.gemini??""},{contents:[{role:"user",parts:[{text:t}]}],generationConfig:{responseModalities:["AUDIO"]}})}function mr(e){const n=vo(e,"audio");if(!n)throw new Error("The provider sent back no audio. Try again, or describe the music differently.");return n}const bo={anthropic:"Claude",openai:"OpenAI",gemini:"Gemini",elevenlabs:"ElevenLabs",custom:"Your endpoint"};function Nn(e,n,t){var r;const o=bo[e]??e;if(n===0)return`${o} could not be reached. Check your connection${e==="custom"?", that the server is running, and that it allows requests from this page":""}.`;if(n===401||n===403)return`${o} did not accept that key. Check it under Keys.`;if(n===429&&/free.tier|limit: 0/i.test(t))return`This ${o} key is on the free plan, which does not include this. Turn on billing for the key with ${o}, or use another provider.`;if(n===429)return`${o} is busy or out of quota for this key. Wait a moment, or check the account's billing.`;let a="";try{const i=JSON.parse(t);a=String(((r=i.error)==null?void 0:r.message)??i.message??"")}catch{}return a=a.replace(/\b(sk|key|AIza)[-_A-Za-z0-9]{8,}\S*/g,"…").slice(0,240),n===404||/model/i.test(a)?`${o} does not know the model this is set to use${a?` (${a})`:""}. Choose another under Keys.`:n>=500?`${o} is having trouble right now. Try again in a minute.`:`${o} refused the request${a?`: ${a}`:` (${n})`}.`}async function yo(e,n,t){let o;try{o=await fetch(n.url,{...n.init,signal:t})}catch(a){throw a instanceof DOMException&&a.name==="AbortError"?new Error("Stopped."):new Error(Nn(e,0,""))}if(!o.ok)throw new Error(Nn(e,o.status,await o.text()));return o}async function pr(e,n,t){return(await yo(e,n,t)).blob()}async function Nt(e,n,t){const o=await(await yo(e,n,t)).text();try{return JSON.parse(o)}catch{throw new Error(`${bo[e]??e} sent back something that could not be read.`)}}async function Fn(e,n){var r,i,s;const t=e==="anthropic"?{url:"https://api.anthropic.com/v1/models?limit=100",init:{headers:{"x-api-key":n.keys.anthropic??"","anthropic-version":"2026-10-21","anthropic-dangerous-direct-browser-access":"true"}}}:e==="openai"?{url:"https://api.openai.com/v1/models",init:{headers:{authorization:`Bearer ${n.keys.openai??""}`}}}:e==="gemini"?{url:`${Gt}?pageSize=1000`,init:{headers:{"x-goog-api-key":n.keys.gemini??""}}}:{url:`${(((r=n.custom)==null?void 0:r.url)??"").trim().replace(/\/+$/,"")}/models`,init:{headers:(s=(i=n.custom)==null?void 0:i.key)!=null&&s.trim()?{authorization:`Bearer ${n.custom.key.trim()}`}:{}}},o=await Nt(e,t);return(o.data??o.models??[]).map(l=>String(l.id??l.name??"").replace(/^models\//,"")).filter(Boolean)}const $n=["Cinematic digital art","Photograph","Painterly illustration","Anime background","Pixel art","Ink and wash"],gr=[["anthropic","Claude (Anthropic)","Writes effects and directs scenes."],["openai","OpenAI","Writes effects, directs scenes and makes pictures."],["gemini","Gemini (Google)","Writes effects, directs scenes, and with billing on makes pictures and music."],["elevenlabs","ElevenLabs","Makes music."]],vr="Add a key for Claude, OpenAI or Gemini under Keys first, or point it at a model on your own machine.",Un=e=>fetch(`data:${e.mime};base64,${e.base64}`).then(n=>n.blob()),Bn=e=>e.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,40)||"generated";function br(e,n){let t=Cn(n),o={};const a=()=>ar(t,o),r=()=>nr(n,t);let i=null,s="",l=!1;const d={effect:"",change:"",picture:"",style:$n[0],music:"",hint:"",scene:"",rework:""};async function u(w,T){if(i)throw new Error(`Still working on: ${i.label}. Wait for it to finish, or stop it.`);i={label:w,stop:new AbortController},s=`${w}…`,l=!1,e.rebuild();try{let L="";const S=await T(i.stop.signal,A=>{s=A,e.rebuild()},A=>{L=A});return s=L,S}catch(L){throw s=L instanceof Error?L.message:String(L),l=!0,L}finally{i=null,e.rebuild()}}async function h(w,T){const L=a(),S=qe(L).text;if(!S)throw new Error(vr);return ur(S,await Nt(S,cr(S,L,w),T))}const y=(w,T)=>u("Writing the effect",async(L,S,A)=>{if(!w.trim())throw new Error("Describe the effect first.");const N=e.scene();if(!N)throw new Error("Open a picture first; the effect needs something to work on.");const z=T?N.effects.find(R=>R.name===T):void 0;if(T&&!z)throw new Error(`There is no effect called "${T}" in this scene.`);const I=await er({prompt:w.trim(),palette:e.paletteHex(),previous:z},{ask:(R,H)=>h({system:R,user:H,schema:Pn},L),check:e.checkEffect,onAttempt:R=>{R>1&&S(`It did not compile. Asking for a fix (try ${R} of 3)…`)}}),$=e.addEffect(I.effect);if(!$.ok)throw new Error($.errors.join(`
`));return A(`Added "${I.effect.name}"${I.notes?`: ${I.notes}`:"."} Its sliders are under Effects.`),I}),g=(w,T)=>u("Writing the scene",async(L,S,A)=>{if(!w.trim())throw new Error("Describe the scene first.");const N=e.scene(),z=T&&(N==null?void 0:N.source.kind)==="generated"&&N.generator?{name:N.source.ref,glsl:N.generator.glsl,params:N.generator.params}:void 0,I=await tr({prompt:w.trim(),previous:z},{ask:(R,H)=>h({system:R,user:H,schema:Pn,job:"scene"},L),check:e.checkGenerator,onAttempt:R=>{R>1&&S(`It did not compile. Asking for a fix (try ${R} of 3)…`)}}),$=e.openGenerated({name:I.name,...I.generator});if(!$.ok)throw new Error($.errors.join(`
`));return A(`${z?"Reworked":"Made"} "${I.name}"${I.notes?`: ${I.notes}`:"."}`),I}),E=(w,T)=>u("Making the picture",async L=>{if(!w.trim())throw new Error("Describe the picture first.");const S=a(),A=qe(S).image;if(!A)throw new Error("Add an OpenAI or Gemini key under Keys first. Pictures need one of those.");const N=hr(A,await Nt(A,fr(A,S,w.trim(),T),L));return e.loadPicture(await Un(N),`${Bn(w)}.${N.mime.split("/")[1]??"png"}`)}),k=w=>u("Making the music",async(T,L,S)=>{if(!w.trim())throw new Error("Describe the music first.");if(!e.scene())throw new Error("Open a picture first, then add music to it.");const A=a(),N=mo(A);if(!N.length)throw new Error("Add a Gemini or ElevenLabs key under Keys first. Music needs one of those.");let z=w.trim();if(qe(A).text)try{const $=an(await h({system:sr,user:z,schema:lr},T));typeof $.prompt=="string"&&$.prompt.trim()&&(z=$.prompt.trim())}catch($){if(T.aborted)throw $}let I;for(const $ of N)try{$!==N[0]&&L(`${ft.gemini} could not do it. Trying ElevenLabs…`);const R=po(w),H=$==="elevenlabs"?await pr($,Dn($,A,z,R),T):await Un(mr(await Nt($,Dn($,A,ir(z),R),T))),oe=`${Bn(w)}.${H.type.includes("wav")?"wav":"mp3"}`;return await e.setMusic(H,oe),S("Music added. Press Start sound under Sound to hear it."),{music:oe,provider:$}}catch(R){if(T.aborted)throw R;I=R}throw I}),f=w=>u("Looking at the picture",async(T,L,S)=>{var oe,Q,he,de;const A=e.scene(),N=A?await e.sourcePicture():null;if(!A||!N)throw new Error("This needs a picture or clip of your own. Built-in animated scenes already move.");const z=await h({system:Qa,user:w!=null&&w.trim()?`What the person wants: ${w.trim()}`:"Bring this picture gently to life.",schema:Ja,image:N},T),I=an(z),$=Za(I,A),R=e.patchScene($);if(!R.ok)throw new Error(R.errors.join(`
`));const H=((oe=$.living)==null?void 0:oe.length)??0;return S(`${String(I.rationale??"")} Placed ${H} living effect${H===1?"":"s"}; ambience: ${((Q=$.audio)==null?void 0:Q.ambience.kind)??"none"}.`),{rationale:String(I.rationale??""),living:((he=$.living)==null?void 0:he.length)??0,ambience:((de=$.audio)==null?void 0:de.ambience.kind)??"none"}}),v=b("dialog",{class:"ai-dialog"});document.body.append(v),v.addEventListener("close",()=>e.rebuild());function x(){const w=gr.map(([R,H,oe])=>{var ve;const Q=!!o[R]&&!((ve=t.keys[R])!=null&&ve.trim()),he=b("input",{type:"password",autocomplete:"off",spellcheck:!1,value:t.keys[R]??"",placeholder:Q?"Provided by your agent for this session":"Paste your key"});he.setAttribute("aria-label",`${H} key`);const de=b("span",{class:"sub"});he.addEventListener("input",()=>{t.keys[R]=he.value.trim()||void 0,r(),de.textContent=""});const Re=B("Test",async()=>{if(R==="elevenlabs"){de.textContent="Saved. It is checked the first time you make music.";return}de.textContent="Checking…";try{de.textContent=`Works. ${(await Fn(R,a())).length} models available.`}catch(be){de.textContent=be instanceof Error?be.message:String(be)}});return b("div",{class:"field"},[b("span",{class:"field-head"},[H,b("span",{textContent:oe})]),b("div",{class:"row nowrap"},[he,Re]),de])}),T=t.custom??{url:"",model:"",key:""},L=(R,H,oe="text")=>{const Q=b("input",{type:oe,autocomplete:"off",spellcheck:!1,value:T[R]??"",placeholder:H});return Q.addEventListener("input",()=>{T[R]=Q.value.trim(),t.custom=T.url||T.model?T:void 0,r()}),Q},S=b("span",{class:"sub"}),A=b("details",{},[b("summary",{textContent:"Use a model on your own machine, or another service"}),b("p",{class:"sub",textContent:"Anything that speaks the OpenAI chat format works: Ollama, LM Studio, OpenRouter and others. A local model needs no key and costs nothing. It writes effects and directs scenes; pictures and music still need a provider above."}),L("url","Address, for example http://localhost:11434/v1"),L("model","Model name, for example qwen2.5-coder"),L("key","Key, if the service needs one","password"),b("div",{class:"row"},[B("Test",async()=>{S.textContent="Checking…";try{S.textContent=`Reached it. ${(await Fn("custom",a())).length} models available.`}catch(R){S.textContent=R instanceof Error?R.message:String(R)}}),S])]),N=a(),z=["anthropic","openai","gemini","custom"].filter(R=>{var H;return R==="custom"?!!((H=N.custom)!=null&&H.url&&N.custom.model):!!N.keys[R]}),I=z.length>1?[Xe("Write effects and direct scenes with",z.map(R=>({value:R,label:ft[R]})),qe(N).text??z[0],R=>{t.text=R,r()})]:[],$=b("details",{},[b("summary",{textContent:"Models"}),b("p",{class:"sub",textContent:"Providers rename and retire models. If one stops working, type its replacement here. Leave a box empty to use the default."}),...Object.keys(rn).map(R=>{const H=b("input",{type:"text",spellcheck:!1,value:t.models[R]??"",placeholder:rn[R]});return H.addEventListener("input",()=>{t.models[R]=H.value.trim()||void 0,r()}),b("label",{class:"field"},[b("span",{class:"field-head"},[R.replace("."," · ")]),H])})]);v.replaceChildren(b("h1",{textContent:"Keys"}),b("p",{class:"sub",textContent:"Optional. Everything else in Vibe Curator works without them. With a key of your own, the page can write effects, make pictures and music, and bring a still to life from a description. You pay the provider directly; there is no Vibe Curator account."}),b("p",{class:"sub",textContent:"A key is kept in this browser on this device and is sent only to the provider it belongs to. Anyone who can use this browser profile could read it, so prefer a key with a spending limit."}),...w,A,...I,$,b("div",{class:"row end"},[B("Forget every key",()=>{or(n),t=Cn(n),x()}),B("Done",()=>v.close(),"primary")])),v.open||v.showModal()}function G(){const w=b("textarea",{rows:4,value:d.picture,placeholder:"A lantern-lit koi pond at dusk, seen from above"});w.setAttribute("aria-label","Describe the picture"),w.addEventListener("input",()=>{d.picture=w.value});const T=b("p",{class:"notice"}),L=qe(a()).image,S=B("Make the picture",async()=>{S.disabled=!0,T.textContent="Making the picture. This takes about fifteen seconds…";try{await E(d.picture,d.style),v.close()}catch(A){T.textContent=A instanceof Error?A.message:String(A),S.disabled=!1}},"primary");v.replaceChildren(b("h1",{textContent:"Describe a picture"}),b("p",{class:"sub",textContent:L?`Made by ${L==="openai"?"OpenAI":"Gemini"} with your key (${Ye(a(),`${L}.image`)}). Costs you about a cent.`:"This needs an OpenAI or Gemini key of your own."}),w,Xe("Style",$n.map(A=>({value:A,label:A})),d.style,A=>{d.style=A}),T,b("div",{class:"row end"},L?[B("Cancel",()=>v.close()),S]:[B("Cancel",()=>v.close()),B("Add a key",x,"primary")])),v.open||v.showModal(),w.focus()}function X(){const w=b("textarea",{rows:4,value:d.scene,placeholder:"Three koi circling slowly in a dark pond, lily pads drifting above them"});w.setAttribute("aria-label","Describe the scene"),w.addEventListener("input",()=>{d.scene=w.value});const T=b("p",{class:"notice"}),L=qe(a()).text,S=B("Write the scene",async()=>{S.disabled=!0,T.textContent="Writing the scene. This can take a minute…";try{await g(d.scene),v.close()}catch(A){T.textContent=A instanceof Error?A.message:String(A),S.disabled=!1}},"primary");v.replaceChildren(b("h1",{textContent:"Describe a living scene"}),b("p",{class:"sub",textContent:L?`${ft[L]} writes the whole picture as code that draws itself, live. No photo is involved. The stronger the model, the better the scene: pick one under Keys → Models.`:"A model writes the whole picture as code that draws itself. This needs a key of your own, or a model on your own machine. An agent connected through the plugin can do it with no key."}),w,T,b("div",{class:"row end"},L?[B("Cancel",()=>v.close()),S]:[B("Cancel",()=>v.close()),B("Add a key",x,"primary")])),v.open||v.showModal(),w.focus()}function M(w,T,L,S=2){const A=b("textarea",{rows:S,value:d[w],placeholder:L,class:"prose"});return A.setAttribute("aria-label",T),A.addEventListener("input",()=>{d[w]=A.value}),A}const j=w=>()=>{w().catch(()=>{})};function W(){const w=qe(a()),T=e.scene(),L=[],S=b("p",{class:l?"notice":"sub ai-status",textContent:s});if(S.setAttribute("role","status"),!w.text&&!w.image&&!w.music)return[b("p",{class:"sub",textContent:"Describe an effect, a picture or music and have it made for you, using a key of your own or a model on your own machine. Optional. An agent connected through the plugin can already write effects and place living effects itself, with no key."}),B("Add a key",x,"primary")];const A=!!i,N=(I,$,R)=>{const H=B(I,j($));return H.disabled=A||!R,H},z=((T==null?void 0:T.effects)??[]).map(I=>I.name);return d.change&&!z.includes(d.change)&&(d.change=""),L.push(b("h3",{textContent:"An effect"}),M("effect","Describe the effect","Slow drifting scanlines with a soft glow that pulses with the music"),Xe("",[{value:"",label:"Make a new effect"},...z.map(I=>({value:I,label:`Change "${I}"`}))],d.change,I=>{d.change=I}),N(w.text?`Write it with ${ft[w.text]}`:"Needs a key that can write",()=>y(d.effect,d.change||void 0),!!w.text),...(T==null?void 0:T.source.kind)==="generated"?[b("h3",{textContent:"This scene"}),M("rework","How to change the scene","More fish, and make the water darker"),N(w.text?`Rework it with ${ft[w.text]}`:"Needs a key that can write",()=>g(d.rework,!0),!!w.text)]:[],b("h3",{textContent:"Life in this picture"}),b("p",{class:"sub",textContent:"A model looks at the picture and places rain, flame sway and flicker where they belong, and picks an ambience."}),M("hint","Anything it should know","Optional: make it a stormy night",1),N("Bring it to life",()=>f(d.hint),!!w.text&&((T==null?void 0:T.source.kind)==="image"||(T==null?void 0:T.source.kind)==="video")),b("h3",{textContent:"Music"}),M("music","Describe the music","Slow warm piano for a rainy evening"),N(w.music?"Make 30 seconds of music":"Needs a Gemini or ElevenLabs key",()=>k(d.music),!!w.music),b("h3",{textContent:"Something new"}),N(w.text?"Describe a living scene…":"Needs a key that can write",async()=>X(),!!w.text),N(w.image?"Describe a picture…":"Needs an OpenAI or Gemini key",async()=>G(),!!w.image),S,b("div",{class:"row"},[...i?[B("Stop",()=>i==null?void 0:i.stop.abort())]:[],B("Keys",x,"link")])),L}return{available:()=>qe(a()),useSessionKeys(w){o=w,e.rebuild()},openKeys:x,openPicture:G,openScene:X,section:W,generateEffect:y,generateScene:g,generateImage:E,generateMusic:k,directScene:f}}const yr=`"use strict";(()=>{var Pt=["none","bayer2","bayer4","bayer8","blue-noise","halftone","floyd-steinberg","atkinson"],Lt=["motion-cells","edge-echo","tracked-grid"],Ct=["rain","fire","light-flicker"],Gt=["mood","motion","depth","glow","atmosphere","intensity"];var Ae={ambience:{kind:"none",gain:.4},music:{gain:.65},master:{gain:.8}},It=["living-koi","drifting-cloud","blooming-flower"],We=4e4,Ft=["light","balanced","full"],Dt=["mono","ink-paper","greys4","moss4","ember4","dusk8"],Xe=/^#[0-9a-fA-F]{6}$/;function V(e){return typeof e=="object"&&e!==null&&!Array.isArray(e)}function Y(e){return typeof e=="string"?JSON.stringify(e):String(e)}function je(e){let n=[];if(!V(e))return{ok:!1,errors:["scene must be an object"]};let t=(a,d,h,R)=>{(typeof a!="number"||!Number.isFinite(a)||a<h||a>R)&&n.push(\`\${d} must be a number from \${h} to \${R} (got \${Y(a)})\`)},o=(a,d,h,R)=>{(typeof a!="number"||!Number.isInteger(a)||a<h||a>R)&&n.push(\`\${d} must be a whole number from \${h} to \${R} (got \${Y(a)})\`)},i=(a,d,h)=>{(typeof a!="string"||!h.includes(a))&&n.push(\`\${d} must be one of \${h.join(", ")} (got \${Y(a)})\`)};e.version!==1&&n.push(\`version must be 1 (got \${Y(e.version)})\`);let r=e.source;V(r)?(i(r.kind,"source.kind",["image","video","procedural","generated"]),r.kind==="procedural"&&i(r.ref,"source.ref",It),typeof r.ref!="string"&&n.push(\`source.ref must be text (got \${Y(r.ref)})\`)):n.push("source must be an object");let l=(a,d)=>{if(!V(a)){n.push(\`\${d} must be an object\`);return}typeof a.label!="string"&&n.push(\`\${d}.label must be text (got \${Y(a.label)})\`);let{min:h,max:R,value:F}=a;typeof h!="number"||typeof R!="number"||typeof F!="number"||!Number.isFinite(h)||!Number.isFinite(R)||!Number.isFinite(F)?n.push(\`\${d} needs numeric min, max and value\`):(h>R||F<h||F>R)&&n.push(\`\${d}.value must be between its min \${h} and max \${R} (got \${F})\`)},m=e.motion;V(m)?(i(m.kind,"motion.kind",["none","drift","flow"]),t(m.amount,"motion.amount",0,.2),t(m.speed,"motion.speed",0,4)):n.push("motion must be an object");let c=e.effects;Array.isArray(c)?(c.length>16&&n.push(\`effects can hold at most 16 entries (got \${c.length})\`),c.forEach((a,d)=>{let h=\`effects[\${d}]\`;if(!V(a)){n.push(\`\${h} must be an object\`);return}if(typeof a.name!="string"&&n.push(\`\${h}.name must be text (got \${Y(a.name)})\`),typeof a.glsl!="string"&&n.push(\`\${h}.glsl must be text (got \${Y(a.glsl)})\`),typeof a.enabled!="boolean"&&n.push(\`\${h}.enabled must be true or false (got \${Y(a.enabled)})\`),t(a.intensity,\`\${h}.intensity\`,0,1),!Array.isArray(a.params)){n.push(\`\${h}.params must be a list\`);return}a.params.length>4&&n.push(\`\${h}.params can hold at most 4 entries (got \${a.params.length})\`),a.params.forEach((R,F)=>l(R,\`\${h}.params[\${F}]\`))})):n.push("effects must be a list");let b=V(r)&&r.kind==="generated",s=e.generator;if(b){V(s)?(typeof s.glsl!="string"?n.push(\`generator.glsl must be text (got \${Y(s.glsl)})\`):s.glsl.length>We&&n.push(\`generator.glsl can be at most \${We} characters (got \${s.glsl.length})\`),Array.isArray(s.params)?(s.params.length>4&&n.push(\`generator.params can hold at most 4 entries (got \${s.params.length})\`),s.params.forEach((d,h)=>l(d,\`generator.params[\${h}]\`))):n.push("generator.params must be a list")):n.push('generator must be an object with glsl and params when source.kind is "generated"');let a=d=>Array.isArray(d)&&d.some(h=>V(h)&&h.enabled===!0);a(e.treatments)&&n.push("treatments need a picture, clip or built-in scene; a generated scene draws its own movement"),a(e.living)&&n.push("living effects need a picture, clip or built-in scene; a generated scene draws its own movement")}else s!==void 0&&n.push('generator is only used when source.kind is "generated"');let u=e.dither;V(u)?(i(u.mode,"dither.mode",Pt),o(u.grid,"dither.grid",16,1024),t(u.strength,"dither.strength",0,1),t(u.animate,"dither.animate",0,1),t(u.cell,"dither.cell",2,32),t(u.angle,"dither.angle",0,180)):n.push("dither must be an object");let f=e.palette;if(!V(f))n.push("palette must be an object");else if(f.kind==="preset")i(f.name,"palette.name",Dt);else if(f.kind==="custom"){let a=f.colors;Array.isArray(a)?((a.length<2||a.length>16)&&n.push(\`palette.colors needs 2 to 16 colours (got \${a.length})\`),a.forEach((d,h)=>{(typeof d!="string"||!Xe.test(d))&&n.push(\`palette.colors[\${h}] must look like #rrggbb (got \${Y(d)})\`)})):n.push("palette.colors must be a list")}else f.kind==="auto"?o(f.count,"palette.count",2,16):n.push(\`palette.kind must be one of preset, custom, auto (got \${Y(f.kind)})\`);let g=(a,d)=>{(typeof a!="string"||!Xe.test(a))&&n.push(\`\${d} must be a colour like "#a1b2c3" (got \${Y(a)})\`)},y=(a,d)=>{typeof a!="boolean"&&n.push(\`\${d} must be true or false (got \${Y(a)})\`)},w=(a,d,h,R)=>{if(a!==void 0){if(!Array.isArray(a)){n.push(\`\${d} must be a list\`);return}a.length>h&&n.push(\`\${d} can hold at most \${h} entries (got \${a.length})\`),a.forEach((F,T)=>V(F)?R(F,\`\${d}[\${T}]\`):n.push(\`\${d}[\${T}] must be an object\`))}};if(w(e.treatments,"treatments",4,(a,d)=>{i(a.kind,\`\${d}.kind\`,Lt),y(a.enabled,\`\${d}.enabled\`),t(a.cellSize,\`\${d}.cellSize\`,4,48),t(a.trail,\`\${d}.trail\`,.05,4),t(a.glow,\`\${d}.glow\`,0,1),t(a.density,\`\${d}.density\`,0,1),t(a.response,\`\${d}.response\`,0,3),g(a.color,\`\${d}.color\`),t(a.sourceVisibility,\`\${d}.sourceVisibility\`,0,1)}),w(e.living,"living",8,(a,d)=>{if(i(a.kind,\`\${d}.kind\`,Ct),y(a.enabled,\`\${d}.enabled\`),t(a.intensity,\`\${d}.intensity\`,0,1),t(a.speed,\`\${d}.speed\`,0,4),a.color!==void 0&&g(a.color,\`\${d}.color\`),!V(a.region))n.push(\`\${d}.region must be an object with x, y, width and height\`);else for(let h of["x","y","width","height"])t(a.region[h],\`\${d}.region.\${h}\`,0,1);a.mask!==void 0&&(!Array.isArray(a.mask)||a.mask.length<3||a.mask.length>64?n.push(\`\${d}.mask must be a list of 3 to 64 points\`):a.mask.forEach((h,R)=>{V(h)?(t(h.x,\`\${d}.mask[\${R}].x\`,0,1),t(h.y,\`\${d}.mask[\${R}].y\`,0,1)):n.push(\`\${d}.mask[\${R}] must be an object with x and y\`)}))}),e.feel!==void 0){let a=e.feel;if(!V(a))n.push("feel must be an object");else for(let d of Gt)t(a[d],\`feel.\${d}\`,0,1)}if(e.audio!==void 0){let a=e.audio;!V(a)||!V(a.ambience)||!V(a.music)||!V(a.master)?n.push("audio must be an object with ambience, music and master"):(i(a.ambience.kind,"audio.ambience.kind",["none","rain","wind","fire","room","water"]),t(a.ambience.gain,"audio.ambience.gain",0,1),t(a.music.gain,"audio.music.gain",0,1),t(a.master.gain,"audio.master.gain",0,1))}if(e.quality!==void 0&&i(e.quality,"quality",Ft),e.tone!==void 0){let a=e.tone;V(a)?(t(a.brightness,"tone.brightness",-1,1),t(a.contrast,"tone.contrast",-1,1)):n.push("tone must be an object")}return n.length?{ok:!1,errors:n}:{ok:!0,scene:e}}function Me(e){return{version:1,source:e,motion:{kind:"none",amount:.03,speed:.75},effects:[],dither:{mode:"bayer4",grid:320,strength:1,animate:0,cell:6,angle:45},palette:{kind:"preset",name:"mono"},tone:{brightness:0,contrast:0}}}function ye(e){if(!/^#[0-9a-fA-F]{6}$/.test(e))throw new Error(\`Not a #rrggbb colour: \${e}\`);let n=parseInt(e.slice(1),16);return[n>>16&255,n>>8&255,n&255]}function Pe(e){return"#"+e.map(n=>Math.max(0,Math.min(255,Math.round(n))).toString(16).padStart(2,"0")).join("")}function ee(e){return e<=.04045?e/12.92:Math.pow((e+.055)/1.055,2.4)}function Bt(e,n,t){return Nt(ee(e),ee(n),ee(t))}function Nt(e,n,t){let o=Math.cbrt(.4122214708*e+.5363325363*n+.0514459929*t),i=Math.cbrt(.2119034982*e+.6806995451*n+.1073969566*t),r=Math.cbrt(.0883024619*e+.2817188376*n+.6299787005*t);return[.2104542553*o+.793617785*i-.0040720468*r,1.9779984951*o-2.428592205*i+.4505937099*r,.0259040371*o+.7827717662*i-.808675766*r]}function se(e){return Bt(e[0]/255,e[1]/255,e[2]/255)}var Le={mono:["#000000","#ffffff"],"ink-paper":["#1b1a17","#f2ead8"],greys4:["#000000","#555555","#aaaaaa","#ffffff"],moss4:["#0f2a1d","#2f5d3a","#7fa650","#d7e8a0"],ember4:["#1a0f1f","#7a1f3d","#e2622b","#ffd9a0"],dusk8:["#0d0b1e","#2a1f4e","#5a2d82","#b0408c","#f26a5b","#f9b26a","#fde9b8","#ffffff"]},Ut=16384;function Ve(e,n){let t=se(e),o=se(n);return(t[0]-o[0])**2+(t[1]-o[1])**2+(t[2]-o[2])**2}function Ot(e,n){let t=e.width*e.height,o=Math.max(1,Math.ceil(t/Ut)),i=[];for(let u=0;u<t;u+=o){let f=u*4,g=e.data[f+3]/255;i.push([Math.round(e.data[f]*g),Math.round(e.data[f+1]*g),Math.round(e.data[f+2]*g)])}let r=u=>{let f=0,g=0;for(let y=0;y<3;y++){let w=255,a=0;for(let d of u)d[y]<w&&(w=d[y]),d[y]>a&&(a=d[y]);a-w>f&&(f=a-w,g=y)}return{widest:f,channel:g}},l=i.length?[i]:[];for(;l.length&&l.length<n;){let u=-1,f={widest:0,channel:0};if(l.forEach((a,d)=>{let h=r(a);h.widest>f.widest&&(u=d,f=h)}),u<0)break;let g=l[u],y=f.channel;g.sort((a,d)=>a[y]-d[y]);let w=g.length>>1;for(;w>1&&g[w][y]===g[w-1][y]&&g[w][y]!==g[0][y];)w--;g[w][y]===g[0][y]&&(w=g.findIndex(a=>a[y]!==g[0][y])),l.splice(u,1,g.slice(0,w),g.slice(w))}let m=new Set,c=[];for(let u of l){let f=[0,0,0];for(let w of u)f[0]+=w[0],f[1]+=w[1],f[2]+=w[2];let g=[Math.round(f[0]/u.length),Math.round(f[1]/u.length),Math.round(f[2]/u.length)],y=Pe(g);m.has(y)||(m.add(y),c.push(g))}let b=[0,0,0],s=[255,255,255];return c.length===0?[b,s]:(c.length===1&&c.push(Ve(c[0],b)>=Ve(c[0],s)?b:s),c)}function he(e,n){return e.kind==="custom"?e.colors.map(ye):e.kind==="auto"?n?Ot(n,e.count):Le.mono.map(ye):(Le[e.name]??Le.mono).map(ye)}function _e(e){let n=[...e].sort((t,o)=>se(t)[0]-se(o)[0]);return Array.from({length:8},(t,o)=>n[Math.round(o*(n.length-1)/7)])}var Ht="vu4STdC7Wim0BqN/O26qyDdnzJTrtUyaezv4mDXlQxrSO/qezjxuD4fhOXr6Wa4HZLo3HJFhv/tWj2bx0rRhGXU9suAEPf+ITeJmG9D8EHsi9wxAXgHYKL1oHoDRY6t3ik+uLBe89y/OHbyeDzCF7SR726zyMEmmKeSjIVQBiOOgKIVkm3GpFcI277BKlGDns1CAweJ1ilbuCNyxTQn+K8EF11+BolSWd1zrSdRw3E7AlwxZdMkDd9UTRHqsMNZIDPnFHOsu012ZdSaJAcEvQ43WH6EssRjNnUSQL3a9lVjrcJDzQeQB3D6oB4q2HKY5bP5Dixnrlrhfi8Pc/pltuV+TQVe0kEb0CtrJVPR33qcIbPNYkEL/MW64XPUU3z4XojoSwyJpsCfA/mszWPaOAssgtd+iOlEk9zhuCFs/HOYv03bbEHkit4Q6Z6winBVazDS0E+Zkv4IN6CPJnmB/0GXjr1J7049Ofxmc4r8pYuecUngtZNWA5BGcsyyRza2AvwSmKfvJZt9QoQ/nQmq4+H6YSNN7BZ9R0aiJSzG08ybAgi6b6g0272PXQ4ULerBFg9oN9cMGrmjKVdX0dw/vRlbzaYo4mAKpKPJ3vpHcLkwf4XMppsol9DxlEnjXDlGUA0z9Fl+8o8sHsSXIT+/MEDC9qFmRRyuVPIQdS6ReJZ56ILVOwFrtQ4zGGzVcCYbHowO+Ve0/Yo0a4738jGipNt+2ccmEQiN1i1j1p2w3j135bEAheuK6/Qmr5zTC4IrXxz/qCuJ8GLluWNaf/a5y5mFA/IgXl9q5c6BTOSHix3xinD4g2Zb6SuMwkxDbH6PiGpbM8KQSV3PZYHmSAm47EGGlknEloNgw9gaDSSPPOhaVtWwyxXcISi7UAJW4RQr3KRHxrlkEa7YXxmNGg8JyQ7d9B2I10oshQ8cVtu1Trvx/GNg1ykpjka0/4LhmkFTxK9sNqetZ4qj4gF7ub6FbibnRT3rpoDfco3zqr/0xANFWKd+ev0vstJov+Ugj0JgtSO1YsYf/DcwicpgY7QGqwYBYjUginTlrHcAryxPmL9pCapExHMyGDFU9JwubXeaMqftIhhx1AmffflykiHMJw5C7AmkdpzuB6U/HNH7WbkURz/K5esgP0JVEsItPfqsdmwLlqb1IY+yZ1b11SLV4OhVsuTDP96g7HboL2DTqXt4geD7xwXXdW7oP9V6jPiX5n3E3AmH6h1PsdAf1OtNj/HvLWRRw/ia2G2eN3RjOJO2X1AtlmleJyVLvjWq9G7E4+6rSmC1OB50tqYkfweaMu1IorNyTQiq6GNlZoyK5CU21OPKIPJfRfET5MFfwhmPBT4LvQN4VK+ZyqyRG+FSdaolRDl/litDzakTadU4IYhrhh8hNG6XjaKsykM1pheEra58kw90FVqcRya8EnUCsBzKlIrF/v0udCTjHlAB91xHkLL5/F649HoLMDPyYstJ2pwll6HfDBoJG/3kU8EWXyO4LgEurdi/pj1CDbcUg33L6WsltBf5o0ob1XtmpLcNBdJbXROxvw16ZtjFnPyDxL0f/O5kt9Vadyw62US2tEHlXsehiG/a5adUj5Dj3fkvMjxPlSZk0rR9CuRRwSvFhtPQFaKgkkwL4SRbmpst+VpTFfboSsm053SVikuDFYNs+IY011plGiA08obgVXrEOpDt6oCfdg1jqeqIo6IQQkh9XyTf9Vd01qNJ7WooD468QZyDaXo7PDIut7zp0HIOi+bnPbAG+J8xf/XdOz4Yv62gh9MJftxfEB9VPkb87z6g1hbOcEojLeGQn7Ty8K29D0eydT/YiRexzTsQApfQ0CWhNFaXyVHTkqyGSA/GcxFTTs0YBcjn3lG82+mUE4lBu2+4eSnC1Qgy9kA+i3VT1oieCOwGqesGfGC+EXM5HupfZhzndgTGRCUPB22ZBI3MHkHzcluyJUSanxxezeZ4kuQlhfOfSLOWf803GaxiYfAy/V7bUZjHkWrv82Zshbd9VJsaeXR22+Z9ZfjOo5rVM/zgaXC7OD7DlYIdJ6jJa/4lAxy6jA2CCGl0yf/5HzTXabPyPFvGXCD6PZws/6owOfP0Ec+lJ0WMXzuoOixx92Jqu7b+hTG3GPgrYI5HTrRTXnfZTuo37SdevzgCmJbRekxtGK3NOuIHRH695xliyMqZFty+oEoY3qytquFHPXxAqZ0N3Fukqf5r5dLpkDYFNcRuFEG05w5socpLoY4ngBu6lwuCfzCNg4VL0K6IU89Jl4onWavW+c++ORPubOum8ic0I2oezWdwbUjGl9D7J7jKxQ+bWIXkK5EMWUzW9cE2DOFt8BT/rpxKXQs6IcEwjmRJaHD2TBVDUGcgAdiWjcUv2mF8x+wanv4vQAFabIZBfxSePpVrwsmPC+KrUEfojr8oU97VpjDZ1u2UC3Ta9fclA96DOXeEloGOBst1Y8g00rBzGR5J0PGTvR4Hjb7jgBXjzTQzMPpQui3YhmHtCktpmLpBK3Q78yiXrslr+kQvlcbh/Kat4tzjmTi6QGsSF0lV36LcezuUoEbQtxRU4T6nQn2u6gxveUATbPVrrwFcJ6qHVHX2vXEmReT0ZoSpTpzEGTuwQSP6GEsD3bK09YeYpjQBqn1GDpG6S/VukiPdjGT7dMPpwobz0Z7TQDi+qgT91U8QzlyDZDKnNhGrH7GXUk8Rn2ZYczGabB0namAi3of9C1zTzCsjeUBp21Am+LITFAVusRxN/LJUafqBszPQluwH2Z+a8b/YsTu+tGEGCHvs8h7MzcVLeOrl9KPNwTRplwIUWs19CL76fO+ZMcZrsbrSWJdDlXcZK2Dj/TRWVXOCOpUQRgzueYtgON9ybvE+pFlgD8r6lJovoWssUiOPPLZtV3XSZ+IAD7ocfqcoRRYge8miNOqoI7m2sA4vbNK4cbyrPs1XUA8B/llZzAPAqbuKa0n5EDvhyGa8zoL44gK4L7zwlxRlmrlfQaTP7W+E11lDED/x3mCOFWOe5ZHrHTu2GYf0ijvBEH7T7xI1e1oC1MGYhntVhxUuP/WZQBfVEbseKsEzXlt9BD7OSfSSnvAl4QLAtVNu3MsobRSfwnBPXOQahcDSqeN9oLEcZsD4J9knE6FWKN6sB0nYX3qNg1ZMVXukIhTUge/HFTgPNZJPwo96KaccVSPeRcqPTBkByr5LFSti7FVScDc2E5ZrKWYwWd68I8R9/7UAplcV9HLoq+jZ2p1j+vaJhLdyg9ERvKloavQLpfqJkCuVSfraN+lYn6nsNYOfIOeupYjRxJ+qk0yySQr5s2Jtes+lGMu9TebSa3CLLbARGixlyNoUWq+GDNvhQlzrQJazDMfRfLcoUaLU99ZWCJHKMTQb4wBB5PWf/W96hMFETy4MMa6uQAuNBDFK3Ppjo06r5vlzlxgVBzZxvrh5041WHQhGdHuRDn9yLHKQvSbL/G9m2nkuP2rMCwB58EPm3dCX3T9ohymSi0W6K7Q9/Jlk4gQmmJ1P+t2AM1S3wwge1/3feyGuGu3gDT9RcyuEBWMRrPB9m8DBVgp1J0WSSQd2nN5S6fP8zhR72KmLVsGjHF99K0nqacIwk6kiIZUySNhxjkUysDVfpNvx1uBNqiaYxl/OCy6QXxuk387ArwwOIWsYIYEETWcJJqMiTGkX6jLZtkx3sNRZOyHSfvhDebaDUvQAw7NMnpsORI0CZ8iTWdRRV3wRDYowjcgmFUehr9Bl77qXhjq/pDXg5VOigMQZR8jyxYb+V8ag4Hfs/rCbrWT/1nmlAjW4XYKjkfFG8QezGqCm6eta04Fyo3BuYOK5O1DEec8sqa5nXvACBzXLknSnNhArXLGUA435dkMl8FIqwIH+4E/jNSO4G0DIOoV8IhklqkfwzC0qWyD14us8njqFnu08D9z1WIP1osCRbu30Wp1XnRbmCzVCy2Qgz9EvNatlR5FyiLYW4clfB+YTbtTP10A9WoXHxFCn9VA5j4AX7PonaoIKs3o00nEfwDzrbZvwxdKBZ+hiTJkV2uWWnBTeZEDLGdQ3WOpsoj2k8IW+ZF6VA5CaxhLtnjqvqhkd5vhPrLF8dwgp2uBTTjMSYSrUHkMQR2z+nb7/2nuQjjuh2/bOLRvCVU/wa4rER5sdS335dv3jYXjnlR9ggNqHKKVurS8l58EVl7VDhYCxt9R6BzkfuJq97LtUKYTkVVtZEwB1i4AStI2apf89IW6aNA7ss6h2XAMUenQd9wm8K8Y7kc5cGtDGa0SiJPauADK1d6DepaYkEXepMjt+DzLNwK6JQgSrCbefHRAFtK+97NP9Iqms98VKP+WvRVvZDtlUYNtQg+lnagxGlwQb7ylLhLp10F1LR+JjDFbgmSJoN+YcK7dWdSoU0EZLywou3DWnOlhOH1bEte0a1KKQYlNyBpcFmRYqoGUpu8lR3JppBisYF1vC8NEYfgWr/qnjtZT+sxmg8FPqmXN6uVDkZ1UatIVvtvApcossL6DuEwGEkPP0PnOd1NMblti+U2mLnErdrTYQok3bJ4aU8WwA1uhzXVzKUt3HJGtFwKIHgn133hN11MkyA/BvfX5dv1QLvec5sUyq6CPRkjAFDzhmuM3zTHf6vXBKyCFQq2JTL41GXeucf9gBTjjBHm/0TvHQnkzgVv57RJJlwM7IW+EetMpoLrOJ+00KZIFCj+miHTPOgWzCaP8/sZ4f2eLEThmwlxweiYs983a/vfQeyYz3uBMiwV/UCaudAyIpMwyaAXedQw0WOElyqccDgfSfBDLlvBNuG4xd7Lp89vBpL8Teq+4I6tkiMK0ERYMHWUY/NpE9t4n1EjrVWpw7zZJPgpBLShx32M7fwLdkNOrJa6pY3yimyR27CpE/UZJbncMRgDEzTZ/IVwqTldJofOekqFn7aLhKhI+szGd98KtEFOXK9KGulX891GYVMlfVvEEbSd1P3lRHuWgD5Ht4LNY8k3Jy9G5Yu2WxWIr3zWISmcfhAlMD+Wc9xw2KVu0J2sf5Lj/E64wGVR6Tjyl0kxIamIuQUf2HONY28gK9No85XsH0/celSroAE/ohLDrDeA8hbrQplNoOtCor7SgvZnlsiyQtVs3PBKv9mNQR5oNgz/miRrcI/oiDYQmsoiP15F+MC9iuMC+E/y6s215UsZTyWH+B6tuwbSeE7IaZs8xiE6Wqc2RqLTdcPu46s8kQYV7sCSy/bB/x7qQ7uxQVjQb6UT8ytYcF0nV0easB4+rt+7k7EKUWQ055dstuByzdQvjOqQX35MqNegutTH79p5pd6zfBec5RKZOJXnDuq2SLyMmmfE0H5MBPojO8GRhhT1g6kh2LlBXMr8m0BVSazk+IE1CBgxQbptD4Wc94uhgqyPiabtx7osCzCGHbQUo5tpoMd53nUj1TYuChRnOCJrCdwNvsWzKpTvxSIxJvsaRJ2WI3rsUuZaSLIlNBFnvhS0m/hD4A7yguCQJL4Lg==",xe=Uint8Array.from(atob(Ht),e=>e.charCodeAt(0));function Ke(e){let n=2,t=[0,2,3,1];for(;n<e;){let o=new Array(n*n*4),i=n*2;for(let r=0;r<n;r++)for(let l=0;l<n;l++){let m=4*t[r*n+l];o[r*i+l]=m,o[r*i+l+n]=m+2,o[(r+n)*i+l]=m+3,o[(r+n)*i+l+n]=m+1}t=o,n=i}return Float32Array.from(t,o=>(o+.5)/(e*e))}function Ce(e,n){return Math.floor(e*24*n)}function Ye(e){let n=(t,o)=>(t%o+o)%o;return{x:n(7*n(e,64),64),y:n(13*n(e,64),64),cells:.37*n(e,4096)}}var we=.2126,Te=.7152,Ee=.0722,$t=e=>e<0?0:e>1?1:e,Ge=Float32Array.from({length:256},(e,n)=>ee(n/255));function zt(e,n){let t=e.width*e.height,o=new Float32Array(t*3),i=e.data;for(let s=0;s<t;s++){let u=s*4;if(i[u+3]===255)o[s*3]=Ge[i[u]],o[s*3+1]=Ge[i[u+1]],o[s*3+2]=Ge[i[u+2]];else{let f=i[u+3]/255;o[s*3]=ee(i[u]/255*f),o[s*3+1]=ee(i[u+1]/255*f),o[s*3+2]=ee(i[u+2]/255*f)}}let r=n.length,l=new Float32Array(r*3),m=new Float32Array(r*3),c=new Float32Array(r);n.forEach((s,u)=>{let f=ee(s[0]/255),g=ee(s[1]/255),y=ee(s[2]/255);l.set([f,g,y],u*3),m.set(se(s),u*3),c[u]=we*f+Te*g+Ee*y});let b={width:e.width,height:e.height,data:new Uint8ClampedArray(t*4)};return{n:t,lin:o,count:r,palLin:l,palLab:m,palLum:c,out:b}}function qt(e,n,t){e.data[n*4]=t[0],e.data[n*4+1]=t[1],e.data[n*4+2]=t[2],e.data[n*4+3]=255}var me={dark:0,light:0,q:0,nearestIsDark:!0};function Wt(e,n,t,o){let{palLab:i,palLin:r,palLum:l,count:m}=e,c=0,b=0;if(m===2&&l[0]!==l[1]){Xt(e,n,t,o);return}let s=Math.cbrt(.4122214708*n+.5363325363*t+.0514459929*o),u=Math.cbrt(.2119034982*n+.6806995451*t+.1073969566*o),f=Math.cbrt(.0883024619*n+.2817188376*t+.6299787005*o),g=.2104542553*s+.793617785*u-.0040720468*f,y=1.9779984951*s-2.428592205*u+.4505937099*f,w=.0259040371*s+.7827717662*u-.808675766*f,a=1/0;for(let h=0;h<m;h++){let R=g-i[h*3],F=y-i[h*3+1],T=w-i[h*3+2],D=R*R+F*F+T*T;D<a&&(a=D,c=h)}b=c;let d=1/0;for(let h=0;h<m;h++){let R=r[h*3]-r[c*3],F=r[h*3+1]-r[c*3+1],T=r[h*3+2]-r[c*3+2];if(R*R+F*F+T*T===0)continue;let D=g-i[h*3],B=y-i[h*3+1],x=w-i[h*3+2],M=D*D+B*B+x*x;M<d&&(d=M,b=h)}Ie(e,c,b,n,t,o)}function Ie(e,n,t,o,i,r){let{palLin:l,palLum:m}=e,c=m[t]>=m[n],b=c?n:t,s=c?t:n,u=l[b*3],f=l[b*3+1],g=l[b*3+2],y=l[s*3]-u,w=l[s*3+1]-f,a=l[s*3+2]-g,d=we*y*y+Te*w*w+Ee*a*a;me.dark=b,me.light=s,me.nearestIsDark=c,me.q=d>0?$t((we*(o-u)*y+Te*(i-f)*w+Ee*(r-g)*a)/d):0}function Xt(e,n,t,o){let{palLab:i}=e,r=Math.cbrt(.4122214708*n+.5363325363*t+.0514459929*o),l=Math.cbrt(.2119034982*n+.6806995451*t+.1073969566*o),m=Math.cbrt(.0883024619*n+.2817188376*t+.6299787005*o),c=.2104542553*r+.793617785*l-.0040720468*m,b=1.9779984951*r-2.428592205*l+.4505937099*m,s=.0259040371*r+.7827717662*l-.808675766*m,u=(c-i[0])**2+(b-i[1])**2+(s-i[2])**2;(c-i[3])**2+(b-i[4])**2+(s-i[5])**2<u?Ie(e,1,0,n,t,o):Ie(e,0,1,n,t,o)}var jt={"floyd-steinberg":[1,0,7/16,-1,1,3/16,0,1,5/16,1,1,1/16],atkinson:[1,0,1/8,2,0,1/8,-1,1,1/8,0,1,1/8,1,1,1/8,0,2,1/8]};function Qe(e,n,t,o){let i=zt(e,n),{lin:r,palLin:l,count:m,out:c,n:b}=i,s=jt[t],u=new Float32Array(b*3),f=e.width,g=e.height;for(let y=0;y<g;y++)for(let w=0;w<f;w++){let a=y*f+w;Wt(i,r[a*3],r[a*3+1],r[a*3+2]);let d=me.dark*3,h=me.light*3,R=me.q,F=l[d]+R*(l[h]-l[d])+u[a*3],T=l[d+1]+R*(l[h+1]-l[d+1])+u[a*3+1],D=l[d+2]+R*(l[h+2]-l[d+2])+u[a*3+2],B=0,x=1/0;for(let k=0;k<m;k++){let L=F-l[k*3],U=T-l[k*3+1],P=D-l[k*3+2],O=we*L*L+Te*U*U+Ee*P*P;O<x&&(x=O,B=k)}qt(c,a,n[B]);let M=(F-l[B*3])*o,G=(T-l[B*3+1])*o,C=(D-l[B*3+2])*o;for(let k=0;k<s.length;k+=3){let L=w+s[k],U=y+s[k+1];if(L<0||L>=f||U>=g)continue;let P=(U*f+L)*3;u[P]+=M*s[k+2],u[P+1]+=G*s[k+2],u[P+2]+=C*s[k+2]}}return c}var Mn=["You write GLSL ES 3.0-syntax fragment-shader effects for an ambient desktop-background renderer.","The user describes an effect in plain language; you return the code.","","You write exactly one function, plus any helpers it needs:","","    vec4 effect(vec2 uv, vec4 src)","","- uv is the texture coordinate, 0..1.","- src is the already-composited scene colour at uv (premultiplied alpha).","- Return the modified colour, also premultiplied.","","You may NOT define main(), declare uniforms, or use preprocessor directives.","The harness supplies all of that and inserts your code into it verbatim.","","The harness already declares these, ready to use:","","    uniform sampler2D uTexture;   // the scene; prefer the src argument","    uniform float uTime;          // seconds since session start, always rising","    uniform vec2  uResolution;    // render size in pixels","    uniform float uEnergy;        // session arc energy, 0..1","    uniform float uIntensity;     // the user's Intensity slider, 0..1","    uniform float uP0, uP1, uP2, uP3;  // your own tunable knobs","    uniform mat4  uPaletteLo/Hi;  // scene colour ramp \\u2014 use palette(), not these","    uniform vec4  uAudioLo/Hi;    // spectrum \\u2014 use audio(), not these","","    vec3  palette(int i)   // ramp colour, index 0..7 (dark -> light)","    float audio(int i)     // spectrum band, index 0..7, 0..1","    // audio() is live once the scene's sound is started (0 = bass .. 7 = treble) and 0 before,","    // so add it on top of motion driven by uTime; never make it the only thing that moves.","    float hash11(float), hash21(vec2), noise21(vec2)","","HARD CONSTRAINTS \\u2014 violating these gets your code rejected before it compiles:","- No while loops and no do loops. GPU hangs take the whole tab down.","- Write every loop exactly as: for (int i = 0; i < N; i++) { ... } with N a whole number, at most 64 steps,","  braces around the body, and the counter never changed inside it. Float loops are not accepted.","- All loop counts in the effect multiplied together must not exceed 4096.","- No uniform declarations, no main(), and no line starting with # of any kind.","","STYLE:","- This runs behind someone working, for hours. Subtle beats spectacular.","  Prefer low-amplitude, slow, non-repeating motion over strobing or fast cycles.","- Explicit intent overrides that ambient default. If the user asks for bold,","  psychedelic, kaleidoscopic, fractal, acid, trippy, or full-screen motion,","  make the transformation clearly visible while still avoiding rapid flashes.","- Drive motion from uTime and scale amplitude by uEnergy so the effect settles","  as the session does.","- Take colour from palette() rather than inventing hex values. That is what","  keeps a generated effect looking like it belongs to the scene it lands on.","- Never fully replace src unless the user explicitly asks for that; an effect","  that erases the scene underneath is almost never what was wanted.","","MAKE IT TUNABLE \\u2014 this is what turns a one-off generation into a usable tool:","- Multiply your overall effect strength by uIntensity so the global Intensity","  slider works without you doing anything special.","- Expose 2 to 4 of the effect's most expressive qualities as uP0..uP3, and",'  describe each in the params list with a human label ("Drift Speed", "Ripple','  Scale", "Bloom"), a sensible min/max, and a good default in value.',"- Use them in the shader. A declared-but-unused knob is a dead slider.",'- Pick qualities someone would actually want to change. Not "constant 3".',"","Return the function in the glsl field. Put a one-line human description in","notes, and a short kebab-case identifier in name."].join(\`
\`),Vt=\`
float fbm(vec2 p) {
  float a = 0.5, v = 0.0;
  for (int i = 0; i < 4; i++) { v += a * noise21(p); p = p * 2.03 + vec2(17.0, 9.0); a *= 0.5; }
  return v;
}

// Fish i at time t. Returns the distance to its body; l is the point in the fish's own space
// (l.x runs tail -1 to nose +1), so markings drawn with l bend with the fish.
float fish(vec2 p, float i, float t, out vec2 l) {
  float h = hash11(i * 7.31 + 1.0), g = hash11(i * 3.17 + 5.0);
  float a = t * (0.10 + 0.07 * h) + h * 6.283;
  vec2 c = vec2(cos(a) * (0.40 + 0.25 * g), sin(a) * (0.20 + 0.12 * h) + 0.06 * cos(a * 1.7));
  float b = a + 0.03;
  vec2 ahead = vec2(cos(b) * (0.40 + 0.25 * g), sin(b) * (0.20 + 0.12 * h) + 0.06 * cos(b * 1.7));
  vec2 dir = normalize(ahead - c);
  float size = 0.08 + 0.05 * g;
  vec2 q = p - c;
  l = vec2(dot(q, dir), dot(q, vec2(-dir.y, dir.x))) / size;
  // The swimming wave: travels head to tail and grows toward the tail.
  float back = smoothstep(0.7, -1.8, l.x);
  l.y += sin(l.x * 2.6 + t * 4.0 + i * 2.1) * 0.22 * back * back;
  float x = clamp(l.x, -1.0, 1.0);
  float w = 0.29 * sqrt(max(0.0, 1.0 - x * x)) * mix(0.42, 1.0, smoothstep(-1.0, 0.25, x)) + 0.035;
  float body = length(vec2(l.x - x, max(abs(l.y) - w, 0.0))) + min(abs(l.y) - w, 0.0);
  float u = clamp((-0.92 - l.x) / 0.85, 0.0, 1.0);
  float tail = max(abs(l.y) - (0.07 + 0.40 * u), max(-0.92 - l.x - 0.85, l.x + 0.92));
  return min(body, tail) * size;
}

vec4 scene(vec2 uv) {
  vec2 p = (uv - 0.5) * vec2(uResolution.x / uResolution.y, 1.0);
  float px = 1.5 / uResolution.y;
  float t = uTime * uP1;
  // Far layer: a mottled floor, darker at the edges.
  vec3 col = mix(vec3(0.015, 0.085, 0.10), vec3(0.05, 0.25, 0.26), fbm(p * 3.0 + 4.0)) * (1.0 - 0.55 * dot(p, p));
  vec2 l;
  // Shadows first, offset away from the light, so no fish shadows another.
  for (int i = 0; i < 6; i++) {
    if (float(i) < uP0) { col *= 1.0 - 0.45 * smoothstep(0.02, -0.01, fish(p - vec2(0.018, 0.026), float(i), t, l)); }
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
\`.trim(),Pn=["You write a complete animated picture as one GLSL ES 3.0 function. There is no photo underneath:","every pixel is yours. The result is then dithered into a small grid of pixels in a short palette,","so you are making living pixel art, not a film frame.","","    vec4 scene(vec2 uv)","","- uv is 0..1 across the picture. uv.y = 0 is the TOP.","- Return the colour, alpha 1.0.","- The picture is not square. Correct for it before drawing shapes:","      vec2 p = (uv - 0.5) * vec2(uResolution.x / uResolution.y, 1.0);   // p.y is -0.5..0.5, positive is DOWN","","The harness already declares these. Do not declare uniforms, main(), or any line with #.","","    uniform float uTime;          // seconds, always rising","    uniform vec2  uResolution;    // size in pixels of the picture you are drawing","    uniform float uEnergy;        // slow 0..1 swell; follows the sound once it is started","    uniform float uP0, uP1, uP2, uP3;  // your sliders, described in params","    vec3  palette(int i)   // the palette the picture is reduced to. Rarely useful here; see Colour","    float audio(int i)     // sound spectrum band 0..7, each 0..1; all 0 until sound is started","    float hash11(float), hash21(vec2), noise21(vec2)   // value noise, 0..1","","HARD LIMITS, checked before your code compiles:","- No while or do loops. Every loop is exactly: for (int i = 0; i < N; i++) { ... } with N a whole","  number of at most 64, braces around the body, and the counter never changed inside it.","- Every loop count in your code multiplied together must not exceed 4096, nested or not. A 4-step","  noise, 7 fish, 6 tentacles each and 16 specks is 4 x 7 x 6 x 16 = 2688. Keep loops few and short.","- GLSL keeps many ordinary words for itself. Do not name anything patch, sample, filter, input,","  output, active, common, half, flat, smooth, fixed, layout, resource, partition, cast or packed.","","WHAT MAKES ONE GOOD. Most first attempts are a blob on a gradient. Do better:","- Draw things, not noise. Build each subject from signed distances (circle, capsule, tapered","  segment, smooth union with smin) so it has a readable silhouette: a fish is a tapered body, a","  forked tail that swings, two fins and an eye. A flower is petals laid out by angle around a","  centre, each one a shaped distance, opening as a 0..1 bloom value rises.","- Animate the anatomy, not just the position. A fish bends: offset the body sideways by a sine","  wave that travels from head to tail and is larger at the tail. A petal unfolds from its base.","  Clouds change shape as they drift. Something that only slides looks like a sticker.","- Give each of many things its own life from a hash of its index: its own speed, phase, size,","  depth and colour. Never let two move in step.","- Layer for depth: a far layer (slow, dim, small), a middle layer with the subject, and a near","  layer (fast, large, soft or dark). Three layers read as a place; one reads as a diagram.","- Light it. Pick a light direction and keep to it: a lighter top edge, a darker belly, a soft","  shadow under things, a glow around what is bright. Use the distance field for an edge highlight.","- Edges: smoothstep across about one pixel (1.5 / uResolution.y), never a hard step.","- Design for the dither. Large shapes and strong differences in brightness survive a 200-pixel","  grid and four colours; hairlines, tiny text and subtle gradients turn to mud. Aim for a clear","  dark, a clear light and one or two tones between. Check the screenshot at the real grid.","- Colour: Return real colours of your own, chosen like a painter: a dark, a light, two or three","  related hues and one accent. Do NOT build the picture from palette(): by default the palette is","  picked FROM your picture, so a picture made of palette() comes out grey. Not a rainbow either.","- Motion is for hours of looking. Slow, continuous, never repeating on a short obvious cycle:","  mix two or three sine waves with unrelated periods, or drive paths with noise21 of time.","  No flashing, no fast strobing.","- Something should always be moving, and nothing should ever jump. When a cycle restarts (a","  flower that blooms again), fade or reverse into it.",'- Expose two to four sliders people will actually want ("Fish", "Current", "Bloom speed",','  "Depth of water") and use every one of them. Use uEnergy and audio() only to add to motion',"  that already exists.","","A WORKED EXAMPLE, to show the level expected: not to copy. Note the body that bends, the shadow","drawn before the fish, the light that never repeats, and that every slider is used.","",...Vt.split(\`
\`).map(e=>\`    \${e}\`),"    // end of example","","Return the code in glsl, the sliders in params (label, min, max, value), and a short name."].join(\`
\`);var _t=\`// Rebuilds the picture from characters. Each character is a 5x5 bitmap packed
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
  vec3 text = ink * glyphBit(n, inCell);
  return vec4(mix(src.rgb, text, uIntensity), src.a);
}\`,Kt=\`// Traces the picture's edges in light on a dark ground.
float lum(vec2 p) { return dot(texture(uTexture, p).rgb, vec3(0.2126, 0.7152, 0.0722)); }
vec4 effect(vec2 uv, vec4 src) {
  vec2 d = uP1 / uResolution;
  float gx = lum(uv + vec2(d.x, 0.0)) - lum(uv - vec2(d.x, 0.0));
  float gy = lum(uv + vec2(0.0, d.y)) - lum(uv - vec2(0.0, d.y));
  float edge = smoothstep(0.02, 0.22, length(vec2(gx, gy)) * uP0);
  float pulse = 0.85 + 0.15 * sin(uTime * 1.3 + uv.y * 6.0) + audio(1) * 0.6;
  vec3 hue = src.rgb / max(0.12, max(src.r, max(src.g, src.b)));
  vec3 neon = hue * edge * pulse * 1.6 + src.rgb * uP2;
  return vec4(mix(src.rgb, clamp(neon, 0.0, 1.0), uIntensity), src.a);
}\`,Yt=\`// Breathes with the scene's sound: bass swells the light, treble adds sparkle.
// With sound off it follows the slow built-in swell instead.
vec4 effect(vec2 uv, vec4 src) {
  float bass = max(audio(0), audio(1));
  float air = max(audio(5), audio(6));
  float r = length(uv - 0.5);
  float swell = (bass * uP0 + (uEnergy - 0.5) * 0.3) * smoothstep(0.9, 0.1, r);
  float spark = step(0.985 - air * 0.05 * uP1, hash21(floor(uv * 180.0) + floor(uTime * 12.0))) * air * uP1;
  vec3 c = src.rgb * (1.0 + swell) + spark;
  return vec4(mix(src.rgb, clamp(c, 0.0, 1.0), uIntensity), src.a);
}\`,Je=[{name:"text mosaic",glsl:_t,intensity:1,enabled:!1,params:[{label:"Columns",min:40,max:120,value:80},{label:"Lift shadows",min:0,max:1,value:.5},{label:"Colour",min:0,max:1,value:0}]},{name:"neon edges",glsl:Kt,intensity:1,enabled:!1,params:[{label:"Sensitivity",min:.5,max:8,value:3},{label:"Line width",min:.5,max:4,value:1.5},{label:"Picture underneath",min:0,max:1,value:.12}]},{name:"sound pulse",glsl:Yt,intensity:1,enabled:!1,params:[{label:"Bass swell",min:0,max:2,value:1},{label:"Sparkle",min:0,max:1,value:.5}]}];var Ze={generatedAt:"2026-08-10T20:50:50.551Z",effects:[{name:"psychedelic-fractal-vortex",notes:"A bold kaleidoscopic fractal vortex bends the source into rotating color symmetry, with bass expansion, midrange rotation and high-frequency sparkles.",glsl:\`mat2 psyRotate(float a) {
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
}\`,params:[{label:"Rain Speed",min:0,max:.5,value:.12},{label:"Droplet Density",min:.4,max:2.5,value:1.15},{label:"Refraction",min:0,max:2,value:1},{label:"Defocus",min:0,max:2,value:.8}],slug:"rain-on-glass",prompt:"looking through a rain-streaked window: droplets refracting the scene, slow trails running down, soft defocus between them",provider:"anthropic",model:"claude-opus-5",elapsedMs:74126,usage:{input:1966,output:6449}}]};var Fe=\`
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
\`.trim(),Jt=\`
void main() {
  vec4 src = texture(uTexture, vUv);
  outColor = effect(vUv, src);
}
\`.trim(),Zt=\`
void main() {
  outColor = scene(vUv);
}
\`.trim();function ot(e){return\`\${Fe}

\${e.trim()}

\${Zt}
\`}var rt=Fe.split(\`
\`).length+1;function at(e){return\`\${Fe}

\${e.trim()}

\${Jt}
\`}var et=64,tt=4096;function en(e){return e.replace(/\\\\\\r?\\n/g,"").replace(/\\/\\*[\\s\\S]*?\\*\\//g," ").replace(/\\/\\/[^\\n]*/g," ")}function nt(e,n,t,o){let i=0;for(let r=n;r<e.length;r++)if(e[r]===t)i++;else if(e[r]===o&&--i===0)return r+1;return-1}var tn=/^\\s*int\\s+([A-Za-z_]\\w*)\\s*=\\s*(-?\\d+)\\s*;\\s*\\1\\s*(<=?)\\s*(-?\\d+)\\s*;\\s*(?:\\1\\s*\\+\\+|\\+\\+\\s*\\1)\\s*$/;function it(e,n="effect"){let t=[],o=en(e);n==="scene"?/vec4\\s+scene\\s*\\(/.test(o)||t.push("Must define \`vec4 scene(vec2 uv)\`."):/vec4\\s+effect\\s*\\(/.test(o)||t.push("Must define \`vec4 effect(vec2 uv, vec4 src)\`."),(/\\bwhile\\b/.test(o)||/\\bdo\\b/.test(o))&&t.push("\`while\` and \`do\` loops are not allowed: they can hang the GPU. Use \`for (int i = 0; i < N; i++) { ... }\`."),/\\bvoid\\s+main\\s*\\(/.test(o)&&t.push("Do not define main(): the harness provides it."),o.includes("#")&&t.push("Preprocessor directives (any line with #) are not allowed."),/\\buniform\\b/.test(o)&&t.push("Do not declare uniforms: use the ones the harness provides.");let i=1,r=/\\bfor\\b/g;for(let l=r.exec(o);l;l=r.exec(o)){let m=o.indexOf("(",l.index),c=m>=0&&/^\\s*$/.test(o.slice(l.index+3,m))?nt(o,m,"(",")"):-1;if(c<0){t.push("A \`for\` loop has no readable header.");continue}let b=o.slice(m+1,c-1),s=\`for (\${b.trim()})\`,u=tn.exec(b);if(!u){t.push(\`Loop \\\`\${s}\\\` is not in the accepted form. Write it as \\\`for (int i = 0; i < N; i++) { ... }\\\` with whole numbers.\`);continue}let[,f,g,y,w]=u,a=Number(w)-Number(g)+(y==="<="?1:0);a>et&&t.push(\`Loop \\\`\${s}\\\` takes \${a} steps; the cap is \${et}.\`),i*=Math.max(1,a);let d=c+(/^\\s*/.exec(o.slice(c))?.[0].length??0),h=o[d]==="{"?nt(o,d,"{","}"):-1;if(h<0){t.push(\`Loop \\\`\${s}\\\` needs braces around its body.\`);continue}let R=o.slice(d,h);new RegExp(\`(?:\\\\+\\\\+|--)\\\\s*\${f}\\\\b|\\\\b\${f}\\\\s*(?:\\\\+\\\\+|--|<<=|>>=|[-+*/%&|^]?=(?!=))\`).test(R)&&t.push(\`Loop \\\`\${s}\\\` changes its counter \\\`\${f}\\\` inside the body, so its length cannot be counted.\`)}return i>tt&&t.push(\`The loops multiply to \${i} steps; the budget is \${tt}. Loops in helper functions count as nested.\`),{ok:t.length===0,errors:t}}var nn=Ze.effects.map(e=>({name:e.name,glsl:e.glsl,params:e.params.map(n=>({label:n.label,min:n.min,max:n.max,value:n.value})),intensity:1,enabled:!1})).concat(Je);var on={brightness:0,contrast:0};function De(e){return{slope:Math.pow(2,e.contrast*1.5),gamma:Math.pow(2,-e.brightness*3)}}function Be(e){return!e||e.brightness===0&&e.contrast===0}function st(e,n){if(Be(n))return e;let{slope:t,gamma:o}=De(n),i=Math.pow(Math.min(1,Math.max(0,e)),o);return Math.min(1,Math.max(0,(i-.5)*t+.5))}function lt(e,n){let t=n??on,o=Float32Array.from({length:256},(r,l)=>st(l/255,t)*255),i=new Uint8ClampedArray(e.data.length);for(let r=0;r<e.data.length;r+=4){let l=e.data[r+3];for(let m=0;m<3;m++)i[r+m]=Math.round(l===255?o[e.data[r+m]]:st(e.data[r+m]/255*(l/255),t)*255);i[r+3]=255}return{width:e.width,height:e.height,data:i}}function ut(e){return e?{on:!0,warmth:(e.mood-.5)*2,vignette:e.depth,glow:e.glow,haze:e.atmosphere}:{on:!1,warmth:0,vignette:0,glow:0,haze:0}}function pe(e){return e.feel?{...e.motion,amount:Math.min(.2,e.motion.amount*e.feel.motion*2)}:e.motion}function ct(e){return e?Math.min(1.5,e.intensity/.6):1}function Ne(e,n,t){let o=e.createShader(n);if(!o)return{shader:null,log:"Could not create a shader (the graphics context may be lost)."};if(e.shaderSource(o,t),e.compileShader(o),!e.getShaderParameter(o,e.COMPILE_STATUS)){let i=e.getShaderInfoLog(o)??"Unknown compile error.";return e.deleteShader(o),{shader:null,log:i}}return{shader:o,log:""}}function dt(e,n){let{shader:t,log:o}=Ne(e,e.FRAGMENT_SHADER,n);return t&&e.deleteShader(t),{ok:t!==null,log:o}}function ge(e,n,t){let o=Ne(e,e.VERTEX_SHADER,n);if(!o.shader)throw new Error(\`Vertex shader failed: \${o.log}\`);let i=Ne(e,e.FRAGMENT_SHADER,t);if(!i.shader)throw e.deleteShader(o.shader),new Error(\`Fragment shader failed: \${i.log}\`);let r=e.createProgram();if(e.attachShader(r,o.shader),e.attachShader(r,i.shader),e.bindAttribLocation(r,0,"aPos"),e.linkProgram(r),e.deleteShader(o.shader),e.deleteShader(i.shader),!e.getProgramParameter(r,e.LINK_STATUS)){let c=e.getProgramInfoLog(r)??"Unknown link error.";throw e.deleteProgram(r),new Error(\`Program failed to link: \${c}\`)}let l={},m=e.getProgramParameter(r,e.ACTIVE_UNIFORMS);for(let c=0;c<m;c++){let b=e.getActiveUniform(r,c);if(!b)continue;let s=b.name.replace(/\\[0\\]$/,""),u=e.getUniformLocation(r,b.name);u&&(l[s]=u)}return{program:r,uniforms:l}}var be=\`#version 300 es
in vec2 aPos;
out vec2 vUv;
uniform float uFlipY;
void main() {
  vUv = aPos * 0.5 + 0.5;
  if (uFlipY > 0.5) vUv.y = 1.0 - vUv.y;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
\`,ft=\`#version 300 es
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
\`,mt=\`#version 300 es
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
\`,ht=\`#version 300 es
precision highp float;
in vec2 vUv;
out vec4 outColor;
uniform sampler2D uTexture;
void main() {
  outColor = vec4(texture(uTexture, vUv).rgb, 1.0);
}
\`;var Ue={"webgl2-unavailable":"This browser does not support WebGL2, which Vibe Curator needs to render.","context-lost":"The graphics context was lost. Rendering resumes when the browser restores it."},Oe=class extends Error{code;constructor(n){super(Ue[n]),this.name="EngineError",this.code=n}},pt=4096;function rn(e,n,t){let o=Math.max(1,Math.min(e,n));return{width:o,height:Math.max(1,Math.round(o*t/n))}}function an(e,n,t){let o=Math.max(e,n);if(o<=t)return{width:e,height:n};let i=t/o;return{width:Math.max(1,Math.round(e*i)),height:Math.max(1,Math.round(n*i))}}function sn(e){return Math.max(1,Math.ceil(1600/e))}function ln(e){return .5+.25*Math.sin(e*.0524)}function gt(e){return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?{width:e.videoWidth,height:e.videoHeight}:typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement?{width:e.naturalWidth,height:e.naturalHeight}:{width:e.width,height:e.height}}function Se(e,n){let t=document.createElement("canvas");return t.width=e,t.height=n,t}function un(e){return e.replace(/(ERROR|WARNING): (\\d+):(\\d+)/g,(n,t,o,i)=>\`\${t}: \${o}:\${Math.max(1,Number(i)-rt)}\`)}function He(e){let n=e.getContext("webgl2",{alpha:!1,antialias:!1,premultipliedAlpha:!1});if(!n)throw new Oe("webgl2-unavailable");let t=n,o=Me({kind:"image",ref:""}),i=he(o.palette),r=null,l=!1,m=!1,c={width:1,height:1},b=!1,s=!1,u=null,f=0,g=0,y=null,w=null,a=!1,d=null,h,R,F,T,D,B,x,M,G=null,C=null,k=null,L=null,U=null,P=pt;function O(p){let v=t.createTexture();return t.bindTexture(t.TEXTURE_2D,v),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,p),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,p),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE),v}function X(p,v,E){let S=O(E);t.texImage2D(t.TEXTURE_2D,0,t.RGBA8,p,v,0,t.RGBA,t.UNSIGNED_BYTE,null);let H=t.createFramebuffer();return t.bindFramebuffer(t.FRAMEBUFFER,H),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,S,0),t.bindFramebuffer(t.FRAMEBUFFER,null),{texture:S,framebuffer:H,width:p,height:v}}function j(p){p&&(t.deleteTexture(p.texture),t.deleteFramebuffer(p.framebuffer))}function _(p,v,E){let S=O(t.NEAREST);return t.pixelStorei(t.UNPACK_ALIGNMENT,1),t.texImage2D(t.TEXTURE_2D,0,t.R8,v,v,0,t.RED,t.UNSIGNED_BYTE,p),t.pixelStorei(t.UNPACK_ALIGNMENT,4),{texture:S,size:v,levels:E}}function q(){P=Math.min(pt,t.getParameter(t.MAX_TEXTURE_SIZE)),h=t.createVertexArray(),t.bindVertexArray(h);let p=t.createBuffer();t.bindBuffer(t.ARRAY_BUFFER,p),t.bufferData(t.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),t.STATIC_DRAW),t.enableVertexAttribArray(0),t.vertexAttribPointer(0,2,t.FLOAT,!1,0,0),R=ge(t,be,ft),F=ge(t,be,mt),T=ge(t,be,ht),M=new Map,D=O(t.LINEAR),B=O(t.NEAREST);let v=E=>Uint8Array.from(Ke(E),S=>Math.round(S*E*E-.5));x={bayer2:_(v(2),2,4),bayer4:_(v(4),4,16),bayer8:_(v(8),8,64),"blue-noise":_(xe,64,256)},G=C=k=L=null,U=null,m=!1,s=!1,y=null}function de(){let p=e.width,v=e.height;(!G||G.width!==p||G.height!==v)&&(j(G),j(C),G=X(p,v,t.LINEAR),C=X(p,v,t.LINEAR));let E=rn(o.dither.grid,p,v);(!k||k.width!==E.width||k.height!==E.height)&&(j(k),k=X(E.width,E.height,t.NEAREST),u=null)}function le(){if(!r)return!1;let p=gt(r);if(!p.width||!p.height)return!1;let v=an(p.width,p.height,P),E=r;if(v.width!==p.width||v.height!==p.height){let S=Se(v.width,v.height);S.getContext("2d").drawImage(r,0,0,v.width,v.height),E=S}return t.bindTexture(t.TEXTURE_2D,D),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,t.RGBA,t.UNSIGNED_BYTE,E),c=v,m=!0,!0}function fe(p){if(o.source.kind==="generated"){if(!L||U!==o.generator?.glsl)return;let A=K(L),I=Math.min(p,A.width),$=Math.max(1,Math.round(A.height*I/A.width)),z=new Uint8ClampedArray(I*$*4);for(let N=0;N<$;N++){let W=Math.min(A.height-1,Math.floor(N*A.height/$));for(let J=0;J<I;J++){let oe=Math.min(A.width-1,Math.floor(J*A.width/I));z.set(A.data.subarray((W*A.width+oe)*4,(W*A.width+oe)*4+4),(N*I+J)*4)}}return{width:I,height:$,data:z}}if(!r)return;let v=gt(r);if(!v.width||!v.height)return;let E=Math.min(p,v.width),S=Math.max(1,Math.round(E*v.height/v.width)),H=Se(E,S).getContext("2d",{willReadFrequently:!0});return H.drawImage(r,0,0,E,S),{width:E,height:S,data:H.getImageData(0,0,E,S).data}}function ie(){if(o.palette.kind!=="auto"){i=he(o.palette),d=null;return}let p=o.tone??{brightness:0,contrast:0},E=\`\${o.source.kind==="generated"?\`g\${o.generator?.glsl??""}\`:f}:\${o.palette.count}:\${p.brightness}:\${p.contrast}\`;if(E===d)return;let S=fe(128),H=S&&lt(S,o.tone);i=he(o.palette,H),d=H?E:null,g++}function ae(p,v="effect"){let E=v==="scene"?\`scene
\${p}\`:p,S=M.get(E);if(S)return{program:S,log:""};let H=it(p,v);if(!H.ok)return{log:H.errors.join(\`
\`)};let A=v==="scene"?ot(p):at(p),I=dt(t,A);if(!I.ok)return{log:un(I.log)};try{let $=ge(t,be,A);return M.set(E,$),{program:$,log:""}}catch($){return{log:$ instanceof Error?$.message:String($)}}}function te(p,v,E){t.bindFramebuffer(t.FRAMEBUFFER,p?p.framebuffer:null),t.viewport(0,0,v,E),t.drawArrays(t.TRIANGLES,0,3)}function Q(p,v){t.useProgram(p.program),t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,v);let E=p.uniforms;E.uTexture&&t.uniform1i(E.uTexture,0),E.uFlipY&&t.uniform1f(E.uFlipY,0)}function ne(p,v,E,S,H){Q(v,E.texture);let A=v.uniforms;A.uTime&&t.uniform1f(A.uTime,H),A.uResolution&&t.uniform2f(A.uResolution,S.width,S.height),A.uEnergy&&t.uniform1f(A.uEnergy,w?Math.min(1,.25+w.energy*1.5):ln(H)),A.uIntensity&&t.uniform1f(A.uIntensity,Math.min(1,p.intensity*ct(o.feel)));for(let N=0;N<4;N++){let W=A[\`uP\${N}\`];W&&t.uniform1f(W,p.params[N]?.value??0)}let I=_e(i),$=N=>{let W=new Float32Array(16);return N.forEach((J,oe)=>W.set([J[0]/255,J[1]/255,J[2]/255,1],oe*4)),W};A.uPaletteLo&&t.uniformMatrix4fv(A.uPaletteLo,!1,$(I.slice(0,4))),A.uPaletteHi&&t.uniformMatrix4fv(A.uPaletteHi,!1,$(I.slice(4,8)));let z=w?.bands??[];A.uAudioLo&&t.uniform4f(A.uAudioLo,z[0]??0,z[1]??0,z[2]??0,z[3]??0),A.uAudioHi&&t.uniform4f(A.uAudioHi,z[4]??0,z[5]??0,z[6]??0,z[7]??0),te(S,S.width,S.height)}function ve(p,v){let E=o.dither,S=F.uniforms,H=E.mode==="floyd-steinberg"||E.mode==="atkinson",A=x[E.mode];Q(F,p.texture),t.generateMipmap(t.TEXTURE_2D),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR_MIPMAP_LINEAR),t.activeTexture(t.TEXTURE1),t.bindTexture(t.TEXTURE_2D,(A??x.bayer2).texture),t.activeTexture(t.TEXTURE0),t.uniform1i(S.uPattern,1),t.uniform1i(S.uMode,H?0:E.mode==="none"?1:E.mode==="halftone"?3:2),t.uniform1i(S.uPatSize,A?.size??2),t.uniform1f(S.uPatLevels,A?.levels??4);let I=Ye(Ce(v,E.animate));t.uniform2i(S.uShift,I.x,I.y),t.uniform1f(S.uShiftCells,I.cells),t.uniform1f(S.uStrength,E.strength),t.uniform1f(S.uCell,E.cell);let $=E.angle*Math.PI/180;t.uniform2f(S.uRot,Math.cos($),Math.sin($));let z=N=>{let W=new Float32Array(48);return N.forEach((J,oe)=>W.set(J,oe*3)),W};if(t.uniform3fv(S.uPal,z(i.map(N=>[N[0]/255,N[1]/255,N[2]/255]))),t.uniform3fv(S.uPalLin,z(i.map(N=>N.map(W=>ee(W/255))))),t.uniform3fv(S.uPalLab,z(i.map(N=>se(N)))),t.uniform1i(S.uPalCount,i.length),te(k,k.width,k.height),t.bindTexture(t.TEXTURE_2D,p.texture),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR),H){let N=K(k);u=Qe(N,i,E.mode,E.strength),t.bindTexture(t.TEXTURE_2D,B),t.texImage2D(t.TEXTURE_2D,0,t.RGBA8,u.width,u.height,0,t.RGBA,t.UNSIGNED_BYTE,u.data)}else u=null}function K(p){let v=new Uint8ClampedArray(p.width*p.height*4);return t.bindFramebuffer(t.FRAMEBUFFER,p.framebuffer),t.readPixels(0,0,p.width,p.height,t.RGBA,t.UNSIGNED_BYTE,v),t.bindFramebuffer(t.FRAMEBUFFER,null),{width:p.width,height:p.height,data:v}}function Mt(p){if(b||!e.width||!e.height)return!1;let v=o.source.kind==="generated"?ae(o.generator?.glsl??"","scene").program:void 0;if(o.source.kind==="generated"&&!v||!v&&(l||a||!m)&&!le()&&!m)return!1;o.palette.kind==="auto"&&d===null&&ie();let E=o.dither,S=E.mode!=="none"&&E.mode!=="floyd-steinberg"&&E.mode!=="atkinson",A=!!v||l||a||pe(o).kind!=="none"||o.effects.some(Z=>Z.enabled)?null:\`\${g}|\${f}|\${e.width}x\${e.height}|\${S?Ce(p,E.animate):0}\`;if(A!==null&&A===y&&s)return!1;if(y=A,de(),t.bindVertexArray(h),t.disable(t.BLEND),v){let Z=Math.min(e.width,Math.max(k.width*2,480)),ue=Math.max(1,Math.round(Z*e.height/e.width));(!L||L.width!==Z||L.height!==ue)&&(j(L),L=X(Z,ue,t.LINEAR)),ne({name:o.source.ref,glsl:"",params:o.generator.params,intensity:1,enabled:!0},v,{texture:D},L,p),U=o.generator.glsl,o.palette.kind==="auto"&&d===null&&ie(),c={width:Z,height:ue}}Q(R,v?L.texture:D);let I=R.uniforms,$=e.width/e.height,z=c.width/c.height;t.uniform2f(I.uCover,z>$?$/z:1,z>$?1:z/$);let N=a?{kind:"none",amount:0,speed:1}:pe(o);t.uniform1i(I.uMotion,N.kind==="drift"?1:N.kind==="flow"?2:0),t.uniform1f(I.uAmount,N.amount),t.uniform1f(I.uSpeed,N.speed),t.uniform1f(I.uTime,p);let W=ut(o.feel);t.uniform1i(I.uGradeOn,W.on?1:0),W.on&&t.uniform4f(I.uGrade,W.warmth,W.vignette,W.glow,W.haze);let J=!Be(o.tone);if(t.uniform1i(I.uToneOn,J?1:0),J){let{slope:Z,gamma:ue}=De(o.tone);t.uniform1f(I.uToneSlope,Z),t.uniform1f(I.uToneGamma,ue)}te(G,G.width,G.height);let oe=G,Re=C;for(let Z of o.effects){if(!Z.enabled)continue;let{program:ue}=ae(Z.glsl);ue&&(ne(Z,ue,oe,Re,p),[oe,Re]=[Re,oe])}return ve(oe,p),Q(T,u?B:k.texture),t.uniform1f(T.uniforms.uFlipY,1),te(null,e.width,e.height),s=!0,!0}let ze=p=>{p.preventDefault(),b=!0},qe=()=>{b=!1,q()};return e.addEventListener("webglcontextlost",ze),e.addEventListener("webglcontextrestored",qe),q(),{setSource(p){r=p,l=typeof HTMLVideoElement<"u"&&p instanceof HTMLVideoElement,m=!1,f++,b||le(),ie()},setScene(p){let v=je(p);if(!v.ok)return v;if(!b){let E=[];if(v.scene.effects.forEach((S,H)=>{if(!S.enabled)return;let{program:A,log:I}=ae(S.glsl);A||E.push(\`effects[\${H}]: \${I}\`)}),v.scene.source.kind==="generated"){let{program:S,log:H}=ae(v.scene.generator.glsl,"scene");S||E.push(\`generator: \${H}\`)}if(E.length)return{ok:!1,errors:E}}return o=structuredClone(v.scene),g++,ie(),{ok:!0}},checkEffect(p){if(b)return{ok:!1,log:Ue["context-lost"]};let{program:v,log:E}=ae(p);return{ok:!!v,log:E}},checkGenerator(p){if(b)return{ok:!1,log:Ue["context-lost"]};let{program:v,log:E}=ae(p,"scene");return{ok:!!v,log:E}},render:Mt,readGrid(){return!s||!k||b?{width:1,height:1,data:new Uint8ClampedArray(4)}:u?{width:u.width,height:u.height,data:new Uint8ClampedArray(u.data)}:K(k)},setAudio(p){w=p},setStaged(p){a=p,y=null},palette:()=>i.map(p=>[...p]),scene:()=>structuredClone(o),toPNG(p){let v=this.readGrid(),E=Math.max(1,Math.floor(p??sn(v.width))),S=Se(v.width,v.height);S.getContext("2d").putImageData(new ImageData(new Uint8ClampedArray(v.data),v.width,v.height),0,0);let H=Se(v.width*E,v.height*E),A=H.getContext("2d");return A.imageSmoothingEnabled=!1,A.drawImage(S,0,0,H.width,H.height),new Promise((I,$)=>{H.toBlob(z=>z?I(z):$(new Error("The browser could not encode the PNG.")),"image/png")})},resize(p,v){e.width=Math.max(1,Math.round(p)),e.height=Math.max(1,Math.round(v))},dispose(){e.removeEventListener("webglcontextlost",ze),e.removeEventListener("webglcontextrestored",qe),t.getExtension("WEBGL_lose_context")?.loseContext()}}}function bt(e){let n=[],t=e.length,o=0,i=0;for(let r=0;r<8;r++){let l=r===7?t:Math.max(o+1,Math.round(t*Math.pow(2,r-7)*.9)),m=0;for(let b=o;b<l;b++)m+=e[b];let c=m/(Math.max(1,l-o)*255);n.push(c),i+=c,o=l}return{energy:i/8,bands:n}}function cn(e,n){let t=e.sampleRate*4,o=e.createBuffer(1,t,e.sampleRate),i=o.getChannelData(0),r=0,l=0,m=0,c=0;for(let s=0;s<t;s++){let u=Math.random()*2-1;n==="white"?i[s]=u*.5:n==="pink"?(r=.99765*r+u*.099046,l=.963*l+u*.2965164,m=.57*m+u*1.0526913,i[s]=(r+l+m+u*.1848)*.12):(c=(c+.02*u)/1.02,i[s]=c*3.2)}let b=Math.floor(e.sampleRate*.05);for(let s=0;s<b;s++){let u=s/b;i[s]=i[s]*u+i[t-b+s]*(1-u)}return o}function vt(){let e=null,n,t,o,i,r,l=Ae,m=null,c=null,b=null,s="none",u=null,f=!1,g={},y=(T,D)=>{let B=T.createBufferSource();return B.buffer=g[D]??=cn(T,D),B.loop=!0,B.start(),B},w=(T,D,B,x=.7)=>{let M=T.createBiquadFilter();return M.type=D,M.frequency.value=B,M.Q.value=x,M},a=(T,D)=>{let B=T.createGain();return B.gain.value=D,B},d=(T,D,B,x)=>{let M=T.createOscillator();M.frequency.value=D;let G=a(T,B);return M.connect(G).connect(x),M.start(),M};function h(T,D){if(D==="none")return null;let B=a(T,1);B.connect(t);let x=[],M,G=(C,...k)=>{let L=y(T,C);x.push(L),k.reduce((U,P)=>U.connect(P),L).connect(B)};if(D==="rain")G("white",w(T,"highpass",1400),w(T,"lowpass",9e3),a(T,.32)),G("pink",w(T,"bandpass",420,.5),a(T,.5));else if(D==="wind"){let C=w(T,"lowpass",520,1.2);x.push(d(T,.07,280,C.frequency),d(T,.19,90,C.frequency)),G("brown",C,a(T,.9))}else if(D==="room")G("brown",w(T,"lowpass",190),a(T,.7));else if(D==="water"){let C=a(T,.55);x.push(d(T,.11,.25,C.gain)),G("pink",w(T,"bandpass",760,.6),C),G("white",w(T,"highpass",4200),a(T,.05))}else{G("brown",w(T,"lowpass",480),a(T,.75));let C=a(T,0);G("white",w(T,"highpass",2600),C),M=setInterval(()=>{if(Math.random()>.55)return;let k=T.currentTime+Math.random()*.1;C.gain.setValueAtTime(.25+Math.random()*.5,k),C.gain.exponentialRampToValueAtTime(.001,k+.03+Math.random()*.06)},110)}return{stop(){M&&clearInterval(M),x.forEach(C=>{try{C.stop()}catch{}}),B.disconnect()}}}function R(){if(!e)return;let T=e.currentTime;n.gain.setTargetAtTime(f?0:l.master.gain,T,.05),t.gain.setTargetAtTime(l.ambience.gain,T,.05),o.gain.setTargetAtTime(l.music.gain,T,.05),l.ambience.kind!==s&&(u?.stop(),s=l.ambience.kind,u=h(e,s))}function F(){e&&(c&&c.src!==m&&(c.pause(),b?.disconnect(),c=null,b=null),m&&!c&&(c=new Audio(m),c.loop=!0,b=e.createMediaElementSource(c),b.connect(o),c.play().catch(()=>{})))}return{async start(){e||(e=new AudioContext,n=a(e,0),t=a(e,0),o=a(e,0),i=e.createAnalyser(),i.fftSize=512,i.smoothingTimeConstant=.82,r=new Uint8Array(i.frequencyBinCount),t.connect(n),o.connect(n),n.connect(i).connect(e.destination)),await e.resume(),R(),F(),c?.paused&&c.play().catch(()=>{})},started:()=>e!==null&&e.state==="running",setScene(T){l=T??Ae,R()},setMusic(T){m=T,F()},levels(){return!e||e.state!=="running"?null:(i.getByteFrequencyData(r),bt(r))},setMuted(T){f=T,R()},stop(){u?.stop(),u=null,s="none",c?.pause(),c=null,e?.close(),e=null}}}function ke(e,n,t,o,i,r){e.beginPath(),e.ellipse(n,t,o,i,0,0,Math.PI*2),e.fillStyle=r,e.fill()}function dn(e,n,t,o){let i=e.createRadialGradient(n*.48,t*.4,0,n*.48,t*.4,n*.75);i.addColorStop(0,"#123e55"),i.addColorStop(.5,"#071c32"),i.addColorStop(1,"#020914"),e.fillStyle=i,e.fillRect(0,0,n,t),e.save(),e.globalCompositeOperation="screen";for(let l=0;l<9;l++){let m=t*(.12+l*.095);e.beginPath();for(let c=-20;c<=n+20;c+=12){let b=m+Math.sin(c*.018+o*.7+l*.9)*6;c===-20?e.moveTo(c,b):e.lineTo(c,b)}e.strokeStyle=\`rgba(64, 199, 218, \${.035+l%3*.012})\`,e.lineWidth=3,e.stroke()}e.restore();let r=(l,m,c)=>{let b=o*(.42+l*.03)+l,s=n*.5+Math.cos(b)*n*(.22+l*.015),u=t*.5+Math.sin(b*1.35)*t*.23,f=-Math.sin(b),g=Math.cos(b)*.72,y=Math.atan2(g,f),w=Math.sin(o*5.1+l*2.7)*.22;e.save(),e.translate(s,u),e.rotate(y),e.scale(m,m),e.shadowColor=c?"#ff547f":"#4ce4f0",e.shadowBlur=24,e.save(),e.translate(-50,0),e.rotate(w),e.beginPath(),e.moveTo(0,0),e.quadraticCurveTo(-36,-38,-52,-27),e.quadraticCurveTo(-42,0,-53,28),e.quadraticCurveTo(-27,35,0,0),e.fillStyle=c?"rgba(255,76,120,.82)":"rgba(68,211,224,.8)",e.fill(),e.restore();let a=e.createLinearGradient(-45,-20,54,22);a.addColorStop(0,c?"#ff4d77":"#38d3e0"),a.addColorStop(.48,"#f7e9d1"),a.addColorStop(1,c?"#ff9a6f":"#8bf3e9"),e.beginPath(),e.moveTo(-45,0),e.bezierCurveTo(-30,-28,25,-34,55,0),e.bezierCurveTo(25,34,-30,28,-45,0),e.fillStyle=a,e.fill(),ke(e,35,-8,3.2,3.2,"#071019"),e.restore()};r(.4,Math.max(.68,n/1050),!0),r(3,Math.max(.5,n/1350),!1)}function fn(e,n,t,o){let i=e.createLinearGradient(0,0,0,t);i.addColorStop(0,"#344b64"),i.addColorStop(.5,"#75838e"),i.addColorStop(1,"#484955"),e.fillStyle=i,e.fillRect(0,0,n,t);let r=e.createRadialGradient(n*.74,t*.26,0,n*.74,t*.26,t*.45);r.addColorStop(0,"rgba(255,231,186,.32)"),r.addColorStop(1,"rgba(255,220,180,0)"),e.fillStyle=r,e.fillRect(0,0,n,t);let l=(c,b,s,u,f)=>{let g=(o*b*n+f*137)%(n*1.5)-n*.25;e.save(),e.filter=\`blur(\${Math.max(3,n/260)}px)\`,e.globalAlpha=s,e.shadowColor=u?"#252936":"#66717d",e.shadowBlur=Math.max(10,n/70);for(let y=-2;y<9;y++){let w=(g+y*n*.19)%(n*1.5)-n*.25,a=Math.sin(o*.22+y*1.8+f)*t*.025,d=n*(.09+y%3*.015);ke(e,w,c+a,d,d*(.48+y%2*.1),u?"#3e4352":"#aab1b4")}e.restore()};l(t*.76,.018,.94,!0,2),l(t*.56,.027,.67,!1,4),l(t*.3,.012,.38,!1,7);let m=e.createLinearGradient(0,t*.45,0,t);m.addColorStop(0,"rgba(235,220,205,0)"),m.addColorStop(1,"rgba(233,192,157,.22)"),e.fillStyle=m,e.fillRect(0,0,n,t)}function mn(e,n,t,o){let i=e.createRadialGradient(n*.5,t*.54,0,n*.5,t*.54,n*.72);i.addColorStop(0,"#273b38"),i.addColorStop(.55,"#101d22"),i.addColorStop(1,"#05090e"),e.fillStyle=i,e.fillRect(0,0,n,t);let r=.78+Math.sin(o*.55)*.14,l=n*.5+Math.sin(o*.16)*n*.02,m=t*.48+Math.cos(o*.2)*t*.015;e.save(),e.translate(l,m),e.rotate(Math.sin(o*.18)*.04),e.globalCompositeOperation="screen",e.shadowColor="#ff7895",e.shadowBlur=Math.max(20,n/30);let c=14;for(let s=0;s<c;s++){let u=s/c*Math.PI*2+o*.025,f=Math.min(n,t)*(.19+s%2*.035)*r;e.save(),e.rotate(u),e.translate(f*.56,0),e.rotate(Math.sin(o*.7+s)*.035);let g=e.createLinearGradient(0,-f*.15,f,f*.16);g.addColorStop(0,"rgba(255,189,183,.82)"),g.addColorStop(.65,s%2?"rgba(227,73,120,.68)":"rgba(255,112,139,.72)"),g.addColorStop(1,"rgba(91,32,90,.12)"),e.beginPath(),e.ellipse(f*.38,0,f*.48,f*.15*r,0,0,Math.PI*2),e.fillStyle=g,e.fill(),e.restore()}e.globalCompositeOperation="source-over";let b=e.createRadialGradient(0,0,0,0,0,t*.09);b.addColorStop(0,"#fff4b8"),b.addColorStop(.35,"#ef9e57"),b.addColorStop(1,"#55203c"),ke(e,0,0,t*.075,t*.075,b),e.restore(),e.globalCompositeOperation="screen";for(let s=0;s<18;s++){let u=(s*137+o*(4+s%4))%(n+80)-40,f=t-(s*83+o*(10+s%5))%(t*.85);ke(e,u,f,1.2+s%3,1.2+s%3,\`rgba(255,196,137,\${.08+s%4*.035})\`)}e.globalCompositeOperation="source-over"}var hn={"living-koi":dn,"drifting-cloud":fn,"blooming-flower":mn};function yt(e,n,t,o,i){n.save(),n.clearRect(0,0,t,o),hn[e](n,t,o,i),n.restore()}function xt(e,n,t,o){let i=e.length/4,r=new Float32Array(i),l=new Float32Array(i),m=0,c=0,b=0;for(let s=0;s<i;s++){let u=s*4,f=(e[u]*.2126+e[u+1]*.7152+e[u+2]*.0722)/255;r[s]=f;let g=o?Math.abs(f-n[s]):0;l[s]=g,m+=f,c+=g,b+=s%t*f}return{luma:r,difference:l,brightness:m/i,motion:Math.min(1,c/i*12),centroidX:m>.001&&t>1?b/m/(t-1):.5}}function wt(e,n,t,o,i,r){if(e==="motion-cells")return t[o]*r*7;let l=Math.abs(n[o+1]-n[o-1])+Math.abs(n[o+i]-n[o-i]);return e==="edge-echo"?Math.max(t[o]*r*4.5,l*r*1.35):Math.max(n[o]*.72,l*r*1.8,t[o]*r*3)}var Tt={"motion-cells":.045,"edge-echo":.045,"tracked-grid":.11};function Et(e){return e.source.kind==="procedural"||(e.treatments??[]).some(n=>n.enabled)||(e.living??[]).some(n=>n.enabled)}var re=128,ce=72,pn={light:9,balanced:13,full:18};function $e(e){return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?{w:e.videoWidth,h:e.videoHeight}:typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement?{w:e.naturalWidth,h:e.naturalHeight}:{w:e.width,h:e.height}}function gn(e,n,t,o,i,r){let{w:l,h:m}=$e(n);if(!l||!m)return;let c=r.kind==="none"?0:r.amount,b=Math.max(t/l,o/m)*(1+c*2),s=l*b,u=m*b,f=r.kind==="drift",g=(t-s)/2+(f?Math.sin(i*r.speed)*t*c:0),y=(o-u)/2+(f?Math.cos(i*r.speed*.5)*o*c*.55:0);if(r.kind!=="flow"){e.drawImage(n,g,y,s,u);return}let w=t*c,a=Math.PI*2,d=Math.min(Math.max(Math.ceil(a*w/.75),48),640);for(let h=0;h<d;h++){let R=Math.sin(i*r.speed*2+h*(a/d))*w;e.drawImage(n,0,m/d*h,l,m/d+1,g+R,y+u/d*h,s,u/d+1)}}function St(e=960,n=540){let t=document.createElement("canvas"),o=document.createElement("canvas"),i=document.createElement("canvas");i.width=re,i.height=ce;let r=t.getContext("2d"),l=o.getContext("2d"),m=i.getContext("2d",{willReadFrequently:!0}),c=document.createElement("canvas"),b=c.getContext("2d"),s=r,u=0,f=0,g=(x,M)=>{x===u&&M===f||(u=t.width=o.width=c.width=x,f=t.height=o.height=c.height=M)};g(e,n);let y=null,w=null,a={kind:"none",amount:0,speed:1},d=new Float32Array(re*ce),h=!1,R=-1/0,F=[],T={brightness:0,motion:0,centroidX:.5};function D(x,M){let G=x.region,C=G.x*u,k=G.y*f,L=G.width*u,U=G.height*f;if(r.save(),r.beginPath(),x.mask&&x.mask.length>=3?(x.mask.forEach((P,O)=>O?r.lineTo(P.x*u,P.y*f):r.moveTo(P.x*u,P.y*f)),r.closePath()):r.rect(C,k,L,U),r.clip(),x.kind==="rain"){r.strokeStyle=x.color??"#a9c9e8",r.globalAlpha=.12+x.intensity*.3,r.lineWidth=Math.max(1,u/1200);let P=Math.round(18+x.intensity*75);for(let O=0;O<P;O++){let X=O*.61803398875%1,j=C+(X+M*x.speed*.035)%1*L,_=k+(O*.371+M*x.speed*.42)%1*U;r.beginPath(),r.moveTo(j,_),r.lineTo(j-L*.008,_+U*.055),r.stroke()}}else if(x.kind==="fire"){r.globalAlpha=.72+x.intensity*.2;for(let O=0;O<9;O++){let X=k+U/9*O,j=U/9+1,_=Math.sin(M*x.speed*7+O*1.7)*L*.025*x.intensity*(1-O/9);r.drawImage(o,C,X,L,j,C+_,X,L,j)}}else{let P=.8+Math.sin(M*x.speed*8)*.08+Math.sin(M*x.speed*13.7)*.04,O=C+L*.5,X=k+U*.65,j=r.createRadialGradient(O,X,0,O,X,Math.max(L,U)*1.5);j.addColorStop(0,x.color??"#ff9b38"),j.addColorStop(1,"rgba(255,130,30,0)"),r.restore(),r.save(),r.globalCompositeOperation="screen",r.globalAlpha=x.intensity*.16*P,r.fillStyle=j,r.fillRect(C-L,k-U,L*3,U*3)}r.restore()}function B(x,M,G,C,k){let L=u/960,U=x.cellSize*L,P=u/re,O=f/ce,X=k==="light"?2:k==="balanced"?1.35:1,j=Math.max(x.kind==="tracked-grid"?2:1,Math.round(U/P*X)),_=x.kind==="tracked-grid"?0:x.glow*7*L;b.clearRect(0,0,u,f);let q=b;q.save(),q.fillStyle=x.color;for(let de=1;de<ce-1;de+=j)for(let le=1;le<re-1;le+=j){let fe=(le*73856093^de*19349663)>>>0;if(fe%1e3/1e3>x.density)continue;let ie=de*re+le,ae=wt(x.kind,M,G,ie,re,x.response);if(ae<Tt[x.kind])continue;q.globalAlpha=Math.min(.78,ae)*(.3+x.glow*.7);let te=U*(.55+Math.min(1,ae)*.75),Q=le*P,ne=de*O;if(x.kind==="motion-cells")q.fillRect(Q-te/2,ne-te/2,te,Math.max(2,te*.35));else if(x.kind==="edge-echo")q.beginPath(),q.arc(Q,ne,Math.max(1.5,te*.24),0,Math.PI*2),q.fill();else{let ve=\`rgb(\${C[ie*4]} \${C[ie*4+1]} \${C[ie*4+2]})\`;q.strokeStyle=fe%7<5?ve:x.color,q.fillStyle=fe%11===0?x.color:ve,q.lineWidth=Math.max(1,te*.12);let K=Math.max(1.5,te*.3);fe%3===0?(q.beginPath(),q.moveTo(Q-K,ne),q.lineTo(Q+K,ne),q.moveTo(Q,ne-K),q.lineTo(Q,ne+K),q.stroke()):fe%3===1?q.strokeRect(Q-K,ne-K,K*2,K*2):q.fillRect(Q-K*.55,ne-K*.55,K*1.1,K*1.1)}}q.restore(),s.save(),s.globalCompositeOperation="lighter",_>.5&&(s.filter=\`blur(\${_.toFixed(1)}px)\`,s.drawImage(c,0,0),s.filter="none"),s.drawImage(c,0,0),s.restore()}return{canvas:t,setMedia(x){if(y=x,h=!1,F.length=0,x){let M=$e(x);M.w&&M.h&&g(960,Math.max(2,Math.round(960*M.h/M.w)))}else g(960,540)},setScene(x,M){w=x,a=M},update(x,M=!1){if(!w)return!1;let G=w.quality??"balanced";if(!M&&h&&x>=R&&x-R<1/pn[G])return!1;let C=Math.min(.25,Math.max(0,x-R));if(R=x,y&&w.source.kind!=="procedural"){let P=$e(y);if(!P.w||!P.h)return!1;Math.abs(u/f-P.w/P.h)>.01&&g(960,Math.max(2,Math.round(960*P.h/P.w)))}if(l.clearRect(0,0,u,f),w.source.kind==="procedural")yt(w.source.ref,l,u,f,x);else if(y)gn(l,y,u,f,x,a);else return!1;m.clearRect(0,0,re,ce),m.drawImage(o,0,0,re,ce);let k;try{k=m.getImageData(0,0,re,ce).data}catch{return r.clearRect(0,0,u,f),r.drawImage(o,0,0),!0}let L=xt(k,d,re,h);T.brightness+=(L.brightness-T.brightness)*.08,T.motion+=(L.motion-T.motion)*.12,T.centroidX+=(L.centroidX-T.centroidX)*.1;let U=(w.treatments??[]).filter(P=>P.enabled);r.clearRect(0,0,u,f),r.fillStyle="#000",r.fillRect(0,0,u,f),r.save(),r.globalAlpha=U.length?Math.max(...U.map(P=>P.sourceVisibility)):1,r.drawImage(o,0,0),r.restore();for(let P of w.living??[])P.enabled&&D(P,x);return(w.treatments??[]).forEach((P,O)=>{if(!P.enabled)return;let X=F[O]??=new Float32Array(re*ce),j=Math.exp(-C/Math.max(.05,P.trail));for(let _=0;_<X.length;_++)X[_]=Math.max(L.difference[_],X[_]*j);B(P,L.luma,X,k,G)}),d=L.luma,h=!0,!0},metrics:()=>({...T})}}var kt={light:15,balanced:30,full:60};function Rt(e){let n=He(e),t=St(),o=vt(),i=null,r=null,l=!1,m=null,c=0;function b(){if(!r){i&&m!=="media"&&(n.setSource(i),m="media");return}l=Et(r),t.setScene(r,pe(r)),l?(t.update(c,!0),m!=="stage"&&(n.setSource(t.canvas),m="stage")):i&&m!=="media"&&(n.setSource(i),m="media"),n.setStaged(l)}return{renderer:n,stage:t,sound:o,setMedia(s){i=s,t.setMedia(s),m==="media"&&(m=null),b()},setScene(s){let u=n.setScene(s);return u.ok?(r=n.scene(),b(),o.setScene(r.audio),{ok:!0,scene:r}):u},render(s){return c=s,l&&t.update(s),n.setAudio(o.levels()),n.render(s)},frames(){return{render:s=>this.render(s),readGrid:()=>n.readGrid(),palette:()=>n.palette(),scene:()=>n.scene()}},shape(){if(l||!i)return{width:t.canvas.width,height:t.canvas.height};let s=i;return{width:s.videoWidth||s.naturalWidth||s.width,height:s.videoHeight||s.naturalHeight||s.height}},dispose(){o.stop(),n.dispose()}}}function bn(e){return new Promise((n,t)=>{if(e.kind==="procedural"||e.kind==="generated"){n(null);return}if(e.kind==="image"){let i=new Image;i.onload=()=>n(i),i.onerror=()=>t(new Error("The scene's picture could not be read.")),i.src=e.dataUrl;return}let o=document.createElement("video");o.muted=!0,o.loop=!0,o.playsInline=!0,o.preload="auto",o.onloadeddata=()=>{o.play().catch(()=>{}),n(o)},o.onerror=()=>t(new Error("The scene's video could not be played by this browser.")),o.src=e.dataUrl})}function vn(e){return!!e.music||(e.scene.audio?.ambience.kind??"none")!=="none"}async function At(e,n,t={}){let o=document.createElement("canvas");o.style.width="100%",o.style.height="100%",e.replaceChildren(o);let i=r=>{let l=document.createElement("p");l.textContent=r,l.style.cssText="color:#f2a77c;font:16px system-ui;padding:24px;margin:0",e.replaceChildren(l)};try{let r=Rt(o);r.setMedia(await bn(n.source));let l=r.setScene(n.scene);if(!l.ok)throw new Error(\`This scene could not be opened: \${l.errors.join("; ")}\`);let m=()=>{let g=e.getBoundingClientRect(),y=Math.min(2,window.devicePixelRatio||1);r.renderer.resize(g.width*y,g.height*y)},c=new ResizeObserver(m);if(c.observe(e),m(),t.sound!==!1&&vn(n)){n.music&&r.sound.setMusic(n.music.dataUrl);let g=document.createElement("button");g.textContent="Start sound",g.style.cssText="position:absolute;left:16px;bottom:16px;padding:8px 14px;border-radius:999px;border:1px solid rgba(255,255,255,.3);background:rgba(0,0,0,.55);color:#fff;font:13px system-ui;cursor:pointer",g.onclick=()=>{if(r.sound.started()){r.sound.setMuted(g.textContent==="Mute"),g.textContent=g.textContent==="Mute"?"Unmute":"Mute";return}r.sound.start().then(()=>{g.textContent="Mute"})},getComputedStyle(e).position==="static"&&(e.style.position="relative"),e.append(g)}let b=!0,s=-1/0,u=1e3/kt[n.scene.quality??"full"]-2,f=g=>{b&&(g-s>=u&&(s=g,r.render(g/1e3)),requestAnimationFrame(f))};return requestAnimationFrame(f),{stop(){b=!1,c.disconnect(),r.dispose()}}}catch(r){return i(r instanceof Error?r.message:String(r)),{stop(){}}}}window.VibePlayer={start:At};})();
`,wr=["text mosaic","neon edges"];function Ne(e,n,t,o,a,r={}){return{id:e,label:n,help:t,apply:i=>{const s={...structuredClone(i),dither:{...i.dither,...o},palette:structuredClone(a)};r.tone&&(s.tone={...r.tone}),r.effect&&!s.effects.some(l=>l.name===r.effect)&&s.effects.push(structuredClone(Ge.find(l=>l.name===r.effect)));for(const l of s.effects)wr.includes(l.name)&&(l.enabled=l.name===r.effect);return s}}}const xr=Ge.find(e=>e.name==="text mosaic").params[0].value,Fe=[Ne("bayer-1bit","1-bit Bayer","Black and white in a crisp ordered pattern.",{mode:"bayer4",grid:320},{kind:"preset",name:"mono"}),Ne("blue-mono","Blue noise","Black and white grain with no visible pattern.",{mode:"blue-noise",grid:480},{kind:"preset",name:"mono"}),Ne("newsprint","Newsprint dots","Ink dots on paper, like a newspaper photo.",{mode:"halftone",grid:640,cell:6,angle:45},{kind:"preset",name:"ink-paper"}),Ne("atkinson","Atkinson","The soft organic dither of early desktop computers.",{mode:"atkinson",grid:320},{kind:"preset",name:"mono"}),Ne("dusk","Dusk, 8 colours","Purple to gold in eight colours.",{mode:"bayer8",grid:320},{kind:"preset",name:"dusk8"}),Ne("moss","Moss handheld","Four greens, like an old handheld console.",{mode:"bayer4",grid:240},{kind:"preset",name:"moss4"}),Ne("auto","Own colours","Eight colours picked from the picture itself.",{mode:"blue-noise",grid:400},{kind:"auto",count:8}),Ne("cinematic","Cinematic image","Fine grain and sixteen of the picture's own colours. Best general starting point.",{mode:"blue-noise",grid:720,strength:.85},{kind:"auto",count:16}),Ne("neon","Neon glow","Bright luminous edges on a dark background.",{mode:"bayer8",grid:480},{kind:"custom",colors:["#05030f","#2b0a57","#ff2bd6","#19e3ff","#f7ff8a"]},{effect:"neon edges"}),Ne("print-colour","Printed dots","A graphic print made from visible ink-like dots, in colour.",{mode:"halftone",grid:720,cell:7,angle:30},{kind:"auto",count:6}),Ne("text","Text mosaic","The picture rebuilt from characters.",{mode:"none",grid:xr*12},{kind:"custom",colors:["#020403","#2bff88"]},{effect:"text mosaic",tone:{brightness:.35,contrast:.15}})],kr={name:"Koi pond",params:[{label:"Fish",min:1,max:7,value:5},{label:"Swim speed",min:.2,max:2,value:1},{label:"Lily pads",min:0,max:5,value:4},{label:"Light on the water",min:0,max:1,value:.6}],glsl:`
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
`.trim()},Er={name:"Night garden",params:[{label:"Flowers",min:1,max:5,value:4},{label:"Size",min:.6,max:1.4,value:1},{label:"Bloom speed",min:.2,max:3,value:1},{label:"Pollen",min:0,max:1,value:.6}],glsl:`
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
`.trim()},Tr={name:"Deep drift",params:[{label:"Jellyfish",min:1,max:7,value:6},{label:"Pace",min:.2,max:2,value:1},{label:"Glow",min:0,max:1,value:.7},{label:"Light from above",min:0,max:1,value:.6}],glsl:`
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
`.trim()},Sr={name:"Rain over the city",params:[{label:"Rain",min:0,max:1,value:.7},{label:"Rain speed",min:.3,max:2,value:1},{label:"Lit windows",min:0,max:1,value:.55},{label:"Haze",min:0,max:1,value:.5}],glsl:`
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
`.trim()},Ar={name:"Aurora lake",params:[{label:"Brightness",min:.2,max:1.5,value:1},{label:"Drift",min:.2,max:3,value:1},{label:"Stars",min:0,max:1,value:.7},{label:"Ripples",min:0,max:1,value:.5}],glsl:`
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
`.trim()},Mr={name:"Campfire",params:[{label:"Fire size",min:.6,max:1.5,value:1},{label:"Flicker",min:.3,max:2,value:1},{label:"Sparks",min:0,max:14,value:10},{label:"Stars",min:0,max:1,value:.7}],glsl:`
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
`.trim()},Rr={name:"Sunset swell",params:[{label:"Swell",min:.2,max:2,value:1},{label:"Birds",min:0,max:5,value:4},{label:"Cloud",min:0,max:1,value:.6},{label:"Sun size",min:.6,max:1.4,value:1}],glsl:`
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
`.trim()},Pr={name:"Lantern river",params:[{label:"Lanterns",min:1,max:14,value:11},{label:"Rise",min:.2,max:2.5,value:1},{label:"Glow",min:0,max:1,value:.7},{label:"Stars",min:0,max:1,value:.6}],glsl:`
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
`.trim()},wo=(e,n)=>Fe.find(t=>t.id===e).apply(n),Wt=(e,n=1)=>({...structuredClone(Ge.find(t=>t.name===e)),enabled:!0,intensity:n}),Xt=(e,n,t={})=>({kind:e,enabled:!0,cellSize:12,trail:.8,glow:.75,density:.72,response:1.1,color:n,sourceVisibility:.82,...t}),Ee=e=>({ambience:{kind:e,gain:.4},music:{gain:.65},master:{gain:.8}});function je(e,n,t,o,a,r){const i=wo(a,Ve(o));return r(i),{id:e,name:n,description:t,source:o.kind==="image"?"sample":"procedural",scene:i}}const Gn={kind:"procedural",ref:"living-koi"},On={kind:"procedural",ref:"drifting-cloud"},qn={kind:"procedural",ref:"blooming-flower"};function ze(e,n,t,o,a=()=>{}){const r=wo(o,{...Ve({kind:"generated",ref:e}),generator:{glsl:t.glsl,params:structuredClone(t.params)}});return a(r),{id:e,name:t.name,description:n,source:"procedural",scene:r}}const jn={kind:"image",ref:"sample.jpg"};var _n;const zn=(_n=Ge.find(e=>/ember/.test(e.name)))==null?void 0:_n.name;var Kn;const Hn=(Kn=Ge.find(e=>/caustic/.test(e.name)))==null?void 0:Kn.name,Cr=[ze("koi-pond","Koi seen from above, bending as they swim under lily pads. Drawn live by code.",kr,"cinematic",e=>{e.audio=Ee("water")}),ze("night-garden","Flowers that open ring by ring, rest, and fold again.",Er,"cinematic",e=>{e.audio=Ee("room")}),ze("deep-drift","Jellyfish pulsing upward through deep water, trailing their tentacles.",Tr,"cinematic",e=>{e.audio=Ee("water")}),ze("rain-city","A city at night in the rain, mirrored in the wet street.",Sr,"cinematic",e=>{e.audio=Ee("rain")}),ze("aurora-lake","Northern lights over mountains and a still lake.",Ar,"cinematic",e=>{e.audio=Ee("wind")}),ze("campfire","A campfire under the stars, with sparks and the sound of the fire.",Mr,"cinematic",e=>{e.audio=Ee("fire")}),ze("sunset-swell","A striped sun setting over the sea in eight dusk colours.",Rr,"dusk",e=>{e.audio=Ee("water")}),ze("lantern-river","Paper lanterns rising over a river at night.",Pr,"cinematic",e=>{e.audio=Ee("wind")}),je("koi-dusk","Koi pond at dusk","Two koi circling in eight dusk colours, with water sound.",Gn,"dusk",e=>{e.audio=Ee("water"),e.feel={...Kt,glow:.5},Hn&&e.effects.push(Wt(Hn,.5))}),je("cloud-terminal","Cloud terminal","Drifting clouds rebuilt from green characters, with wind.",On,"text",e=>{e.audio=Ee("wind")}),je("bloom-press","Bloom press","A flower opening in newsprint dots on paper.",qn,"newsprint",e=>{e.dither.animate=.15,e.audio=Ee("room")}),je("signal-koi","Signal koi","Koi traced in neon, leaving cells of light where they move.",Gn,"neon",e=>{e.treatments=[Xt("motion-cells","#19e3ff",{trail:1.4,cellSize:14})],e.effects.push({...Wt("sound pulse",.8)}),e.audio=Ee("water")}),je("tracked-garden","Tracked garden","A field of pluses and squares that follows the flower.",qn,"auto",e=>{e.treatments=[Xt("tracked-grid","#ffd36b",{cellSize:10,density:.85,sourceVisibility:.35})],e.dither.grid=560}),je("echo-sky","Echo sky","Cloud edges echoed in moss green, like an old handheld.",On,"moss",e=>{e.treatments=[Xt("edge-echo","#c8ffb0",{trail:1.8,response:1.6,sourceVisibility:.6})],e.dither.grid=320,e.audio=Ee("wind")}),je("night-fish","Night fish in the rain","The sample photo in 1-bit Atkinson, with rain falling across it.",jn,"atkinson",e=>{e.tone={brightness:.6,contrast:.2},e.living=[{kind:"rain",enabled:!0,region:{x:0,y:0,width:1,height:1},intensity:.7,speed:1.2,color:"#ffffff"}],e.audio=Ee("rain")}),je("ember-fish","Ember fish","The sample photo in four ember colours, flowing, by a fire.",jn,"cinematic",e=>{e.palette={kind:"preset",name:"ember4"},e.dither={...e.dither,mode:"bayer8",grid:360,strength:1},e.tone={brightness:.3,contrast:.1},e.motion={kind:"flow",amount:.03,speed:1.2},zn&&e.effects.push(Wt(zn,.7)),e.audio=Ee("fire")})],Lr=["Living scenes","Clips","Pictures"];function Ir(e){return e.source.kind==="procedural"||e.source.kind==="generated"?"Living scenes":e.source.kind==="video"?"Clips":"Pictures"}function Dr(e){var o;const n=e.scene,t=[e.source.kind==="generated"?"generated scene":e.source.kind==="procedural"?"living scene":e.source.kind==="video"?"clip":"picture",n.dither.mode];return(n.treatments??[]).some(a=>a.enabled)&&t.push("treatment"),(n.living??[]).some(a=>a.enabled)&&t.push("living"),n.effects.some(a=>a.enabled)&&t.push("effects"),(((o=n.audio)==null?void 0:o.ambience.kind)??"none")!=="none"&&t.push("sound"),e.music&&t.push("music"),t}function Nr(e,n){const t=(n.query??"").trim().toLowerCase();return e.filter(o=>(n.folder===void 0||o.folder===n.folder)&&(!t||o.name.toLowerCase().includes(t)||o.tags.some(a=>a.toLowerCase().includes(t)))).sort((o,a)=>a.updatedAt-o.updatedAt)}function xo(e,n){if(!n.includes(e))return e;for(let t=2;;t++)if(!n.includes(`${e} ${t}`))return`${e} ${t}`}function ko(){return`p_${Date.now().toString(36)}_${Math.random().toString(36).slice(2,8)}`}const Fr="vibe-curator",Vt="projects";function Rt(e){return new Promise((n,t)=>{const o=indexedDB.open(Fr,1);o.onupgradeneeded=()=>o.result.createObjectStore(Vt,{keyPath:"id"}),o.onsuccess=()=>n(o.result.transaction(Vt,e).objectStore(Vt)),o.onerror=()=>t(new Error("This browser would not open its storage, so projects cannot be saved here."))})}function Pt(e){return new Promise((n,t)=>{e.onsuccess=()=>n(e.result),e.onerror=()=>{var o;return t(new Error(((o=e.error)==null?void 0:o.name)==="QuotaExceededError"?"This browser is out of room for projects. Delete some, or save scene files instead.":"The project could not be saved."))}})}const Ke={async all(){return Pt((await Rt("readonly")).getAll())},async get(e){return Pt((await Rt("readonly")).get(e))},async put(e){await Pt((await Rt("readwrite")).put(e))},async remove(e){await Pt((await Rt("readwrite")).delete(e))}};function $r(e,n){let t="gallery",o="",a,r=[],i="";const s=new Map,l=(g,E,k,f)=>{const v=b("img",{alt:"",class:"card-thumb"});return typeof g=="string"?v.src=g:g.then(x=>{v.src=x}).catch(()=>{}),b("article",{class:"card"},[v,b("h3",{textContent:E}),...k,b("div",{class:"card-actions"},f)])};function d(g){const E=n(),k=b("div",{class:"card-extra"}),f=(x,G,X)=>{const M=b("input",{type:"text",value:G});M.setAttribute("aria-label",x);const j=async()=>{await X(M.value.trim()),await y()};M.addEventListener("keydown",W=>{W.key==="Enter"&&j(),W.key==="Escape"&&k.replaceChildren()}),k.replaceChildren(b("span",{class:"sub",textContent:x}),M,B("OK",()=>void j()),B("Cancel",()=>k.replaceChildren())),M.focus()},v=x=>Ke.put({...x,updatedAt:Date.now()});return l(g.thumb,g.name,[b("p",{class:"tags",textContent:[g.folder?`in ${g.folder}`:"",...g.tags].filter(Boolean).join(" · ")}),k],[B("Open",()=>E.openProject(g,!1),"primary"),B("Play",()=>E.openProject(g,!0)),B("Rename",()=>f("New name",g.name,async x=>{x&&await v({...g,name:x})})),B("Folder",()=>f("Folder name (empty for none)",g.folder??"",async x=>{await v({...g,folder:x||void 0})})),B("Copy",async()=>{await Ke.put({...structuredClone(g),id:ko(),name:xo(g.name,r.map(x=>x.name)),createdAt:Date.now(),updatedAt:Date.now()}),await y()}),B("Scene file",()=>uo(new Blob([JSON.stringify(g.bundle)],{type:"application/json"}),`${g.name}.vibe.json`)),B("Delete",()=>{k.replaceChildren(b("span",{class:"sub",textContent:`Delete "${g.name}" from this browser? This cannot be undone.`}),B("Delete it",async()=>{await Ke.remove(g.id),await y()}),B("Keep",()=>k.replaceChildren()))})])}function u(g){const E=n(),k=s.get(g.id)??E.galleryThumb(g).then(f=>(s.set(g.id,f),f));return l(k,g.name,[b("p",{class:"sub",textContent:g.description})],[B("Open and remix",()=>E.openGallery(g,!1),"primary"),B("Play",()=>E.openGallery(g,!0))])}function h(){const g=n(),E=b("div",{class:"tabs"},[B("Gallery",()=>{t="gallery",h()},t==="gallery"?"tab active":"tab"),B(`Your projects${r.length?` (${r.length})`:""}`,()=>{t="projects",h()},t==="projects"?"tab active":"tab")]),k=b("div",{class:"start"},[b("span",{class:"sub",textContent:"Start from"}),B("A file",()=>g.chooseFile(),"primary"),B("The sample photo",()=>g.useSample()),B("Koi",()=>g.useBuiltin("living-koi")),B("Clouds",()=>g.useBuiltin("drifting-cloud")),B("Flower",()=>g.useBuiltin("blooming-flower")),B("Describe a living scene…",()=>g.describeScene()),B("Describe a picture…",()=>g.describePicture()),...g.backToEditor?[B("Back to the editor",g.backToEditor)]:[]]),f=b("div",{class:"home-body"});if(t==="gallery")f.append(b("p",{class:"sub",textContent:"Finished scenes. Open one to change anything about it; it becomes yours only when you save."}),b("div",{class:"cards"},Cr.map(u)));else{const v=[...new Set(r.map(j=>j.folder).filter(j=>!!j))].sort(),x=b("input",{type:"search",placeholder:"Search by name or tag",value:o});x.setAttribute("aria-label","Search projects"),x.addEventListener("input",()=>{o=x.value,M()});const G=b("select",{},[b("option",{value:"",textContent:"All folders",selected:a===void 0}),...v.map(j=>b("option",{value:j,textContent:j,selected:j===a}))]);G.setAttribute("aria-label","Folder"),G.addEventListener("change",()=>{a=G.value||void 0,M()});const X=b("div",{}),M=()=>{const j=Nr(r,{query:o,folder:a});if(i){X.replaceChildren(b("p",{class:"notice",textContent:i}));return}if(!r.length){X.replaceChildren(b("p",{class:"sub",textContent:"Nothing saved yet. Open a gallery scene or start from a file, then press Save in the editor. Projects stay in this browser on this device."}));return}if(!j.length){X.replaceChildren(b("p",{class:"sub",textContent:"No project matches that search."}));return}X.replaceChildren(...Lr.flatMap(W=>{const w=j.filter(T=>Ir(T.bundle)===W);return w.length?[b("h2",{textContent:W}),b("div",{class:"cards"},w.map(d))]:[]}))};M(),f.append(b("div",{class:"filters"},[x,G]),X)}e.replaceChildren(b("header",{class:"home-head"},[b("h1",{textContent:"Vibe Curator"}),b("p",{class:"sub",textContent:"Turn any picture or clip into a living, dithered scene. Everything runs and stays on this device."})]),k,E,f)}async function y(){try{r=await Ke.all(),i=""}catch(g){r=[],i=g instanceof Error?g.message:String(g)}h()}return{refresh:y,show(g){g&&(t=g),h()}}}function Ur(e){return["Write one visual effect for the Vibe Curator scene below.","",ln,"","Current scene:",JSON.stringify(e,null,2),"","Reply with the effect function, a kebab-case name, one line of notes, and up to four labelled params (label, min, max, value)."].join(`
`)}const Br="That file type is not supported. Use an image, a video, a music file, or a .vibe.json scene file.";function Gr(e,n=""){return e.startsWith("image/")?"image":e.startsWith("video/")?"video":e.startsWith("audio/")?"audio":e==="application/json"||n.toLowerCase().endsWith(".json")?"scene":"unsupported"}function Wn(e){return e.split(/[\s,]+/).filter(Boolean)}function Or(e){const n=e.trim().replace(/^```[a-z]*\s*\n?/i,"").replace(/\n?```\s*$/,"").trim();if(!n)throw new Error("Paste an effect first.");if(n.startsWith("{")){let t;try{t=JSON.parse(n)}catch{throw new Error("That looks like JSON but could not be read. Paste the whole reply, or just the shader code.")}if(typeof t.glsl!="string")throw new Error('The pasted JSON has no "glsl" field.');return{name:typeof t.name=="string"?t.name:"pasted-effect",glsl:t.glsl,params:Array.isArray(t.params)?t.params:[],intensity:typeof t.intensity=="number"?t.intensity:1,enabled:!0}}return{name:"pasted-effect",glsl:n,params:[],intensity:1,enabled:!0}}function qr(e,n,t,o){if(!t||!o)return{width:e,height:n};const a=Math.min(e/t,n/o);return{width:Math.round(t*a),height:Math.round(o*a)}}function jr(){let e=0,n=null;return{begin(){return++e},accept(t,o){return t!==e?(o.release(),!1):(n==null||n.release(),n=o,!0)},isLatest(t){return t===e},current(){return n}}}function zr(e){return new Promise((n,t)=>{const o=new Image;o.onload=()=>o.naturalWidth?n(o):t(new Error("That image has no size of its own, so it cannot be shown.")),o.onerror=()=>t(new Error("That image could not be read.")),o.src=e})}function Hr(e){return new Promise((n,t)=>{const o=document.createElement("video");o.muted=!0,o.loop=!0,o.playsInline=!0,o.preload="auto";const a=setTimeout(()=>t(new Error("That video took too long to start.")),15e3);o.onloadeddata=()=>{if(clearTimeout(a),!o.videoWidth){t(new Error("That file has no picture track."));return}o.play().catch(()=>{}),n(o)},o.onerror=()=>{clearTimeout(a),t(new Error("That video could not be played by this browser."))},o.src=e})}async function Xn(e,n){const t=URL.createObjectURL(e);try{if(n==="image")return{kind:n,element:await zr(t),blob:e,release:()=>URL.revokeObjectURL(t)};const o=await Hr(t);return{kind:n,element:o,blob:e,release:()=>{o.pause(),o.removeAttribute("src"),o.load(),URL.revokeObjectURL(t)}}}catch(o){throw URL.revokeObjectURL(t),o}}function ht(e){return new Promise((n,t)=>{const o=new FileReader;o.onload=()=>n(o.result),o.onerror=()=>t(new Error("The file could not be read.")),o.readAsDataURL(e)})}async function Vn(e){return(await fetch(e)).blob()}const He=document.getElementById("app");async function Wr(){try{const e=await Sa(),n=e.every(o=>o.ok);window.__selftest=e,document.title=n?"selftest: pass":"selftest: fail";const t=b("table",{class:"selftest"});for(const o of e){const a=t.insertRow();a.insertCell().textContent=o.ok?"ok":"FAIL",a.insertCell().textContent=o.name,a.insertCell().textContent=o.detail}He.replaceChildren(t)}catch(e){document.title="selftest: fail",He.textContent=e instanceof Error?e.message:String(e)}}const Xr=[{value:"bayer2",label:"Bayer 2×2"},{value:"bayer4",label:"Bayer 4×4"},{value:"bayer8",label:"Bayer 8×8"},{value:"blue-noise",label:"Blue noise"},{value:"halftone",label:"Halftone dots"},{value:"floyd-steinberg",label:"Floyd-Steinberg"},{value:"atkinson",label:"Atkinson"},{value:"none",label:"No pattern"}],Vr={mono:"Black and white","ink-paper":"Ink on paper",greys4:"Four greys",moss4:"Moss, 4 colours",ember4:"Ember, 4 colours",dusk8:"Dusk, 8 colours"},_r={mood:["Mood","cool","warm"],motion:["Motion","still","alive"],depth:["Depth","flat","deep"],glow:["Glow","dim","radiant"],atmosphere:["Atmosphere","clear","hazy"],intensity:["Intensity","subtle","bold"]},Ct={"motion-cells":["Motion cells","Cells of light appear where the picture moves, then fade."],"edge-echo":["Edge echo","A glowing trace follows edges and anything that changes."],"tracked-grid":["Tracked grid","Pluses, squares and pixels follow the subject and its movement."]},Lt={rain:["Rain","Falling streaks inside the area you choose."],fire:["Flame sway","Makes the picture's own flame or candle flicker sideways."],"light-flicker":["Light flicker","A warm pulsing glow around a lamp or fire."]},Kr={none:"None",rain:"Rain",wind:"Wind",fire:"Fire",room:"Quiet room",water:"Water"},Yr={"living-koi":"Koi pond","drifting-cloud":"Drifting clouds","blooming-flower":"Blooming flower"};function mt(e){const n=structuredClone(e);for(const t of Ge){if(n.effects.length>=16)break;n.effects.some(o=>o.name===t.name)||n.effects.push(structuredClone(t))}return n}function Qr(e,n,t=!1,o=""){const a=b("details",{open:t});return a.dataset.section=e,a.append(b("summary",{},[e,...o?[b("span",{class:"fold-note",textContent:o})]:[]]),...n),a}function Jr(){const e=b("canvas"),n=b("main",{class:"stage"},[e]),t=b("aside",{class:"panel"}),o=b("div",{class:"home"}),a=b("div",{class:"play-chrome"}),r=b("div",{class:"errors"});r.setAttribute("role","status"),He.replaceChildren(t,n,o),n.append(a);let i;try{i=Mn(e)}catch(c){He.replaceChildren(b("p",{class:"fatal",textContent:c instanceof Error?c.message:String(c)}));return}let s=mt(Ve({kind:"image",ref:""})),l="#0d0b1e, #5a2d82, #f26a5b, #fde9b8",d=!1,u=[],h=Fe[0].id,y="mono",g="home",E=null,k=null,f="Untitled scene",v=!1,x=null;const G=new Set(["This scene","Look","Feel"]),X=b("p",{class:"agent-status"}),M=b("div",{class:"meter"},Array.from({length:8},()=>b("span")));M.setAttribute("aria-hidden","true");const j=c=>c.kind==="preset"?c.name:c.kind,W=jr();let w=null;const T=()=>w??(w=fetch("./sample.jpg").then(c=>c.blob()));function L(c){const p=i.setScene(c);return p.ok?(s=c,v=!0,r.replaceChildren(),!0):(u=p.errors,r.replaceChildren(...p.errors.map(D=>b("p",{textContent:D}))),!1)}function S(c,p=!1){const D=structuredClone(s);c(D),L(D),p&&R()}function A(c,p){const D=c.textContent;c.textContent=p,setTimeout(()=>{c.textContent=D},1400)}async function N(c,p){try{await navigator.clipboard.writeText(p),A(c,"Copied")}catch{A(c,"Copy was blocked")}}const z=c=>r.replaceChildren(b("p",{textContent:c})),I=(c,p=2)=>c.toFixed(p),$=(c,p,D,q=0,Y=1,ee=.01)=>De(c,{min:q,max:Y,step:ee,value:p,format:ue=>I(ue,ee>=1?0:2)},ue=>S(ge=>D(ge,ue)));function R(){const c=s.dither,p=s.motion,D=b("div",{class:"looks"},Fe.map(m=>{const F=B(m.label,()=>{h=m.id,L(m.apply(s))&&(y=j(s.palette)),R()},m.id===h?"look active":"look");return F.title=m.help,F})),q=s.feel,Y=q?[...Qn.map(m=>{const[F,Z,te]=_r[m],_=$(F,q[m],(ae,Pe)=>{ae.feel={...ae.feel??Kt,[m]:Pe}});return _.append(b("span",{class:"ends"},[b("span",{textContent:Z}),b("span",{textContent:te})])),_}),B("Switch feel off",()=>S(m=>{delete m.feel},!0))]:[b("p",{class:"sub",textContent:"Six controls named for a feeling: warmer, deeper, hazier, more alive."}),B("Use feel controls",()=>S(m=>{m.feel={...Kt}},!0))],ee=s.tone??{brightness:0,contrast:0},ue=[$("Brightness",ee.brightness,(m,F)=>{m.tone={...m.tone??ee,brightness:F}},-1,1),$("Contrast",ee.contrast,(m,F)=>{m.tone={...m.tone??ee,contrast:F}},-1,1)],ge=[Xe("Pattern",Xr,c.mode,m=>S(F=>{F.dither.mode=m},!0)),De("Pixel size",{min:64,max:1024,step:1,value:c.grid,format:m=>`${m} wide`},m=>S(F=>{F.dither.grid=m})),$("Strength",c.strength,(m,F)=>{m.dither.strength=F}),$("Grain motion",c.animate,(m,F)=>{m.dither.animate=F})];c.mode==="halftone"&&ge.push(De("Dot size",{min:2,max:32,step:.5,value:c.cell,format:m=>m.toFixed(1)},m=>S(F=>{F.dither.cell=m})),De("Dot angle",{min:0,max:180,step:1,value:c.angle,format:m=>`${m}°`},m=>S(F=>{F.dither.angle=m})));const xe=[Xe("Colours",[...Object.keys(pt).map(m=>({value:m,label:Vr[m]??m})),{value:"auto",label:"Own colours, from the picture"},{value:"custom",label:"Custom"}],y,m=>{y=m,S(F=>{m==="auto"?F.palette={kind:"auto",count:8}:m==="custom"?F.palette={kind:"custom",colors:Wn(l)}:F.palette={kind:"preset",name:m}},!0)})];if(s.palette.kind==="auto"&&xe.push(De("How many",{min:2,max:16,step:1,value:s.palette.count},m=>S(F=>{F.palette={kind:"auto",count:m}}))),y==="custom"){s.palette.kind==="custom"&&(l=s.palette.colors.join(", "));const m=b("input",{type:"text",value:l,spellcheck:!1});m.setAttribute("aria-label","Custom colours, as #rrggbb separated by commas"),m.addEventListener("input",()=>{l=m.value,S(F=>{F.palette={kind:"custom",colors:Wn(l)}})}),xe.push(b("label",{class:"field"},[b("span",{class:"field-head"},["2 to 16 colours, like #1a2b3c"]),m]))}const Je=s.source.kind==="procedural"||s.source.kind==="generated",Ze=Je?[b("p",{class:"sub",textContent:"This scene moves by itself."})]:[Xe("Movement",[{value:"none",label:"Still"},{value:"drift",label:"Drift"},{value:"flow",label:"Flow"}],p.kind,m=>S(F=>{F.motion.kind=m},!0))];p.kind!=="none"&&!Je&&Ze.push(De("Amount",{min:0,max:.2,step:.005,value:p.amount,format:m=>m.toFixed(3)},m=>S(F=>{F.motion.amount=m})),$("Speed",p.speed,(m,F)=>{m.motion.speed=F},0,4,.05));const Be=(m,F,Z)=>{const te=b("input",{type:"color",value:F});return te.addEventListener("input",()=>S(_=>Z(_,te.value))),b("label",{class:"field row"},[b("span",{class:"field-head"},[m]),te])},et=(m,F,Z)=>{const te=b("input",{type:"checkbox",checked:F});return te.addEventListener("change",()=>S(_=>Z(_,te.checked),!0)),b("label",{class:"check"},[te,m])},wt=s.treatments??[],dn=wt.flatMap((m,F)=>{const Z=_=>_.treatments[F],te=[et(Ct[m.kind][0],m.enabled,(_,ae)=>{Z(_).enabled=ae})];return m.enabled&&te.push(b("div",{class:"nested"},[$("Cell size",m.cellSize,(_,ae)=>{Z(_).cellSize=ae},4,48,1),$("Trail",m.trail,(_,ae)=>{Z(_).trail=ae},.05,4),$("Density",m.density,(_,ae)=>{Z(_).density=ae}),$("Response",m.response,(_,ae)=>{Z(_).response=ae},0,3),$("Glow",m.glow,(_,ae)=>{Z(_).glow=ae}),$("Picture underneath",m.sourceVisibility,(_,ae)=>{Z(_).sourceVisibility=ae}),Be("Tint",m.color,(_,ae)=>{Z(_).color=ae}),B("Remove",()=>S(_=>{_.treatments.splice(F,1)},!0))])),te});wt.length<4&&dn.push(b("div",{class:"adders"},_t.map(m=>{const F=B(`+ ${Ct[m][0]}`,()=>S(Z=>{(Z.treatments??(Z.treatments=[])).push({kind:m,enabled:!0,cellSize:12,trail:.8,glow:.75,density:.72,response:1.1,color:"#ffd36b",sourceVisibility:.82})},!0));return F.title=Ct[m][1],F})));const xt=s.living??[],fn=xt.flatMap((m,F)=>{const Z=_=>_.living[F],te=[et(Lt[m.kind][0],m.enabled,(_,ae)=>{Z(_).enabled=ae})];if(m.enabled){const _=B(x===F?"Now drag on the picture…":"Draw its area on the picture",()=>{x=x===F?null:F,R()});te.push(b("div",{class:"nested"},[_,$("Strength",m.intensity,(ae,Pe)=>{Z(ae).intensity=Pe}),$("Speed",m.speed,(ae,Pe)=>{Z(ae).speed=Pe},0,4,.05),Be("Colour",m.color??(m.kind==="rain"?"#a9c9e8":"#ff9b38"),(ae,Pe)=>{Z(ae).color=Pe}),B("Remove",()=>S(ae=>{ae.living.splice(F,1)},!0))]))}return te});xt.length<8&&fn.push(b("div",{class:"adders"},vt.map(m=>{const F=B(`+ ${Lt[m][0]}`,()=>{var Z;S(te=>{(te.living??(te.living=[])).push({kind:m,enabled:!0,region:m==="rain"?{x:0,y:0,width:1,height:1}:{x:.4,y:.4,width:.2,height:.3},intensity:.6,speed:1})}),x=m==="rain"?null:(((Z=s.living)==null?void 0:Z.length)??1)-1,R()});return F.title=Lt[m][1],F})));const ct=s.audio??We,kt=(m,F=!1)=>S(Z=>{Z.audio=structuredClone(Z.audio??We),m(Z.audio)},F),Eo=B(i.sound.started()?"Stop sound":"Start sound",async()=>{i.sound.started()?(i.sound.stop(),E&&i.sound.setMusic(E.url),i.sound.setScene(s.audio)):await i.sound.start(),R()},i.sound.started()?"":"primary"),Et=b("input",{type:"file",accept:"audio/*",hidden:!0});Et.addEventListener("change",()=>{var F;const m=(F=Et.files)==null?void 0:F[0];m&&K.setMusic(m,m.name).then(R)});const To=[b("p",{class:"sub",textContent:"Sound never starts by itself. Effects can react to it once it is on."}),b("div",{class:"row"},[Eo,M]),Xe("Ambience",bt.map(m=>({value:m,label:Kr[m]})),ct.ambience.kind,m=>kt(F=>{F.ambience.kind=m},!0)),De("Ambience volume",{min:0,max:1,step:.01,value:ct.ambience.gain,format:I},m=>kt(F=>{F.ambience.gain=m})),E?b("div",{class:"row"},[b("span",{class:"sub",textContent:`Music: ${E.name}`}),B("Remove",()=>void K.setMusic(null).then(R))]):B("Add a music file",()=>Et.click()),Et,De("Music volume",{min:0,max:1,step:.01,value:ct.music.gain,format:I},m=>kt(F=>{F.music.gain=m})),De("Master volume",{min:0,max:1,step:.01,value:ct.master.gain,format:I},m=>kt(F=>{F.master.gain=m}))],So=s.effects.flatMap((m,F)=>{const Z=[et(m.name.replace(/-/g," "),m.enabled,(te,_)=>{te.effects[F].enabled=_})];return m.enabled&&Z.push(b("div",{class:"nested"},[$("Intensity",m.intensity,(te,_)=>{te.effects[F].intensity=_}),...m.params.map((te,_)=>De(te.label,{min:te.min,max:te.max,step:(te.max-te.min)/200,value:te.value,format:I},ae=>S(Pe=>{Pe.effects[F].params[_].value=ae})))])),Z}),Ot=b("textarea",{rows:3,spellcheck:!1,placeholder:"Paste the effect your agent wrote"});Ot.setAttribute("aria-label","Effect from your agent");const Ao=B("Add this effect",()=>{try{K.addEffect(Or(Ot.value)).ok&&R()}catch(m){z(m instanceof Error?m.message:String(m))}}),hn=B("Copy prompt for your agent",()=>N(hn,Ur(s))),ut=(m,F,Z,te="Working…")=>{const _=B(m,async()=>{_.disabled=!0;const ae=_.textContent;_.textContent=te;try{uo(await K.exportAs(F),Z)}catch(Pe){z(Pe instanceof Error?Pe.message:String(Pe))}finally{_.textContent=ae,_.disabled=!d}});return _.disabled=!d,_},dt=f.replace(/[^\w\- ]+/g,"").trim()||"vibe-curator",mn=B("Copy scene",()=>N(mn,JSON.stringify(s,null,2))),Tt=b("input",{type:"text",value:f,class:"name"});Tt.setAttribute("aria-label","Scene name"),Tt.addEventListener("input",()=>{f=Tt.value,v=!0});const qt=B(k?"Save":"Save to your projects",async()=>{try{await K.saveProject(),A(qt,"Saved")}catch(m){z(m instanceof Error?m.message:String(m))}},"primary");qt.disabled=!d;const pn=B("Play full screen",()=>ne("play"));pn.disabled=!d;const Mo=B("Save a copy",async()=>{try{await K.saveProject(void 0,!0),R()}catch(m){z(m instanceof Error?m.message:String(m))}}),nt=s.source.kind==="generated"?s.generator:void 0,gn=B("Copy its code",()=>N(gn,(nt==null?void 0:nt.glsl)??"")),Ro=nt?[b("p",{class:"sub",textContent:"This whole picture is drawn by code, live. These are the controls its author gave it."}),...nt.params.map((m,F)=>De(m.label,{min:m.min,max:m.max,step:(m.max-m.min)/200,value:m.value,format:I},Z=>S(te=>{te.generator.params[F].value=Z}))),gn]:[],Po=[...nt?[["This scene",Ro,"made by code"]]:[],["Look",[D]],["Create with AI",fe.section(),fe.available().text||fe.available().image||fe.available().music?"ready":"optional"],["Feel",Y,q?"on":""],["Tone",ue],["Dither",ge],["Colours",xe],["Movement",Ze],["Treatments",[b("p",{class:"sub",textContent:"Redraw the picture from its own movement and edges."}),...dn],wt.filter(m=>m.enabled).length?`${wt.filter(m=>m.enabled).length} on`:""],["Living effects",[b("p",{class:"sub",textContent:"Bring part of a still to life: rain in the sky, sway in a flame."}),...fn],xt.filter(m=>m.enabled).length?`${xt.filter(m=>m.enabled).length} on`:""],["Sound",To,ct.ambience.kind!=="none"||E?"set":""],["Effects",[...So,hn,Ot,Ao],s.effects.filter(m=>m.enabled).length?`${s.effects.filter(m=>m.enabled).length} on`:""],["Performance",[Xe("Work rate",[{value:"light",label:"Light, 15 frames a second"},{value:"balanced",label:"Balanced, 30 frames a second"},{value:"full",label:"Full, 60 frames a second"}],s.quality??"full",m=>S(F=>{F.quality=m}))]],["Export",[b("div",{class:"actions"},[ut("PNG picture","png",`${dt}.png`),ut("GIF loop","gif",`${dt}.gif`),ut("Video loop","video",`${dt}.webm`,"Recording…"),ut("Web page that plays by itself","html",`${dt}.html`),ut("Scene file","scene",`${dt}.vibe.json`),mn])]]],Co=t.scrollTop;t.replaceChildren(b("header",{},[B("← Library",()=>ne("home"),"link"),Tt,b("div",{class:"row"},[qt,...k?[Mo]:[],pn]),X]),r,...Po.map(([m,F,Z])=>{const te=Qr(m,F,G.has(m),Z??"");return te.addEventListener("toggle",()=>{te.open?G.add(m):G.delete(m)}),te})),t.scrollTop=Co}const H=b("input",{type:"file",accept:"image/*,video/*,audio/*,.json,application/json",hidden:!0}),oe=b("p",{class:"notice"});oe.setAttribute("role","alert");const Q=b("div",{class:"drop"},[b("p",{class:"drop-title",textContent:"Drop an image or video"}),b("p",{class:"sub",textContent:"or a .vibe.json scene file"}),b("div",{class:"drop-actions"},[B("Try the sample",()=>void st(),"primary"),B("Choose a file",()=>H.click())]),oe]);n.append(Q,H);function he(){d=!0,Q.hidden=!0,oe.textContent="",re()}function de(c){g==="home"&&ne("edit"),oe.textContent=c,Q.hidden=!1,Q.classList.toggle("over-picture",d)}function Re(c){E&&URL.revokeObjectURL(E.url),E=c,i.sound.setMusic(c?c.url:null)}function ve(c){k=null,f=c,Re(null),x=null}async function be(){const c=W.current(),p={version:1,scene:structuredClone(s),source:s.source.kind==="generated"?{kind:"generated"}:s.source.kind==="procedural"||!c?{kind:"procedural"}:{kind:c.kind,dataUrl:await ht(c.blob)},meta:{name:f}};if(p.source.kind==="procedural"&&s.source.kind!=="procedural")throw new Error("There is no picture yet. Create a scene first.");return E&&(p.music={name:E.name,dataUrl:await ht(E.blob)}),p.meta.tags=Dr(p),p}const ye=()=>({ok:!0,scene:structuredClone(s)}),ie=c=>({ok:!1,errors:c}),Se=c=>(c.split(/[\\/]/).pop()??c).replace(/\.[^.]+$/,"")||"Untitled scene";function Ue(c){return c&&(y=j(s.palette)),g==="home"&&ne("edit"),R(),c?ye():ie(u)}const K={async loadBlob(c,p,D,q,Y){const ee=Fe.find(Be=>Be.id===q);if(q&&!ee)return ie([`There is no look called "${q}". Use one of: ${Fe.map(Be=>Be.id).join(", ")}.`]);const ue=W.begin(),ge=await Xn(c,p);if(!W.accept(ue,ge))return ie(["Another file was opened before this one finished loading."]);i.setMedia(ge.element),ve(Se(D));const xe=mt({...Ve({kind:p,ref:Y??D}),dither:s.dither,palette:s.palette,effects:s.effects,tone:s.tone}),Je=ee?ee.apply(xe):xe;ee&&(h=ee.id);const Ze=L(Je);return he(),Ue(Ze)},openBuiltin(c,p){if(!It.includes(c))return ie([`There is no built-in scene called "${c}". Use one of: ${It.join(", ")}.`]);const D=Fe.find(Y=>Y.id===(p??"dusk"));if(!D)return ie([`There is no look called "${p}". Use one of: ${Fe.map(Y=>Y.id).join(", ")}.`]);W.begin(),i.setMedia(null),ve(Yr[c]??c),h=D.id;const q=L(D.apply(mt(Ve({kind:"procedural",ref:c}))));return he(),Ue(q)},createGenerated(c,p){const D=c??{},q=String(D.glsl??""),Y=i.renderer.checkGenerator(q);if(!Y.ok)return ie([`The scene did not compile:
${Y.log}`]);const ee=String(D.name??"").trim()||"Generated scene",ue=ee.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")||"generated-scene",ge={glsl:q,params:Array.isArray(D.params)?D.params:[]};if(d&&s.source.kind==="generated"&&s.source.ref===ue&&!p)return K.setScene({...s,generator:ge});const xe=Fe.find(et=>et.id===(p??"cinematic"));if(!xe)return ie([`There is no look called "${p}". Use one of: ${Fe.map(et=>et.id).join(", ")}.`]);const Je=xe.apply(mt({...Ve({kind:"generated",ref:ue}),generator:ge})),Ze=Yt(Je);if(!Ze.ok)return Ze;W.begin(),i.setMedia(null),ve(ee),h=xe.id;const Be=L(Je);return Be&&he(),Ue(Be)},async openBundle(c){var Y;const p=c;if(!p||p.version!==1||!p.scene||!p.source||p.source.kind!=="procedural"&&p.source.kind!=="generated"&&typeof p.source.dataUrl!="string")return ie(["That file is not a Vibe Curator scene file."]);const D=Yt(p.scene);if(!D.ok)return D;if(p.source.kind==="procedural"||p.source.kind==="generated"){if(p.source.kind!==D.scene.source.kind)return ie(["That scene file does not match its own picture."]);W.begin(),i.setMedia(null)}else{const ee=W.begin(),ue=await Xn(await Vn(p.source.dataUrl),p.source.kind==="video"?"video":"image");if(!W.accept(ee,ue))return ie(["Another file was opened before this one finished loading."]);i.setMedia(ue.element)}if(ve(((Y=p.meta)==null?void 0:Y.name)??Se(D.scene.source.ref)),p.music){const ee=await Vn(p.music.dataUrl);Re({name:p.music.name,blob:ee,url:URL.createObjectURL(ee)})}const q=L(mt(D.scene));return he(),Ue(q)},getScene:ye,setScene(c){const p=L(c);return p&&(y=j(s.palette)),R(),p?ye():ie(u)},patchScene(c){return K.setScene(lo(s,c))},addEffect(c){const p=c,D=i.renderer.checkEffect(String((p==null?void 0:p.glsl)??""));if(!D.ok){const ue=[`The effect did not compile:
${D.log}`];return r.replaceChildren(...ue.map(ge=>b("p",{textContent:ge}))),ie(ue)}const q=structuredClone(s),Y={name:p.name||"effect",glsl:p.glsl,params:p.params??[],intensity:p.intensity??1,enabled:!0},ee=q.effects.findIndex(ue=>ue.name===Y.name);if(ee>=0)q.effects[ee]=Y;else{if(q.effects.length>=16){const ue=q.effects.findIndex(ge=>!ge.enabled&&Ge.some(xe=>xe.name===ge.name));ue>=0&&q.effects.splice(ue,1)}q.effects.push(Y)}return G.add("Effects"),K.setScene(q)},async screenshot(){if(!d)throw new Error("There is no picture yet. Create a scene first.");return i.render(performance.now()/1e3),i.renderer.toPNG(Math.max(1,Math.floor(1024/i.renderer.readGrid().width)))},async exportAs(c,p){if(!d)throw new Error("There is no picture yet. Create a scene first.");if(i.render(performance.now()/1e3),c==="png")return i.renderer.toPNG(p==null?void 0:p.scale);const D={...p,seconds:(p==null?void 0:p.seconds)??Qt(s)};if(c==="gif")return Pa(i.frames(),D);if(c==="video"||c==="webm"||c==="mp4")return Ca(i.frames(),D);const q=await be();if(c==="html")return new Blob([La(q,yr)],{type:"text/html"});if(c==="scene")return new Blob([JSON.stringify(q)],{type:"application/json"});throw new Error(`Unknown format "${c}". Use png, gif, video, html or scene.`)},async setMusic(c,p){return Re(c?{name:p??"music",blob:c,url:URL.createObjectURL(c)}:null),c&&!s.audio&&S(D=>{D.audio=structuredClone(We)}),v=!0,G.add("Sound"),R(),{music:(E==null?void 0:E.name)??null}},async saveProject(c,p){var ge;if(!d)throw new Error("There is no picture yet. Create a scene first.");c&&(f=c);const q=(await Ke.all()).filter(xe=>p||xe.id!==(k==null?void 0:k.id)).map(xe=>xe.name);(p||!k)&&(f=xo(f.trim()||"Untitled scene",q),k={id:ko(),createdAt:Date.now(),folder:p?k==null?void 0:k.folder:void 0});const Y=await be();i.render(performance.now()/1e3);const ee=await ht(await i.renderer.toPNG(1)),ue={id:k.id,name:f.trim()||"Untitled scene",tags:((ge=Y.meta)==null?void 0:ge.tags)??[],folder:k.folder,createdAt:k.createdAt,updatedAt:Date.now(),thumb:ee,bundle:Y};return await Ke.put(ue),v=!1,lt.refresh(),R(),{id:ue.id,name:ue.name}},async listProjects(){return(await Ke.all()).sort((c,p)=>p.updatedAt-c.updatedAt).map(c=>({id:c.id,name:c.name,tags:c.tags,folder:c.folder}))},async openProject(c){const p=await Ke.get(c);if(!p)return ie([`There is no saved project with the id "${c}". Use list_projects to see them.`]);const D=await K.openBundle(p.bundle);return D.ok&&(k={id:p.id,createdAt:p.createdAt,folder:p.folder},f=p.name,v=!1,R()),D},aiAvailable:()=>fe.available(),generateImage:(c,p)=>fe.generateImage(c,p),generateScene:c=>fe.generateScene(c).then(p=>({name:p.name,notes:p.notes,attempts:p.attempts})),generateMusic:c=>fe.generateMusic(c),directScene:c=>fe.directScene(c),describe(){return{generation:{...fe.available(),note:"What the person's own keys allow. null means not set up: ask them to add a key under Keys in the page, or do without."},looks:Fe.map(c=>({id:c.id,label:c.label,what:c.help})),builtInScenes:It,ditherModes:Yn,palettes:pt,builtInEffects:Ge.map(c=>({name:c.name,params:c.params})),treatments:Object.fromEntries(_t.map(c=>[c,Ct[c][1]])),livingEffects:Object.fromEntries(vt.map(c=>[c,Lt[c][1]])),ambience:bt,loopSeconds:Qt(s),effectContract:ln,generatedSceneContract:ao,sceneFields:{"motion.kind":"none | drift | flow","motion.amount":"0 to 0.2","motion.speed":"0 to 4","dither.grid":"whole number 16 to 1024 (pixels across)","dither.strength":"0 to 1","dither.animate":"0 to 1","dither.cell":"2 to 32 (halftone dot size)","dither.angle":"0 to 180 (halftone)",palette:'{kind:"preset",name} | {kind:"custom",colors:["#rrggbb",...2 to 16]} | {kind:"auto",count:2 to 16}',"tone.brightness":"-1 to 1","tone.contrast":"-1 to 1",feel:"{mood, motion, depth, glow, atmosphere, intensity} each 0 to 1; leave out for none. mood 0.5 and motion 0.5 are neutral","treatments[]":'{kind, enabled, cellSize 4-48, trail 0.05-4, glow 0-1, density 0-1, response 0-3, color "#rrggbb", sourceVisibility 0-1}; at most 4. Send the whole list',"living[]":"{kind, enabled, region:{x,y,width,height} as 0-1 fractions of the picture from its top left, mask?:[{x,y}] 3-64 points, intensity 0-1, speed 0-4, color?}; at most 8. Look at a screenshot to place the region",audio:"{ambience:{kind,gain 0-1}, music:{gain 0-1}, master:{gain 0-1}}. Sound only plays after the person presses Start sound",quality:"light | balanced | full",generator:'{glsl, params:[{label,min,max,value}] up to 4}: the code of a generated scene. Present only when source.kind is "generated"; change it with create_generated_scene, or patch generator.params to move a slider',"effects[]":"{name, glsl, params:[{label,min,max,value}] up to 4, intensity 0 to 1, enabled}; at most 16"}}}};async function Qe(c){try{const p=await c();return p.ok||de(p.errors.join(" ")),p.ok}catch(p){return de(p instanceof Error?p.message:String(p)),!1}}async function it(c){const p=Gr(c.type,c.name);if(p==="unsupported"){de(Br);return}if(p==="audio"){if(!d){de("Open a picture or clip first, then add the music to it.");return}await K.setMusic(c,c.name);return}if(p==="scene"){await Qe(async()=>{let D;try{D=JSON.parse(await c.text())}catch{return ie(["That file is not a Vibe Curator scene file."])}return K.openBundle(D)});return}await Qe(()=>K.loadBlob(c,p,c.name))}async function st(){await Qe(async()=>K.loadBlob(await T(),"image","sample.jpg"))}async function P(c){return{version:1,scene:structuredClone(c.scene),source:c.scene.source.kind==="generated"?{kind:"generated"}:c.source==="procedural"?{kind:"procedural"}:{kind:"image",dataUrl:await ht(await T())},meta:{name:c.name,description:c.description}}}H.addEventListener("change",()=>{var p;const c=(p=H.files)==null?void 0:p[0];c&&it(c),H.value=""}),window.addEventListener("dragover",c=>{c.preventDefault(),n.classList.add("dragging")}),window.addEventListener("dragleave",()=>n.classList.remove("dragging")),window.addEventListener("drop",c=>{var D;c.preventDefault(),n.classList.remove("dragging");const p=(D=c.dataTransfer)==null?void 0:D.files[0];p&&it(p)}),Q.addEventListener("click",c=>{d&&c.target===Q&&(Q.hidden=!0)});let C=null;const U=c=>{const p=e.getBoundingClientRect();return{x:Math.min(1,Math.max(0,(c.clientX-p.left)/p.width)),y:Math.min(1,Math.max(0,(c.clientY-p.top)/p.height))}},O=c=>{if(!C||x===null)return;const p=U(c),D=x,q={x:Math.min(p.x,C.x),y:Math.min(p.y,C.y),width:Math.max(.02,Math.abs(p.x-C.x)),height:Math.max(.02,Math.abs(p.y-C.y))};S(Y=>{var ee;(ee=Y.living)!=null&&ee[D]&&(Y.living[D].region=q,delete Y.living[D].mask)})};e.addEventListener("pointerdown",c=>{x!==null&&g==="edit"&&(C=U(c),e.setPointerCapture(c.pointerId))}),e.addEventListener("pointermove",O),e.addEventListener("pointerup",c=>{C&&(O(c),C=null,x=null,R())});function re(){const c=Math.min(2,window.devicePixelRatio||1),p=n.getBoundingClientRect();if(g==="play"){e.style.width="100%",e.style.height="100%",i.renderer.resize(p.width*c,p.height*c);return}const D=i.shape(),q=qr(p.width,p.height,D.width,D.height);e.style.width=`${q.width}px`,e.style.height=`${q.height}px`,i.renderer.resize(q.width*c,q.height*c)}new ResizeObserver(re).observe(n);let V;const J=()=>{g==="play"&&(He.classList.remove("idle"),clearTimeout(V),V=setTimeout(()=>He.classList.add("idle"),2500))};window.addEventListener("pointermove",J),window.addEventListener("keydown",c=>{c.key==="Escape"&&g==="play"?history.back():J()});function se(){const c=s.audio??We,p=c.ambience.kind!=="none"||E!==null,D=B(i.sound.started()?"Sound on":"Start sound",async()=>{i.sound.started()?(q=!q,i.sound.setMuted(q),D.textContent=q?"Sound muted":"Sound on"):(await i.sound.start(),D.textContent="Sound on")},i.sound.started()?"":"primary");let q=!1;const Y=b("input",{type:"range",min:"0",max:"1",step:"0.01",value:String(c.master.gain)});Y.setAttribute("aria-label","Master volume"),Y.addEventListener("input",()=>S(ee=>{ee.audio=structuredClone(ee.audio??We),ee.audio.master.gain=Number(Y.value)})),a.replaceChildren(b("div",{class:"chrome-top"},[B("← Back",()=>history.back()),b("span",{class:"chrome-name",textContent:f})]),b("div",{class:"chrome-bottom"},[...p?[D,Y]:[b("span",{class:"sub",textContent:"This scene has no sound. Add some in the editor."})],B("Full screen",()=>{document.fullscreenElement?document.exitFullscreen():He.requestFullscreen().catch(()=>{})})]))}function ne(c,p=!0){c!=="home"&&!d&&c==="play"&&(c="edit"),g==="play"&&c!=="play"&&document.fullscreenElement&&document.exitFullscreen(),g=c,He.className=`view-${c}`,p&&history.pushState({view:c},""),c==="home"&&lt.refresh(),c==="play"&&(se(),J()),c==="edit"&&R(),re()}window.addEventListener("popstate",c=>{var p;return ne(((p=c.state)==null?void 0:p.view)??"home",!1)});let ce=Promise.resolve(),le=null;function ke(c){const p=ce.then(async()=>{le??(le=Mn(b("canvas",{width:480,height:270})));const D=le;if(c.source==="sample"){const Y=new Image;Y.src=URL.createObjectURL(await T()),await Y.decode(),D.setMedia(Y)}else D.setMedia(null);const q=D.setScene({...c.scene,dither:{...c.scene.dither,grid:Math.min(c.scene.dither.grid,480)}});if(!q.ok)throw new Error(q.errors.join("; "));D.renderer.resize(480,270);for(const Y of[3,3.1,3.2,3.3])D.render(Y);return ht(await D.renderer.toPNG(1))});return ce=p.catch(()=>{}),p}const pe=async(c,p,D)=>{ne("edit"),await Qe(()=>K.openBundle(c))&&(D==null||D(),v=!1,p&&ne("play"))},fe=br({checkEffect:c=>i.renderer.checkEffect(c),checkGenerator:c=>i.renderer.checkGenerator(c),openGenerated:c=>K.createGenerated(c),addEffect:c=>K.addEffect(c),scene:()=>d?s:null,paletteHex:()=>i.renderer.palette().map(at),loadPicture:(c,p)=>K.loadBlob(c,"image",p),setMusic:(c,p)=>K.setMusic(c,p),patchScene:c=>K.patchScene(c),async sourcePicture(){const c=W.current();if(!c)return null;const p=c.element,D="videoWidth"in p?p.videoWidth:p.naturalWidth,q="videoHeight"in p?p.videoHeight:p.naturalHeight;if(!D||!q)return null;const Y=Math.min(1,1024/Math.max(D,q)),ee=b("canvas",{width:Math.round(D*Y),height:Math.round(q*Y)});return ee.getContext("2d").drawImage(p,0,0,ee.width,ee.height),{mime:"image/jpeg",base64:ee.toDataURL("image/jpeg",.85).split(",")[1]}},rebuild:()=>R()},localStorage),lt=$r(o,()=>({openProject:(c,p)=>void pe(c.bundle,p,()=>{k={id:c.id,createdAt:c.createdAt,folder:c.folder},f=c.name,R()}),openGallery:(c,p)=>void P(c).then(D=>pe(D,p)),chooseFile:()=>H.click(),useSample:()=>void st(),useBuiltin:c=>void Qe(()=>K.openBuiltin(c)),describePicture:()=>fe.openPicture(),describeScene:()=>fe.openScene(),galleryThumb:ke,backToEditor:d?()=>ne("edit"):void 0}));window.addEventListener("beforeunload",c=>{v&&d&&k&&c.preventDefault()});let we=-1/0;const Le=c=>{const p=1e3/Va[s.quality??"full"]-2;if(d&&g!=="home"&&c-we>=p&&(we=c,i.render(c/1e3),M.isConnected)){const D=i.sound.levels();M.classList.toggle("live",D!==null);for(let q=0;q<8;q++)M.children[q].style.height=`${Math.round(Math.min(1,((D==null?void 0:D.bands[q])??0)*1.6)*100)}%`}requestAnimationFrame(Le)};requestAnimationFrame(Le),L(Fe[0].apply(s)),v=!1,R();const yt=new URLSearchParams(location.hash.slice(1)).get("agent");history.replaceState({view:yt?"edit":"home"},""),ne(yt?"edit":"home",!1),yt&&Ya(yt,K,c=>{X.textContent=c},c=>fe.useSessionKeys(c)),window.vibe=K}new URLSearchParams(location.search).has("selftest")?Wr():Jr();
