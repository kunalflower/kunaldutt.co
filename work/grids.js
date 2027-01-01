// For the test page only: switches the gallery between the grids in assets/lattice.js, so they can be compared.
const NAMES = { even: "Even", square: "Square", bubbles: "Bubbles" };
export function mountGrids() {
  document.head.append(Object.assign(document.createElement("style"), { textContent: `
.gs[hidden]{display:none}
.gs{position:absolute;top:12px;right:max(16px,calc(50% - 584px));display:flex;gap:2px;padding:3px;border-radius:99px;background:rgba(145,194,238,.28);font:500 14px "Jost KD",Jost,sans-serif;font-feature-settings:"ss01";color:#466F9D}
.gs button{min-height:32px;padding:0 12px;border:0;border-radius:99px;background:none;color:inherit;font:inherit;font-feature-settings:inherit;cursor:pointer}
.gs button[aria-pressed=true]{background:#91C2EE;color:#044D7E}
body[framestack-theme="dark"] .gs{color:#91C2EE}` }));
  const bar = Object.assign(document.createElement("div"), { className: "gs" });
  bar.setAttribute("role", "group");
  bar.setAttribute("aria-label", "Grid to compare");
  bar.innerHTML = Object.entries(NAMES).map(([id, name], i) => `<button type="button" data-grid="${id}" aria-pressed="${!i}">${name}</button>`).join("");
  bar.addEventListener("click", e => {
    const b = e.target.closest("button");
    if (!b) return;
    bar.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
    dispatchEvent(new CustomEvent("kd-work-grid", { detail: b.dataset.grid }));
  });
  document.body.append(bar);
  return bar;
}
