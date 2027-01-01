// 3D models in any browser. Each model is three files in spatial/models/: <name>.usdz, <name>.glb and <name>.jpg.
// Safari 27 and Vision Pro get Apple's <model> with the USDZ. Every other browser gets Google's model-viewer with the GLB.
// The poster shows first, and stays if neither works. How to add a model: tools/ar/README.md.
import MODEL_INFO from "./models3d.js";

const MODELS = new URL("../spatial/models/", import.meta.url).href;
const VIEWER = new URL("vendor/model-viewer-4.4.0.min.js", import.meta.url).href;
const native = "HTMLModelElement" in window;
/** Vision Pro, the one Safari with WebXR. Its <model> has real depth, so it is worth keeping there. */
export const headset = native && "xr" in navigator;
// AR Quick Look: iPhone, iPad and Vision Pro. Macs answer false.
const quickLook = document.createElement("a").relList.supports("ar");
// Where the viewer stands: turn, height, distance. tools/ar/poster.mjs takes the posters from the same place.
const VIEWS = { "bus-stop": { "camera-orbit": "-24deg 74deg 78%", exposure: ".9" } };
export const viewOf = name => ({ "camera-orbit": "-30deg 72deg auto", "shadow-intensity": ".6", "environment-image": "neutral", ...VIEWS[name] });
// What tools/ar/make.py wrote about each model that moves: its speeds, where 1 is the animation as made, and whether it
// has an AR file. Apple's AR viewer can't hear the page's buttons, so in that file tapping the model changes its speed.
const infoOf = src => MODEL_INFO[src.split("/").pop()] || {};
for (const [name, { view }] of Object.entries(MODEL_INFO)) if (view) VIEWS[name] = view;
// See-through models on the Work page. Tinted acrylic this thin looks nearly clear over white and gray over black, so there
// it gets a deeper tint, more body and a little light of its own. Name of the material, then red, green, blue, opacity, light.
const TINTS = {
  "bubble-box": { material_16: [.07, .3, .84, .46, .18], material_22: [.85, .16, .42, .42, .12], material_55: [.72, .2, .62, .4, .12] },
  "bubble-machine": { "Light blue exterior acrylic": [.1, .4, .96, .54, .15], "Blue acrylic": [.03, .19, .78, .7, .12], "Pink acrylic": [1, .1, .36, .6, .1] },
};
export function tint(viewer, name) {
  for (const m of viewer.model?.materials || []) {
    const [r, g, b, a, light] = TINTS[name]?.[m.name] || [];
    if (!a) continue;
    m.pbrMetallicRoughness.setBaseColorFactor([r, g, b, a]);
    m.setEmissiveFactor([r * light, g * light, b * light]);
  }
}
const arFile = src => `${src}${infoOf(src).ar ? "-ar" : ""}.usdz`;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

/** The picture part. Call watchModels() once it is on the page. `orbit: false` leaves turning the model to spatial CSS.
    `still` is a picture to use in place of the usual poster. `clear` asks for a model you can see through to the page
    behind, which Apple's <model> can't do, so it uses model-viewer everywhere. `vision` shows Vision Pro the copy made for
    it, <name>-vision.usdz (tools/ar/vision.py), over <name>-vision.webp, a picture from the same side and at the same size.
    No environmentmap: with one, models sometimes came up black in the simulator. */
export function modelHTML(name, label, { orbit = true, still, clear = false, vision = false } = {}) {
  const src = MODELS + esc(name), text = `${esc(label)}, 3D model`;
  const poster = `<img src="${still ? esc(still) : `${src}.jpg`}" alt="${text}" loading="lazy">`;
  return native && !clear
    ? `<model data-m3d-native="${src}" loop ${orbit ? 'stagemode="orbit"' : ""} aria-label="${text}"><source src="${src}${vision && headset ? "-vision.usdz?v=7" : ".usdz"}" type="model/vnd.usdz+zip">${poster}</model>${vision && headset ? `<img class="m3d-wait" src="${src}-vision.webp?v=6" alt="">` : ""}`
    : `<div class="m3d" data-m3d="${src}"${clear ? " data-tint" : ""} data-label="${text}">${poster}</div>`;
}

