// Work page renderer. Used by work/index.html, and importable from Framer by URL (framer/KunalWork.tsx).
// Two views of the same projects, from Kunal's /projects-2 prototype: List (the cards) and Gallery (loose
// things, where paintings keep their square corners, ceramics are loose, and a project with a 3D model is a pill of
// two circles, the model and a photo). Bubbles fill the space between, in the colours of the dots at the
// bottom of the live page. They change colour, and clicking one shuffles everything. Gallery comes first. The view is kept in the address, so ?view=list opens on the list.
// Everything is scoped under .wk. The projects are in data/work-page.json.
import { ROOT, esc, getJSON, loadType, opticalHeadings } from "./site.js?v=20261226c";
import { reveal } from "./reveal.js?v=20261230a";
import { followDevice } from "./dark.js?v=20261230b";
import { bubbles } from "./r5-work-bubbles.js?v=20270101m";
import { ringLabel, nameSize } from "./r3-ring-label.js?v=20270101m";
import { arButtonHTML, headset, modelHTML, watchModels } from "./model3d.js?v=20270102c";
import { readableText, PAGE, AA } from "./palette.js?v=20261230a";

const BLUE = "#91C2EE", INK = "#466F9D"; // Kunal Blue and Dark Blue
const CARD = { light: "#ffffff", dark: "#0a0a0b" };
const GAP = 16;

