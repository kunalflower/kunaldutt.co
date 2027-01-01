// For the test page only: compares cards and capsules in the list, until one is picked.
export function mountMoods() {
  document.head.append(Object.assign(document.createElement("style"), { textContent: `
.ms[hidden]{display:none}
.ms{position:absolute;top:12px;right:max(16px,calc(50% - 584px));display:flex;gap:8px;font:500 14px "Jost KD",Jost,sans-serif;font-feature-settings:"ss01";color:#466F9D}
.ms>div{display:flex;flex-wrap:wrap;gap:2px;padding:3px;border-radius:20px;background:rgba(145,194,238,.28)}
.ms button{min-height:32px;padding:0 12px;border:0;border-radius:99px;background:none;color:inherit;font:inherit;font-feature-settings:inherit;cursor:pointer}
.ms button[aria-pressed=true]{background:#91C2EE;color:#044D7E}
@media (max-width:1100px){.ms{position:static;flex-wrap:wrap;padding:10px 12px 0}}
@media (max-width:640px){.ms{font-size:13px}}
/* Vision Pro: everything you pinch is at least 60 points. */
.wk-vision .ms{position:static;padding:16px 24px 0;font-size:20px}
.wk-vision .ms>div{border-radius:99px;padding:4px}
.wk-vision .ms button{min-height:60px;min-width:84px;padding:0 24px}
body[framestack-theme="dark"] .ms{color:#91C2EE}
body[framestack-theme="dark"] .ms button[aria-pressed=true]{color:#044D7E}` }));
  const bar = Object.assign(document.createElement("div"), { className: "ms" });
  bar.innerHTML = `<div role="group" aria-label="List"><button type="button" data-rows="cards" aria-pressed="true">Cards</button><button type="button" data-rows="capsules" aria-pressed="false">Capsules</button></div>`;
  bar.addEventListener("click", e => {
    const b = e.target.closest("button");
    if (!b) return;
    bar.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
    dispatchEvent(new CustomEvent("kd-work-rows", { detail: { ...b.dataset } }));
  });
  const view = v => { bar.hidden = v !== "list"; };
  addEventListener("kd-work-view", e => view(e.detail));
  view("gallery");
  document.body.prepend(bar);
  return bar;
}
