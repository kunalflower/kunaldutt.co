// Case study renderer. Reads cases/<slug>/index.md (frontmatter + markdown) and its photos.
// Used by cases/<slug>/index.html and, by URL, by the KunalCase Framer component.
import { ROOT, esc, getText, loadType, opticalHeadings } from "./site.js?v=20261226c";
import { reveal } from "./reveal.js?v=20261230a";
import { followDevice } from "./dark.js?v=20261230b";
import { chevron } from "./icons.js?v=20261226c";
import { applyPill, darkRoles, readableText, AA } from "./palette.js?v=20261230a";
import { stageHTML, startStages } from "./model-stage.js?v=20270102a";

const CSS = `
/* Squircle corners on cards and images, DESIGN.md rule 4b */
@supports (corner-shape:superellipse(1.4)){:root{--sq:superellipse(1.4);--sq-k:1.25}}
/* ss01 = the single-storey a. The font: shorthand resets it, so set it on every element. */
.cs,.cs *{font-feature-settings:"ss01" !important}
.cs{--cs-ink:#466F9D;--cs-ink:color(display-p3 .27451 .435294 .615686);--cs-card:var(--token-9fdb3344-18e9-42cb-9795-df4d7b19463f,#fff);
  --cs-soft:var(--cs-ink);--cs-line:color-mix(in srgb,var(--cs-ink) 12%,transparent);
  color:var(--cs-ink);font-family:"Jost KD",Jost,Futura,sans-serif;font-feature-settings:"ss01";max-width:1120px;margin:0 auto;
  padding:clamp(40px,8vw,112px) max(16px,4vw) clamp(120px,14vw,180px)}
.cs *{box-sizing:border-box}
.cs-title{font:var(--title);letter-spacing:var(--title-tracking);margin:0;max-width:18ch;text-wrap:balance}
.cs-lede{font:var(--statement);letter-spacing:var(--statement-tracking);color:var(--cs-soft);margin:24px 0 0;max-width:46ch;text-wrap:pretty}
.cs-cover{margin:clamp(32px,5vw,56px) 0 0}
.cs img,.cs video{width:100%;display:block;background:var(--cs-card)}
.cs img{border-radius:calc(24px*var(--sq-k,1));corner-shape:var(--sq,round)}
/* The frame rounds the corners, not the video: Safari's controls ignore corner-shape, so on the video itself they show a sliver. */
.cs-clip{overflow:hidden;isolation:isolate;border-radius:calc(24px*var(--sq-k,1));corner-shape:var(--sq,round)}
.cs-vid{max-width:640px;margin-left:auto!important;margin-right:auto!important}
.cs-vid video{aspect-ratio:1;object-fit:cover}
/* "cover_shape: circle" shows the cover clip as a circle with no controls on show. The poster stays until the clip really
   plays, so an iPhone in Low Power Mode keeps the picture. As it first starts the page's color blooms, once, and the clip
   comes in through it. Tapping the clip stops and starts it, and the keyboard finds a button. */
.cs-vid.round{position:relative}
.cs-vid.round .cs-clip{position:relative;aspect-ratio:1;border-radius:50%;corner-shape:round}
.cs-vid.round :is(img,video){position:absolute;inset:0;height:100%;object-fit:cover;border-radius:0;transform:scale(1.14)} /* past the white the clip fades to, so the circle has an edge */
.cs-vid.round video{opacity:0;transition:opacity .6s}.cs-vid.round video.on{opacity:1}
.cs-vid.round.bloom .cs-clip::after{content:"";position:absolute;inset:0;border-radius:50%;background:var(--cs-c);pointer-events:none;animation:cs-clip-bloom 1.9s both}
@keyframes cs-clip-bloom{0%{opacity:0;transform:scale(.3);animation-timing-function:cubic-bezier(.2,.7,.2,1)}40%{opacity:1;transform:none}55%{opacity:1;animation-timing-function:ease-in-out}100%{opacity:0}}
.cs-pause{position:absolute;left:50%;bottom:4.5%;padding:10px 18px;transform:translateX(-50%);border:0;border-radius:999px;font:var(--fine);color:#044D7E;background:rgba(145,194,238,.8);-webkit-backdrop-filter:blur(9px);backdrop-filter:blur(9px)}
.cs-pause:not(:focus-visible){opacity:0;pointer-events:none}
.cs video.cs-film{aspect-ratio:1;background:#000}
.cs-clip.film{max-width:720px;margin:0 auto}
.cs video.cs-film::cue{font-family:"Jost KD",sans-serif;font-size:.9em;background:rgba(0,0,0,.55)}
.cs-facts{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:16px clamp(16px,3vw,40px);margin:clamp(28px,4vw,40px) 0 0;padding:0}
.cs-facts dt{font:var(--label);letter-spacing:var(--label-tracking);color:var(--cs-soft)}
.cs-facts dd{font:var(--body);margin:2px 0 0}
.cs-story{margin:clamp(48px,7vw,88px) auto 0;max-width:42rem}
.cs-story p{font:var(--body);margin:0 0 1.1em;text-wrap:pretty}
.cs-story h2{font:var(--card);letter-spacing:var(--card-tracking);margin:clamp(48px,6vw,72px) 0 16px}
.cs-story h3{font:var(--body);font-weight:500;margin:32px 0 8px}
.cs-story em{font-style:italic}
.cs-figs{display:grid;gap:12px;margin:28px calc(-1 * min(12vw,140px)) 32px}
.cs-figs.n2{grid-template-columns:1fr 1fr}.cs-figs.n3{grid-template-columns:repeat(3,1fr)}
.cs-figs.n2 img,.cs-figs.n3 img{aspect-ratio:3/4;object-fit:cover}
.cs-figs figure{margin:0}
/* Posters and sheets keep their square corners, with a soft shadow. */
.cs.gallery .cs-figs{gap:24px}.cs.gallery .cs-figs img{border-radius:0;box-shadow:2px 4px 14px rgba(0,0,0,.16)}
@media (max-width:1100px){.cs-figs{margin-left:0;margin-right:0}}
@media (max-width:640px){.cs-figs.n3{grid-template-columns:1fr 1fr}.cs-figs.n3 figure:first-child{grid-column:span 2}.cs-figs.n3 figure:first-child img{aspect-ratio:4/3}}
.cs[data-ink] .cs-title{color:var(--cs-c)}
body[framestack-theme="dark"] .cs[data-ink] .cs-title,body[data-framer-theme="dark"] .cs[data-ink] .cs-title{color:var(--cs-cd)}
.cs.small .cs-lede{font:var(--body);color:var(--cs-soft);margin-top:16px}
.cs.small .cs-story{max-width:36rem;margin-top:clamp(32px,4vw,48px)}
.cs.small .cs-story p{font:var(--fine);font-size:0.9375rem;line-height:1.6}
.cs-slides{margin:clamp(32px,5vw,56px) 0 0;position:relative}
.cs-track{display:flex;gap:12px;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;border-radius:calc(24px*var(--sq-k,1));corner-shape:var(--sq,round)}
.cs-track::-webkit-scrollbar{display:none}
/* Quick taps on the arrows should move the slides, not trigger Safari's double-tap zoom. */
.cs button,.cs a,.cs-track{touch-action:manipulation}
.cs-track figure{flex:0 0 100%;margin:0;scroll-snap-align:start}
.cs-track img{aspect-ratio:4/3;object-fit:cover}
.cs-track img.fit{object-fit:contain}
.cs-track figcaption{font:var(--fine);color:var(--cs-soft);margin:10px 2px 0}
.cs-nav{display:flex;align-items:center;gap:8px;margin:12px 0 0}
.cs-nav button{display:inline-flex;align-items:center;justify-content:center;width:40px;height:40px;border-radius:999px;border:0;background:var(--cs-card);color:var(--cs-ink);font:500 18px/1 "Jost KD",Jost,sans-serif;cursor:pointer}
.cs-nav button:disabled{opacity:.35;cursor:default}
.cs-count{font:var(--fine);color:var(--cs-soft);margin-left:4px;font-variant-numeric:tabular-nums}
.cs-head{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:clamp(24px,5vw,64px)}
.cs-bloom{position:relative;width:clamp(150px,22vw,260px);aspect-ratio:1;flex:none}
.cs-bloom i{position:absolute;width:46%;height:46%;left:27%;top:27%;border-radius:50%;background:var(--c);opacity:.78;mix-blend-mode:multiply;
  transform:rotate(var(--a)) translateY(-52%) rotate(calc(-1 * var(--a)));animation:cs-bloom 1.1s cubic-bezier(.2,.8,.2,1) both;animation-delay:calc(var(--i) * 70ms)}
@keyframes cs-bloom{from{transform:rotate(var(--a)) translateY(0) scale(.35);opacity:0}}
body[framestack-theme="dark"] .cs-bloom i,body[data-framer-theme="dark"] .cs-bloom i{mix-blend-mode:normal;opacity:.62}
@media (prefers-reduced-motion:reduce){.cs-bloom i{animation:none}}
@media (max-width:640px){.cs-bloom{width:76px}.cs-head{gap:16px}
  .cs-facts{grid-template-columns:1fr 1fr;gap:12px 20px;margin-top:24px}.cs-facts dd{font-size:0.9375rem;line-height:1.35}
  .cs-lede{margin-top:14px}.cs-story{margin-top:40px}}
body[framestack-theme="dark"] .cs,body[data-framer-theme="dark"] .cs{--cs-soft:color-mix(in srgb,var(--cs-ink) 87%,transparent);--cs-ink:var(--token-c0c6063f-99de-4982-a866-e8d552315ca4,#F2F1ED)}
.cs[data-body]{--cs-ink:var(--cs-i)}
body[framestack-theme="dark"] .cs[data-body],body[data-framer-theme="dark"] .cs[data-body]{--cs-ink:var(--cs-id)}
.cs[data-ink] .cs-story h2{color:var(--cs-c)}
body[framestack-theme="dark"] .cs[data-ink] .cs-story h2,body[data-framer-theme="dark"] .cs[data-ink] .cs-story h2{color:var(--cs-cd)}
.cs-figs.whole{display:flex;align-items:flex-start}.cs-figs.whole figure{flex:1 1 0;min-width:0}
.cs-figs.whole img{aspect-ratio:auto!important;height:auto;object-fit:contain!important}
/* Study galleries keep each artboard readable on a phone. Other case pages keep their existing rows. */
@media (max-width:640px){.cs.gallery .cs-figs.whole{flex-direction:column;gap:20px}.cs.gallery .cs-figs.whole figure{flex:none!important;width:100%}}
.cs-story ul{font:var(--body);margin:0 0 1.1em;padding-left:1.1em}.cs-story li{margin:0 0 .4em;text-wrap:pretty}
.cs-story a{color:var(--cs-c,inherit);text-decoration-thickness:1.5px;text-underline-offset:3px}
/* Dark mode links: the project colour the engine checked on the dark page (--cs-ld), DESIGN.md rule 19. */
body[framestack-theme="dark"] .cs-story a,body[data-framer-theme="dark"] .cs-story a{color:var(--cs-ld,var(--cs-cd,inherit))}
.cs-ideas{background:var(--cs-card);border-radius:calc(24px*var(--sq-k,1));corner-shape:var(--sq,round);margin:28px 0 1.4em;padding:clamp(28px,5vw,64px) clamp(20px,4vw,48px);display:flex;flex-wrap:wrap;justify-content:center;align-items:baseline;gap:clamp(8px,1.6vw,18px) clamp(14px,2.6vw,32px);text-align:center}
.cs-ideas span{line-height:1.1;letter-spacing:-0.01em;white-space:nowrap}
.cs-ideas .big{flex-basis:100%;letter-spacing:-0.03em}.cs-ideas .big b{font-weight:400;color:#6FA3D8}.cs-ideas .big i{font-style:normal;color:#D9505A}
.cs-ideas span[style*="--c:"]{color:var(--c)}
body[framestack-theme="dark"] .cs-ideas span[style*="--c:"],body[data-framer-theme="dark"] .cs-ideas span[style*="--c:"]{color:var(--cd,var(--c))}
.cs-ideas .off{opacity:.28;text-decoration:line-through;text-decoration-thickness:1px}
.cs-ideas .on{font-weight:500}
.cs img.fit{object-fit:contain!important}
`;

