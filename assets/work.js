// Work page renderer. Used by work/index.html, and importable from Framer by URL (framer/KunalWork.tsx).
// Two views of the same projects, from Kunal's /projects-2 prototype: List (the cards) and Gallery (pictures only,
// at their own proportions). The view is kept in the address, so ?view=gallery opens on the gallery.
// Everything is scoped under .wk. The projects are in data/work-page.json.
import { ROOT, esc, getJSON, loadType, opticalHeadings } from "./site.js?v=20261226c";
import { reveal } from "./reveal.js?v=20261230a";
import { followDevice } from "./dark.js?v=20261230b";
import { readableText, PAGE, AA } from "./palette.js?v=20261230a";

const BLUE = "#91C2EE", INK = "#466F9D"; // Kunal Blue and Dark Blue
const CARD = { light: "#ffffff", dark: "#0a0a0b" };
const GAP = 16;

const CSS = `
/* Squircle corners on cards and images, DESIGN.md rule 4b */
@supports (corner-shape:superellipse(1.4)){:root{--sq:superellipse(1.4);--sq-k:1.25}}
/* ss01 = the single-storey a. The font: shorthand resets it, so set it on every element. */
.wk,.wk *{font-feature-settings:"ss01" !important;box-sizing:border-box}
.wk{--wk-ink:${INK};--wk-ink:color(display-p3 .27451 .435294 .615686);--wk-title:${readableText(BLUE, { on: PAGE.surface, target: AA.large })};--wk-pill:#fff;
  color:var(--wk-ink);font-family:"Jost KD",Jost,Futura,sans-serif;max-width:1200px;margin:0 auto;padding:clamp(40px,8vw,96px) 16px clamp(120px,14vw,180px);-webkit-tap-highlight-color:transparent}
body[framestack-theme="dark"] .wk,body[data-framer-theme="dark"] .wk{--wk-ink:${BLUE};--wk-title:${BLUE};--wk-pill:#1a1a1a}
.wk-head{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:20px 32px;margin:0 0 clamp(24px,4vw,40px)}
.wk-h{font:var(--title);letter-spacing:var(--title-tracking);font-weight:300;color:var(--wk-title);margin:0;text-wrap:balance}

/* The switch, as in the prototype: a quiet pill, the chosen view filled in Kunal Blue. */
.wk-switch{display:flex;gap:4px;padding:6px;border-radius:999px;background:var(--wk-pill);box-shadow:inset 0 0 0 1px rgba(0,0,0,.06)}
.wk-switch button{appearance:none;border:0;background:none;color:inherit;cursor:pointer;display:flex;align-items:center;gap:8px;min-height:44px;padding:0 18px 0 14px;border-radius:999px;
  font:var(--label);letter-spacing:var(--label-tracking);-webkit-tap-highlight-color:transparent}
.wk-switch svg{width:16px;height:16px;flex:none}
.wk-switch button[aria-pressed="true"]{background:${BLUE};color:${readableText(INK, { on: BLUE })}}
.wk-switch button:focus-visible,.wk a:focus-visible{outline:2px solid var(--wk-ink);outline-offset:3px}

.wk ul{list-style:none;margin:0;padding:0}
.wk [hidden]{display:none !important}
.wk img{display:block;max-width:none}

/* List: Kunal's cards. --t colours titles (3:1), --w colours small words (4.5:1), checked on the card they sit on. */
.wk-list{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));grid-auto-rows:389px;gap:${GAP}px}
.wk-list>li{grid-column:span var(--s,1);min-width:0}
.wk-card{position:relative;isolation:isolate;display:flex;flex-direction:column;height:100%;padding:18px;overflow:hidden;text-decoration:none;color:var(--w);
  background:${CARD.light};border-radius:calc(24px*var(--sq-k,1));corner-shape:var(--sq,round);box-shadow:var(--shadow,2px 4px 12px rgba(0,0,0,.08)),inset 0 0 0 1px rgba(0,0,0,.06)}
.wk-top{display:flex;align-items:baseline;justify-content:space-between;gap:12px;color:var(--t)}
.wk-name{font:var(--card);letter-spacing:var(--card-tracking);margin:0}
.wk-year{font:var(--card);letter-spacing:var(--card-tracking);font-variant-numeric:tabular-nums}
.wk-about,.wk-school{font:var(--fine);letter-spacing:var(--fine-tracking);margin:2px 0 0}
.wk-school{font-weight:500}
.wk-pic{flex:1;min-height:0;margin-top:12px;display:flex;justify-content:center;gap:24px}
.wk-pic img{min-width:0;max-width:100%;height:100%;object-fit:contain}
.wk-pic.two img{width:calc(50% - 12px)}
.wk-bleed .wk-pic{margin:0}
.wk-bleed .wk-pic img{position:absolute;left:0;bottom:0;width:100%;height:auto;z-index:-1}
.wk-photo>picture,.wk-photo>picture img{position:absolute;inset:0;width:100%;height:100%;z-index:-2}
.wk-photo>picture img{object-fit:cover;object-position:var(--pos,50% 50%)}
/* A soft wash behind the words, so they read on any photo */
.wk-photo::before{content:"";position:absolute;inset:0 0 auto;height:46%;z-index:-1;background:linear-gradient(var(--wash),transparent)}
.wk-go{position:absolute;right:5px;bottom:5px;width:38px;height:38px;color:var(--t)}
a.wk-card:hover::after{content:"";position:absolute;inset:0;background:color-mix(in srgb,var(--t) var(--hover,1%),transparent);pointer-events:none}

/* Gallery: the pictures and nothing else. JS sets each tile's rows from its own proportions, so the order in the
   page stays the project order for the keyboard and screen readers. */
.wk-gallery{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));grid-auto-rows:1px;column-gap:${GAP}px}
.wk-tile{position:relative;display:block;color:inherit}
.wk-tile img{width:100%;height:auto;aspect-ratio:var(--r)}
.wk-tile.solid img{border-radius:calc(16px*var(--sq-k,1));corner-shape:var(--sq,round)}
.wk-tile .wk-go{right:8px;bottom:8px;width:32px;height:32px}

body[framestack-theme="dark"] .wk-card,body[data-framer-theme="dark"] .wk-card{background:${CARD.dark};box-shadow:inset 0 0 0 1px rgba(255,255,255,.1)}
body[framestack-theme="dark"] .wk-switch,body[data-framer-theme="dark"] .wk-switch{box-shadow:inset 0 0 0 1px rgba(255,255,255,.08)}
body[framestack-theme="dark"] .wk-card:not(.wk-photo),body[data-framer-theme="dark"] .wk-card:not(.wk-photo){--t:var(--t-d);--w:var(--w-d)}

@media (max-width:1023px){
  .wk-list{grid-template-columns:repeat(2,minmax(0,1fr))}
  .wk-list>li{grid-column:span var(--s2,1)}
  .wk-gallery{grid-template-columns:repeat(3,minmax(0,1fr))}
}
@media (max-width:640px){
  .wk-list{grid-template-columns:minmax(0,1fr)}
  .wk-list>li{grid-column:auto}
  .wk-gallery{grid-template-columns:repeat(2,minmax(0,1fr))}
}
`;

