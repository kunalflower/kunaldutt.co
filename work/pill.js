// A stand-in for the site's menu pill, for this test page only. The real one is framer/NavPill.tsx.
// It shows the search idea: when the Work list asks for it (kd-page-search), a small field opens where the page's name is,
// and what you type goes back to the list (kd-page-query). It stays open while it holds text or focus.
// A page that offers views (kd-page-views) also gets a round button at the right, on the pill's line, like the essays' up arrow.
// It shows the view you'd switch to, and the pick goes back to the page (kd-page-view).
const icon = d => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const CSS = `
/* The real menu's glass, the same values as Blend in framer/NavPill.tsx. */
body{--np-fill:oklch(from color(display-p3 .541 .747 1) .789 .121 h / .7);--np-ink:oklch(from color(display-p3 .541 .747 1) .405 .1 h);--np-bar:blur(9px) contrast(.45) brightness(1.38) saturate(220%);--np-rim:inset 0 0 0 1px rgba(255,255,255,.38),0 6px 24px rgba(0,0,0,.13)}
@media (prefers-color-scheme:dark){body:not([framestack-theme="light"]){--np-fill:oklch(from color(display-p3 .541 .747 1) .789 .121 h / .8);--np-ink:#0A0A0B;--np-bar:blur(9px) saturate(140%);--np-rim:inset 0 0 0 1px rgba(255,255,255,.2),0 6px 24px rgba(0,0,0,.4)}}
body[framestack-theme="dark"]{--np-fill:oklch(from color(display-p3 .541 .747 1) .789 .121 h / .8);--np-ink:#0A0A0B;--np-bar:blur(9px) saturate(140%);--np-rim:inset 0 0 0 1px rgba(255,255,255,.2),0 6px 24px rgba(0,0,0,.4)}
.pd{position:fixed;z-index:2147483001;left:50%;bottom:max(32px,env(safe-area-inset-bottom));transform:translateX(-50%);display:flex;align-items:center;height:53px;padding:4px;box-sizing:border-box;border-radius:26.5px;background:var(--np-fill);-webkit-backdrop-filter:var(--np-bar);backdrop-filter:var(--np-bar);box-shadow:var(--np-rim);color:var(--np-ink);font-family:"Jost KD",Jost,sans-serif;font-feature-settings:"ss01"}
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
.pd-side{position:fixed;z-index:2147483001;right:max(16px,3vw);bottom:max(32px,env(safe-area-inset-bottom));width:53px;height:53px;padding:4px;box-sizing:border-box;border:0;border-radius:26.5px;display:grid;place-items:center;cursor:pointer;background:var(--np-fill);-webkit-backdrop-filter:var(--np-bar);backdrop-filter:var(--np-bar);box-shadow:var(--np-rim);color:var(--np-ink);transition:transform .35s cubic-bezier(.2,.8,.2,1)}
.pd-side[hidden]{display:none}
.pd-side.away{transform:translateY(117px)}
.pd-side svg{display:block;width:26px;height:26px}
.pd-side:focus-visible{outline:2px solid currentColor;outline-offset:2px}
.pd.has-side.on .pd-mid{width:min(230px,100vw - 2*(max(16px,3vw) + 61px) - 98px)}
@media (max-width:640px){
  .pd.on .pd-mid .pd-find{gap:6px;padding:0 10px}
  .pd.has-side.on .pd-mid:focus-within{width:min(230px,100vw - 130px)}
  .pd:has(.pd-find:focus-within) + .pd-side{display:none} /* typing needs the room, so it steps aside until you're done */
}
@media (max-width:359px){.pd-side{right:8px}.pd.has-side.on .pd-mid:not(:focus-within){width:calc(100vw - 232px)}.pd.has-side.on .pd-mid:not(:focus-within) .pd-find{padding:0 8px}.pd.has-side .pd-mid:not(:focus-within) .pd-find svg{display:none}}
.pd.on .pd-word{opacity:0;visibility:hidden}
.pd.on .pd-find{opacity:1;visibility:visible}
.pd-find:focus-within,.pd a:focus-visible,.pd button:focus-visible{outline:2px solid currentColor;outline-offset:-2px}
@media (prefers-reduced-motion:reduce){.pd *{transition:none}}
.wk-vision .pd,.wk-vision .pd-side{zoom:1.5} /* half again the size on Vision Pro, picked by Kunal */
.wk-vision .pd-side{right:calc(max(16px,3vw)/1.5)}
.wk-vision .pd.has-side.on .pd-mid{width:min(230px,100vw/1.5 - 2*(max(16px,3vw)/1.5 + 61px) - 98px)}
@media (max-width:640px){.wk-vision .pd.has-side.on .pd-mid:focus-within{width:min(230px,100vw/1.5 - 130px)}}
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
  const side = Object.assign(document.createElement("button"), { className: "pd-side", type: "button", hidden: true });
  pill.after(side);
  addEventListener("kd-page-views", e => {
    const { views = [], now } = e.detail || {}, next = views.find(v => v.id !== now);
    side.hidden = !next;
    pill.classList.toggle("has-side", !!next);
    if (!next) return;
    side.dataset.view = next.id;
    side.title = next.label;
    side.setAttribute("aria-label", `Show as ${next.label.toLowerCase()}`);
    side.innerHTML = next.art;
  });
  side.addEventListener("click", () => dispatchEvent(new CustomEvent("kd-page-view", { detail: side.dataset.view })));
  // Goes away while you scroll down, comes back when you scroll up. Tabbing to it brings it back too.
  let last = scrollY;
  addEventListener("scroll", () => {
    if (scrollY > last + 6 && scrollY > 120) side.classList.add("away");
    else if (scrollY < last - 6 || scrollY < 120) side.classList.remove("away");
    last = scrollY;
  }, { passive: true });
  side.addEventListener("focus", () => side.matches(":focus-visible") && side.classList.remove("away"));
  const field = pill.querySelector("input");
  let wanted = false;
  const update = () => pill.classList.toggle("on", wanted || !!field.value || document.activeElement === field);
  const send = () => dispatchEvent(new CustomEvent("kd-page-query", { detail: field.value }));
  addEventListener("kd-page-search", e => {
    wanted = !!e.detail?.on;
    if (!e.detail) { field.value = ""; return update(); }
    field.placeholder = matchMedia("(max-width:640px)").matches ? "Search" : e.detail.label;
    field.setAttribute("aria-label", e.detail.label);
    update();
  });
  field.addEventListener("input", send);
  field.addEventListener("focus", update);
  field.addEventListener("blur", update);
  field.addEventListener("keydown", e => { if (e.key === "Escape") { field.value = ""; send(); field.blur(); } });
}
