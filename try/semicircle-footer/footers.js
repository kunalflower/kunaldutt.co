// Five rough half circle footers, drawn to the size of the screen. The line runs along the curve, after Kunal's engraved ring.
import { mountPill } from "./work/pill.js?v=1";

const LINE = "In a world where you can be anything, be kind", YEAR = new Date().getFullYear();
const CREDITS = ["Designed by Kunal", "in California & NYC", `© ${YEAR} Kunal Dutt`];
// The gallery's bubble colours, and how often each comes up.
const DOTS = [["#91C2EE", 6], ["#466F9D", 3], ["#A7BDB1", 4], ["#AAC2DC", 3], ["#E4C3D7", 3], ["#E6C1F7", 2], ["#E3BA59", 2], ["#E94A4E", 1]].flatMap(([c, k]) => Array(k).fill(c));
const TAKES = ["Dome", "Ring", "Rainbow", "Bubbles", "Horizon"];

const root = document.documentElement, stage = document.getElementById("stage"), pickBar = document.getElementById("pick"), q = new URLSearchParams(location.search);
document.getElementById("year").textContent = YEAR;
if (q.has("vision") || (/Macintosh/.test(navigator.userAgent) && navigator.xr && navigator.maxTouchPoints > 0)) root.classList.add("wk-vision");

const esc = s => s.replace(/&/g, "&amp;");
const pen = document.createElement("canvas").getContext("2d");
const wide = s => (pen.font = '500 100px "Jost KD"', pen.measureText(s).width / 100); // in ems
let seed = 7;
const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// A full circle that starts at its foot, so halfway round it is the top.
const ringPath = (id, x, y, r) => `<path id="${id}" fill="none" d="M${x} ${y + r}A${r} ${r} 0 0 1 ${x} ${y - r}A${r} ${r} 0 0 1 ${x} ${y + r}"/>`;
// Words along the top of a circle whose letters stand on radius r. `cut` adds the light lower edge of an engraving.
function curved(words, x, y, r, size, cls, cut) {
  const id = `c${Math.round(r * 10)}`, t = (c, dy) => `<text class="${c}" font-size="${size}" ${dy ? `transform="translate(0 ${dy})"` : ""}><textPath href="#${id}" startOffset="50%">${esc(words)}</textPath></text>`;
  return `<defs>${ringPath(id, x, y, r)}</defs><g class="line" style="transform-origin:${x}px ${y}px">${cut ? t("cut", Math.max(1, size * .045)) : ""}${t(cls)}</g>`;
}
const half = (x, y, r, fill) => `<path d="M${x - r} ${y}A${r} ${r} 0 0 1 ${x + r} ${y}Z" fill="${fill}"/>`;
const credits = (x, foot, size, cls) => CREDITS.map((c, i) => `<text class="${cls}" x="${x}" y="${foot - (2 - i) * size * 1.4}" font-size="${size}" style="font-weight:400">${esc(c)}</text>`).join("");

// Fills an area with dots that never touch. `room(x, y)` is how far a point is from anything solid.
function pack(x0, y0, x1, y1, most, least, gap, room) {
  const cell = Math.max(5, most / 7), dots = [];
  let left = [];
  for (let y = y0; y <= y1; y += cell) for (let x = x0; x <= x1; x += cell) {
    const px = x + (rand() - .5) * cell, py = y + (rand() - .5) * cell, r = Math.min(most, room(px, py));
    if (r > least) left.push({ x: px, y: py, r, luck: 1 - rand() * .3 });
  }
  while (left.length && dots.length < 500) {
    const b = left.reduce((a, p) => p.r * p.luck > a.r * a.luck ? p : a), { x, y, r } = b;
    dots.push({ x, y, r });
    left = left.filter(p => (p.r = Math.min(p.r, Math.hypot(p.x - x, p.y - y) - r - gap)) > least);
  }
  return dots;
}
const draw = (dots, o = .85) => dots.map(d => `<circle class="dot" cx="${d.x.toFixed(1)}" cy="${d.y.toFixed(1)}" r="${d.r.toFixed(1)}" fill="${DOTS[Math.floor(rand() * DOTS.length)]}" opacity="${o}"/>`).join("");

