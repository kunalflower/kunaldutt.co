// Work page renderer. Used by work/index.html, and importable from Framer by URL (framer/KunalWork.tsx).
// Two views of the same projects, from Kunal's /projects-2 prototype: List (the cards) and Gallery (loose
// things, where paintings keep their square corners, ceramics are loose, and a project with a 3D model is a pill of
// two circles, the model and a photo). Bubbles fill the space between, in the colours of the dots at the
// bottom of the live page. They slowly change colour, and pressing one does nothing. Gallery comes first. The view is kept in the address, so ?view=list opens on the list.
// Everything is scoped under .wk. The projects are in data/work-page.json.
import { ROOT, esc, getJSON, loadType, opticalHeadings } from "./site.js?v=20261226c";
import { reveal } from "./reveal.js?v=20261230a";
import { followDevice } from "./dark.js?v=20261230b";
import { bubbles } from "./work-bubbles.js?v=20270104a";
import { ringLabel, nameSize } from "./ring-label.js?v=20270101y";
import { arButtonHTML, headset, modelHTML, watchModels } from "./model3d.js?v=20270105b";
import { readableText, PAGE, AA } from "./palette.js?v=20261230a";

const BLUE = "#91C2EE", INK = "#466F9D"; // Kunal Blue and Dark Blue
const CARD = { light: "#ffffff", dark: "#0a0a0b" };
const PILL_DARK = "#1a1a1a"; // what a list pill is made of in dark mode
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

.wk-vision .wk-h{font-size:clamp(90px,14vw,135px)} /* Vision Pro only, where Kunal picked 1.5 times the size for the title and the menu */

.wk a:focus-visible{outline:2px solid var(--wk-ink);outline-offset:3px}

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
/* Vision Pro's window puts these names across the photo, so the photo fades a little behind them. */
.wk-vision .wk-photo::before{content:"";position:absolute;inset:0 0 auto;height:42%;z-index:-1;background:linear-gradient(rgba(255,255,255,.88) 45%,transparent)}
.wk-vision .wk-photo[style*="#FFFFFF" i]::before{background:linear-gradient(rgba(0,0,0,.5) 45%,transparent)}
.wk-go{position:absolute;right:5px;bottom:5px;width:38px;height:38px;color:var(--t)}
a.wk-card:hover::after{content:"";position:absolute;inset:0;background:color-mix(in srgb,var(--t) var(--hover,1%),transparent);pointer-events:none}

/* The list, Kunal's Work page in circles and pills. A card of one column is a circle, a wide one is a pill of two circles side
   by side (three on a computer where the card takes the whole row), and the words sit under it. Every circle in a row is the
   same size. On a phone .between is a pill for every project instead, with the words between its two circles. */