const CSS = `
/* Squircle corners on cards and images, DESIGN.md rule 4b */
@supports (corner-shape:superellipse(1.4)){:root{--sq:superellipse(1.4);--sq-k:1.25}}
/* ss01 = the single-storey a. The font: shorthand resets it, so set it on every element. */
.wk,.wk *{font-feature-settings:"ss01" !important;box-sizing:border-box}
.wk{--wk-ink:${INK};--wk-ink:color(display-p3 .27451 .435294 .615686);--wk-page:${PAGE.surface};--wk-pill:#fff;
  color:var(--wk-ink);font-family:"Jost KD",Jost,Futura,sans-serif;padding:49px 0 clamp(120px,14vw,180px);overflow:hidden;-webkit-tap-highlight-color:transparent}
body[framestack-theme="dark"] .wk,body[data-framer-theme="dark"] .wk{--wk-ink:${BLUE};--wk-page:${PAGE.dark};--wk-pill:#1a1a1a}
.wk-head,.wk-list,.wk-none{width:min(1168px,100% - 32px);margin-inline:auto}
.wk-head{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:16px 32px;margin-bottom:30px}
.wk-h{font:var(--title);font-size:90px;line-height:1;letter-spacing:-.04em;font-weight:400;color:${BLUE};margin:0 0 -8px;white-space:pre-line}

/* The view button, a round piece of the menu pill at the bottom left. It slips away as you scroll down. */
.wk-view{position:fixed;z-index:2147483000;left:max(16px,env(safe-area-inset-left));bottom:max(32px,env(safe-area-inset-bottom));width:53px;height:53px;padding:0;display:grid;place-items:center;border:0;border-radius:50%;cursor:pointer;
  background:rgba(145,194,238,.8);-webkit-backdrop-filter:blur(9px);backdrop-filter:blur(9px);box-shadow:inset 0 0 0 1px rgba(255,255,255,.38),0 6px 24px rgba(0,0,0,.13);color:#044D7E;transition:transform .35s cubic-bezier(.2,.8,.2,1),opacity .25s,visibility .35s}
.wk-view svg{width:28px;height:28px}
.wk-view.away:not(:focus-visible){transform:translateY(calc(100% + 40px));opacity:0;visibility:hidden}
@media (max-width:640px){body:has(.pd-find:focus-within) .wk-view{opacity:0;visibility:hidden}}
@media (prefers-reduced-motion:reduce){.wk-view{transition:none}}
.wk-view:focus-visible,.wk a:focus-visible{outline:2px solid var(--wk-ink);outline-offset:3px}

.wk ul{list-style:none;margin-block:0;padding:0}
.wk [hidden]{display:none !important}
.wk img{display:block;max-width:none}

/* List: Kunal's cards. Same colours as the live page. In the dark they are checked, and lifted if needed. */
.wk-list{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));grid-auto-rows:389px;gap:${GAP}px}
.wk-list>li{grid-column:span var(--s,1);min-width:0}
.wk-card{position:relative;isolation:isolate;display:flex;flex-direction:column;height:100%;padding:18px;overflow:hidden;text-decoration:none;color:var(--t);
  background:${CARD.light};border-radius:calc(24px*var(--sq-k,1));corner-shape:var(--sq,round);box-shadow:var(--shadow,2px 4px 12px rgba(0,0,0,.08)),inset 0 0 0 1px rgba(0,0,0,.06)}
.wk-top{display:flex;align-items:baseline;justify-content:space-between;gap:12px;color:var(--t)}
.wk-name{font:var(--card);letter-spacing:var(--card-tracking);margin:0}
.wk-year{font:var(--card);letter-spacing:var(--card-tracking);font-variant-numeric:tabular-nums}
.wk-about,.wk-school{font:var(--fine);letter-spacing:0;color:var(--w);margin:4px 0 0}
.wk-school{font-weight:500;display:flex;align-items:center;gap:8px;margin-top:6px}
.wk-school svg{width:19px;height:19px;flex:none}
.wk-brief{display:none}
.wk-pic{flex:1;min-height:0;margin-top:8px;padding:var(--pad,0);display:flex;justify-content:center;gap:24px}
.wk-pic img{min-width:0;max-width:100%;height:100%;object-fit:contain}
.wk-pic.two img{width:calc(50% - 12px)}
.wk-bleed .wk-pic{margin:0}
.wk-bleed .wk-pic img{position:absolute;left:0;bottom:0;width:100%;height:auto;z-index:-1}
.wk-photo>picture,.wk-photo>picture img{position:absolute;inset:0;width:100%;height:100%;z-index:-2}
.wk-photo>picture img{object-fit:cover;object-position:var(--pos,50% 50%)}
.wk-go{position:absolute;right:5px;bottom:5px;width:38px;height:38px;color:var(--t)}
a.wk-card:hover::after{content:"";position:absolute;inset:0;background:color-mix(in srgb,var(--t) var(--hover,1%),transparent);pointer-events:none}

/* The list as capsules. Each round end is as tall as the capsule, so the work sits flush in it. */
.wk-list.rows{display:flex;flex-direction:column;gap:14px}
.wk-row{--h:132px;position:relative;display:flex;align-items:center;height:var(--h);border-radius:999px;background:var(--wk-pill);color:var(--t);text-decoration:none;box-shadow:inset 0 0 0 1px rgba(0,0,0,.05)}
.wk-says{flex:1;min-width:0;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,15em);column-gap:24px;align-items:baseline;padding:0 28px 0 calc(var(--h)*.36)}
.wk-row .wk-about{grid-column:1;margin:2px 0 0}
.wk-where{grid-column:2;grid-row:1;font:var(--fine);color:var(--w)}
.wk-art{display:flex;justify-content:flex-end;flex:none;height:100%;width:calc(var(--h)*2)}
.wk-art.many img{width:calc(var(--h)*.66)}
.wk-art img{height:var(--h);width:var(--h);object-fit:contain}
.wk-art .full{object-fit:cover;border-radius:50%}
.wk-art .loose{padding:calc(var(--h)*.15)} /* square corners stay inside the round end */
.wk-row .wk-go{right:calc(var(--h)*.146);bottom:calc(var(--h)*.146);width:26px;height:26px;transform:translate(35%,35%)}

/* Gallery: large projects with bubbles between them, in the colours of the dots at the bottom of the live page. JS places them (lay, below).
   Paintings keep their square corners, ceramics are loose, and a 3D model shares a two-circle pill with a photo. */
.wk-gallery{--stage:${CARD.light};position:relative;margin-top:8px}
.wk-gallery li,.wk-dot{position:absolute;width:var(--w);height:var(--d)}
.wk-gallery{--bubbles:var(--bubbles-full,1)}
.wk-gallery.calm{--bubbles:var(--bubbles-calm,.45)}
.wk-dot{opacity:var(--bubbles);border-radius:50%;cursor:pointer;transition:background 620ms cubic-bezier(.2,.7,.2,1),opacity .3s}
@media (prefers-reduced-motion:reduce){.wk-dot{transition:none}}
.wk-orb{position:relative;display:grid;grid-template:100%/100%;place-items:center;height:100%;aspect-ratio:1;border-radius:50%;color:inherit}
.wk-orb>img{width:var(--fit,100%);height:var(--fit,100%);object-fit:contain}
.wk-orb.round>img{object-fit:cover;object-position:var(--pos,50% 50%);border-radius:50%}
.wk-orb.disc{background:${CARD.light}}
.wk-duo{display:flex;justify-content:space-between;height:100%;border-radius:999px;background:var(--wk-pill)}
.wk-3d{position:relative;height:100%;aspect-ratio:1;border-radius:50%;overflow:hidden;background:var(--stage)}
.wk-3d .m3d,.wk-3d model{position:absolute;inset:2%;width:96%;height:96%}
.wk-3d .m3d>img,.wk-3d model>img{width:100%;height:100%;object-fit:contain}
.wk-3d model{display:block;background-color:var(--stage)} /* <model> needs a solid colour */
.wk-3d model-viewer{cursor:grab}
.wk-3d model-viewer:active{cursor:grabbing}
/* 14.6% is where a circle's edge meets its diagonal, so the buttons sit just inside the curve. */
.wk-orb .wk-go,.wk-ar{position:absolute;right:14.6%;bottom:14.6%;width:clamp(22px,14%,32px);height:auto;aspect-ratio:1;transform:translate(35%,35%)}
.wk-orb.cornered .wk-go{right:var(--right);bottom:var(--foot);transform:none} /* tucked into the corner of a square picture, see cornerOf */
/* A name on the ring (ring-label.js). The work draws in to make room, then lifts as the name straightens under it. */
.wk-gallery li>:first-child{transition:transform .45s cubic-bezier(.2,.7,.2,1)}
.wk-gallery li.say{z-index:2}
.wk-gallery li.say>:first-child{transform:scale(var(--in,.82))}
.wk-gallery li>.wk-orb:not(.round,.disc){--in:.75} /* square corners need more room inside the ring */
.wk-gallery li.flat>:first-child{transform:translateY(-4.5%) scale(var(--in,.82))}
.wk-say{position:absolute;left:50%;top:50%;color:var(--say);font-family:"Jost KD",Jost,sans-serif;font-weight:500;font-kerning:none;font-variant-ligatures:none;white-space:nowrap;pointer-events:none;opacity:0;transition:opacity .25s}
.say>.wk-say{opacity:1}
.wk-say i{position:absolute;left:0;bottom:-.25em;font-style:normal;line-height:1;transform-origin:50% calc(100% - .25em);font-feature-settings:"ss01"}
@media (prefers-reduced-motion:reduce){.wk-gallery li>:first-child,.wk-say{transition:none}}
.wk-ar{padding:0;border:0;border-radius:50%;background:rgba(0,0,0,.5);color:#fff;cursor:pointer;display:grid;place-items:center}
.wk-ar[hidden]{display:none}
.wk-film{position:relative;height:100%;aspect-ratio:1}
.wk-film video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;border-radius:50%;opacity:0;transition:opacity 620ms ease;pointer-events:none}
.wk-film video.on{opacity:1}
.wk-film .wk-ar{right:auto;left:14.6%;transform:translate(-35%,35%)}
.wk-film .wk-go{z-index:1}
/* Pappus: no capsule, just the two circles and the chain round them, which goes quiet while the name is there. */
.pappus .wk-duo{background:none}
.wk-gallery.calm .wk-dot.link{opacity:calc(var(--bubbles)*1.55)}
.wk-gallery .wk-dot.link.hush{opacity:.14}
.wk-gallery.ink{--stage:#14161a}
.wk-gallery.ink .wk-duo{background:#14161a}
.close .wk-duo>*,.cover .wk-duo>*{flex:none}
.close .wk-3d+*,.cover .wk-3d+*{margin-left:calc(-1*var(--lap))}
.cover .wk-3d{z-index:1;background:none;overflow:visible}
.edge [data-edge=l] .wk-duo{flex-direction:row-reverse;border-radius:0 999px 999px 0}
.edge [data-edge=r] .wk-duo{border-radius:999px 0 0 999px}
.edge .wk-3d{flex:none}
.edge .wk-3d+*{flex:1;min-width:0;aspect-ratio:auto}
.edge .wk-film>.wk-orb{width:100%;aspect-ratio:auto}
.edge [data-edge=l] .wk-duo>:last-child,.edge [data-edge=l] .wk-duo :is(.wk-orb,.wk-orb>img,video){border-radius:0 999px 999px 0}
.edge [data-edge=r] .wk-duo>:last-child,.edge [data-edge=r] .wk-duo :is(.wk-orb,.wk-orb>img,video){border-radius:999px 0 0 999px}
.edge [data-edge=l]>:first-child{transform-origin:0 50%}
.edge [data-edge=r]>:first-child{transform-origin:100% 50%}
.edge [data-edge=r] .wk-duo .wk-go{right:max(16px,env(safe-area-inset-right));transform:translate(0,35%)}
/* Over: one wide scene. The photo or film is sharp on the right, a soft mirrored copy of it carries on behind the model
   (backdrops, below), and the model floats on top with nothing solid behind it. */
.wk-back{display:none}
.over .wk-duo{position:relative;isolation:isolate;overflow:hidden}
.over .wk-back{display:block;position:absolute;inset:-9%;width:118%;height:118%;filter:blur(7px)}
.over .wk-duo>.wk-film,.over .wk-duo>.wk-orb{position:absolute;inset:0 0 0 auto;width:62%;height:100%;aspect-ratio:auto;border-radius:0;-webkit-mask-image:linear-gradient(90deg,transparent,rgba(0,0,0,.5) 14%,#000 30%);mask-image:linear-gradient(90deg,transparent,rgba(0,0,0,.5) 14%,#000 30%)}
.over .wk-film>.wk-orb{width:100%;aspect-ratio:auto;border-radius:0}
.over .wk-duo .wk-orb>img,.over .wk-film video{border-radius:0}
.over .wk-duo .wk-3d{position:absolute;inset:0 50% 0 0;z-index:1;aspect-ratio:auto;border-radius:0;background:none}
.over .wk-duo .wk-go{right:12.5%;transform:none}
.over .wk-film .wk-ar{left:26%;transform:translate(0,35%)}
.wk-ar::after{content:"";position:absolute;inset:-10px;border-radius:50%}
.wk-ar svg{width:58%;height:58%}
.wk-none{font:var(--body);letter-spacing:var(--body-tracking);margin-block:0}

body[framestack-theme="dark"] .wk-card,body[data-framer-theme="dark"] .wk-card{background:${CARD.dark};box-shadow:inset 0 0 0 1px rgba(255,255,255,.1)}
body[framestack-theme="dark"] .wk-say,body[data-framer-theme="dark"] .wk-say{color:var(--say-d)}
body[framestack-theme="dark"] .wk-gallery,body[data-framer-theme="dark"] .wk-gallery{--stage:#1a1a1a}
body[framestack-theme="dark"] .wk-orb.disc,body[data-framer-theme="dark"] .wk-orb.disc{background:#1a1a1a}
body[framestack-theme="dark"] .wk-row,body[data-framer-theme="dark"] .wk-row,body[framestack-theme="dark"] .wk-card:not(.wk-photo),body[data-framer-theme="dark"] .wk-card:not(.wk-photo){--t:var(--t-d);--w:var(--w-d)}

@media (max-width:1023px){
  .wk-list{grid-template-columns:repeat(2,minmax(0,1fr))}
  .wk-list>li{grid-column:span var(--s2,1)}
}
@media (max-width:640px){
  .wk-list{grid-template-columns:minmax(0,1fr)}
  .wk-h{font-size:clamp(56px,18.4vw,72px)}
  .wk-list>li{grid-column:auto}
  .wk-row{--h:104px}.wk-says{display:block;padding-right:10px}.wk-says>*{display:block}.wk-row .wk-name{font-size:19px;line-height:1.15;letter-spacing:-.01em}.wk-row .wk-about{display:none}.wk-row .wk-where{font-size:13px;margin-top:4px}
  .wk-art{width:auto}.wk-art img+img{margin-left:calc(var(--h)*-.42)}.wk-art.many img+img{margin-left:-14px}.wk-art.many{padding-right:8px}
  .wk-brief{display:inline}.wk-brief+.wk-long{display:none}
  .wk-pic.two img{width:100%}.wk-pic.two img+img{display:none}
  .wk-collage>picture img{object-fit:contain;object-position:50% 100%;background:#efe8de}
}
`;

