// For the test page only: compares ways to draw the gallery, until one of each is picked.
export function mountMoods() {
  document.head.append(Object.assign(document.createElement("style"), { textContent: `
.ms[hidden]{display:none}
.ms{position:absolute;top:12px;right:max(16px,calc(50% - 584px));display:flex;gap:8px;font:500 14px "Jost KD",Jost,sans-serif;font-feature-settings:"ss01";color:#466F9D}
.ms>div{display:flex;gap:2px;padding:3px;border-radius:99px;background:rgba(145,194,238,.28)}
.ms button{min-height:32px;padding:0 12px;border:0;border-radius:99px;background:none;color:inherit;font:inherit;font-feature-settings:inherit;cursor:pointer}
.ms button[aria-pressed=true]{background:#91C2EE;color:#044D7E}
@media (max-width:640px){.ms{position:static;flex-wrap:wrap;padding:10px 12px 0;font-size:13px;gap:6px}.ms button{padding:0 8px;min-height:28px}}
body[framestack-theme="dark"] .ms{color:#91C2EE}
body[framestack-theme="dark"] .ms button[aria-pressed=true]{color:#044D7E}` }));
  const bar = Object.assign(document.createElement("div"), { className: "ms" });
  bar.innerHTML = [["mood", "Bubbles", ["calm", "full"]], ["pill", "Capsules", ["touching", "fade", "tint", "round", "pappus", "apart"]]].map(([key, label, names]) =>
    `<div role="group" aria-label="${label}">${names.map((n, i) => `<button type="button" data-${key}="${n}" aria-pressed="${!i}">${n[0].toUpperCase() + n.slice(1)}</button>`).join("")}</div>`).join("");
  bar.addEventListener("click", e => {
    const b = e.target.closest("button");
    if (!b) return;
    b.parentNode.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
    dispatchEvent(new CustomEvent("kd-work-mood", { detail: { ...b.dataset } }));
  });
  document.body.prepend(bar);
  return bar;
}