.wk-list.rows{--stage:var(--wk-pill);display:flex;flex-wrap:wrap;align-items:flex-start;gap:44px 24px}
.wk-list.rows>li{--n:min(var(--s),var(--most,3));flex:var(--n) 1 calc(var(--n)*30%);max-width:calc(var(--n)*34%)} /* the limit is for a search that leaves one alone */
.wk-row{position:relative;color:var(--t)}
.wk-art{position:relative;display:flex;border-radius:999px;background:var(--wk-pill)}
.wk-end{flex:1}
.only-one .two,.only-two .one{display:none}
/* Two photos that fill their circles get air between and round them. */
.air .wk-end>*{transform:scale(.9)}
.wk-art.air .wk-go{right:calc(18.1%/var(--n));bottom:18.1%}
/* .grid is the same circle for every project, three to a row. On smaller screens the first stays a pill, so the rows come out full. */
.rows.grid>li{--n:1}
.grid .solo-one .two,.grid .solo-two .one,.grid .three{display:none}
.grid .air .wk-end>*{transform:none}.grid .wk-art.air .wk-go{right:14.6%;bottom:14.6%}
.wk-end{position:relative;min-width:0;aspect-ratio:1;border-radius:50%}
.wk-end>.wk-disc{display:grid;grid-template:100%/100%;place-items:center;height:100%;border-radius:50%;overflow:hidden}
.wk-disc img{width:100%;height:100%;object-fit:cover;object-position:var(--pos,50% 50%)}
.wk-disc.whole img{width:var(--fit,76%);height:var(--fit,76%);object-fit:contain}
.wk-disc.near img{transform:scale(var(--zoom));transform-origin:var(--at)}
.wk-disc.near.mat img{object-position:50% 0}
.wk-disc.mat{background:color-mix(in srgb,var(--t) 13%,var(--wk-pill))}
.wk-end .wk-3d{z-index:2}
/* A model is an object, so it may reach past its circle. Not on Vision Pro, whose own models sit on a solid colour. */
.rows .wk-3d:has(.m3d){overflow:visible;background:none}
.rows .wk-3d .m3d{inset:-12% auto auto -9%;width:118%;height:118%}
.rows:not(.grid,.between) .wk-3d .m3d[data-m3d$="bus-stop"]{inset:-22% auto auto -7%;width:136%;height:136%} /* most of the reach goes over its own photo, never over the next project */
/* Small pieces stand side by side along the whole pill. */
.wk-line{position:absolute;inset:0;display:grid;place-items:center;pointer-events:none}.wk-line img{width:82%;height:auto}
.paper .wk-disc img{filter:drop-shadow(2px 4px 12px rgba(0,0,0,.08))} /* the one shadow in DESIGN.md */
.lined .wk-disc{visibility:hidden}.grid .lined .wk-disc{visibility:visible}.grid .wk-line{display:none}
.wk-art .wk-go{right:calc(14.6%/var(--n));bottom:14.6%;width:clamp(22px,calc(14%/var(--n)),36px);height:auto;aspect-ratio:1;transform:translate(35%,35%);z-index:3;pointer-events:none}
.wk-says{min-width:0;color:inherit;text-decoration:none}
a.wk-says::after{content:"";position:absolute;z-index:1;inset:0;border-radius:36px} /* the whole row opens the project, a model still turns */
.wk a.wk-says:focus-visible{outline:0}.wk a.wk-says:focus-visible::after{outline:2px solid var(--wk-ink);outline-offset:3px}
.wk-says>*{position:relative;z-index:3;display:block;text-wrap:balance} /* over a model that reaches past its own row */
.wk-row .wk-name{font-size:28px;line-height:1.12}
.wk-where{font:var(--fine);font-weight:500;color:var(--w);margin-top:3px}
.wk-says{display:block;padding:14px 8px 0;text-align:center}

/* Gallery: large projects with bubbles between them, in the colours of the dots at the bottom of the live page. JS places them (lay, below).
   Paintings keep their square corners, ceramics are loose, and a 3D model shares a two-circle pill with a photo. */
