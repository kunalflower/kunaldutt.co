// For this test page only: sliders for how bright the circles are and how many there are. The choice goes in the address, so a link brings it back.
const CSS = `
.tn{box-sizing:border-box;width:min(1168px,100% - 32px);margin:16px auto 0;padding:10px 14px;border-radius:28px;display:flex;flex-wrap:wrap;align-items:center;gap:8px 24px;background:rgba(145,194,238,.28);color:#34577F;font:500 15px "Jost KD",Jost,sans-serif;font-feature-settings:"ss01"}
.tn label{display:flex;align-items:center;gap:10px;flex:1 1 250px;min-height:44px}
.tn label span{width:78px;flex:none}.tn output{width:40px;flex:none;text-align:right;font-variant-numeric:tabular-nums}
.tn input{flex:1;min-width:0;height:44px;margin:0;accent-color:#466F9D;touch-action:pan-y}
.tn :focus-visible{outline:2px solid currentColor;outline-offset:2px}
body[framestack-theme="dark"] .tn{color:#B9D8F5}
@media (prefers-color-scheme:dark){body:not([framestack-theme="light"]) .tn{color:#B9D8F5}}
@media (max-width:640px){.tn label{flex-basis:100%}.tn{gap:0}}
.wk-vision .tn{font-size:20px;padding:16px 24px}.wk-vision .tn label,.wk-vision .tn input{min-height:60px}.wk-vision .tn label span{width:104px}.wk-vision .tn output{width:54px}`;
export function mountTune() {
  document.head.append(Object.assign(document.createElement("style"), { textContent: CSS }));
  const q = new URLSearchParams(location.search), num = (k, d) => { const v = q.get(k); return v && isFinite(v) ? Math.max(0, Math.min(100, +v)) : d; };
  const now = { bright: num("bright", 60), dots: num("dots", 50) };
  const box = Object.assign(document.createElement("div"), { className: "tn" });
  box.setAttribute("role", "group");
  box.setAttribute("aria-label", "Try the gallery");
  box.innerHTML = [["bright", "Brightness"], ["dots", "Circles"]].map(([k, n]) => `<label><span>${n}</span><input type="range" min="0" max="100" step="5" data-k="${k}"><output></output></label>`).join("");
  const draw = () => {
    box.querySelectorAll("input").forEach(i => { i.value = now[i.dataset.k]; i.setAttribute("aria-valuetext", `${now[i.dataset.k]} percent`); i.nextElementSibling.textContent = `${now[i.dataset.k]}%`; });
  };
  const save = () => { const u = new URL(location.href); u.searchParams.delete("grid"); for (const [k, v] of Object.entries(now)) u.searchParams.set(k, v); try { history.replaceState(history.state, "", u); } catch (e) { /* fine without */ } };
  const send = () => { draw(); dispatchEvent(new CustomEvent("kd-work-tune", { detail: { ...now } })); };
  box.addEventListener("input", e => { now[e.target.dataset.k] = +e.target.value; send(); });
  box.addEventListener("change", save);
  addEventListener("kd-page-views", e => { box.hidden = e.detail?.now !== "gallery"; box.style.display = box.hidden ? "none" : ""; });
  draw();
  document.body.prepend(box);
}
