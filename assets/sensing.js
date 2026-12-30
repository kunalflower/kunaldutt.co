// Rainbow Sensing: the base under Rainbow Bubbles, as a playable floor plan.
// Drawn 1:1 in millimetres from the Base v16 CAD section (z −10). Drag the three parts, rotate them,
// and it tells you if anything hits the wall, the slip-ring zone or another part.
// Same building blocks as the Baby Bubbles page: the site's type scale, page/card colours and 24px cards.
import { ROOT, esc, loadType, opticalHeadings } from "./site.js?v=20261226c";
import { reveal } from "./reveal.js?v=20261230a";
import { followDevice } from "./dark.js?v=20261230b";
import { chevron } from "./icons.js?v=20261226c";

const C = { color: "#2A62B8", colorDark: "#9CC3F5", ink: "#8A2E62", inkDark: "#F0B6D3" };

const CSS = `
/* Squircle corners on cards and images, DESIGN.md rule 4b */
@supports (corner-shape:superellipse(1.4)){:root{--sq:superellipse(1.4);--sq-k:1.25}}
.rs,.rs *{font-feature-settings:"ss01" !important}
.rs{--rs-ink:var(--token-c0c6063f-99de-4982-a866-e8d552315ca4,#27272a);--rs-card:var(--token-9fdb3344-18e9-42cb-9795-df4d7b19463f,#fff);
  --rs-c:${C.color};--rs-pink:${C.ink};--rs-soft:color-mix(in srgb,var(--rs-ink) 60%,transparent);--rs-line:color-mix(in srgb,var(--rs-ink) 30%,transparent);
  --rs-faint:color-mix(in srgb,var(--rs-ink) 7%,transparent);--rs-red:#D9505A;--rs-ok:#2E9D6B;
  color:var(--rs-ink);font-family:"Jost KD",Jost,Futura,sans-serif;max-width:1120px;margin:0 auto;
  padding:clamp(40px,8vw,112px) max(16px,4vw) clamp(120px,14vw,180px)}
body[framestack-theme="dark"] .rs,body[data-framer-theme="dark"] .rs{--rs-soft:color-mix(in srgb,var(--rs-ink) 87%,transparent);--rs-c:${C.colorDark};--rs-pink:${C.inkDark}}
.rs *{box-sizing:border-box}
.rs-hero{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:clamp(24px,5vw,64px);align-items:center}
.rs-img{width:100%;height:auto;display:block;border-radius:calc(24px*var(--sq-k,1));corner-shape:var(--sq,round);aspect-ratio:1;object-fit:cover}
.rs-title{font:var(--title);letter-spacing:var(--title-tracking);margin:0;color:var(--rs-c)}
.rs-headline{font:var(--statement);letter-spacing:var(--statement-tracking);margin:14px 0 0;max-width:22ch;text-wrap:balance;color:var(--rs-pink)}
.rs-intro{font:var(--body);color:var(--rs-soft);margin:22px 0 0;max-width:56ch;text-wrap:pretty}
.rs-facts{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px;margin:clamp(40px,6vw,72px) 0 0}
.rs-fact{background:var(--rs-card);border-radius:calc(24px*var(--sq-k,1));corner-shape:var(--sq,round);padding:clamp(20px,2.5vw,28px)}
.rs-fact b{display:block;font:var(--h1);letter-spacing:var(--h1-tracking);color:var(--rs-c);white-space:nowrap}
.rs-fact span{display:block;font:var(--fine);color:var(--rs-soft);margin:6px 0 0}
.rs-h{font:var(--card);letter-spacing:var(--card-tracking);margin:clamp(56px,8vw,96px) 0 8px}
.rs-lede{font:var(--body);color:var(--rs-soft);margin:0 0 20px;max-width:58ch}
.rs-play{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,320px);gap:16px;align-items:start}
.rs-board{background:var(--rs-card);border-radius:calc(24px*var(--sq-k,1));corner-shape:var(--sq,round);padding:clamp(8px,2vw,24px)}
.rs-board svg{width:100%;height:auto;display:block;touch-action:pan-y;user-select:none;-webkit-user-select:none}
.rs-board .part{cursor:grab;touch-action:none}.rs-board .part:active{cursor:grabbing}
.rs-board .part:focus{outline:none}.rs-board .part:focus-visible rect.body{stroke-dasharray:2 1}
.rs-side{background:var(--rs-card);border-radius:calc(24px*var(--sq-k,1));corner-shape:var(--sq,round);padding:clamp(20px,2.5vw,28px)}
.rs-side h3{font:var(--label);letter-spacing:var(--label-tracking);color:var(--rs-soft);margin:0 0 6px}
.rs-list{display:grid;gap:2px;margin:0 0 14px}
.rs-list button{all:unset;display:grid;grid-template-columns:12px minmax(0,1fr);gap:10px;align-items:center;padding:8px 10px;margin:0 -10px;border-radius:12px;cursor:pointer;font:var(--fine)}
.rs-list button[aria-pressed="true"]{background:var(--rs-faint);font-weight:500}
.rs-list button:focus-visible{outline:2px solid var(--rs-c)}
.rs-dot{width:12px;height:12px;border-radius:4px}
.rs-info{font:var(--fine);color:var(--rs-soft);min-height:5.5em}
.rs-info b{color:var(--rs-ink);font-weight:500}
.rs-good{color:var(--rs-ok);font-weight:500}.rs-bad{color:var(--rs-red);font-weight:500}
.rs-row{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0 0}
.rs-row button{font:var(--fine);font-weight:500;min-height:40px;padding:6px 14px;border-radius:999px;border:0;background:var(--rs-faint);color:var(--rs-ink);cursor:pointer}
.rs-row button:hover{background:color-mix(in srgb,var(--rs-c) var(--hover,1%),transparent)}
.rs-row button:focus-visible{outline:2px solid var(--rs-c);outline-offset:2px}
.rs-check{display:flex;gap:8px;align-items:center;font:var(--fine);min-height:36px;margin:8px 0 0;cursor:pointer}
.rs-check input{accent-color:var(--rs-c);width:16px;height:16px}
.rs-how{font:var(--fine);color:var(--rs-soft);margin:14px 0 0}
.rs-cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:16px}
.rs-card{background:var(--rs-card);border-radius:calc(24px*var(--sq-k,1));corner-shape:var(--sq,round);padding:clamp(22px,3vw,32px)}
.rs-card h3{font:var(--card);letter-spacing:var(--card-tracking);margin:0}
.rs-card p{font:var(--body);color:var(--rs-soft);margin:8px 0 0}
.rs-card i{display:inline-block;width:12px;height:12px;border-radius:4px;margin-right:10px;vertical-align:1px}
.rs-next{display:block;margin:clamp(56px,8vw,96px) 0 0;background:var(--rs-card);border-radius:calc(24px*var(--sq-k,1));corner-shape:var(--sq,round);padding:clamp(24px,3.5vw,40px);color:inherit;text-decoration:none}
.rs-next p:first-child{font:var(--label);letter-spacing:var(--label-tracking);color:var(--rs-soft);margin:0 0 6px}
.rs-next h3{font:var(--title);letter-spacing:var(--title-tracking);margin:0;color:var(--rs-c)}
.rs-next p{font:var(--body);color:var(--rs-soft);margin:10px 0 0;max-width:56ch}
.rs-next:hover h3{text-decoration:underline;text-underline-offset:6px;text-decoration-thickness:2px}
.rs-foot{font:var(--fine);color:var(--rs-soft);margin:48px 0 0}
.rs-foot a{color:inherit}
@media (max-width:860px){.rs-hero{grid-template-columns:1fr}.rs-play{grid-template-columns:1fr}.rs-facts{grid-template-columns:repeat(2,minmax(0,1fr))}}
`;

