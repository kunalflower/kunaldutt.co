// Little Bubbles page renderer. Same building blocks as the About page: the site's type scale,
// its page/card/text colours and 24px cards. Content lives in data/bubbles.json.
import { ROOT, esc, getJSON, loadType, opticalHeadings } from "./site.js?v=20261226c";
import { reveal } from "./reveal.js?v=20261230a";
import { followDevice } from "./dark.js?v=20261230b";
import { chevron } from "./icons.js?v=20261226c";
import { applyPill, readableText, AA } from "./palette.js?v=20261230a";
import { stageHTML, startStages } from "./model-stage.js?v=20270102a";

const CSS = `
/* Squircle corners on cards and images, DESIGN.md rule 4b */
@supports (corner-shape:superellipse(1.4)){:root{--sq:superellipse(1.4);--sq-k:1.25}}
/* ss01 = the single-storey a. The font: shorthand resets it, so set it on every element. */
.bb,.bb *{font-feature-settings:"ss01" !important}
.bb{--bb-ink:var(--token-c0c6063f-99de-4982-a866-e8d552315ca4,#27272a);--bb-card:var(--token-9fdb3344-18e9-42cb-9795-df4d7b19463f,#fff);
  --bb-soft:var(--bb-ink);--bb-line:color-mix(in srgb,var(--bb-ink) 12%,transparent);--bb-blue:#3870A1;
  color:var(--bb-ink);font-family:"Jost KD",Jost,Futura,sans-serif;font-feature-settings:"ss01";max-width:1120px;margin:0 auto;
  padding:clamp(40px,8vw,112px) max(16px,4vw) clamp(120px,14vw,180px)}
.bb *{box-sizing:border-box}
body[framestack-theme="dark"] .bb,body[data-framer-theme="dark"] .bb{--bb-soft:color-mix(in srgb,var(--bb-ink) 87%,transparent);--bb-blue:#91C2EE}
.bb[data-ink]{--bb-ink:var(--bb-c);--bb-blue:var(--bb-c)}
body[framestack-theme="dark"] .bb[data-ink],body[data-framer-theme="dark"] .bb[data-ink]{--bb-ink:var(--bb-cd);--bb-blue:var(--bb-cd)}
.bb-kicker{font:var(--label);letter-spacing:var(--label-tracking);color:var(--bb-soft);margin:0 0 12px}
.bb-hero{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:clamp(24px,5vw,64px);align-items:center}
.bb-title{font:var(--title);letter-spacing:var(--title-tracking);margin:0}
.bb-headline{font:var(--statement);letter-spacing:var(--statement-tracking);margin:14px 0 0;text-wrap:balance}
.bb-intro{font:var(--body);color:var(--bb-soft);margin:22px 0 0;max-width:52ch;text-wrap:pretty}
.bb-status{font:var(--fine);color:var(--bb-soft);margin:22px 0 0}
.bb-img{width:100%;height:auto;display:block;border-radius:calc(24px*var(--sq-k,1));corner-shape:var(--sq,round);aspect-ratio:1}
.bb-h{font:var(--card);letter-spacing:var(--card-tracking);color:var(--bb-ink);margin:clamp(56px,8vw,96px) 0 16px}
.bb-cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:16px}
.bb-card{background:var(--bb-card);border-radius:calc(24px*var(--sq-k,1));corner-shape:var(--sq,round);padding:clamp(22px,3vw,32px)}
.bb-card h3{font:var(--card);letter-spacing:var(--card-tracking);margin:0}
.bb-card p{font:var(--body);color:var(--bb-soft);margin:8px 0 0}
.bb-tag{font:var(--label);color:var(--bb-blue);margin:4px 0 0}
.bb-moods{background:var(--bb-card);border-radius:calc(24px*var(--sq-k,1));corner-shape:var(--sq,round);padding:clamp(22px,3vw,32px);display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px}
.bb-mood h3{font:var(--card);letter-spacing:var(--card-tracking);margin:0}
.bb-bars{margin:14px 0 0;display:grid;gap:8px}
.bb-bar{font:var(--fine);color:var(--bb-soft)}
.bb-bar i{display:block;height:6px;border-radius:3px;background:var(--bb-line);margin-top:4px;overflow:hidden}
.bb-bar i b{display:block;height:100%;border-radius:3px;background:var(--bb-blue)}
.bb-note{font:var(--fine);color:var(--bb-soft);margin:12px 0 0}
.bb-stack{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px;counter-reset:s}
.bb-stack li{background:var(--bb-card);border-radius:calc(24px*var(--sq-k,1));corner-shape:var(--sq,round);padding:clamp(20px,2.5vw,28px);position:relative}
.bb-stack li h3{font:var(--card);letter-spacing:var(--card-tracking);margin:0}
.bb-stack li p{font:var(--fine);color:var(--bb-soft);margin:6px 0 0}
.bb-sep{position:absolute;right:-13px;top:50%;transform:translateY(-50%);color:var(--bb-soft);z-index:1;display:flex}
.bb-facts{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px;margin:clamp(40px,6vw,72px) 0 0}
.bb-fact{background:var(--bb-card);border-radius:calc(24px*var(--sq-k,1));corner-shape:var(--sq,round);padding:clamp(20px,2.5vw,28px)}
.bb-fact b{display:block;font:var(--h1);letter-spacing:var(--h1-tracking);color:var(--bb-blue);white-space:nowrap}
.bb-fact span{display:block;font:var(--fine);color:var(--bb-soft);margin:6px 0 0}
.bb-lede{font:var(--body);color:var(--bb-soft);margin:-4px 0 20px;max-width:56ch}
.bb-vids{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;margin:0;padding:0;list-style:none}
.bb-vids video{cursor:pointer}
.bb-vids video,.bb-vids img{width:100%;aspect-ratio:9/16;object-fit:cover;display:block;background:var(--bb-card)}
.bb-vids img{border-radius:calc(24px*var(--sq-k,1));corner-shape:var(--sq,round)}
/* The frame rounds the corners, not the video: Safari's controls ignore corner-shape, so on the video itself they show a sliver. */
.bb-clip{overflow:hidden;isolation:isolate;border-radius:calc(24px*var(--sq-k,1));corner-shape:var(--sq,round)}
@media (max-width:700px){.bb-vids{grid-template-columns:none;grid-auto-flow:column;grid-auto-columns:72%;overflow-x:auto;scroll-snap-type:x mandatory;padding-bottom:4px}.bb-vids li{scroll-snap-align:start}}
.bb-week{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px;margin:0;padding:0;list-style:none}
.bb-week li:first-child{grid-column:span 2;grid-row:span 2}
.bb-week img{width:100%;aspect-ratio:3/4;object-fit:cover;display:block;border-radius:calc(24px*var(--sq-k,1));corner-shape:var(--sq,round);background:var(--bb-card)}
.bb-week li:first-child img{aspect-ratio:auto;height:calc(100% - 34px)}
.bb-week li:nth-child(6),.bb-week li:nth-child(7){grid-column:span 2}
.bb-week li:nth-child(6) img,.bb-week li:nth-child(7) img{aspect-ratio:4/3}
.bb-week figcaption{font:var(--fine);color:var(--bb-soft);margin:8px 2px 0}
.bb-ideas{background:var(--bb-card);border-radius:calc(24px*var(--sq-k,1));corner-shape:var(--sq,round);padding:clamp(28px,5vw,64px) clamp(20px,4vw,48px);display:flex;flex-wrap:wrap;justify-content:center;align-items:baseline;gap:clamp(8px,1.6vw,18px) clamp(14px,2.6vw,32px);text-align:center}
.bb-ideas span{font-weight:400;line-height:1.1;letter-spacing:-0.01em;white-space:nowrap}
.bb-ideas span[style*="--c:"]{color:var(--c)}
body[framestack-theme="dark"] .bb-ideas span[style*="--c:"],body[data-framer-theme="dark"] .bb-ideas span[style*="--c:"]{color:var(--cd,var(--c))}
.bb-ideas .big{flex-basis:100%;order:0;font-weight:400;letter-spacing:-0.03em}
.bb-ideas .big b{font-weight:400;color:#6FA3D8}.bb-ideas .big i{font-style:normal;color:#D9505A}
.bb-next{display:block;margin:clamp(56px,8vw,96px) 0 0;background:var(--bb-card);border-radius:calc(24px*var(--sq-k,1));corner-shape:var(--sq,round);padding:clamp(24px,3.5vw,40px);color:inherit;text-decoration:none}
.bb-next .bb-kicker{margin:0 0 6px}
.bb-next h3{font:var(--title);letter-spacing:var(--title-tracking);margin:0;color:var(--bb-blue)}
.bb-next p{font:var(--body);color:var(--bb-soft);margin:10px 0 0;max-width:56ch}
.bb-next:hover h3{text-decoration:underline;text-underline-offset:6px;text-decoration-thickness:2px}
.bb-foot{font:var(--fine);color:var(--bb-soft);margin:48px 0 0}
.bb-foot a{color:inherit}
@media (max-width:820px){
  .bb-hero{grid-template-columns:1fr}
  .bb-facts,.bb-week{grid-template-columns:repeat(2,minmax(0,1fr))}
  .bb-moods{grid-template-columns:repeat(2,minmax(0,1fr))}
  .bb-stack{grid-template-columns:1fr}
  .bb-sep{right:auto;left:50%;top:auto;bottom:-15px;transform:translateX(-50%) rotate(90deg)}
}
`;


