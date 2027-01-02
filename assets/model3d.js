// 3D models in any browser. Each model is three files in spatial/models/: <name>.usdz, <name>.glb and <name>.jpg.
// Safari 27 and Vision Pro get Apple's <model> with the USDZ. Every other browser gets Google's model-viewer with the GLB.
// The poster shows first, and stays if neither works. How to add a model: tools/ar/README.md.
import MODEL_INFO from "./models3d.js";

const MODELS = new URL("../spatial/models/", import.meta.url).href;
const VIEWER = new URL("vendor/model-viewer-4.4.0.min.js", import.meta.url).href;
const native = "HTMLModelElement" in window;
/** Vision Pro, the one Safari with WebXR. Its <model> has real depth, so it is worth keeping there. */
// Safari 27 on a Mac has both too, so it also asks for a coarse pointer, which is how eyes and fingers count on the headset.
export const headset = native && "xr" in navigator && matchMedia("(any-pointer:coarse)").matches;
// AR Quick Look: iPhone, iPad and Vision Pro. Macs answer false.
const quickLook = document.createElement("a").relList.supports("ar");
// Where the viewer stands: turn, height, distance. tools/ar/poster.mjs takes the posters from the same place.
const VIEWS = { "bus-stop": { "camera-orbit": "-24deg 74deg 78%", exposure: ".9" } };
export const viewOf = name => ({ "camera-orbit": "-30deg 72deg auto", "shadow-intensity": ".6", "environment-image": "neutral", ...VIEWS[name] });
// What tools/ar/make.py wrote about each model that moves: its speeds, where 1 is the animation as made, and whether it
// has an AR file. Apple's AR viewer can't hear the page's buttons, so in that file tapping the model changes its speed.
const infoOf = src => MODEL_INFO[src.split("/").pop()] || {};
for (const [name, { view }] of Object.entries(MODEL_INFO)) if (view) VIEWS[name] = view;
// See-through models on the Work page, drawn as tinted acrylic. A sheet of acrylic is pale through its face and deep at its
// cut edges, where you look along the sheet, so each material here has a face and an edge, both red, green, blue, opacity.
// The colors follow the photos of the real machines. `lid` is the height above which a blue sheet is clear, as the real box's is.
const CLEAR = [[.8, .86, .95, .1], [.62, .72, .88, .5]];
const ACRYLIC = {
  "bubble-box": { material_16: [[.05, .2, .66, .3], [.005, .01, .24, .93]], material_22: [[.42, .07, .24, .32], [.17, .003, .035, .9]], material_55: [[.3, .1, .42, .34], [.16, .015, .13, .8]], material_23: CLEAR, lid: .048 },
  "bubble-machine": { "Light blue exterior acrylic": [[.06, .2, .6, .33], [.005, .06, .42, .88]], "Blue acrylic": [[.005, .02, .17, .74], [0, .008, .1, .94]], "Pink acrylic": [[.5, .012, .11, .58], [.26, .002, .05, .9]], "Clear acrylic": CLEAR },
};
// Which corners of a mesh are on a cut edge. Triangles that touch make a part. Most of a sheet faces one way, so what
// faces another way is its edge. 0 is a face and 1 an edge, and a lid's are -1 and -2.
function edgesOf(geometry, lid = Infinity) {
  const at = geometry.attributes.position, n = geometry.index ? geometry.index.count : at.count, corner = i => (geometry.index ? geometry.index.getX(i) : i);
  const ids = new Map(), up = [], top = i => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; };
  const weld = new Int32Array(at.count).fill(-1);
  for (let i = 0; i < at.count; i++) {
    const key = [at.getX(i), at.getY(i), at.getZ(i)].map(v => Math.round(v * 1e5)).join();
    if (!ids.has(key)) { ids.set(key, up.length); up.push(up.length); }
    weld[i] = ids.get(key);
  }
  for (let i = 0; i < n; i += 3) { const a = top(weld[corner(i)]); up[top(weld[corner(i + 1)])] = a; up[top(weld[corner(i + 2)])] = a; }
  const parts = new Map(), low = new Map(), tris = [];
  for (let i = 0; i < at.count; i++) { const p = top(weld[i]); low.set(p, Math.min(low.get(p) ?? Infinity, at.getY(i))); }
  for (let i = 0; i < n; i += 3) {
    const [a, b, c] = [0, 1, 2].map(k => corner(i + k)), u = [at.getX(b) - at.getX(a), at.getY(b) - at.getY(a), at.getZ(b) - at.getZ(a)], v = [at.getX(c) - at.getX(a), at.getY(c) - at.getY(a), at.getZ(c) - at.getZ(a)];
    const x = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], area = Math.hypot(...x) || 1e-12, way = x.map(q => q / area), part = top(weld[a]);
    if (!parts.has(part)) parts.set(part, []);
    // The directions a part faces, either way along each counted together, and how much of it faces each.
    const ways = parts.get(part), same = ways.find(w => Math.abs(w.way[0] * way[0] + w.way[1] * way[1] + w.way[2] * way[2]) > .97);
    same ? same.area += area : ways.push({ way, area });
    tris.push([a, b, c, part, way]);
  }
  for (const ways of parts.values()) ways.sort((a, b) => b.area - a.area);
  const edge = new Float32Array(at.count);
  for (const [a, b, c, part, way] of tris) {
    const f = parts.get(part)[0].way, off = Math.abs(f[0] * way[0] + f[1] * way[1] + f[2] * way[2]) < .7;
    edge[a] = edge[b] = edge[c] = low.get(part) > lid ? (off ? -2 : -1) : +off;
  }
  return edge;
}
// Face and edge go to the shader. There the tint deepens where the sheet is seen at a slant, because light crosses more of
// it, and reflections stay bright however clear the sheet is.
function glaze(material, [face, edge]) {
  const vec = c => `vec4(${c.map(x => x.toFixed(3)).join()})`;
  material.onBeforeCompile = shader => {
    shader.vertexShader = shader.vertexShader.replace("#include <common>", "#include <common>\nattribute float cut;varying float vCut;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvCut=cut;");
    shader.fragmentShader = shader.fragmentShader.replace("#include <common>", "#include <common>\nvarying float vCut;")
      .replace("#include <color_fragment>", `#include <color_fragment>\nfloat side=step(.5,vCut)+step(vCut,-1.5);vec4 sheet=vCut<-.5?mix(${vec(CLEAR[0])},${vec(CLEAR[1])},side):mix(${vec(face)},${vec(edge)},side);float slant=clamp(abs(dot(normalize(vNormal),normalize(vViewPosition))),.22,1.);diffuseColor=vec4(sheet.rgb,1.-pow(1.-sheet.a,mix(1./slant,1.,side)));`)
      .replace("#include <opaque_fragment>", "float shine=clamp(max(totalSpecular.r,max(totalSpecular.g,totalSpecular.b)),0.,1.),cover=diffuseColor.a+shine*(1.-diffuseColor.a);gl_FragColor=vec4((totalDiffuse*diffuseColor.a+totalSpecular)/max(cover,.001),cover);");
  };
  material.customProgramCacheKey = () => `acrylic ${face} ${edge}`;
  material.roughness = .05;
  material.needsUpdate = true;
}
export function acrylic(viewer, name) {
  const looks = ACRYLIC[name], key = Object.getOwnPropertySymbols(viewer).find(k => viewer[k]?.isScene); // model-viewer keeps its scene to itself
  if (!looks || !key) return;
  const meshes = [], done = new Set();
  viewer[key].traverse(o => { if (o.isMesh && looks[o.material?.name]) meshes.push(o); });
  for (const m of meshes) {
    const g = m.geometry, at = g.attributes.position;
    if (!g.attributes.cut) { const cut = at.clone(); cut.array = edgesOf(g, looks.lid); cut.itemSize = 1; cut.count = at.count; g.setAttribute("cut", cut); }
    if (!done.has(m.material)) { done.add(m.material); glaze(m.material, looks[m.material.name]); }
  }
  viewer[key].queueRender?.();
}
// Vision Pro's AR viewer gets the copy with stronger tints, because the others look washed out there.
const arFile = src => `${src}${headset ? "-vision" : infoOf(src).ar ? "-ar" : ""}.usdz`;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