/** A button that puts the model in the visitor's room. Hidden until the device says it can. `icon` shows in place of the words. */
export function arButtonHTML(name, className, icon) {
  return `<button class="${className}" type="button" data-m3d-ar="${MODELS + esc(name)}"${quickLook ? "" : " hidden"}${icon ? ` aria-label="See it in your room">${icon}` : ">See it in your room"}</button>`;
}

/** Mood buttons for a model that moves. Nothing moves until someone taps one, and they wait until the model is ready. */
export function moodsHTML(name, label) {
  return `<div class="m3d-moods" role="group" aria-label="${esc(label)}, speed" data-m3d-moods="${MODELS + esc(name)}">${[...Object.keys(infoOf(name).speeds), "Stop"].map(m =>
    `<button type="button" disabled aria-pressed="${m === "Stop"}">${m}</button>`).join("")}</div>${quickLook && infoOf(name).ar ? `<p class="m3d-hint">In your room, tap it to change its speed.</p>` : ""}`;
}

const find = (root, key, src) => [...root.querySelectorAll(`[data-${key}]`)].find(el => el.getAttribute(`data-${key}`) === src);

// `run` takes a speed, where 1 is the clip as made and 0 is stopped.
function wireMoods(bar, run) {
  if (!bar) return;
  const { speeds } = infoOf(bar.dataset.m3dMoods);
  const buttons = [...bar.children];
  buttons.forEach(b => {
    b.disabled = false;
    b.addEventListener("click", () => {
      run(speeds[b.textContent] || 0);
      buttons.forEach(x => x.setAttribute("aria-pressed", x === b));
    });
  });
}

function openQuickLook(src) {
  // Quick Look only opens straight into AR when the link holds one image and nothing else.
  const a = document.createElement("a");
  a.rel = "ar"; a.href = arFile(src);
  a.append(new Image());
  a.click();
}

async function show(box, button, moods) {
  if (!document.createElement("canvas").getContext("webgl2")) return moods?.remove(); // the poster stays
  const src = box.dataset.m3d;
  await import(VIEWER);
  const v = document.createElement("model-viewer");
  const set = { ...viewOf(src.split("/").pop()), src: src + ".glb", "ios-src": arFile(src), alt: box.dataset.label, "camera-controls": "", "disable-zoom": "", "touch-action": "pan-y",
    "interaction-prompt": "none", ar: "", "ar-modes": "webxr scene-viewer quick-look" };
  for (const [k, value] of Object.entries(set)) v.setAttribute(k, value);
  v.innerHTML = '<span slot="ar-button"></span><span slot="progress-bar"></span>'; // our own button and poster instead
  v.addEventListener("load", () => {
    if ("tint" in box.dataset) tint(v, src.split("/").pop());
    box.classList.add("on");
    wireMoods(moods, speed => { v.timeScale = speed || 1; speed ? v.play() : v.pause(); });
    // The device can take a moment to say whether it does AR.
    let tries = 20;
    const ask = () => { if (v.canActivateAR) { button.hidden = false; button.viewer = v; } else if (tries--) setTimeout(ask, 250); };
    if (button) ask();
  }, { once: true });
  v.addEventListener("error", () => { if (!box.classList.contains("on")) { v.remove(); moods?.remove(); } });
  box.append(v);
}

/** Vision Pro holds only the models near the screen, and none while the tab is out of sight, because with many open Safari
    draws them blank. A picture stands in whenever there is no model, and stays behind the one that is there. */