// Each view's icon is a small drawing of it: touching circles among bubbles of every size, and the wide and narrow cards.
const VIEWS = {
  gallery: ["gallery", "Show the gallery", '<circle cx="8.500" cy="8" r="5.500"/><circle cx="19.500" cy="8" r="5.500"/><circle cx="5" cy="19" r="2.600" opacity=".55"/><rect x="10.500" y="16" width="8" height="9.500"/><circle cx="23.300" cy="18" r="2.700" opacity=".55"/><circle cx="22.500" cy="24" r="1.600" opacity=".55"/><circle cx="6.500" cy="24.600" r="1.500" opacity=".55"/>'],
  list: ["list", "Show the list", '<rect x="2.500" y="4" width="14.500" height="9" rx="2.600"/><rect x="19" y="4" width="6.500" height="9" rx="2.600" opacity=".55"/><rect x="2.500" y="15" width="6.500" height="9" rx="2.600" opacity=".55"/><rect x="11" y="15" width="14.500" height="9" rx="2.600"/>'],
};
// The chevron circle from the Work cards.
const CHEVRON = 'fill="none" stroke="#fff" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round" d="M8.4 6.2 12.2 10l-3.8 3.8"';
const GO = `<svg class="wk-go" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="10" fill="currentColor" fill-opacity=".88"/><path ${CHEVRON}/></svg>`;
// In the gallery a fine white rim keeps the disc apart from a picture of the same colour.
const GO_RIM = GO.replace('r="10"', 'r="9.6" stroke="#fff" stroke-opacity=".75" stroke-width=".8"');
// The pin beside each school, from the live cards.
const PIN = `<svg viewBox="0 0 20.283 19.932" fill="currentColor" aria-hidden="true"><path d="M19.922 9.97c0 5.499-4.463 9.962-9.961 9.962C4.473 19.932 0 15.469 0 9.97 0 4.482 4.473.01 9.96.01c5.499 0 9.962 4.472 9.962 9.96ZM7.656 6.202c0 1.035.684 1.895 1.602 2.178v5.049c0 1.474.244 2.802.703 2.802.469 0 .693-1.298.693-2.802v-5.05a2.256 2.256 0 0 0 1.612-2.177A2.3 2.3 0 0 0 9.96 3.906a2.307 2.307 0 0 0-2.305 2.295Z"/></svg>`;
// Phosphor "cube", for seeing a model in your room.
const PLAY = `<svg viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M240,128a15.740,15.740,0,0,1-7.600,13.510L88.320,229.650a16,16,0,0,1-16.200.3A15.860,15.860,0,0,1,64,216.130V39.870a15.860,15.860,0,0,1,8.120-13.820,16,16,0,0,1,16.200.3L232.400,114.490A15.740,15.740,0,0,1,240,128Z"/></svg>`;
const PAUSE = `<svg viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M216,48V208a16,16,0,0,1-16,16H160a16,16,0,0,1-16-16V48a16,16,0,0,1,16-16h40A16,16,0,0,1,216,48ZM96,32H56A16,16,0,0,0,40,48V208a16,16,0,0,0,16,16H96a16,16,0,0,0,16-16V48A16,16,0,0,0,96,32Z"/></svg>`;
const CUBE = `<svg viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M223.68,66.15,135.68,18a15.88,15.88,0,0,0-15.36,0l-88,48.17a16,16,0,0,0-8.32,14v95.64a16,16,0,0,0,8.32,14l88,48.17a15.88,15.88,0,0,0,15.36,0l88-48.17a16,16,0,0,0,8.32-14V80.18A16,16,0,0,0,223.68,66.15ZM128,32l80.34,44L128,120,47.66,76ZM40,90l80,43.78v85.79L40,175.82Zm96,129.57V133.82L216,90v85.78Z"/></svg>`;