/** The picture part. Call watchModels() once it is on the page. `orbit: false` leaves turning the model to spatial CSS.
    `still` is a picture to use in place of the usual poster. `whole` stands back until all of the model shows. `clear` asks for a model you can see through to the page
    behind, which Apple's <model> can't do, so it uses model-viewer everywhere. `vision` shows Vision Pro the copy made for
    it, <name>-vision.usdz (tools/ar/vision.py), over <name>-vision.webp, a picture from the same side and at the same size.
    No environmentmap: with one, models sometimes came up black in the simulator. */
export function modelHTML(name, label, { orbit = true, still, clear = false, vision = false, whole = false } = {}) {
  const src = MODELS + esc(name), text = `${esc(label)}, 3D model`;
  const poster = `<img src="${still ? esc(still) : `${src}.jpg`}" alt="${text}" loading="lazy">`;
  return native && !clear
    ? `<model data-m3d-native="${src}" loop ${orbit ? 'stagemode="orbit"' : ""} aria-label="${text}"><source src="${src}${vision && headset ? "-vision.usdz?v=7" : ".usdz"}" type="model/vnd.usdz+zip">${poster}</model>${vision && headset ? `<img class="m3d-wait" src="${src}-vision.webp?v=6" alt="">` : ""}`
    : `<div class="m3d" data-m3d="${src}"${clear ? " data-tint" : ""}${whole ? " data-whole" : ""} data-label="${text}">${poster}</div>`;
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
  customElements.get("model-viewer").minimumRenderScale = 1; // it drops to a quarter of the pixels on a slow moment, and a still model stays that way
  const v = document.createElement("model-viewer");
  const set = { ...viewOf(src.split("/").pop()), src: src + ".glb", "ios-src": arFile(src), alt: box.dataset.label, "camera-controls": "", "disable-zoom": "", "touch-action": "pan-y",
    "interaction-prompt": "none", ar: "", "ar-modes": "webxr scene-viewer quick-look" };
  if ("whole" in box.dataset) set["camera-orbit"] = set["camera-orbit"].replace(/\S+$/, "auto");
  for (const [k, value] of Object.entries(set)) v.setAttribute(k, value);
  v.innerHTML = '<span slot="ar-button"></span><span slot="progress-bar"></span>'; // our own button and poster instead
  v.addEventListener("load", () => {
    if ("tint" in box.dataset) acrylic(v, src.split("/").pop());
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
