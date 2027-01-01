// For the test page only: switches the gallery between fewer, softer bubbles and the full set, until one is picked.
export function mountMoods() {
  document.head.append(Object.assign(document.createElement("style"), { textContent: `
.ms[hidden]{display:none}
.ms{position:absolute;top:12px;right:max(16px,calc(50% - 584px));display:flex;gap:2px;padding:3px;border-radius:99px;background:rgba(145,194,238,.28);font:500 14px "Jost KD",Jost,sans-serif;font-feature-settings:"ss01";color:#466F9D}
.ms button{min-height:32px;padding:0 12px;border:0;border-radius:99px;background:none;color:inherit;font:inherit;font-feature-settings:inherit;cursor:pointer}
.ms button[aria-pressed=true]{background:#91C2EE;color:#044D7E}
body[framestack-theme="dark"] .ms{color:#91C2EE}
body[framestack-theme="dark"] .ms button[aria-pressed=true]{color:#044D7E}` }));
  const bar = Object.assign(document.createElement("div"), { className: "ms" });
  bar.setAttribute("role", "group");
  bar.setAttribute("aria-label", "Bubbles to compare");
  bar.innerHTML = [["calm", "Calm"], ["full", "Full"]].map(([id, name], i) => `<button type="button" data-mood="${id}" aria-pressed="${!i}">${name}</button>`).join("");
  bar.addEventListener("click", e => {
    const b = e.target.closest("button");
    if (!b) return;
    bar.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
    dispatchEvent(new CustomEvent("kd-work-mood", { detail: b.dataset.mood }));
  });
  document.body.append(bar);
  return bar;
}