// Base v16 inner wall, top half (y ≥ 0), left to right. The base is mirror-symmetric about the x axis.
const HALF = [[-100.1,22.5],[-90.4,22.5],[-89.6,22.7],[-88.9,23.2],[-88.5,24],[-87.5,27.4],[-86.4,30.7],[-85.6,32.3],[-84.5,33.7],[-83.2,34.8],[-81.6,35.5],[-79.9,36],[-78.1,36],[-76.4,35.6],[-74.7,35.3],[-73,35.3],[-71.4,35.7],[-69.9,36.5],[-68.6,37.6],[-67.6,39],[-66.9,40.6],[-66.6,42.2],[-66.6,43.9],[-67.1,45.6],[-67.9,47.1],[-69,48.3],[-70.2,49.6],[-71.1,51.2],[-71.6,52.9],[-71.7,54.6],[-71.4,56.4],[-70.8,58],[-69.8,59.5],[-66,63.7],[-61.9,67.7],[-57.6,71.4],[-53,74.8],[-48.3,77.9],[-43.4,80.8],[-38.3,83.3],[-33,85.5],[-27.7,87.4],[-22.2,89],[-16.6,90.2],[-14.9,90.3],[-13.1,90.1],[-11.5,89.4],[-10,88.4],[-8.8,87.2],[-7.9,85.6],[-7.3,84],[-6.8,82.3],[-5.9,80.9],[-4.7,79.7],[-3.3,78.8],[-1.7,78.2],[0,78],[1.7,78.2],[3.3,78.8],[4.7,79.7],[5.9,80.9],[6.8,82.3],[7.3,84],[7.9,85.6],[8.8,87.1],[10,88.4],[11.5,89.4],[13.1,90],[14.9,90.3],[16.6,90.2],[20.1,89.5],[23.5,88.6],[24.4,88.6],[25.1,88.9],[25.7,89.6],[30.6,97.9],[69.5,75.4],[64.7,67.1],[64.5,66.3],[64.6,65.4],[65,64.7],[67.4,62.1],[69.8,59.5],[70.8,58],[71.4,56.4],[71.7,54.6],[71.6,52.9],[71.1,51.2],[70.2,49.7],[69,48.3],[68,47.1],[67.2,45.7],[66.7,44.1],[66.6,42.5],[66.8,40.9],[67.3,39.4],[68.2,38],[69.4,36.9],[70.8,36],[72.3,35.5],[74,35.3],[75.6,35.4],[77.1,35.9],[78.5,36.7],[79.6,37.4],[80.7,37.9],[81.6,38],[82.4,37.9],[83.2,37.4],[83.7,36.6],[84,35.8],[84,34.1],[83.6,32.5],[82.9,31],[82,29.6],[80.7,28.5],[79.3,27.7],[77.7,27.2],[76,27],[36.4,27],[35.6,26.9],[34.8,26.5],[34.2,25.9],[33.8,25.1],[33.7,24.3],[33.7,24.1],[33.8,23.4],[34.1,22.7],[34.6,22.1],[80,22.1],[80,26.5],[87.8,26.5],[87.9,26],[88.3,24.9],[88.6,23.7],[88.9,22.6],[89.2,21.4],[89.4,20.2],[89.7,19.1],[89.9,17.9],[90.2,16.7],[90.4,15.5],[90.6,14.3],[90.8,13.2],[90.9,12],[91.1,10.8],[91.2,9.6],[91.3,8.4],[91.4,7.2],[91.5,6],[91.6,4.8],[91.6,3.6],[91.7,2.4],[91.7,1.2],[91.7,0]];
const WALL = [[-100.1,-22.5], ...HALF, ...HALF.slice(0, -1).reverse().map(([x, y]) => [x, -y])];
const BOSSES = [[72.7,-42],[-72.8,-42],[-72.8,42],[0,84],[72.7,42],[0,-84]];
const RADARS = [60, 180, 300];
const RADAR_COL = { 60: "#E08A2E", 180: "#7B4FD9", 300: "#2E9D6B" };