// On kunaldutt.co stay on the site (in-page navigation); anywhere else point at it.
// "/presidio" is a page on kunaldutt.co. A link without the slash is a page in this repository that Framer doesn't have yet.
const site = h => h[0] !== "/" ? ROOT + h : /(^|\.)kunaldutt\.co$/.test(location.hostname) ? h : "https://kunaldutt.co" + h;
const src = p => esc(ROOT + p);

function colours(p) {
  if (p.cardText) return `--t:${p.cardText};--w:${p.cardText}`;
  const d = p.colorDark || p.color;
  return `--t:${p.color};--w:${p.color};--t-d:${readableText(d, { on: CARD.dark, target: AA.large })};--w-d:${readableText(d, { on: CARD.dark })}`;
}

function card(p, i) {
  const load = i < 3 ? "eager" : "lazy";
  const img = (f, alt) => `<img src="${src(f)}" alt="${esc(alt)}" loading="${load}" decoding="async">`;
  const words = `<div class="wk-top"><h2 class="wk-name">${p.brief ? `<span class="wk-brief">${esc(p.brief)}</span><span class="wk-long">${esc(p.title)}</span>` : esc(p.title)}</h2><span class="wk-year">${esc(p.year)}</span></div><p class="wk-about">${esc(p.about)}</p><p class="wk-school">${PIN}${esc(p.school)}</p>`;
  const pic = p.layout === "photo"
    ? `<picture>${p.phone ? `<source media="(max-width:640px)" srcset="${src(p.phone)}">` : ""}${img(p.cover, p.alt)}</picture>`
    : `<div class="wk-pic${p.second ? " two" : ""}">${img(p.cover, p.alt)}${p.second ? img(p.second, "") : ""}</div>`;
  const tag = p.link ? "a" : "div";
  return `<li style="--s:${p.size || 1};--s2:${p.tablet || 1}"><${tag} class="wk-card wk-${esc(p.layout)}${p.collage ? " wk-collage" : ""}"${p.link ? ` href="${esc(site(p.link))}"` : ""} style="${colours(p)}${p.position ? `;--pos:${esc(p.position)}` : ""}${p.pad ? `;--pad:${esc(p.pad)}` : ""}">${words}${pic}${p.link ? GO : ""}</${tag}></li>`;
}