const VIEWS = [
  ["list", "List", "M224,128a8,8,0,0,1-8,8H104a8,8,0,0,1,0-16H216A8,8,0,0,1,224,128ZM104,72H216a8,8,0,0,0,0-16H104a8,8,0,0,0,0,16ZM216,184H104a8,8,0,0,0,0,16H216a8,8,0,0,0,0-16ZM48,52A12,12,0,1,0,60,64,12,12,0,0,0,48,52Zm0,64a12,12,0,1,0,12,12A12,12,0,0,0,48,116Zm0,64a12,12,0,1,0,12,12A12,12,0,0,0,48,180Z"],
  ["gallery", "Gallery", "M104,40H56A16,16,0,0,0,40,56v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V56A16,16,0,0,0,104,40Zm0,64H56V56h48v48Zm96-64H152a16,16,0,0,0-16,16v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V56A16,16,0,0,0,200,40Zm0,64H152V56h48v48Zm-96,32H56a16,16,0,0,0-16,16v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V152A16,16,0,0,0,104,136Zm0,64H56V152h48v48Zm96-64H152a16,16,0,0,0-16,16v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V152A16,16,0,0,0,200,136Zm0,64H152V152h48v48Z"],
];
// The chevron circle from the Work cards, with the chevron cut out of the disc.
const GO = `<svg class="wk-go" viewBox="0 0 20 20" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="M10 0a10 10 0 1 1 0 20a10 10 0 1 1 0-20ZM7.9 5.7a1.1 1.1 0 0 0 0 1.56L10.64 10 7.9 12.74a1.1 1.1 0 1 0 1.56 1.56l3.52-3.52a1.1 1.1 0 0 0 0-1.56L9.46 5.7a1.1 1.1 0 0 0-1.56 0Z"/></svg>`;
// The gallery's, from the prototype: a see-through dark disc with a white chevron, so it shows on any picture.
const GO_TILE = `<svg class="wk-go" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="10" fill="#000" fill-opacity=".5"/><path fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" d="M8.6 6.6 12 10l-3.4 3.4"/></svg>`;

// On kunaldutt.co stay on the site (in-page navigation); anywhere else point at it.
const site = h => /(^|\.)kunaldutt\.co$/.test(location.hostname) ? h : "https://kunaldutt.co" + h;
const src = p => esc(ROOT + p);

function colours(p) {
  if (p.cardText) return `--t:${p.cardText};--w:${p.cardText};--wash:rgba(0,0,0,.45)`;
  const on = p.layout === "photo" ? PAGE.surface : CARD.light, d = p.colorDark || p.color;
  return `--t:${readableText(p.color, { on, target: AA.large })};--w:${readableText(p.color, { on })};--t-d:${readableText(d, { on: CARD.dark, target: AA.large })};--w-d:${readableText(d, { on: CARD.dark })};--wash:rgba(255,255,255,.72)`;
}