// A looping clip, silent inline. It plays only while on screen; a tap opens it full screen with sound and controls
// (pause lives there, WCAG 2.2.2). With reduced motion or blocked autoplay it shows its poster with controls.
function clip(v) {
  return `<div class="bb-clip"><video muted loop playsinline preload="none" poster="${ROOT}bubbles/${esc(v.poster)}" aria-label="${esc(v.caption)}. Tap to watch full screen with sound."><source src="${ROOT}bubbles/${esc(v.src)}" type="video/mp4"></video></div>`;
}
function wireClips(root) {
  const vids = [...root.querySelectorAll(".bb-vids video")];
  if (!vids.length) return;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const play = v => v.play().catch(() => (v.controls = true));
  vids.forEach(v => {
    if (still) { v.controls = true; return; }
    v.addEventListener("click", () => {
      v.preload = "auto"; v.muted = false; play(v);
      if (v.requestFullscreen) { v.controls = true; v.requestFullscreen().catch(() => { v.controls = false; v.muted = true; }); }
      else if (v.webkitEnterFullscreen) v.webkitEnterFullscreen(); // iPhone
    });
    v.addEventListener("webkitendfullscreen", () => { v.muted = true; play(v); }); // iPhone pauses on exit
  });
  document.addEventListener("fullscreenchange", () => {
    if (!document.fullscreenElement) vids.forEach(v => { v.controls = false; v.muted = true; if (v.dataset.seen) play(v); });
  });
  if (still) return;
  const io = new IntersectionObserver(es => es.forEach(e => {
    const v = e.target; v.dataset.seen = e.isIntersecting ? "1" : "";
    if (e.isIntersecting) { v.preload = "auto"; play(v); } else v.pause();
  }), { rootMargin: "200px 0px" });
  vids.forEach(v => io.observe(v));
}