// The same projects as horizontal capsules. The words start on the left, and the work fills the round end on the right.
function row(p) {
  const img = (f, cls = "") => `<img class="${cls}" src="${src(f)}" alt="" loading="lazy" decoding="async"${p.focus && cls === "full" ? ` style="object-position:${esc(p.focus)}"` : ""}>`;
  const art = p.model ? img(p.still) + img(p.photo, "full") : p.pieces ? p.pieces.slice(0, 3).map(f => img(f)).join("") : img(p.gallery || p.cover, p.shape === "round" ? "full" : p.shape === "disc" ? "" : "loose");
  // The project's colour, deepened where small words in it would be too pale to read on white.
  const d = p.colorDark || p.color, ink = `--t:${readableText(p.color, { on: CARD.light, target: AA.large })};--w:${readableText(p.color, { on: CARD.light })};--t-d:${readableText(d, { on: CARD.dark, target: AA.large })};--w-d:${readableText(d, { on: CARD.dark })}`;
  const tag = p.link ? "a" : "div";
  return `<li><${tag} class="wk-row"${p.link ? ` href="${esc(site(p.link))}"` : ""} style="${ink}"><span class="wk-says"><span class="wk-name" role="heading" aria-level="2">${esc(p.title)}</span><span class="wk-about">${esc(p.about)}</span><span class="wk-where">${esc(p.school)}, ${esc(p.year)}</span></span><span class="wk-art${p.pieces ? " many" : ""}">${art}</span>${p.link ? GO_RIM : ""}</${tag}></li>`;
}

const LOOSE = "112%"; // the ceramics have air round them in their files
const picture = (f, alt) => `<img src="${src(f)}" alt="${esc(alt)}" loading="lazy" decoding="async">`;

const seeThrough = () => (pill === "over" || pill === "cover") && !headset;
const stage = p => modelHTML(p.model, p.title, { still: ROOT + p.still, clear: seeThrough() }) + arButtonHTML(p.model, "wk-ar", CUBE);

function orb(p) {
  const name = ` data-name="${esc(p.brief || p.title)}" style="--t:${p.color};--say:${readableText(p.color, { on: PAGE.surface })};--say-d:${readableText(p.colorDark || p.color)}"`, vars = `${p.fit ? `--fit:${esc(p.fit)}` : ""}${p.focus ? `;--pos:${esc(p.focus)}` : ""}`, tag = p.link ? "a" : "div", href = p.link ? ` href="${esc(site(p.link))}"` : "";
  const alt = `${p.title}. ${p.alt}`, circle = (f, cls, over = "", corner = cls ? "" : cornerOf(f, p.fit)) => `<${tag} class="wk-orb ${cls}${corner && "cornered"}" style="${vars}${corner}"${href}>${picture(f, alt)}${over}${p.link ? GO_RIM : ""}</${tag}>`;
  // The photo opens the project. The model doesn't, so turning it never leaves the page.
  const photo = p.model && circle(p.photo, "round", p.film ? `<video src="${src(p.film)}" muted loop playsinline preload="none" aria-hidden="true" tabindex="-1"></video>` : "");
  if (p.model) return [`<li data-cells="2"${name}><div class="wk-duo"><canvas class="wk-back" width="64" height="32" aria-hidden="true"></canvas><div class="wk-3d">${stage(p)}</div>${p.film ? `<div class="wk-film">${photo}<button class="wk-ar" type="button" aria-label="Play the film">${PLAY}</button></div>` : photo}</div></li>`];
  // Loose pieces of one project. Each opens the project; the keyboard and screen readers meet it once.
  if (p.pieces) return p.pieces.map((f, i) => `<li${name} data-outline="${esc(f)}" data-fit="${LOOSE}"${i ? ' aria-hidden="true"' : ""}><${tag} class="wk-orb" style="--fit:${LOOSE}"${href}${i ? ' tabindex="-1"' : ""}>${picture(f, i ? "" : alt)}</${tag}></li>`);
  return [`<li${name}${p.shape ? "" : ` data-outline="${esc(p.gallery || p.cover)}" data-fit="${esc(p.fit || "")}"`}>${circle(p.gallery || p.cover, p.shape || "")}</li>`];
}

// The projects in order, with the loose pieces spread evenly between them.
function mix(projects) {
  const whole = projects.filter(p => !p.pieces).flatMap(orb), loose = projects.filter(p => p.pieces).flatMap(orb);
  const step = whole.length / (loose.length || 1), out = [];
  whole.forEach((h, i) => { out.push(h); while (loose.length && out.length - i - 1 < Math.floor((i + 1) / step)) out.push(loose.shift()); });
  return out.concat(loose).join("");
}