let take = TAKES.find(t => t.toLowerCase() === location.hash.slice(1)) || TAKES[0];
function render() {
  seed = 7;
  const W = root.clientWidth, H = innerHeight, bar = document.querySelector(".pd").getBoundingClientRect(), nav = H - bar.top + 18; // the strip the menu floats in
  const side = Math.max(8, Math.min(24, W * .018)), gap = Math.max(10, Math.min(24, W * .018)), x = W / 2;
  const R = Math.max(150, Math.min(W / 2 - side, 470, H - nav - 90)), above = Math.max(260, H * .7);
  const em = wide(LINE), small = Math.max(14, Math.min(20, R * .078));
  const fit = (r, arc) => r * arc / em; // the size that makes the line span `arc` radians
  let art, height, solid;

  if (take === "Horizon") {
    const P = W * .75, top = above, cy = top + P, size = Math.min(44, (W - 36) / wide("In a world where you can be anything,") * .94), kind = Math.min(170, W * .2);
    const r1 = P - size * 1.75, r2 = r1 - kind * 1.02, foot = top + size * 1.75 + kind * 1.02 + small * 6.4;
    height = Math.max(foot + nav + 6, top + P - Math.sqrt(P * P - W * W / 4) + nav);
    art = `<circle cx="${x}" cy="${cy}" r="${P}" fill="var(--blue)"/><rect x="0" y="${cy}" width="${W}" height="${height}" fill="var(--blue)"/>` + curved("In a world where you can be anything,", x, cy, r1, size, "on") + curved("be kind", x, cy, r2, kind, "on") + credits(x, foot, small, "on");
    solid = (px, py) => Math.hypot(px - x, py - cy) - P - gap;
  } else {
    const y = above + R;
    height = y + nav;
    let reach = R;
    if (take === "Dome") {
      const size = fit(R, 2.75) / (1 + 1.5 * 2.75 / em), r = R - size * 1.5;
      art = half(x, y, R, "var(--blue)") + curved(LINE, x, y, r, size, "on") + credits(x, y - R * .2, small * 1.1, "on");
    } else if (take === "Ring") {
      const size = fit(R, 2.8) / (1 + 1.45 * 2.8 / em), band = size * 2.25;
      art = `<path d="M${x - R} ${y}A${R} ${R} 0 0 1 ${x + R} ${y}H${x + R - band}A${R - band} ${R - band} 0 0 0 ${x - R + band} ${y}Z" fill="var(--blue)"/>` + curved(LINE, x, y, R - size * 1.45, size, "on", true) + credits(x, y - R * .16, small * 1.05, "page");
    } else if (take === "Rainbow") {
      const size = fit(R, 2.8) / (1 + 1.3 * 2.8 / em), band = size * 1.95, thin = R * .068;
      let r = R - band;
      art = half(x, y, R, "var(--blue)");
      for (const c of ["#A7BDB1", "#E3BA59", "#E94A4E", "#E4C3D7"]) { art += half(x, y, r, c); r -= thin; }
      art += half(x, y, r, "var(--page)") + curved(LINE, x, y, R - size * 1.3, size, "on") + credits(x, y - R * .1, small, "page");
    } else {
      const size = fit(R, 2.75) / (1 + 2.75 / em), B = R - size * 1.5, own = B * .44, oy = y - own;
      const inner = pack(x - B, y - B, x + B, y, B * .2, B * .022, Math.max(3, B * .018), (px, py) => Math.min(B - Math.hypot(px - x, py - y), y - py, Math.hypot(px - x, py - oy) - own - Math.max(3, B * .018)));
      art = draw(inner, 1) + `<circle cx="${x}" cy="${oy}" r="${own}" fill="var(--blue)"/>` + credits(x, oy + small * 1.65, Math.min(small, own * .19), "on") + curved(LINE, x, y, R - size * .95, size, "page");
    }
    solid = (px, py) => py <= y ? Math.hypot(px - x, py - y) - reach - gap : Math.max(py - y, Math.abs(px - x) - reach) - gap;
  }
  const menu = { l: x - bar.width / 2, t: height - nav + 18 };
  const field = pack(-20, -30, W + 20, height - 12, Math.max(40, Math.min(92, W * .11)), Math.max(7, W * .008), gap, (px, py) => Math.min(solid(px, py), take === "Horizon" ? 1e4 : Math.hypot(Math.max(0, Math.abs(px - x) - bar.width / 2), Math.max(0, menu.t - py)) - gap));
  stage.style.height = `${height}px`;
  stage.querySelector("svg")?.remove();
  stage.insertAdjacentHTML("afterbegin", `<svg viewBox="0 0 ${W} ${height}" aria-hidden="true">${draw(field)}${art}</svg>`);
  pickBar.querySelectorAll("[data-take]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.take === take)));
}
const end = () => scrollTo(0, document.body.scrollHeight);

const sun = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor"/><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
pickBar.innerHTML = TAKES.map(t => `<button type="button" data-take="${t}">${t}</button>`).join("") + `<button type="button" id="mode" aria-label="Dark mode">${sun}</button>`;
const dark = on => { root.classList.toggle("dark", on); document.getElementById("mode").setAttribute("aria-label", on ? "Light mode" : "Dark mode"); };
const device = matchMedia("(prefers-color-scheme:dark)");
// The device's setting, unless the page's viewer names one.
const theme = () => dark(root.dataset.theme ? root.dataset.theme === "dark" : device.matches);
theme();
new MutationObserver(theme).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
device.addEventListener("change", theme);
pickBar.addEventListener("click", e => {
  const b = e.target.closest("button");
  if (b?.id === "mode") return dark(!root.classList.contains("dark"));
  if (b) { take = b.dataset.take; render(); end(); location.hash = take.toLowerCase(); }
});
addEventListener("hashchange", () => { take = TAKES.find(t => t.toLowerCase() === location.hash.slice(1)) || take; render(); end(); });
// Tapping a bubble changes its colour.
stage.addEventListener("click", e => { if (e.target.matches(".dot")) e.target.setAttribute("fill", DOTS[Math.floor(Math.random() * DOTS.length)]); });
let was = innerWidth;
addEventListener("resize", () => { if (innerWidth !== was) { was = innerWidth; render(); end(); } }); // a phone's own bars change only the height

mountPill();
history.scrollRestoration = "manual";
await document.fonts.load('500 20px "Jost KD"');
render();
end();
