// For the test page only, on Vision Pro only (or with ?vision): compares the menu pill at 2x and 1.5x, until Kunal picks one.
export function mountNavSize() {
  document.head.append(Object.assign(document.createElement("style"), { textContent: `
.ns{display:none}
.wk-vision .ns{display:flex;width:max-content;gap:2px;margin:16px 24px 0 auto;padding:4px;border-radius:99px;background:rgba(145,194,238,.28);color:#466F9D;font:500 20px "Jost KD",Jost,sans-serif;font-feature-settings:"ss01"}
.ns button{min-width:84px;min-height:60px;padding:0 20px;border:0;border-radius:99px;background:none;color:inherit;font:inherit;font-feature-settings:inherit;cursor:pointer}
.ns button[aria-pressed=true]{background:#91C2EE;color:#044D7E}
body[framestack-theme="dark"] .ns{color:#91C2EE}` }));
  const bar = Object.assign(document.createElement("div"), { className: "ns" });
  bar.setAttribute("role", "group");
  bar.setAttribute("aria-label", "Menu size");
  bar.innerHTML = `<button type="button" data-zoom="2" aria-pressed="true">Menu 2x</button><button type="button" data-zoom="1.5" aria-pressed="false">Menu 1.5x</button>`;
  bar.addEventListener("click", e => {
    const b = e.target.closest("button");
    if (!b) return;
    bar.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
    document.documentElement.style.setProperty("--pd-zoom", b.dataset.zoom);
  });
  document.body.prepend(bar);
}