// The dots' colours and how often each comes up, and the random generator, from the live footer (ConfettiTile v9 in Framer).
const DOTS = [["#91C2EE", 6], ["#466F9D", 3], ["#A7BDB1", 4], ["#AAC2DC", 3], ["#E4C3D7", 3], ["#E6C1F7", 2], ["#E3BA59", 2], ["#E94A4E", 1]].flatMap(([c, k]) => Array(k).fill(c));
const mulberry = a => () => { a = (a + 0x6d2b79f5) | 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

// The outline of a thing in the gallery, in px round its centre. A capsule or a circle is worked out, a loose picture has
// been traced (scripts/outlines.py). `squeeze` draws a capsule's two ends closer, for the name that runs round it.
let OUTLINES = {};
function outlineOf(li, size, step, squeeze = 1) {
  const reach = OUTLINES[li.dataset.outline], fit = (parseFloat(li.dataset.fit) || 100) / 100, half = li.dataset.cells ? step / 2 * squeeze : 0;
  return Array.from({ length: 72 }, (_, i) => {
    const a = i / 72 * Math.PI * 2, r = reach ? reach[i] * fit * size : size / 2;
    return [Math.cos(a) * r + Math.sign(Math.round(Math.cos(a) * 1e6)) * half, Math.sin(a) * r];
  });
}

// Where a picture's bottom right corner is, as distances from the right and bottom of its box, so the chevron can sit
// just inside it. Nothing for a shape with no corner there, whose chevron sits on its edge like a circle's.
function cornerOf(file, fit) {
  const k = (parseFloat(fit) || 100) / 100, line = (OUTLINES[file] || []).map((r, i) => [Math.cos(i * Math.PI / 36) * r * k, Math.sin(i * Math.PI / 36) * r * k]);
  const x = Math.max(...line.map(p => p[0])), y = Math.max(...line.map(p => p[1])), tip = Math.max(...line.map(p => p[0] + p[1]));
  return line.length && tip > (x + y) * .88 ? `;--right:${(53.5 - x * 100).toFixed(1)}%;--foot:${(53.5 - y * 100).toFixed(1)}%` : "";
}

// "calm" has fewer, softer bubbles, "full" has all of them in full colour. Kunal is choosing between them.
let mood = "calm";
// A capsule's model and photo are two circles "touching" or "apart", or touch with the model on "dark", or
// touch inside a "pappus" chain of bubbles, or the model floats "over" the photo.
// "close" tucks the photo's circle into the model's empty margin, "cover" lets the model stand partly in front of it, and
// "edge" runs the capsule off the side of the page. Vision Pro shows "over" and "cover" as "touching". Being compared too.
let pill = "touching";
// The list as "cards", Kunal's own, or as horizontal capsules.
let rows = false;

// Places everything. `salt` 0 keeps the project order; any other number is a shuffle.
function lay(list, salt = 0) {
  const w = list.clientWidth;
  if (!w) return;
  const rand = mulberry(salt + 11), things = [...list.querySelectorAll("li")];
  if (salt) for (let i = things.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [things[i], things[j]] = [things[j], things[i]]; }
  const cells = things.map(li => +li.dataset.cells || 1);
  list.classList.toggle("calm", mood === "calm");
  list.classList.toggle("pappus", pill === "pappus");
  list.classList.toggle("over", pill === "over" && !headset);
  list.classList.toggle("ink", pill === "dark");
  for (const n of ["close", "cover", "edge"]) list.classList.toggle(n, pill === n && !(n === "cover" && headset));
  const g = bubbles(w, cells, rand, { calm: mood === "calm", meet: { touching: 1, dark: 1, over: 1, close: .8, cover: headset ? 1 : .68 }[pill], edge: pill === "edge", pappus: pill === "pappus" }, (i, size, step) => outlineOf(things[i], size, step), (i, size) => {
    const em = nameSize(size), foot = Math.max(...outlineOf(things[i], size, 0).map(p => p[1]));
    return { w: things[i].dataset.name.length * em * .52, h: em, y: foot + em * .2 }; // about what the letters take
  });
  const place = (el, x, y, size, wide = 0) => { const s = el.style; s.setProperty("--d", `${size.toFixed(1)}px`); s.setProperty("--w", `${(size + wide).toFixed(1)}px`); s.left = `${(x - size / 2).toFixed(1)}px`; s.top = `${(y - size / 2).toFixed(1)}px`; };
  list.style.setProperty("--lap", `${(g.size - g.step).toFixed(1)}px`);
  things.forEach((li, i) => { li.dataset.edge = pill === "edge" && g.things[i].side || ""; });
  things.forEach((li, i) => place(li, g.things[i].x, g.things[i].y, g.size, cells[i] > 1 ? g.step : 0));
  const bed = list.querySelector(".wk-dots");
  while (bed.children.length > g.dots.length) bed.lastChild.remove();
  while (bed.children.length < g.dots.length) bed.append(Object.assign(document.createElement("i"), { className: "wk-dot" }));
  g.dots.forEach((o, i) => { place(bed.children[i], o.x, o.y, o.r * 2); bed.children[i].style.background = DOTS[Math.floor(rand() * DOTS.length)]; bed.children[i].of = o.of === undefined ? null : things[o.of]; bed.children[i].classList.toggle("link", o.of !== undefined); });
  list.style.height = `${Math.ceil(g.height)}px`;
}

// Names come in on hover and keyboard focus. With a finger, the first tap anywhere on a project shows its name and the
// second one opens it, its 3D model and chevron included. Dragging a model still turns it.
function nameThings(list) {
  let on = null, touch = false, closed = false;
  const all = new Map([...list.querySelectorAll("li")].map(li => [li, ringLabel(li, li.dataset.name, () => {
    // A capsule at the side of the page shrinks towards that side, so its name does too.
    const pull = { l: -.09, r: .09 }[li.dataset.edge] * li.offsetWidth || 0;
    return outlineOf(li, li.offsetHeight, li.offsetWidth - li.offsetHeight, .82).map(([x, y]) => [x + pull, y]);
  })]));
  const set = li => { if (li === on) return; on && all.get(on).hide(); on = li; on && all.get(on).show(); list.querySelectorAll(".wk-dot").forEach(d => d.classList.toggle("hush", !!on && d.of === on)); };
  const of = e => e.target.closest?.(".wk-gallery li") || null;
  list.addEventListener("pointerover", e => e.pointerType === "mouse" && set(of(e)));
  list.addEventListener("pointerleave", e => e.pointerType === "mouse" && set(null));
  list.addEventListener("focusin", e => e.target.matches(":focus-visible") && set(of(e)));
  list.addEventListener("focusout", e => list.contains(e.relatedTarget) || set(null));
  addEventListener("pointerdown", e => { touch = e.pointerType !== "mouse"; closed = touch && !!on && !on.contains(e.target); if (closed) set(null); }, { passive: true });
  list.addEventListener("click", e => {
    const li = of(e);
    if (closed && e.target.closest(".wk-dot")) { e.stopPropagation(); return; } // that tap only put the name away
    if (!touch || !li || e.target.closest("button,.wk-3d")) return;
    if (li === on) return;
    if (e.target.closest("a")) { e.preventDefault(); e.stopPropagation(); }
    set(li);
  }, true);
  // A model isn't a link, and a browser's own 3D element may keep the click to itself, so its taps are told from drags here.
  let down = null;
  list.addEventListener("pointerdown", e => { down = e.pointerType !== "mouse" && e.target.closest(".wk-3d") && !e.target.closest("button") ? { x: e.clientX, y: e.clientY, t: e.timeStamp, li: of(e) } : null; }, true);
  list.addEventListener("pointerup", e => {
    const d = down;
    down = null;
    if (!d || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 10 || e.timeStamp - d.t > 500) return;
    if (d.li === on) d.li.querySelector("a")?.click(); else set(d.li);
  }, true);
  return () => set(null);
}


// Draws the soft scene behind each floating model, a tiny picture stretched large. The photo is mirrored at its left edge so
// the two halves meet. A film redraws a few times a second while it plays on screen.
function backdrops(list) {
  const boxes = [...list.querySelectorAll(".wk-duo")].map(duo => ({ duo, ink: duo.querySelector(".wk-back").getContext("2d"), photo: duo.querySelector(".wk-orb>img"), film: duo.querySelector("video") }));
  const draw = ({ ink, photo, film }) => {
    const from = film?.classList.contains("on") ? film : photo, fw = from.videoWidth || from.naturalWidth, fh = from.videoHeight || from.naturalHeight;
    if (!fw) return;
    // The same crop the sharp photo has, 62% of the width.
    const { width: W, height: H } = ink.canvas, w = W * .62, k = Math.max(w / fw, H / fh), sw = w / k, sh = H / k, at = getComputedStyle(from).objectPosition.split(" ").map(v => parseFloat(v) / 100), sx = (fw - sw) * at[0], sy = (fh - sh) * at[1];
    ink.drawImage(from, sx, sy, sw, sh, W - w, 0, w, H);
    ink.save(); ink.translate(W - w, 0); ink.scale(-1, 1); ink.drawImage(from, sx, sy, sw, sh, 0, 0, w, H); ink.restore();
  };
  boxes.forEach(b => { b.photo.addEventListener("load", () => draw(b)); draw(b); });
  setInterval(() => { if (list.classList.contains("over") && !document.hidden) for (const b of boxes) if (b.film && !b.film.paused) draw(b); }, 160);
  return () => boxes.forEach(draw);
}

// A project's film plays silently over its photo while it is on screen. The button stops it, and it waits for the button
// when someone asks for reduced motion. Until it plays, the photo shows.
function playFilms(list) {
  const still = matchMedia("(prefers-reduced-motion:reduce)").matches;
  list.querySelectorAll(".wk-film").forEach(box => {
    const film = box.querySelector("video"), button = box.querySelector("button");
    let wanted = !still, seen = false;
    const go = () => { wanted && seen ? film.play().catch(() => {}) : film.pause(); };
    const label = () => { button.innerHTML = film.paused ? PLAY : PAUSE; button.setAttribute("aria-label", film.paused ? "Play the film" : "Pause the film"); };
    film.muted = true; // Safari only starts a film by itself when this is set here
    film.addEventListener("playing", () => film.classList.add("on"));
    film.addEventListener("play", label);
    film.addEventListener("pause", label);
    button.addEventListener("click", () => { wanted = film.paused; go(); });
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; go(); }, { threshold: .25 }).observe(box);
  });
}