.wk-gallery{--stage:${CARD.light};position:relative;margin-top:8px}
.wk-gallery li,.wk-dot{position:absolute;width:var(--w);height:var(--d)}
.wk-dot{opacity:var(--bubbles,.6);background:var(--c);border-radius:50%;transition:background 620ms cubic-bezier(.2,.7,.2,1),opacity .3s}
.wk-dot.gone{opacity:0;pointer-events:none}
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
/* The same glass as the menu. */
.wk-ar{padding:0;border:0;border-radius:50%;background:var(--np-fill,rgba(145,194,238,.8));-webkit-backdrop-filter:var(--np-bar,blur(9px));backdrop-filter:var(--np-bar,blur(9px));box-shadow:inset 0 0 0 1px rgba(255,255,255,.38),0 1px 4px rgba(0,0,0,.1);color:var(--np-ink,#044D7E);cursor:pointer;display:grid;place-items:center}
.wk-ar[hidden]{display:none}
.wk-film{position:relative;height:100%;aspect-ratio:1}
.wk-film video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;border-radius:50%;opacity:0;transition:opacity 620ms ease;pointer-events:none}
.wk-film video.on{opacity:1}
.wk-film .wk-ar{right:auto;left:50%;bottom:4.5%;transform:translateX(-50%)}
.wk-film .wk-ar:not(:focus-visible){opacity:0;pointer-events:none} /* no controls on show: the button is there for the keyboard */
.wk-3d .wk-ar{--b:clamp(20px,11%,30px);right:auto;bottom:auto;left:1.5%;top:50%;width:var(--b);transform:translateY(-50%)} /* halfway up the round end, the one place none of the three models reaches */
.wk-vision .wk-3d .wk-ar{--b:60px} /* visionOS asks for 60 points to look at and pinch */
.wk-vision .wk-film .wk-ar{width:60px}
.wk-film .wk-go{z-index:1}
/* One soft bloom of the project's color the first time a film starts, and the film comes in through it. */
.wk-film.bloom .wk-orb::before{content:"";position:absolute;inset:0;z-index:1;border-radius:50%;background:var(--t);pointer-events:none;animation:wk-bloom 1.9s both}
@keyframes wk-bloom{0%{opacity:0;transform:scale(.3);animation-timing-function:cubic-bezier(.2,.7,.2,1)}40%{opacity:1;transform:none}55%{opacity:1;animation-timing-function:ease-in-out}100%{opacity:0}}
/* The model stands partly in front of the photo, with nothing solid behind it. */
.cover .wk-duo>*{flex:none}
.cover .wk-3d+*{margin-left:calc(-1*var(--lap))}
.cover .wk-3d{z-index:1;background:none;overflow:visible}
.wk-ar::after{content:"";position:absolute;inset:-12px;border-radius:50%}
.wk-ar svg{width:58%;height:58%}
.wk-none{font:var(--body);letter-spacing:var(--body-tracking);margin-block:0}

body[framestack-theme="dark"] .wk-card,body[data-framer-theme="dark"] .wk-card{background:${CARD.dark};box-shadow:inset 0 0 0 1px rgba(255,255,255,.1)}
body[framestack-theme="dark"] .wk-say,body[data-framer-theme="dark"] .wk-say{color:var(--say-d)}
body[framestack-theme="dark"] .wk-gallery,body[data-framer-theme="dark"] .wk-gallery{--stage:#1a1a1a}
body[framestack-theme="dark"] .wk-orb.disc,body[data-framer-theme="dark"] .wk-orb.disc{background:#1a1a1a}
body[framestack-theme="dark"] .wk-row,body[data-framer-theme="dark"] .wk-row,body[framestack-theme="dark"] .wk-card:not(.wk-photo),body[data-framer-theme="dark"] .wk-card:not(.wk-photo){--t:var(--t-d) !important;--w:var(--w-d) !important}

@media (max-width:1023px){
  .wk-list{grid-template-columns:repeat(2,minmax(0,1fr))}
  .wk-list>li{grid-column:span var(--s2,1)}
  .wk-list.rows{--most:2;gap:36px 20px}
  .wk-list.rows>li{order:var(--small);flex-basis:calc(var(--n)*45%);max-width:calc(var(--n)*50%)}
  .wk-end.three{display:none}
  .rows.grid>li:first-child{--n:2}.rows.grid>li:first-child .wk-end{display:block}
}
@media (max-width:640px){
  .wk-list{grid-template-columns:minmax(0,1fr)}
  .wk-h{font-size:clamp(56px,18.4vw,72px)}
  .wk-list>li{grid-column:auto}
  .wk-list.rows{gap:28px 14px}
  .wk-says{padding:10px 2px 0}.wk-row .wk-name{font-size:20px;letter-spacing:-.01em}.wk-where{font-size:13px;line-height:1.3}
  .rows.between{--h:min(112px,28vw);gap:14px}
  .rows.between>li{--n:1;flex:0 0 100%;max-width:100%}
  .between .wk-art{justify-content:space-between}.between .lined .wk-disc{visibility:visible}.between .wk-line{display:none}
  .between .wk-end{display:block;flex:0 0 var(--h)}.between .three{display:none}
  .between .wk-says{position:absolute;inset:0 var(--h);display:flex;flex-direction:column;justify-content:center;padding:0 6px}
  .between a.wk-says::after{inset:0 calc(-1*var(--h));border-radius:999px}
  .between .wk-row .wk-name{font-size:clamp(15px,4.6vw,18px)}.between .wk-where{font-size:clamp(12px,3.4vw,13px)}
  .between .wk-go{right:calc(var(--h)*.146);width:22px}
  .wk-brief{display:inline}.wk-brief+.wk-long{display:none}
  .wk-pic.two img{width:100%}.wk-pic.two img+img{display:none}
  .wk-collage>picture img{object-fit:contain;object-position:50% 100%;background:#efe8de}
}
`;

// The two views, offered to the site's menu, which shows the other one as a round button beside the pill. Each icon is a small
// drawing of its view, asked for by Kunal: four circles for the gallery, three stacked pills for the list.
const VIEWS = [
  ["gallery", "Gallery", '<circle cx="8.300" cy="8.300" r="5"/><circle cx="19.700" cy="8.300" r="5"/><circle cx="8.300" cy="19.700" r="5"/><circle cx="19.700" cy="19.700" r="5"/>'],
  ["list", "List", '<rect x="2.500" y="4" width="23" height="5.600" rx="2.800"/><rect x="2.500" y="11.200" width="23" height="5.600" rx="2.800"/><rect x="2.500" y="18.400" width="23" height="5.600" rx="2.800"/>'],
].map(([id, label, art]) => ({ id, label, art: `<svg viewBox="0 0 28 28" fill="currentColor" aria-hidden="true">${art}</svg>` }));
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

// The same projects in circles. The first circle is the thing itself, a 3D model where there is one, and the
// second a photo, a film or a closer look ('pair' in data/work-page.json). A picture with corners fits whole in its circle.
// A small card shows only one of them, the film if it has one and no model.
function row(p) {
  const two = p.pair || {}, disc = (f, cls, vars = "") => `<span class="wk-disc ${cls}" style="${vars}"><img src="${src(f)}" alt="" loading="lazy" decoding="async"></span>`;
  const near = two.zoom ? `--zoom:${+two.zoom};--at:${esc(two.at || "50% 50%")}` : two.at ? `--pos:${esc(two.at)}` : "";
  const one = p.model && !two.photo ? `<div class="wk-3d">${stage(p, true)}</div>` : two.photo ? disc(p.still, "whole", "--fit:88%") : disc(two.left || p.pieces?.[0] || p.gallery || p.cover, two.round || (/round/.test(p.shape) && !two.fit) ? "" : "whole", two.fit ? `--fit:${esc(two.fit)}` : "");
  const photo = p.photo || two.right || p.cover, other = p.film
    ? `<div class="wk-film"${p.bloom ? " data-bloom" : ""}><div class="wk-orb round" style="--pos:${esc(p.focus || "50% 50%")}">${picture(photo, "")}<video src="${src(p.film)}"${p.filmLarge ? ` data-large="${src(p.filmLarge)}"` : ""} muted loop playsinline preload="none" aria-hidden="true" tabindex="-1"></video></div><button class="wk-ar" type="button" aria-label="Play the film">${PLAY}</button></div>`
    : disc(photo, two.whole ? "whole" : `${two.zoom ? "near" : ""}${two.mat ? " mat" : ""}`, two.whole ? `--fit:${esc(two.whole)}` : near || (p.focus ? `--pos:${esc(p.focus)}` : ""));
  // The project's colour, deepened where small words in it would be too pale to read on the pill or the page.
  const d = p.colorDark || p.color, ink = `--t:${readableText(p.color, { on: PAGE.surface, target: AA.large })};--w:${readableText(p.color, { on: PAGE.surface })};--t-d:${readableText(d, { on: PILL_DARK, target: AA.large })};--w-d:${readableText(d, { on: PILL_DARK })}`;
  const tag = p.link ? "a" : "div";
  const size = Math.min(two.wide || p.size || 1, two.third ? 3 : 2), three = size > 2 ? `<div class="wk-end three">${disc(two.third, two.round ? "" : "whole", two.fit ? `--fit:${esc(two.fit)}` : "")}</div>` : "";
  const alone = (p.film && !p.model) || (two.round && two.left) || two.photo ? "two" : "one", hide = ` solo-${alone}${size > 1 ? "" : ` only-${alone}`}`;
  return `<li style="--s:${size}"><div class="wk-row${hide}" style="${ink}"><div class="wk-art${two.round && size > 1 ? " air" : ""}${two.line ? " lined" : ""}${two.shadow ? " paper" : ""}"><div class="wk-end one">${one}</div><div class="wk-end two">${other}</div>${three}${two.line ? `<span class="wk-line">${picture(two.line, "")}</span>` : ""}${p.link ? GO_RIM : ""}</div><${tag} class="wk-says"${p.link ? ` href="${esc(site(p.link))}"` : ""}><span class="wk-name" role="heading" aria-level="2">${esc(p.brief || p.title)}</span><span class="wk-where">${esc(p.year)} | ${esc(p.school)}</span></${tag}></div></li>`;
}

const LOOSE = "112%"; // the ceramics have air round them in their files
const picture = (f, alt) => `<img src="${src(f)}" alt="${esc(alt)}" loading="lazy" decoding="async">`;

const stage = (p, whole = false) => modelHTML(p.model, p.title, { still: ROOT + (whole && p.stillWhole || p.still), clear: !headset, vision: true, whole }) + arButtonHTML(p.model, "wk-ar", CUBE);

function orb(p) {
  const name = ` data-name="${esc(p.brief || p.title)}" style="--t:${p.color};--say:${readableText(p.color, { on: PAGE.surface })};--say-d:${readableText(p.colorDark || p.color)}"`, vars = `${p.fit ? `--fit:${esc(p.fit)}` : ""}${p.focus ? `;--pos:${esc(p.focus)}` : ""}`, tag = p.link ? "a" : "div", href = p.link ? ` href="${esc(site(p.link))}"` : "";
  const alt = `${p.title}. ${p.alt}`, circle = (f, cls, over = "", corner = cls ? "" : cornerOf(f, p.fit)) => `<${tag} class="wk-orb ${cls}${corner && "cornered"}" style="${vars}${corner}"${href}>${picture(f, alt)}${over}${p.link ? GO_RIM : ""}</${tag}>`;
  // The photo opens the project. The model doesn't, so turning it never leaves the page.
  const film = photo => `<div class="wk-film"${p.bloom ? " data-bloom" : ""}>${photo}<button class="wk-ar" type="button" aria-label="Play the film">${PLAY}</button></div>`;
  const photo = (p.model || p.film) && circle(p.photo || p.cover, "round", p.film ? `<video src="${src(p.film)}"${p.filmLarge ? ` data-large="${src(p.filmLarge)}"` : ""} muted loop playsinline preload="none" aria-hidden="true" tabindex="-1"></video>` : "");
  if (p.model) return [`<li data-kind="2"${name}><div class="wk-duo"><div class="wk-3d">${stage(p)}</div>${p.film ? film(photo) : photo}</div></li>`];
  if (p.film) return [`<li${name}>${film(photo)}</li>`];
  // Loose pieces of one project. Each opens the project; the keyboard and screen readers meet it once.
  if (p.pieces) return p.pieces.map((f, i) => {
    const fit = p.fit || LOOSE, corner = p.fit ? cornerOf(f, fit) : "";
    return `<li data-kind="0"${name} data-outline="${esc(f)}" data-fit="${fit}"${i ? ' aria-hidden="true"' : ""}><${tag} class="wk-orb ${corner && "cornered"}" style="--fit:${fit}${corner}"${href}${i ? ' tabindex="-1"' : ""}>${picture(f, i ? "" : alt)}${corner && p.link ? GO_RIM : ""}</${tag}></li>`;
  });
  return [`<li${name}${p.shape ? "" : ` data-outline="${esc(p.gallery || p.cover)}" data-fit="${esc(p.fit || "")}"`}>${circle(p.gallery || p.cover, p.shape || "")}</li>`];
}

// The projects in order, with the loose pieces spread evenly between them.
function mix(projects) {
  const whole = projects.filter(p => !p.pieces).flatMap(orb), sets = projects.filter(p => p.pieces).map(orb);
  // Two projects' pieces take turns, each spread over the whole length.
  const loose = sets.flatMap(s => s.map((h, i) => [(i + .5) / s.length, h])).sort((a, b) => a[0] - b[0]).map(a => a[1]);
  const step = whole.length / (loose.length || 1), out = [];
  whole.forEach((h, i) => { out.push(h); while (loose.length && out.length - i - 1 < Math.floor((i + 1) / step)) out.push(loose.shift()); });
  return out.concat(loose).join("");
}

// The dots' colours and how often each comes up, and the random generator, from the live footer (ConfettiTile v9 in Framer).
const DOTS = [["#91C2EE", 6], ["#466F9D", 3], ["#A7BDB1", 4], ["#AAC2DC", 3], ["#E4C3D7", 3], ["#E6C1F7", 2], ["#E3BA59", 2], ["#E94A4E", 1]].flatMap(([c, k]) => Array(k).fill(c));
// Beside a small piece (ceramics, posters) a big dark blue or red bubble takes over, so there those two come only on small ones.
const STRONG = ["#466F9D", "#E94A4E"], SOFT = DOTS.filter(c => !STRONG.includes(c));
const mulberry = a => () => { a = (a + 0x6d2b79f5) | 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

// The outline of a thing in the gallery, in px round its centre. A capsule or a circle is worked out, a loose picture has
// been traced (scripts/outlines.py). `squeeze` draws a capsule's two ends closer, for the name that runs round it.
let OUTLINES = {};
function outlineOf(li, size, step, squeeze = 1) {
  const reach = OUTLINES[li.dataset.outline], fit = (parseFloat(li.dataset.fit) || 100) / 100, half = li.dataset.kind === "2" ? step / 2 * squeeze : 0;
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

// How far apart a capsule's two circles are. The model stands partly in front of the photo. Vision Pro's own models can't
// be see-through, so there the circles only touch.
const MEET = headset ? 1 : .68;
// A window on Vision Pro has room to spare, so there the projects are far larger. ?vision shows that layout anywhere.
const GRAND = headset || new URLSearchParams(location.search).has("vision");
// The list is circles and pills. ?list=grid is a strict grid and ?list=between the phone's other version, ?list=cards still shows the live page's cards.
const asked = new URLSearchParams(location.search).get("list"), rows = asked !== "cards";
let listing = ["grid", "between"].includes(asked) ? asked : "pair";

// How bright the dots are and how many of them stay, in percent. It starts as Kunal liked it. An address can set them
// (?bright=85&dots=100) and a page can send kd-work-tune to change them.
const tune = { bright: 60, dots: 50 };
function setTune(t) {
  for (const k of ["bright", "dots"]) if (t[k] != null && t[k] !== "" && isFinite(t[k])) tune[k] = Math.max(0, Math.min(100, +t[k]));
}
setTune(Object.fromEntries(new URLSearchParams(location.search)));
// Which dots go first, always in the same order, so the slider only takes more away.
function thin(list) {
  list.style.setProperty("--bubbles", tune.bright / 100);
  const rand = mulberry(5);
  for (const d of list.querySelectorAll(".wk-dot")) d.classList.toggle("gone", rand() * 100 >= tune.dots);
}

// Places everything, the same way every time.
function lay(list) {
  const w = list.clientWidth;
  if (!w) return;
  const rand = mulberry(11), things = [...list.querySelectorAll("li")];
  const kinds = things.map(li => +(li.dataset.kind || 1));
  list.classList.toggle("cover", !headset);
  const g = bubbles(w, kinds, rand, { meet: MEET, grand: GRAND }, (i, size, step) => outlineOf(things[i], size, step), (i, size) => {
    const em = nameSize(size), foot = Math.max(...outlineOf(things[i], size, 0).map(p => p[1]));
    return { w: things[i].dataset.name.length * em * .52, h: em, y: foot + em * .2 }; // about what the letters take
  });
  const place = (el, x, y, size, wide = 0) => { const s = el.style; s.setProperty("--d", `${size.toFixed(1)}px`); s.setProperty("--w", `${(size + wide).toFixed(1)}px`); s.left = `${(x - size / 2).toFixed(1)}px`; s.top = `${(y - size / 2).toFixed(1)}px`; };
  things.forEach((li, i) => { const t = g.things[i]; place(li, t.x, t.y, t.size, t.step); li.style.setProperty("--lap", `${(t.size - t.step).toFixed(1)}px`); });
  const bed = list.querySelector(".wk-dots");
  while (bed.children.length > g.dots.length) bed.lastChild.remove();
  while (bed.children.length < g.dots.length) bed.append(Object.assign(document.createElement("i"), { className: "wk-dot" }));
  const small = g.things.filter((t, i) => !kinds[i]);
  g.dots.forEach((o, i) => {
    const el = bed.children[i], soft = small.some(t => o.r > t.size * .17 && Math.hypot(o.x - t.x, o.y - t.y) - o.r < t.size * 1.1), from = soft ? SOFT : DOTS;
    place(el, o.x, o.y, o.r * 2);
    el.classList.toggle("soft", soft);
    el.style.setProperty("--c", from[Math.floor(rand() * from.length)]);
  });
  list.style.height = `${Math.ceil(g.height)}px`;
  thin(list);
}

// Names come in on hover and keyboard focus. With a finger, the first tap anywhere on a project shows its name and the
// second one opens it, its 3D model and chevron included. Dragging a model still turns it.
function nameThings(list) {
  let on = null, touch = false;
  const all = new Map([...list.querySelectorAll("li")].map(li => [li, ringLabel(li, li.dataset.name, () => outlineOf(li, li.offsetHeight, li.offsetWidth - li.offsetHeight, .82))]));
  const set = li => { if (li === on) return; on && all.get(on).hide(); on = li; on && all.get(on).show(); };
  const of = e => e.target.closest?.(".wk-gallery li") || null;
  // After a tap a browser can report a mouse that never moved, so hovering counts again only once one does.
  addEventListener("pointermove", e => { if (touch && e.pointerType === "mouse" && (e.movementX || e.movementY)) touch = false; }, { passive: true });
  list.addEventListener("pointerover", e => e.pointerType === "mouse" && !touch && set(of(e)));
  list.addEventListener("pointerleave", e => e.pointerType === "mouse" && !touch && set(null));
  list.addEventListener("focusin", e => e.target.matches(":focus-visible") && set(of(e)));
  list.addEventListener("focusout", e => touch || list.contains(e.relatedTarget) || set(null));
  addEventListener("pointerdown", e => { touch = e.pointerType !== "mouse"; if (touch && on && !on.contains(e.target)) set(null); }, { passive: true });
  list.addEventListener("click", e => {
    const li = of(e);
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
}


// In the list a tap on a model opens its project, as anywhere else on the row, and a drag turns it.
function tapModels(list) {
  let down = null;
  list.addEventListener("pointerdown", e => { down = e.pointerType !== "mouse" && e.target.closest(".wk-3d") && !e.target.closest("button") ? { x: e.clientX, y: e.clientY, t: e.timeStamp } : null; }, true);
  list.addEventListener("pointerup", e => {
    if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) <= 10 && e.timeStamp - down.t <= 500) e.target.closest("li")?.querySelector("a")?.click();
    down = null;
  }, true);
}

// A project's film plays silently over its photo while it is on screen. The button, which only shows when the
// keyboard reaches it, stops it. With reduced motion it waits for the button. Until it plays the photo shows, which is also
// what an iPhone in Low Power Mode keeps, as it won't start a film by itself.
function playFilms(list) {
  const still = matchMedia("(prefers-reduced-motion:reduce)").matches;
  list.querySelectorAll(".wk-film").forEach(box => {
    const film = box.querySelector("video"), button = box.querySelector("button");
    let wanted = !still, seen = false;
    // Before the first play nothing has loaded, so a circle over about 800 screen pixels (a large screen, Vision Pro) can
    // still take the sharper copy.
    const choose = () => { if (film.dataset.large && box.offsetHeight * devicePixelRatio > 800) film.src = film.dataset.large; delete film.dataset.large; };
    // A phone busy loading the models can turn the first try down, so it asks a few more times. In Low Power Mode every try is
    // turned down, and the photo stays.
    let tries = 0;
    const go = () => { if (wanted && seen) { choose(); film.play().then(() => { tries = 0; }, () => { if (tries++ < 6) setTimeout(() => { if (film.paused) go(); }, 1500); }); } else film.pause(); };
    const label = () => { button.innerHTML = film.paused ? PLAY : PAUSE; button.setAttribute("aria-label", film.paused ? "Play the film" : "Pause the film"); };
    film.muted = true; // Safari only starts a film by itself when this is set here
    film.addEventListener("playing", () => { film.classList.add("on"); if ("bloom" in box.dataset && !still) box.classList.add("bloom"); }, { once: true });
    film.addEventListener("play", label);
    film.addEventListener("pause", label);
    button.addEventListener("click", () => { wanted = film.paused; go(); });
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; go(); }, { threshold: .25 }).observe(box);
    document.addEventListener("visibilitychange", () => { if (!document.hidden) go(); }); // a browser can refuse or stop it while the tab is away
  });
}

// The dots change colour one or two at a time, at the live footer's pace. Still for reduced motion.
function dance(list) {
  if (matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  const pick = a => a[Math.floor(Math.random() * a.length)];
  (function tick() {
    if (!list.isConnected) return;
    const dots = list.querySelectorAll(".wk-dot");
    if (!list.hidden && !document.hidden && dots.length) for (let k = Math.random() < .35 ? 2 : 1; k--;) { const d = pick(dots); d.style.setProperty("--c", pick(d.classList.contains("soft") ? SOFT : DOTS)); }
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
  document.documentElement.classList.toggle("wk-vision", GRAND);
  // The list has its own order, so its rows balance. Anything it doesn't name comes last.
  const at = (p, order = d.list) => { const i = (order || []).indexOf(p.title); return i < 0 ? 999 : i; }, shown = rows ? [...d.projects].sort((a, b) => at(a) - at(b)) : d.projects;
  root.innerHTML = `
  <div class="wk">
    <header class="wk-head">
      <h1 class="wk-h">${esc(d.title)}</h1>
    </header>
    <ul class="wk-list${rows ? ` rows ${listing}` : ""}">${shown.map(rows ? row : card).join("")}</ul>
    <p class="wk-none" role="status" hidden></p>
    <div class="wk-gallery" hidden></div>
  </div>`;
  if (rows) [...root.querySelectorAll(".wk-list>li")].forEach((li, i) => li.style.setProperty("--small", at(shown[i], d.listSmall || d.list)));
  const list = root.querySelector(".wk-list"), gallery = root.querySelector(".wk-gallery");
  // Search for the list lives in the site's pill. This page says when it is wanted (kd-page-search, once you scroll the
  // list) and the pill answers with what was typed (kd-page-query). With no pill listening, nothing shows.
  const hay = shown.map(p => [p.title, p.about, p.school, p.year, p.words].join(" ").toLowerCase()), none = root.querySelector(".wk-none");
  let offered = null;
  const offer = again => {
    if (!root.isConnected) return stop();
    const want = !list.hidden && scrollY > 160;
    if (want !== offered || again === true) dispatchEvent(new CustomEvent("kd-page-search", { detail: { on: offered = want, label: "Search the work" } }));
  };
  const find = e => {
    const words = String(e.detail || "").toLowerCase().split(/\s+/).filter(Boolean);
    let hits = 0;
    [...list.children].forEach((li, i) => { const hit = words.every(w => hay[i].includes(w)); li.hidden = !hit; hits += hit; });
    none.hidden = hits > 0;
    none.textContent = hits ? "" : `Nothing matches “${e.detail}”.`;
    if (words.length && list.getBoundingClientRect().top < 0) root.scrollIntoView();
  };
  // The menu also draws the button that switches views. This page offers them (kd-page-views) and the menu answers with
  // the one picked (kd-page-view).
  const pick = e => {
    if (!root.isConnected) return stop();
    show(e.detail);
    scrollTo({ top: 0 });
    // Same page, same history entry. Keeps whatever Framer's router stored there.
    const u = new URL(location.href);
    e.detail === "list" ? u.searchParams.set("view", "list") : u.searchParams.delete("view");
    try { history.replaceState(history.state, "", u); } catch (e) { /* a sandboxed preview can't change its address */ }
  };
  const views = () => dispatchEvent(new CustomEvent("kd-page-views", { detail: { views: VIEWS, now: list.hidden ? "gallery" : "list" } }));
  const tell = () => { if (!root.isConnected) return stop(); views(); offer(true); }; // a pill that comes after the page asks for both (kd-page-ask)
  const stop = () => { removeEventListener("kd-page-ask", tell); removeEventListener("kd-page-view", pick); removeEventListener("scroll", offer); removeEventListener("kd-page-query", find); };
  addEventListener("scroll", offer, { passive: true });
  addEventListener("kd-page-query", find);
  addEventListener("kd-page-view", pick);
  addEventListener("kd-page-ask", tell);
  const retune = e => {
    if (!root.isConnected) return removeEventListener("kd-work-tune", retune);
    setTune(e.detail || {});
    if (rows && ["pair", "grid", "between"].includes(e.detail?.list)) { list.classList.remove(listing); list.classList.add(listing = e.detail.list); }
    if (gallery.children.length) thin(gallery);
  };
  addEventListener("kd-work-tune", retune);
  const show = view => {
    list.hidden = view !== "list";
    gallery.hidden = view !== "gallery";
    views();
    offer();
    if (view !== "gallery") {
      if (rows && !list.dataset.live) { list.dataset.live = 1; watchModels(list); playFilms(list); tapModels(list); }
      return;
    }
    // Made on the first visit, so nobody downloads a 3D model for the list.
    if (!gallery.children.length) { gallery.innerHTML = `<div class="wk-dots" aria-hidden="true"></div><ul>${mix(d.projects)}</ul>`; watchModels(gallery); playFilms(gallery); nameThings(gallery); dance(gallery); }
    lay(gallery);
  };
  show(viewNow());
  new ResizeObserver(() => gallery.hidden || lay(gallery)).observe(root);
}

// Fetch the data and type scale, then render. Used by the GitHub page and the Framer component.
export const mountWork = root => reveal(root, async () => {
  const [, d, lines] = await Promise.all([loadType(), getJSON("data/work-page.json"), getJSON("data/work-outlines.json")]);
  OUTLINES = lines;
  renderWork(root, d);
  return { ready: opticalHeadings(root, ".wk-h,.wk-name") };
});
