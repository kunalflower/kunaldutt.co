// A stand-in for the site's menu pill, for this test page only. The real one is framer/NavPill.tsx.
// It shows the search idea: when the Work list asks for it (kd-page-search), a small field opens where the page's name is,
// and what you type goes back to the list (kd-page-query). It stays open while it holds text or focus.
const icon = d => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const CSS = `
.pd{position:fixed;z-index:2147483001;left:50%;bottom:max(32px,env(safe-area-inset-bottom));transform:translateX(-50%);display:flex;align-items:center;height:53px;padding:4px;box-sizing:border-box;border-radius:26.5px;background:rgba(145,194,238,.8);-webkit-backdrop-filter:blur(9px);backdrop-filter:blur(9px);box-shadow:inset 0 0 0 1px rgba(255,255,255,.38),0 6px 24px rgba(0,0,0,.13);color:#044D7E;font-family:"Jost KD",Jost,sans-serif;font-feature-settings:"ss01"}
.pd a,.pd button{display:grid;place-items:center;width:45px;height:45px;flex:none;border:0;border-radius:50%;background:none;color:inherit;padding:0;cursor:pointer}
.pd-mid{position:relative;height:45px;width:86px;transition:width .35s cubic-bezier(.2,.7,.2,1)}
.pd-word,.pd-find{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;transition:opacity .2s}
.pd .pd-word{width:auto;height:auto;font:400 26px "Jost KD",Jost,sans-serif;font-feature-settings:"ss01"}
.pd-find{gap:8px;padding:0 12px;border-radius:22.5px;background:rgba(255,255,255,.4);opacity:0;visibility:hidden}
.pd-find svg{flex:none;width:18px;height:18px}
.pd-find input{flex:1;min-width:0;border:0;background:none;outline:0;color:inherit;font:400 17px "Jost KD",Jost,sans-serif;font-feature-settings:"ss01";padding:0;-webkit-appearance:none;appearance:none}
.pd-find input::placeholder{color:currentColor;opacity:.8}
.pd-find input::-webkit-search-cancel-button{display:none}
.pd.on .pd-mid{width:min(230px,100vw - 150px)}
@media (max-width:640px){.pd.on .pd-mid:not(:focus-within){width:min(150px,100vw - 240px)}}
.pd.on .pd-word{opacity:0;visibility:hidden}
.pd.on .pd-find{opacity:1;visibility:visible}
.pd-find:focus-within,.pd a:focus-visible,.pd button:focus-visible{outline:2px solid #044D7E;outline-offset:-2px}
@media (prefers-reduced-motion:reduce){.pd *{transition:none}}
.wk-vision .pd{zoom:2} /* twice the size on Vision Pro, asked for by Kunal; the real menu needs the same */
`;
export function mountPill() {
  document.head.append(Object.assign(document.createElement("style"), { textContent: CSS }));
  const pill = document.createElement("nav");
  pill.className = "pd";
  pill.setAttribute("aria-label", "Menu");
  pill.innerHTML = `<a href="https://kunaldutt.co" aria-label="Home">${icon('<path d="M4 11l8-7 8 7v8.500H4z" fill="currentColor"/>')}</a>
<div class="pd-mid"><button type="button" class="pd-word">work</button><label class="pd-find">${icon('<circle cx="10.500" cy="10.500" r="6.500"/><path d="M15.500 15.500L20 20"/>')}<input type="search" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="search"></label></div>
<a href="https://kunaldutt.co/work" aria-label="The live Work page">${icon('<path d="M5 7h14M5 12h14M5 17h14"/>')}</a>`;
  document.body.append(pill);
  pill.querySelector(".pd-word").addEventListener("click", () => dispatchEvent(new Event("kd-pill-word")));
  const field = pill.querySelector("input");
  let wanted = false;
  const update = () => pill.classList.toggle("on", wanted || !!field.value || document.activeElement === field);
  const send = () => dispatchEvent(new CustomEvent("kd-page-query", { detail: field.value }));
  addEventListener("kd-page-search", e => {
    wanted = e.detail.on;
    field.placeholder = matchMedia("(max-width:640px)").matches ? "Search" : e.detail.label;
    field.setAttribute("aria-label", e.detail.label);
    update();
  });
  field.addEventListener("input", send);
  field.addEventListener("focus", update);
  field.addEventListener("blur", update);
  field.addEventListener("keydown", e => { if (e.key === "Escape") { field.value = ""; send(); field.blur(); } });
}
