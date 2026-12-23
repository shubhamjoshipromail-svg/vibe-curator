var e=`vibe.curator.extension.state.v1`,t=`vibe-curator-search-style`;function n(e){if(!e||typeof e!=`object`)throw Error(`Missing extension state.`);let t=e,n=t.preset?.palette;if(typeof t.features?.enabled!=`boolean`||typeof t.features.googleSearchBackground!=`boolean`||!n||![n.base,n.surface,n.primary,n.accent].every(e=>/^#[0-9a-f]{6}$/i.test(e)))throw Error(`Invalid extension state.`);if(t.preset.scene.kind===`image`&&!t.preset.scene.url?.startsWith(`data:`)){let e=new URL(t.preset.scene.url||``);if(e.origin!==`https://vibe-curator-production.up.railway.app`||e.search||e.hash||!/^\/market\/styles\/[a-z0-9][a-z0-9._-]*\.(?:png|jpe?g|webp)$/i.test(e.pathname))throw Error(`Invalid scene image.`)}return t}function r(){document.getElementById(t)?.remove(),document.documentElement.removeAttribute(`data-vibe-curator-search`),document.documentElement.style.removeProperty(`--vibe-curator-search-background`)}function i(e){let{preset:t}=e,n=`radial-gradient(circle at 82% 12%, ${t.palette.accent}55, transparent 34%), radial-gradient(circle at 18% 86%, ${t.palette.primary}66, transparent 38%), linear-gradient(145deg, ${t.palette.base}, ${t.palette.surface})`,r=t.scene.url?.startsWith(`data:`)??!1;return t.scene.kind===`image`&&!r?`linear-gradient(${t.palette.base}66, ${t.palette.base}88), url("${t.scene.url}"), ${n}`:n}function a(e){if(!e.features.enabled||!e.features.googleSearchBackground){r();return}document.documentElement.setAttribute(`data-vibe-curator-search`,`on`),document.documentElement.style.setProperty(`--vibe-curator-search-background`,i(e));let n=document.getElementById(t);n||(n=document.createElement(`style`),n.id=t,n.textContent=`
      html[data-vibe-curator-search] { background: var(--vibe-curator-search-background) center / cover fixed !important; }
      html[data-vibe-curator-search] body { background: transparent !important; }
      html[data-vibe-curator-search] .sfbg,
      html[data-vibe-curator-search] .CvDJxb,
      html[data-vibe-curator-search] #searchform,
      html[data-vibe-curator-search] #appbar { background: color-mix(in srgb, white 86%, transparent) !important; backdrop-filter: blur(18px); }
      html[data-vibe-curator-search] #rcnt,
      html[data-vibe-curator-search] #center_col,
      html[data-vibe-curator-search] #rhs { background: transparent !important; }
      html[data-vibe-curator-search] #center_col,
      html[data-vibe-curator-search] #rhs {
        background: color-mix(in srgb, white 91%, transparent) !important;
        border-radius: 20px;
        box-shadow: 0 12px 42px #00000014;
      }
      @media (prefers-color-scheme: dark) {
        html[data-vibe-curator-search] .sfbg,
        html[data-vibe-curator-search] .CvDJxb,
        html[data-vibe-curator-search] #searchform,
        html[data-vibe-curator-search] #appbar { background: color-mix(in srgb, #202124 84%, transparent) !important; }
        html[data-vibe-curator-search] #center_col,
        html[data-vibe-curator-search] #rhs { background: color-mix(in srgb, #202124 91%, transparent) !important; }
      }
    `,document.documentElement.append(n))}async function o(){let t=(await chrome.storage.local.get(e))[e];try{a(n(t))}catch{r()}}chrome.storage.onChanged.addListener((t,i)=>{if(!(i!==`local`||!t[e]))try{a(n(t[e].newValue))}catch{r()}}),o();