function keepNear(first, wait) {
  let model = first, near = false, timer, tries = 3;
  const drop = () => { clearTimeout(timer); model?.remove(); model = null; wait.classList.remove("done"); };
  const load = () => {
    clearTimeout(timer);
    if (!model) { model = first.cloneNode(true); wait.before(model); }
    const mine = model;
    // Safari can say a model is ready a moment before it draws it.
    Promise.resolve(mine.ready).then(() => { if (mine === model) timer = setTimeout(() => wait.classList.add("done"), 1000); })
      .catch(() => { if (mine === model && near && tries-- > 0) timer = setTimeout(() => { drop(); load(); }, 1500); }); // a load cut short gets another go
  };
  drop();
  const watch = (margin, run) => new IntersectionObserver(es => run(es.at(-1).isIntersecting), { rootMargin: margin }).observe(wait);
  watch("50% 0px", is => { if (is) { near = true; if (!document.hidden) load(); } });
  watch("80% 0px", is => { if (!is) { near = false; drop(); } });
  // Safari throws the models away when you leave the tab, so let go first. That way the picture is there when you return.
  document.addEventListener("visibilitychange", () => { if (document.hidden) drop(); else if (near) load(); });
  // Coming back with Back, Safari can show the page as it was kept, its models dead. Start them again.
  addEventListener("pagehide", drop);
  addEventListener("pageshow", e => { if (e.persisted) { drop(); tries = 3; if (near) load(); } });
}

/** Loads each model as it nears the screen, so nobody downloads one they never reach. */
export function watchModels(root = document) {
  if (!document.getElementById("m3d-css")) {
    const st = document.createElement("style"); st.id = "m3d-css";
    st.textContent = `.m3d{position:relative;width:100%;height:100%}.m3d>img{transition:opacity .3s}.m3d.on>img{opacity:0}
.m3d>model-viewer{position:absolute;inset:0;width:100%;height:100%;background:none;opacity:0;transition:opacity .3s;--poster-color:transparent}
.m3d.on>model-viewer{opacity:1}[data-m3d-ar][hidden]{display:none}
.m3d-wait{position:absolute;inset:2%;width:96%;height:96%;object-fit:contain;pointer-events:none;background:var(--stage,#fff)}.m3d-wait.done{z-index:-1}
.m3d-moods{display:flex;flex-wrap:wrap;gap:6px}.m3d-moods button{border:0;cursor:pointer;font:500 .8rem/1 Jost,sans-serif;padding:8px 10px;border-radius:999px;
  background:color-mix(in srgb,var(--c,#466F9D) 10%,transparent);color:var(--c,#466F9D);-webkit-tap-highlight-color:transparent;touch-action:manipulation}
.m3d-moods [aria-pressed=true]{background:var(--c,#466F9D);color:#fff}.m3d-moods button:disabled{opacity:.35;cursor:default}
@media (prefers-reduced-motion:reduce){.m3d>*{transition:none!important}}`;
    document.head.append(st);
  }
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    io.unobserve(e.target);
    const src = e.target.dataset.m3d, moods = find(root, "m3d-moods", src);
    show(e.target, find(root, "m3d-ar", src), moods).catch(err => { moods?.remove(); console.warn("3D viewer not available", err); });
  }), { rootMargin: "200px" });
  root.querySelectorAll("[data-m3d]").forEach(el => io.observe(el));
  root.querySelectorAll("model[data-m3d-native]").forEach(m => {
    const moods = find(root, "m3d-moods", m.dataset.m3dNative), wait = m.parentElement.querySelector(".m3d-wait");
    if (wait) keepNear(m, wait);
    if (moods) m.ready.then(() => wireMoods(moods, speed => { if (speed) { m.playbackRate = speed; m.play(); } else m.pause(); }))
      .catch(err => { moods.remove(); console.warn("The model did not load", err); });
  });
  root.addEventListener("click", e => {
    const b = e.target.closest("[data-m3d-ar]"); if (!b) return;
    e.preventDefault(); e.stopPropagation();
    if (b.viewer) b.viewer.activateAR(); else openQuickLook(b.dataset.m3dAr);
  });
}
