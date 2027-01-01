import { headset } from "../assets/model3d.js?v=20270102f";

// For the test page only: compares ways to draw the gallery, until one of each is picked.
export function mountMoods() {
  const start = headset ? "full" : "calm";
  document.head.append(Object.assign(document.createElement("style"), { textContent: `
.ms[hidden]{display:none}
.ms{position:absolute;top:12px;right:max(16px,calc(50% - 584px));display:flex;gap:8px;font:500 14px "Jost KD",Jost,sans-serif;font-feature-settings:"ss01";color:#466F9D}
.ms [hidden]{display:none!important}
.ms>div{display:flex;flex-wrap:wrap;gap:2px;padding:3px;border-radius:20px;background:rgba(145,194,238,.28)}
.ms button{min-height:32px;padding:0 12px;border:0;border-radius:99px;background:none;color:inherit;font:inherit;font-feature-settings:inherit;cursor:pointer}
.ms button[aria-pressed=true]{background:#91C2EE;color:#044D7E}
.ms label{display:flex;align-items:center;gap:8px;padding:3px 12px;border-radius:99px;background:rgba(145,194,238,.28)}
.ms output{min-width:38px;text-align:right;font-variant-numeric:tabular-nums}
.ms input{-webkit-appearance:none;appearance:none;width:120px;height:32px;margin:0;background:none;cursor:pointer;touch-action:pan-y}
.ms input::-webkit-slider-runnable-track{height:6px;border-radius:9px;background:rgba(70,111,157,.35)}
.ms input::-moz-range-track{height:6px;border-radius:9px;background:rgba(70,111,157,.35)}
.ms input::-webkit-slider-thumb{-webkit-appearance:none;width:24px;height:24px;margin-top:-9px;border-radius:50%;background:#91C2EE;border:2px solid #fff}
.ms input::-moz-range-thumb{width:20px;height:20px;border-radius:50%;background:#91C2EE;border:2px solid #fff}
@media (max-width:1100px){.ms{position:static;flex-wrap:wrap;padding:10px 12px 0}}
@media (max-width:640px){.ms label{flex:1 1 100%;min-height:44px}.ms input{flex:1;height:44px}.ms input::-webkit-slider-thumb{width:28px;height:28px;margin-top:-11px}.ms{position:static;flex-wrap:wrap;padding:10px 12px 0;font-size:13px;gap:6px}.ms button{padding:0 8px;min-height:28px}}
/* Vision Pro: everything you pinch is at least 60 points. */
.wk-vision .ms{position:static;flex-wrap:wrap;gap:16px;padding:16px 24px 0;font-size:20px}
.wk-vision .ms>div,.wk-vision .ms label{border-radius:99px;padding:4px}.wk-vision .ms label{padding:4px 24px;gap:16px}
.wk-vision .ms button{min-height:60px;min-width:84px;padding:0 24px}
.wk-vision .ms input{width:220px;height:60px}.wk-vision .ms input::-webkit-slider-runnable-track{height:10px}
.wk-vision .ms input::-webkit-slider-thumb{width:40px;height:40px;margin-top:-15px}.wk-vision .ms output{min-width:56px}
body[framestack-theme="dark"] .ms{color:#91C2EE}
body[framestack-theme="dark"] .ms button[aria-pressed=true]{color:#044D7E}` }));
  const bar = Object.assign(document.createElement("div"), { className: "ms" });
  bar.innerHTML = [["mood", "Bubbles", ["calm", "full", "glass"]], ["rows", "List", ["cards", "capsules"]]].map(([key, label, names]) =>
    `<div role="group" aria-label="${label}">${names.map((n, i) => `<button type="button" data-${key}="${n}" aria-pressed="${n === start || (key !== "mood" && !i)}">${n[0].toUpperCase() + n.slice(1)}</button>`).join("")}</div>`).join("");
  // How solid the bubbles are. Each look remembers its own number.
  const solid = { calm: 45, full: 100, glass: 100 };
  let mood = start;
  bar.firstChild.insertAdjacentHTML("afterend", `<label>Bubbles <input type="range" min="0" max="100" step="5" value="${solid[mood]}" aria-label="Bubble opacity"><output>${solid[mood]}%</output></label>`);
  const slider = bar.querySelector("input"), say = bar.querySelector("output");
  const set = () => { say.textContent = `${slider.value = solid[mood]}%`; document.documentElement.style.setProperty(`--bubbles-${mood}`, solid[mood] / 100); };
  slider.addEventListener("input", () => { solid[mood] = +slider.value; set(); });
  bar.addEventListener("click", e => {
    const b = e.target.closest("button");
    if (!b) return;
    b.parentNode.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
    if (b.dataset.mood) { mood = b.dataset.mood; set(); }
    dispatchEvent(new CustomEvent("kd-work-mood", { detail: { ...b.dataset } }));
  });
  // Only the choices for the view on show.
  const view = v => [...bar.children].forEach(el => { el.hidden = (v === "list") !== !!el.querySelector("[data-rows]"); });
  addEventListener("kd-work-view", e => view(e.detail));
  view("gallery");
  document.body.prepend(bar);
  return bar;
}