// The dots change colour one or two at a time, at the live footer's pace. Still for reduced motion.
function dance(list) {
  if (matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  const pick = a => a[Math.floor(Math.random() * a.length)];
  (function tick() {
    if (!list.isConnected) return;
    const dots = list.querySelectorAll(".wk-dot");
    if (!list.hidden && !document.hidden && dots.length) for (let k = Math.random() < .35 ? 2 : 1; k--;) pick(dots).style.background = pick(DOTS);
    setTimeout(tick, 700 + Math.random() * 800);
  })();
}

const viewNow = () => (new URLSearchParams(location.search).get("view") || "").toLowerCase() === "list" ? "list" : "gallery";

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
    </header>
    <ul class="wk-list${rows ? " rows" : ""}">${d.projects.map(rows ? row : card).join("")}</ul>
    <p class="wk-none" role="status" hidden></p>
    <div class="wk-gallery" hidden></div>
    <button type="button" class="wk-view"></button>
  </div>`;
  const list = root.querySelector(".wk-list"), gallery = root.querySelector(".wk-gallery");
  // Search for the list lives in the site's pill. This page says when it is wanted (kd-page-search, once you scroll the
  // list) and the pill answers with what was typed (kd-page-query). With no pill listening, nothing shows.
  const hay = d.projects.map(p => [p.title, p.about, p.school, p.year, p.words].join(" ").toLowerCase()), none = root.querySelector(".wk-none");
  let offered = null, salt = 0, scene = null, quiet = null;
  let last = scrollY;
  const offer = () => {
    if (!root.isConnected) return stop();
    // The view button leaves while you read down the page and comes back when you scroll up.
    const y = Math.max(0, scrollY);
    if (Math.abs(y - last) > 6) { root.querySelector(".wk-view").classList.toggle("away", y > last && y > 80); last = y; }
    const want = !list.hidden && scrollY > 160;
    if (want !== offered) dispatchEvent(new CustomEvent("kd-page-search", { detail: { on: offered = want, label: "Search the work" } }));
  };
  const find = e => {
    const words = String(e.detail || "").toLowerCase().split(/\s+/).filter(Boolean);
    let hits = 0;
    [...list.children].forEach((li, i) => { const hit = words.every(w => hay[i].includes(w)); li.hidden = !hit; hits += hit; });
    none.hidden = hits > 0;
    none.textContent = hits ? "" : `Nothing matches “${e.detail}”.`;
    if (words.length && list.getBoundingClientRect().top < 0) root.scrollIntoView();
  };
  const fill = () => { list.classList.toggle("rows", rows); list.innerHTML = d.projects.map(rows ? row : card).join(""); };
  const remood = e => {
    const was = seeThrough();
    if (e.detail.rows) { rows = e.detail.rows === "capsules"; fill(); return; }
    ({ mood = mood, pill = pill } = e.detail);
    quiet?.();
    // Safari swaps its own <model> for the see-through viewer, or back.
    if (was !== seeThrough() && "HTMLModelElement" in window) { const models = d.projects.filter(p => p.model); gallery.querySelectorAll(".wk-3d").forEach((box, i) => { box.innerHTML = stage(models[i]); watchModels(box); }); }
gallery.hidden || lay(gallery, salt); scene?.(); };
  addEventListener("kd-work-mood", remood);
  const stop = () => { removeEventListener("kd-work-mood", remood); removeEventListener("scroll", offer); removeEventListener("kd-page-query", find); };
  addEventListener("scroll", offer, { passive: true });
  addEventListener("kd-page-query", find);
  const show = view => {
    list.hidden = view !== "list";
    gallery.hidden = view !== "gallery";
    // The button shows the other view, drawn the way it looks.
    const [id, label, art] = VIEWS[view === "gallery" ? "list" : "gallery"], button = root.querySelector(".wk-view");
    button.dataset.view = id;
    button.setAttribute("aria-label", label);
    button.innerHTML = `<svg viewBox="0 0 28 28" fill="currentColor" aria-hidden="true">${art}</svg>`;
    button.classList.remove("away");
    dispatchEvent(new CustomEvent("kd-work-view", { detail: view }));
    offer();
    if (view !== "gallery") return;
    // Made on the first visit, so nobody downloads a 3D model for the list.
    if (!gallery.children.length) { gallery.innerHTML = `<div class="wk-dots" aria-hidden="true"></div><ul>${mix(d.projects)}</ul>`; watchModels(gallery); playFilms(gallery); quiet = nameThings(gallery); dance(gallery); scene = backdrops(gallery); }
    lay(gallery, salt);
  };
  const button = root.querySelector(".wk-view");
  button.addEventListener("click", () => {
    const view = button.dataset.view;
    show(view);
    scrollTo({ top: 0 });
    // Same page, same history entry. Keeps whatever Framer's router stored there.
    const u = new URL(location.href);
    view === "list" ? u.searchParams.set("view", "list") : u.searchParams.delete("view");
    try { history.replaceState(history.state, "", u); } catch (e) { /* a sandboxed preview can't change its address */ }
  });
  gallery.addEventListener("click", e => {
    if (!e.target.closest(".wk-dot")) return;
    salt = Date.now() >>> 0;
    quiet();
    lay(gallery, salt);
    if (!matchMedia("(prefers-reduced-motion:reduce)").matches) gallery.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 620, easing: "ease-out" });
  });
  show(viewNow());
  new ResizeObserver(() => gallery.hidden || lay(gallery, salt)).observe(root);
}

// Fetch the data and type scale, then render. Used by the GitHub page and the Framer component.
export const mountWork = root => reveal(root, async () => {
  const [, d, lines] = await Promise.all([loadType(), getJSON("data/r3-work-page.json"), getJSON("data/r3-work-outlines.json")]);
  OUTLINES = lines;
  renderWork(root, d);
  return { ready: opticalHeadings(root, ".wk-h,.wk-name") };
});