const PARTS = [
  { id: "seloky", short: "USB-C power", name: "USB-C power trigger, asks the charger for 20 V", w: 27.4, h: 9, col: "#8A2E62", x: -45.2, y: 78.2, a: 120 },
  { id: "buck", short: "Buck converter", name: "Buck converter, 20 V down to 5 V (64 × 28)", w: 64, h: 28, col: "#D9505A", x: -35.5, y: -61.5, a: 150 },
  { id: "unit", short: "Nano ESP32", name: "Nano ESP32 on a Perma-Proto board (51 × 43)", w: 50.8, h: 43.2, col: "#2A62B8", x: 61.8, y: 0, a: 0 },
];
const KEY = "rs-base-planner-v1";

function planner(box) {
  const NS = "http://www.w3.org/2000/svg";
  const $ = s => box.querySelector(s);
  const s = $("svg"), listEl = $(".rs-list"), info = $(".rs-info"), cWire = $("#rs-wires");
  let P; try { P = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { P = null; }
  if (!Array.isArray(P) || P.length !== PARTS.length) P = PARTS.map(p => ({ ...p }));
  let sel = "unit", hist = [], drag = null;

  const el = (t, a, p) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); (p || s).appendChild(e); return e; };
  const pts = l => l.map(p => p[0] + "," + -p[1]).join(" ");
  const pol = (r, d) => [r * Math.cos(d * Math.PI / 180), r * Math.sin(d * Math.PI / 180)];
  const deg = (x, y) => (Math.atan2(y, x) * 180 / Math.PI + 360) % 360;
  const corners = p => { const c = Math.cos(p.a * Math.PI / 180), n = Math.sin(p.a * Math.PI / 180); return [[-1,-1],[1,-1],[1,1],[-1,1]].map(([u, v]) => { const lx = u * p.w / 2, ly = v * p.h / 2; return [p.x + lx * c - ly * n, p.y + lx * n + ly * c]; }); };
  const inPoly = (pt, poly) => { let inside = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > pt[1]) !== (yj > pt[1]) && pt[0] < (xj - xi) * (pt[1] - yi) / (yj - yi) + xi) inside = !inside; } return inside; };
  const samples = p => { const c = corners(p), o = []; for (let i = 0; i < 4; i++) { const a = c[i], b = c[(i + 1) % 4], n = Math.max(2, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.5)); for (let k = 0; k < n; k++) o.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); } return o; };
  const overlap = (A, B) => { const ca = corners(A), cb = corners(B); for (const c of [ca, cb]) for (let i = 0; i < 2; i++) { const ax = [c[i + 1][1] - c[i][1], c[i][0] - c[i + 1][0]], pr = q => q.map(v => v[0] * ax[0] + v[1] * ax[1]), a = pr(ca), b = pr(cb); if (Math.max(...a) < Math.min(...b) || Math.max(...b) < Math.min(...a)) return false; } return true; };
  const gap = p => { let m = 1e9; for (const q of samples(p)) for (const v of WALL) m = Math.min(m, Math.hypot(v[0] - q[0], v[1] - q[1])); return m; };
  const check = p => {
    const iss = [], sm = samples(p);
    if (p.id !== "seloky" && sm.some(q => !inPoly(q, WALL))) iss.push("hits the wall");
    if (sm.some(q => Math.hypot(q[0], q[1]) < 15) || inPoly([0, 0], corners(p))) iss.push("is in the slip ring's space");
    for (const o of P) if (o !== p && overlap(o, p)) iss.push("overlaps the " + o.short.toLowerCase());
    return iss;
  };

  function draw() {
    s.textContent = "";
    el("circle", { cx: 0, cy: 0, r: 105, fill: "var(--rs-faint)", stroke: "var(--rs-line)", "stroke-width": .4 });
    el("polygon", { points: pts(WALL), fill: "var(--rs-card)", stroke: "var(--rs-line)", "stroke-width": .4, "stroke-linejoin": "round" });
    for (const b of BOSSES) el("circle", { cx: b[0], cy: -b[1], r: 2, fill: "var(--rs-card)", stroke: "var(--rs-line)", "stroke-width": .3 });
    for (let a = 0; a < 360; a += 30) { const [x, y] = pol(112, a); el("text", { x, y: -y + 1.2, "font-size": 3.6, "text-anchor": "middle", fill: "var(--rs-soft)" }).textContent = a + "°"; }
    for (const a of RADARS) {
      const [x, y] = pol(96, a), g = el("g", { transform: `translate(${x},${-y}) rotate(${-a - 90})` });
      el("rect", { x: -22, y: -2, width: 44, height: 4, rx: 1, fill: RADAR_COL[a] }, g);
      const [tx, ty] = pol(87, a); el("text", { x: tx, y: -ty + 1, "font-size": 3.2, "text-anchor": "middle", fill: "var(--rs-soft)" }).textContent = "radar";
    }
    el("circle", { cx: 0, cy: 0, r: 15, fill: "none", stroke: "var(--rs-line)", "stroke-width": .35, "stroke-dasharray": "2 1.3" });
    el("circle", { cx: 0, cy: 0, r: 5, fill: "var(--rs-faint)", stroke: "var(--rs-ink)", "stroke-width": .35 });
    el("text", { x: 0, y: 21, "font-size": 3, "text-anchor": "middle", fill: "var(--rs-soft)" }).textContent = "slip ring";
    const by = Object.fromEntries(P.map(p => [p.id, p]));
    if (cWire.checked) {
      const W = (a, b, c, d) => el("line", { x1: a[0], y1: -a[1], x2: b[0], y2: -b[1], stroke: c, "stroke-width": .8, "stroke-dasharray": d || "none", "stroke-linecap": "round", opacity: .8 });
      const S = [by.seloky.x, by.seloky.y], B = [by.buck.x, by.buck.y], U = [by.unit.x, by.unit.y];
      W(S, [0, 0], "#D9505A"); W(S, B, "#D9505A"); W(B, U, "#D9505A", "2.5 1.5");
      for (const a of RADARS) W(pol(90, a), U, RADAR_COL[a], "1 1");
    }
    for (const p of P) {
      const bad = check(p).length, on = p.id === sel;
      const g = el("g", { class: "part", transform: `translate(${p.x},${-p.y}) rotate(${-p.a})`, "data-id": p.id, tabindex: 0, role: "button", "aria-label": `${p.short}. Drag to move, R to turn, arrow keys to nudge.` });
      el("rect", { class: "body", x: -p.w / 2, y: -p.h / 2, width: p.w, height: p.h, rx: 1.5, fill: p.col + "30", stroke: bad ? "#D9505A" : p.col, "stroke-width": on ? 1.1 : .5 }, g);
      if (p.id === "unit") { el("rect", { x: -22.5, y: -9, width: 45, height: 18, rx: 1, fill: p.col, opacity: .75 }, g); el("circle", { cx: -20, cy: 0, r: 2, fill: "var(--rs-card)" }, g); }
      if (p.id === "buck") for (const [x, y, w, h, l] of [[21, 7, 10, 7, "IN"], [-31, 7, 10, 7, "OUT"]]) { el("rect", { x, y, width: w, height: h, rx: .8, fill: p.col, opacity: .85 }, g); el("text", { x: x + w / 2, y: y + h / 2 + 1, "font-size": 2.4, "text-anchor": "middle", fill: "#fff" }, g).textContent = l; }
      el("text", { x: 0, y: 1.2, "font-size": 3.4, "text-anchor": "middle", fill: "var(--rs-ink)", "font-weight": 500, transform: `rotate(${p.a > 90 && p.a < 270 ? 180 : 0})` }, g).textContent = p.id === "unit" ? "Nano" : p.id === "buck" ? "buck" : "USB-C";
      g.addEventListener("pointerdown", down);
      g.addEventListener("focus", () => { if (sel !== p.id) { sel = p.id; side(); } });
    }
    side();
    try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) {}
  }
  function side() {
    listEl.innerHTML = P.map(p => `<button type="button" data-id="${p.id}" aria-pressed="${p.id === sel}"><span class="rs-dot" style="background:${p.col}"></span><span>${esc(p.name)}</span></button>`).join("");
    const p = P.find(q => q.id === sel), iss = check(p);
    info.innerHTML = `<b>${esc(p.short)}</b><br>${Math.hypot(p.x, p.y).toFixed(0)} mm out, at ${deg(p.x, p.y).toFixed(0)}° · turned ${((p.a % 360) + 360) % 360}°<br>${p.id === "seloky" ? "sits in the wall's USB-C opening" : `${gap(p).toFixed(1)} mm from the wall`}<br>` + (iss.length ? `<span class="rs-bad">${esc(iss.join(", "))}</span>` : `<span class="rs-good">Fits. No clashes.</span>`);
  }
  const svgPt = e => { const pt = s.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; const q = pt.matrixTransform(s.getScreenCTM().inverse()); return [q.x, -q.y]; };
  function down(e) {
    const p = P.find(q => q.id === e.currentTarget.dataset.id); sel = p.id; hist.push(JSON.stringify(P));
    const m = svgPt(e); drag = { p, dx: p.x - m[0], dy: p.y - m[1] }; s.setPointerCapture(e.pointerId); draw(); e.preventDefault();
  }
  s.addEventListener("pointermove", e => { if (!drag) return; const m = svgPt(e); drag.p.x = Math.round((m[0] + drag.dx) * 2) / 2; drag.p.y = Math.round((m[1] + drag.dy) * 2) / 2; draw(); });
  s.addEventListener("pointerup", () => { drag = null; });
  s.addEventListener("pointercancel", () => { drag = null; });
  const rot = d => { hist.push(JSON.stringify(P)); const p = P.find(q => q.id === sel); p.a = ((p.a + d) % 360 + 360) % 360; draw(); };
  s.addEventListener("keydown", e => {
    if (e.key === "r" || e.key === "R") { rot(e.shiftKey ? -15 : 15); e.preventDefault(); refocus(); return; }
    const k = { ArrowLeft: [-.5, 0], ArrowRight: [.5, 0], ArrowUp: [0, .5], ArrowDown: [0, -.5] }[e.key];
    if (k) { const p = P.find(q => q.id === sel); p.x += k[0]; p.y += k[1]; draw(); e.preventDefault(); refocus(); }
  });
  const refocus = () => { const g = s.querySelector(`[data-id="${sel}"]`); g && g.focus({ preventScroll: true }); };
  listEl.addEventListener("click", e => { const b = e.target.closest("[data-id]"); if (b) { sel = b.dataset.id; draw(); } });
  $("#rs-l").onclick = () => rot(15); $("#rs-r").onclick = () => rot(-15);
  $("#rs-undo").onclick = () => { if (hist.length) { P = JSON.parse(hist.pop()); draw(); } };
  $("#rs-reset").onclick = () => { hist.push(JSON.stringify(P)); P = PARTS.map(p => ({ ...p })); draw(); };
  cWire.onchange = draw;
  draw();
}