function card(p, i) {
  const load = i < 3 ? "eager" : "lazy";
  const img = (f, alt) => `<img src="${src(f)}" alt="${esc(alt)}" loading="${load}" decoding="async">`;
  const words = `<div class="wk-top"><h2 class="wk-name">${esc(p.title)}</h2><span class="wk-year">${esc(p.year)}</span></div><p class="wk-about">${esc(p.about)}</p><p class="wk-school">${esc(p.school)}</p>`;
  const pic = p.layout === "photo"
    ? `<picture>${p.phone ? `<source media="(max-width:1023px)" srcset="${src(p.phone)}">` : ""}${img(p.cover, p.alt)}</picture>`
    : `<div class="wk-pic${p.second ? " two" : ""}">${img(p.cover, p.alt)}${p.second ? img(p.second, "") : ""}</div>`;
  const tag = p.link ? "a" : "div";
  return `<li style="--s:${p.size || 1};--s2:${p.tablet || 1}"><${tag} class="wk-card wk-${esc(p.layout)}"${p.link ? ` href="${esc(site(p.link))}"` : ""} style="${colours(p)}${p.position ? `;--pos:${esc(p.position)}` : ""}">${words}${pic}${p.link ? GO : ""}</${tag}></li>`;
}

function tile(p) {
  const tag = p.link ? "a" : "div";
  return `<li><${tag} class="wk-tile${p.cutout ? "" : " solid"}"${p.link ? ` href="${esc(site(p.link))}"` : ""}><img src="${src(p.gallery || p.cover)}" width="${p.width}" height="${p.height}" style="--r:${p.width}/${p.height}" alt="${esc(p.title)}. ${esc(p.alt)}" loading="lazy" decoding="async">${p.link ? GO_TILE : ""}</${tag}></li>`;
}

// Masonry: each picture goes in the shortest column so far, in project order.
function lay(list, projects) {
  const n = getComputedStyle(list).gridTemplateColumns.split(" ").length;
  const w = (list.clientWidth - GAP * (n - 1)) / n;
  if (!(w > 0)) return;
  const y = Array(n).fill(0);
  [...list.children].forEach((li, i) => {
    const c = y.indexOf(Math.min(...y)), h = Math.round(w * projects[i].height / projects[i].width);
    li.style.gridArea = `${y[c] + 1} / ${c + 1} / span ${h} / auto`;
    y[c] += h + GAP;
  });
}

const viewNow = () => (new URLSearchParams(location.search).get("view") || "").toLowerCase() === "gallery" ? "gallery" : "list";

export function renderWork(root, d) {
  if (!document.getElementById("wk-css")) {
    const st = document.createElement("style");
    st.id = "wk-css";
    st.textContent = `@font-face{font-family:"Jost KD";src:url("${ROOT}fonts/Jost-VF.woff2") format("woff2");font-weight:100 900;font-display:swap}` + followDevice(CSS);
    document.head.appendChild(st);
  }
  root.innerHTML = `
  <div class="wk">
    <header class="wk-head">
      <h1 class="wk-h">${esc(d.title)}</h1>
      <div class="wk-switch" role="group" aria-label="View">${VIEWS.map(([id, name, path]) => `<button type="button" data-view="${id}"><svg viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="${path}"/></svg>${name}</button>`).join("")}</div>
    </header>
    <ul class="wk-list">${d.projects.map(card).join("")}</ul>
    <ul class="wk-gallery" hidden>${d.projects.map(tile).join("")}</ul>
  </div>`;
  const list = root.querySelector(".wk-list"), gallery = root.querySelector(".wk-gallery");
  const show = view => {
    list.hidden = view !== "list";
    gallery.hidden = view !== "gallery";
    root.querySelectorAll(".wk-switch button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.view === view)));
    if (view === "gallery") lay(gallery, d.projects);
  };
  root.querySelector(".wk-switch").addEventListener("click", e => {
    const b = e.target.closest("button");
    if (!b) return;
    show(b.dataset.view);
    // Same page, same history entry. Keeps whatever Framer's router stored there.
    const u = new URL(location.href);
    b.dataset.view === "gallery" ? u.searchParams.set("view", "gallery") : u.searchParams.delete("view");
    try { history.replaceState(history.state, "", u); } catch (e) { /* a sandboxed preview can't change its address */ }
  });
  show(viewNow());
  new ResizeObserver(() => gallery.hidden || lay(gallery, d.projects)).observe(root);
}

// Fetch the data and type scale, then render. Used by the GitHub page and the Framer component.
export const mountWork = root => reveal(root, async () => {
  const [, d] = await Promise.all([loadType(), getJSON("data/work-page.json")]);
  renderWork(root, d);
  return { ready: opticalHeadings(root, ".wk-h,.wk-name") };
});