export function renderBubbles(root, d) {
  if (!document.getElementById("bb-css")) {
    const st = document.createElement("style");
    st.id = "bb-css";
    st.textContent = `@font-face{font-family:"Jost KD";src:url("${ROOT}fonts/Jost-VF.woff2") format("woff2");font-weight:100 900;font-display:swap}` + followDevice(CSS);
    document.head.appendChild(st);
  }
  const maxBlower = 255, maxWheel = 15;
  const pct = (v, m) => Math.round((v / m) * 100);
  root.innerHTML = `
  <article class="bb"${d.color ? ` data-ink style="--bb-c:${esc(d.color)};--bb-cd:${esc(d.colorDark || d.color)}"` : ""}>
    <section class="bb-hero">
      <div>
                <h1 class="bb-title">${esc(d.title)}</h1>
        ${d.headline ? `<p class="bb-headline">${esc(d.headline)}</p>` : ""}
        <p class="bb-intro">${esc(d.intro)}</p>
        ${d.status ? `<p class="bb-status">${esc(d.status)}</p>` : ""}
      </div>
      ${d.image ? `<img class="bb-img" src="${ROOT}bubbles/${esc(d.image.src)}" alt="${esc(d.image.alt)}" width="1000" height="1000">` : ""}
    </section>

    ${d.facts ? `<div class="bb-facts">${d.facts.map(f => `<div class="bb-fact"><b>${esc(f.n)}</b><span>${esc(f.l)}</span></div>`).join("")}</div>` : ""}

    ${d.model ? stageHTML(d.model, d.title, { still: `${ROOT}work/covers/${d.model}.webp`, color: esc(d.color), dark: esc(d.colorDark) }) : ""}

    ${d.videos ? `<h2 class="bb-h">${esc(d.videos.title)}</h2>
    ${d.videos.intro ? `<p class="bb-lede">${esc(d.videos.intro)}</p>` : ""}
    <ul class="bb-vids">${d.videos.clips.map(v => `<li><figure style="margin:0">${clip(v)}<figcaption>${esc(v.caption)}</figcaption></figure></li>`).join("")}</ul>` : ""}

    ${d.week ? `<h2 class="bb-h">${esc(d.week.title)}</h2>
    ${d.week.intro ? `<p class="bb-lede">${esc(d.week.intro)}</p>` : ""}
    <ul class="bb-week">${d.week.photos.map(p => `<li><figure style="margin:0;height:100%"><img src="${ROOT}bubbles/${esc(p.src)}" alt="${esc(p.caption)}" loading="lazy"><figcaption>${esc(p.caption)}</figcaption></figure></li>`).join("")}</ul>` : ""}

    ${d.studio ? `<h2 class="bb-h">At the midterm</h2>
    <div class="bb-cards">${d.studio.map(p => `<div class="bb-card"><h3>${esc(p.name)}</h3><p>${esc(p.about)}</p></div>`).join("")}</div>` : ""}

    <h2 class="bb-h">Machines</h2>
    <div class="bb-cards">${(d.machines || []).map(m => `
      <div class="bb-card"><h3>${esc(m.name)}</h3><p class="bb-tag">${esc(m.state)}${m.id ? ` · ${esc(m.id)}` : ""}</p><p>${esc(m.about)}</p></div>`).join("")}
    </div>

    <h2 class="bb-h">Moods</h2>
    <div class="bb-moods">${(d.moods || []).map(m => `
      <div class="bb-mood"><h3>${esc(m.name)}</h3>
        <div class="bb-bars">
          <div class="bb-bar">Blower ${m.blower}<i><b style="width:${pct(m.blower, maxBlower)}%"></b></i></div>
          <div class="bb-bar">Wheel ${m.wheel} rpm<i><b style="width:${pct(m.wheel, maxWheel)}%"></b></i></div>
        </div></div>`).join("")}
    </div>
    ${d.moodsNote ? `<p class="bb-note">${esc(d.moodsNote)}</p>` : ""}

    <h2 class="bb-h">Ways to play</h2>
    <div class="bb-cards">${(d.play || []).map(p => `<div class="bb-card"><h3>${esc(p.name)}</h3><p>${esc(p.about)}</p></div>`).join("")}</div>

    <h2 class="bb-h">How it works</h2>
    <ol class="bb-stack">${(d.stack || []).map((s, i) => `<li><h3>${esc(s.name)}</h3><p>${esc(s.about)}</p>${i < d.stack.length - 1 ? `<span class="bb-sep">${chevron("right", "14")}</span>` : ""}</li>`).join("")}</ol>

    ${d.ideas ? `<h2 class="bb-h">${esc(d.ideas.title)}</h2>
    ${d.ideas.intro ? `<p class="bb-lede">${esc(d.ideas.intro)}</p>` : ""}
    <div class="bb-ideas" role="list">${d.ideas.words.map(w => w.c
      ? `<span role="listitem" style="--c:${esc(w.c)};--cd:${esc(readableText(w.c, { target: AA.large }))};font-size:calc(${w.s} * clamp(1rem,1.9vw,1.5rem))">${esc(w.t)}</span>`
      : `<span role="listitem" class="big" style="font-size:calc(${w.s} * clamp(1rem,1.9vw,1.5rem))"><b>So many</b> <i>ideas…</i></span>`).join("")}</div>` : ""}

    ${d.next ? `<a class="bb-next" href="${esc(d.next.href)}"><p class="bb-kicker">${esc(d.next.label)}</p><h3>${esc(d.next.title)} ${chevron("right")}</h3><p>${esc(d.next.about)}</p></a>` : ""}

    <p class="bb-foot">More of my work: <a href="https://kunaldutt.co/work">kunaldutt.co/work</a></p>
  </article>`;
  const ready = opticalHeadings(root); // every display heading, not just the title
  wireClips(root);
  startStages(root);
  return ready;
}

export const mountBubbles = root => reveal(root, async () => {
  const [, d] = await Promise.all([loadType(), getJSON("data/bubbles.json")]);
  const ready = renderBubbles(root, d);
  // The pill wears Little Bubbles' own colours exactly (sampled from the acrylic edges), light and dark.
  applyPill(root, { color: d.color, colorDark: d.colorDark, mode: "project" });
  return { ready };
});

// Lets the KunalCase Framer component mount this page too (Renderer = bubbles.js).
export const mountCase = root => mountBubbles(root);