export const mountCase = root => reveal(root, async () => {
  await loadType();
  if (!document.getElementById("rs-css")) {
    const st = document.createElement("style"); st.id = "rs-css";
    st.textContent = `@font-face{font-family:"Jost KD";src:url("${ROOT}fonts/Jost-VF.woff2") format("woff2");font-weight:100 900;font-display:swap}` + followDevice(CSS);
    document.head.appendChild(st);
  }
  root.innerHTML = `
  <article class="rs">
    <section class="rs-hero"><div>
    <h1 class="rs-title">Rainbow Sensing</h1>
    <p class="rs-headline">Everything that lets Rainbow Bubbles notice you fits in a base 20 mm tall.</p>
    <p class="rs-intro">Under the vase is a round, 3D-printed base. Three radars sit around its edge, one every 120°, so someone can walk up from any side. In the middle, a slip ring keeps the centre clear for the part that turns. Around it go three things: USB-C power, a converter that brings it down to 5 V, and a Nano ESP32 that reads the radars. The trick was getting all of that to fit.</p>
    </div>
    <img class="rs-img" src="${ROOT}sensing/plate.jpg" width="1100" height="1097" alt="The finished base held in two hands: a white 3D-printed ring around a clear blue acrylic plate, engraved around its edge with kunaldutt.co, Rainbow Bubbles, Designed by Kunal Dutt, New York City and Parsons MFA DT.">
    </section>

    <div class="rs-facts">
      <div class="rs-fact"><b>3</b><span>radars, 120° apart</span></div>
      <div class="rs-fact"><b>20 V to 5 V</b><span>USB-C in, stepped down</span></div>
      <div class="rs-fact"><b>⌀ 210</b><span>mm across the base</span></div>
      <div class="rs-fact"><b>20 mm</b><span>of height for everything</span></div>
    </div>

    <h2 class="rs-h">Try fitting it yourself</h2>
    <p class="rs-lede">This is the base from above at real size, cut through the CAD model halfway up. The radars, the screw bosses and the slip ring are fixed. Drag the other three parts around and turn them. It tells you when something hits the wall or another part.</p>
    <div class="rs-play">
      <div class="rs-board"><svg viewBox="-118 -118 236 236" role="group" aria-label="The base from above, with parts you can move"></svg></div>
      <div class="rs-side">
        <h3>Parts</h3>
        <div class="rs-list"></div>
        <div class="rs-info" aria-live="polite"></div>
        <div class="rs-row"><button type="button" id="rs-l">⟲ Turn</button><button type="button" id="rs-r">⟳ Turn</button></div>
        <label class="rs-check"><input type="checkbox" id="rs-wires" checked> Show wires</label>
        <div class="rs-row"><button type="button" id="rs-undo">Undo</button><button type="button" id="rs-reset">Back to my layout</button></div>
        <p class="rs-how">On a keyboard: Tab to a part, R turns it, arrow keys nudge it.</p>
      </div>
    </div>

    <h2 class="rs-h">Where it all landed</h2>
    <div class="rs-cards">
      <div class="rs-card"><h3><i style="background:#8A2E62"></i>USB-C power</h3><p>A small trigger board asks the charger for 20 V. It sits in a notch in the wall so the cable plugs straight in.</p></div>
      <div class="rs-card"><h3><i style="background:#D9505A"></i>Buck converter</h3><p>It has no mounting holes, so it drops in between two screw bosses with about 3 mm to spare at each end. Only its screw terminals are used.</p></div>
      <div class="rs-card"><h3><i style="background:#2A62B8"></i>Nano ESP32</h3><p>Soldered to a quarter-size Perma-Proto board and pushed out against the wall, opposite the power, so every radar can reach it.</p></div>
    </div>

    <a class="rs-next" href="https://kunaldutt.co/rainbowbubbles"><p>The machine it sits under</p><h3>Rainbow Bubbles ${chevron("right")}</h3><p>The bubble machine itself: the curved acrylic shell, the wand wheel and the rainbow maker.</p></a>
    <p class="rs-foot">More of my work: <a href="https://kunaldutt.co/work">kunaldutt.co/work</a></p>
  </article>`;
  const ready = opticalHeadings(root); // every display heading, not just the title
  planner(root.querySelector(".rs-play"));
  return { ready };
});
