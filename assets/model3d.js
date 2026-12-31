// 3D models in any browser. Each model is three files in spatial/models/: <name>.usdz, <name>.glb and <name>.jpg.
// Safari 27 and Vision Pro get Apple's <model> with the USDZ. Every other browser gets Google's model-viewer with the GLB.
// The poster shows first, and stays if neither works. How to add a model: tools/ar/README.md.
const MODELS = new URL("../spatial/models/", import.meta.url).href;
const VIEWER = new URL("vendor/model-viewer-4.4.0.min.js", import.meta.url).href;
const native = "HTMLModelElement" in window;
// AR Quick Look: iPhone, iPad and Vision Pro. Macs answer false.
const quickLook = document.createElement("a").relList.supports("ar");
// Where the viewer stands: turn, height, distance. tools/ar/poster.mjs takes the posters from the same place.
const VIEWS = { "bus-stop": { "camera-orbit": "150deg 72deg auto", exposure: ".75" } };
export const viewOf = name => ({ "camera-orbit": "-30deg 72deg auto", "shadow-intensity": ".6", "environment-image": "neutral", ...VIEWS[name] });
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

/** The picture part. Call watchModels() once it is on the page. `orbit: false` leaves turning the model to spatial CSS. */
export function modelHTML(name, label, { orbit = true } = {}) {
  const src = MODELS + esc(name), text = `${esc(label)}, 3D model`;
  const poster = `<img src="${src}.jpg" alt="${text}" loading="lazy">`;
  return native
    ? `<model ${orbit ? 'stagemode="orbit"' : ""} aria-label="${text}"><source src="${src}.usdz" type="model/vnd.usdz+zip">${poster}</model>`
    : `<div class="m3d" data-m3d="${src}" data-label="${text}">${poster}</div>`;
}

/** A button that puts the model in the visitor's room. Hidden until the device says it can. */
export function arButtonHTML(name, className) {
  return `<button class="${className}" type="button" data-m3d-ar="${MODELS + esc(name)}"${quickLook ? "" : " hidden"}>See it in your room</button>`;
}

function openQuickLook(src) {
  // Quick Look only opens straight into AR when the link holds one image and nothing else.
  const a = document.createElement("a");
  a.rel = "ar"; a.href = src + ".usdz";
  a.append(new Image());
  a.click();
}

async function show(box, button) {
  if (!document.createElement("canvas").getContext("webgl2")) return; // the poster stays
  const src = box.dataset.m3d;
  await import(VIEWER);
  const v = document.createElement("model-viewer");
  const set = { ...viewOf(src.split("/").pop()), src: src + ".glb", "ios-src": src + ".usdz", alt: box.dataset.label, "camera-controls": "", "disable-zoom": "", "touch-action": "pan-y",
    "interaction-prompt": "none", ar: "", "ar-modes": "webxr scene-viewer quick-look" };
  for (const [k, value] of Object.entries(set)) v.setAttribute(k, value);
  v.innerHTML = '<span slot="ar-button"></span><span slot="progress-bar"></span>'; // our own button and poster instead
  v.addEventListener("load", () => {
    box.classList.add("on");
    if (button && v.canActivateAR) { button.hidden = false; button.viewer = v; }
  });
  v.addEventListener("error", () => { if (!box.classList.contains("on")) v.remove(); });
  box.append(v);
}

/** Loads each model as it nears the screen, so nobody downloads one they never reach. */
export function watchModels(root = document) {
  if (!document.getElementById("m3d-css")) {
    const st = document.createElement("style"); st.id = "m3d-css";
    st.textContent = `.m3d{position:relative;width:100%;height:100%}.m3d>img{transition:opacity .3s}.m3d.on>img{opacity:0}
.m3d>model-viewer{position:absolute;inset:0;width:100%;height:100%;background:none;opacity:0;transition:opacity .3s;--poster-color:transparent}
.m3d.on>model-viewer{opacity:1}[data-m3d-ar][hidden]{display:none}
@media (prefers-reduced-motion:reduce){.m3d>*{transition:none!important}}`;
    document.head.append(st);
  }
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    io.unobserve(e.target);
    const button = [...root.querySelectorAll("[data-m3d-ar]")].find(b => b.dataset.m3dAr === e.target.dataset.m3d);
    show(e.target, button).catch(err => console.warn("3D viewer not available", err));
  }), { rootMargin: "200px" });
  root.querySelectorAll("[data-m3d]").forEach(el => io.observe(el));
  root.addEventListener("click", e => {
    const b = e.target.closest("[data-m3d-ar]"); if (!b) return;
    e.preventDefault(); e.stopPropagation();
    if (b.viewer) b.viewer.activateAR(); else openQuickLook(b.dataset.m3dAr);
  });
}