function parse(src) {
  const m = src.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  const data = {}; let key = null;
  for (const line of (m ? m[1] : "").split("\n")) {
    const kv = line.match(/^([a-z_]+):\s*(.*)$/);
    if (kv) { key = kv[1]; data[key] = kv[2] === "" ? [] : kv[2].trim(); continue; }
    const li = line.match(/^\s+-\s+(.*)$/);
    if (li && key) data[key].push(JSON.parse(li[1]));
  }
  return { data, body: m ? m[2] : src };
}

function story(body, base, whole = false, ink = {}) {
  const url = u => esc(new URL(u, base).href);
  const vid = (u, a) => /#film$/i.test(u) ? film(new URL(u.replace(/#film$/i, ""), base).href, a) : video(new URL(u, base).href, a);
  const inline = s => esc(s).replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2">$1</a>').replace(/\*([^*]+)\*/g, "<em>$1</em>");
  const imgRe = /!\[([^\]]*)\]\(([^)\s]+)\)/g;
  return body.trim().split(/\n{2,}/).map(b => {
    if (b.startsWith("%%ideas")) {
      const fs = "clamp(1rem,1.9vw,1.5rem)";
      return `<div class="cs-ideas" role="list">${b.split("\n").slice(1).map(l => {
        const [t, c, z, on] = l.split("|").map(x => x.trim());
        if (!c) return `<span role="listitem" class="big" style="font-size:calc(${z} * ${fs})"><b>So many</b> <i>ideas…</i></span>`;
        return `<span role="listitem" class="${on === "on" ? "on" : "off"}" style="--c:${esc(c)};--cd:${esc(readableText(c, { target: AA.large }))};font-size:calc(${z} * ${fs})">${esc(t)}</span>`;
      }).join("")}</div>`;
    }
    // "%%model bubble-machine | Rainbow Bubbles" is a 3D model from spatial/models.
    if (b.startsWith("%%model ")) {
      const [name, title] = b.slice(8).split("|").map(x => x.trim());
      return stageHTML(name, title, { still: `${ROOT}work/covers/${name}.webp`, ...ink });
    }
    const h = b.match(/^(#{2,3})\s+(.*)$/);
    if (h) return `<h${h[1].length}>${inline(h[2])}</h${h[1].length}>`;
    if (/^- /.test(b) && b.split("\n").every(l => /^- /.test(l))) return `<ul>${b.split("\n").map(l => `<li>${inline(l.slice(2))}</li>`).join("")}</ul>`;
    const imgs = [...b.matchAll(imgRe)];
    if (imgs.length && !b.replace(imgRe, "").trim())
      return `<div class="cs-figs n${imgs.length}${whole ? " whole" : ""}">${imgs.map(([, a, u]) => `<figure>${/\.mp4(#film)?$/i.test(u) ? vid(u, a) : `<img src="${url(u.replace(/#fit$/, ""))}" alt="${esc(a)}" loading="lazy"${u.endsWith("#fit") ? ' class="fit"' : ""}>`}</figure>`).join("")}</div>`;
    return `<p>${inline(b.replace(/\n/g, " "))}</p>`;
  }).join("\n");
}

// A silent looping clip. "x.mp4" may sit next to "x-h264.mp4" for browsers without HEVC.
// Reduced motion: no autoplay, the poster shows and the person can press play.
function video(src, alt, poster) {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const h264 = src.replace(/\.mp4$/i, "-h264.mp4");
  return `<div class="cs-clip"><video ${still ? "controls" : "autoplay"} muted loop playsinline preload="${still ? "none" : "auto"}"${poster ? ` poster="${esc(poster)}"` : ""} aria-label="${esc(alt)}"><source src="${esc(src)}" type='video/mp4; codecs="hvc1"'><source src="${esc(h264)}" type="video/mp4"></video></div>`;
}

// The same clip as a circle, see .cs-vid.round. playCircle() runs it.
function circle(src, alt, poster) {
  return `<div class="cs-clip"><img src="${esc(poster)}" alt="${esc(alt)}"><video muted loop playsinline preload="auto" aria-hidden="true" tabindex="-1"><source src="${esc(src)}" type='video/mp4; codecs="hvc1"'><source src="${esc(src.replace(/\.mp4$/i, "-h264.mp4"))}" type="video/mp4"></video></div><button class="cs-pause" type="button">Play</button>`;
}
function playCircle(box) {
  const clip = box.querySelector("video"), button = box.querySelector("button"), still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const turn = () => clip.paused ? clip.play().catch(() => {}) : clip.pause(), label = () => { button.textContent = clip.paused ? "Play" : "Pause"; };
  clip.muted = true; // Safari only starts a clip by itself when this is set here
  clip.addEventListener("playing", () => { clip.classList.add("on"); if (!still) box.classList.add("bloom"); }, { once: true });
  clip.addEventListener("play", label); clip.addEventListener("pause", label);
  box.querySelector(".cs-clip").addEventListener("click", turn); button.addEventListener("click", turn);
  // A busy phone can turn the first try down, so it asks a few more times.
  const start = n => box.isConnected && clip.play().catch(() => { if (n) setTimeout(() => clip.paused && start(n - 1), 1500); });
  if (!still) start(6);
}

// A short film with its own sound: "x.mp4#film". Nothing plays until the person presses play.
// The poster is "x.jpg" and captions come from "x.vtt", off until the person turns them on in the player.
function film(src, alt) {
  const poster = src.replace(/\.mp4$/i, ".jpg"), vtt = src.replace(/\.mp4$/i, ".vtt");
  return `<div class="cs-clip film"><video class="cs-film" controls playsinline preload="metadata" poster="${esc(poster)}" aria-label="${esc(alt)}"><source src="${esc(src)}" type="video/mp4"><track kind="captions" src="${esc(vtt)}" srclang="en" label="English"></video></div>`;
}

export function renderCase(root, src, base) {
  const { data: d, body } = parse(src);
  if (!document.getElementById("cs-css")) {
    const st = document.createElement("style"); st.id = "cs-css";
    st.textContent = `@font-face{font-family:"Jost KD";src:url(${ROOT}fonts/Jost-VF.woff2) format("woff2");font-weight:100 900;font-display:swap}` + followDevice(CSS);
    document.head.appendChild(st);
  }
  const slides = Array.isArray(d.slides) ? d.slides : [];
  // Dark mode: the engine checks the page's dark colours on the dark page and lifts any that would not read
  // (assets/palette.js darkRoles). Colours that already read are used exactly as written.
  const dk = darkRoles({ color: d.color, colorDark: d.color_dark, ink: d.ink, inkDark: d.ink_dark });
  const vars = [d.color && `--cs-c:${esc(d.color)};--cs-cd:${esc(dk.heading)};--cs-ld:${esc(dk.link)}`, d.ink && `--cs-i:${esc(d.ink)};--cs-id:${esc(dk.text)}`].filter(Boolean).join(";");
  const ink = (d.color ? " data-ink" : "") + (d.ink ? " data-body" : "") + (vars ? ` style="${vars}"` : "");
  root.innerHTML = `<article class="cs${d.copy === "small" ? " small" : ""}${d.layout === "gallery" ? " gallery" : ""}"${ink}>
  ${Array.isArray(d.bloom) && d.bloom.length ? `<div class="cs-head"><div>` : ""}
  <h1 class="cs-title">${esc(d.title)}</h1>
  ${d.lede ? `<p class="cs-lede">${esc(d.lede)}</p>` : ""}
  ${Array.isArray(d.bloom) && d.bloom.length ? `</div><div class="cs-bloom" aria-hidden="true">${d.bloom.map((c, i) => `<i style="--c:${esc(c)};--a:${(360 / d.bloom.length) * i}deg;--i:${i}"></i>`).join("")}</div></div>` : ""}
  ${d.cover && /\.mp4$/i.test(d.cover) ? `<figure class="cs-cover cs-vid${d.cover_shape === "circle" ? " round" : ""}">${(d.cover_shape === "circle" ? circle : video)(new URL(d.cover, base).href, d.cover_alt || "", d.cover_poster && new URL(d.cover_poster, base).href)}</figure>` : d.cover ? `<figure class="cs-cover" style="margin-left:0;margin-right:0"><picture>${d.cover_phone ? `<source media="(max-width:640px)" srcset="${esc(new URL(d.cover_phone, base).href)}">` : ""}<img src="${esc(new URL(d.cover, base).href)}" alt="${esc(d.cover_alt || "")}"></picture></figure>` : ""}
  ${slides.length ? `<div class="cs-slides"><div class="cs-track">${slides.map(([u, a, fit], i) => `<figure><img src="${esc(new URL(u, base).href)}" alt="${esc(a)}"${fit ? ' class="fit"' : ""}${i ? ' loading="lazy"' : ""}><figcaption>${esc(a)}</figcaption></figure>`).join("")}</div>
    <div class="cs-nav"><button type="button" aria-label="Previous">${chevron("left", "16")}</button><button type="button" aria-label="Next">${chevron("right", "16")}</button><span class="cs-count">1 / ${slides.length}</span></div></div>` : ""}
  ${Array.isArray(d.facts) ? `<dl class="cs-facts">${d.facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>` : ""}
  <div class="cs-story">${story(body, base, d.figures === "whole", { color: esc(d.color), dark: esc(dk.link) })}</div>
</article>`;
  // The colour engine gives this page's pill the project's hue at Ultra Blue's lightness and loudness
  // (assets/palette.js). No colour, or a grey one, keeps Ultra Blue. The pill drops it when the page goes.
  applyPill(root, { color: d.color, colorDark: d.color_dark });
  startStages(root);
  const round = root.querySelector(".cs-vid.round"); if (round) playCircle(round);
  const ready = opticalHeadings(root); // every display heading, not just the title
  root.querySelectorAll(".cs-figs.whole img").forEach(img => {
    const fit = () => img.naturalWidth && (img.parentElement.style.flex = `${img.naturalWidth / img.naturalHeight} 1 0`);
    img.complete ? fit() : img.addEventListener("load", fit, { once: true });
  });
  // A case can bring its own motion: "script: scene.js" loads that module from the case folder.
  if (d.script) import(new URL(d.script, base).href).then(m => m.default && m.default(root, base)).catch(e => console.error(e));
  const track = root.querySelector(".cs-track");
  if (track) {
    const [prev, next] = root.querySelectorAll(".cs-nav button"), count = root.querySelector(".cs-count");
    const at = () => Math.round(track.scrollLeft / (track.clientWidth + 12));
    const sync = () => { const i = at(); count.textContent = `${i + 1} / ${slides.length}`; prev.disabled = i === 0; next.disabled = i === slides.length - 1; };
    const go = d => track.scrollTo({ left: (at() + d) * (track.clientWidth + 12), behavior: "smooth" });
    prev.onclick = () => go(-1); next.onclick = () => go(1);
    track.addEventListener("scroll", () => requestAnimationFrame(sync), { passive: true }); sync();
  }
  return ready; // resolves when the headings are spaced
}

export const mountCase = (root, slug) => reveal(root, async () => {
  const base = `${ROOT}cases/${slug}/`;
  const [, src] = await Promise.all([loadType(), getText(`cases/${slug}/index.md`)]);
  return { ready: renderCase(root, src, base) };
});
