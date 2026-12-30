// Thoughts: the writing hub and its essays.
// Only the code lives here. The essays' words live in the Framer project and reach this
// renderer as a property, so they aren't in this public repo for anything to crawl.
// Essays use the case-study typography (assets/case.js); the hub has its own list.
import { ROOT, esc, getJSON, loadType, opticalHeadings } from "./site.js?v=20261226c";
import { reveal } from "./reveal.js?v=20261230a";
import { followDevice } from "./dark.js?v=20261230b";
import { chevron } from "./icons.js?v=20261226c";
import { renderCase } from "./case.js?v=20261230d";
import { readableText, PAGE } from "./palette.js?v=20261230a";

const CSS = `
.th,.th *{font-feature-settings:"ss01" !important;box-sizing:border-box}
.th{--th-ink:#466F9D;--th-ink:color(display-p3 .27451 .435294 .615686);
  --th-soft:var(--th-ink);--th-line:color-mix(in srgb,var(--th-ink) 12%,transparent);
  --th-c:var(--token-7ec26e75-92c2-4011-a270-542a66eb0ccb,#466F9D);
  color:var(--th-ink);font-family:"Jost KD",Jost,Futura,sans-serif;max-width:880px;margin:0 auto;
  padding:clamp(56px,10vw,128px) max(20px,5vw) clamp(120px,14vw,180px)}
body[data-framer-theme="dark"] .th,body[framestack-theme="dark"] .th{--th-soft:color-mix(in srgb,var(--th-ink) 87%,transparent);--th-c:#91C2EE;--th-ink:#91C2EE} /* stays blue in the dark, like About */
.th-title{font:var(--title);letter-spacing:var(--title-tracking);color:var(--th-c);margin:0}
.th-lede{font:var(--statement);letter-spacing:var(--statement-tracking);color:var(--th-soft);margin:24px 0 0;max-width:30ch;text-wrap:pretty}
/* Like the menu: just the titles, stacked, no rules or columns. The year joins the small line underneath. */
.th-list{list-style:none;margin:clamp(48px,7vw,88px) 0 0;padding:0;display:grid;gap:clamp(20px,2.6vw,28px)}
.th-list a{display:block;width:fit-content;color:inherit;text-decoration:none;-webkit-tap-highlight-color:transparent;touch-action:manipulation}
.th-name{display:block;font:var(--card);letter-spacing:var(--card-tracking);margin:0;transition:color .2s}
/* Each essay's title in its own page's colour (data/thoughts.json). */
.th-name{color:var(--e-c,inherit)}
body[data-framer-theme="dark"] .th-name,body[framestack-theme="dark"] .th-name{color:var(--e-cd,inherit)}
.th-list a:hover .th-name,.th-list a:focus-visible .th-name{color:var(--e-c,var(--th-c))}
body[data-framer-theme="dark"] .th-list a:is(:hover,:focus-visible) .th-name,body[framestack-theme="dark"] .th-list a:is(:hover,:focus-visible) .th-name{color:var(--e-cd,var(--th-c))}
.th-where{display:block;font:var(--fine);letter-spacing:var(--fine-tracking);color:var(--th-soft);margin:4px 0 0;text-wrap:pretty}
.th-sec{font:var(--label);letter-spacing:var(--label-tracking);color:var(--th-soft);margin:clamp(56px,8vw,96px) 0 0}
.th-sec+.th-list{margin-top:16px}
.th-note{font:var(--fine);letter-spacing:var(--fine-tracking);color:var(--th-soft);margin:clamp(48px,6vw,72px) 0 0;max-width:44ch;text-wrap:pretty}
.th-back{margin:clamp(48px,6vw,72px) 0 0}
.th-back a{font:var(--body);letter-spacing:var(--body-tracking);color:var(--token-7ec26e75-92c2-4011-a270-542a66eb0ccb,#466F9D);text-decoration:none;display:inline-flex;align-items:center;gap:.35em}
body[data-framer-theme="dark"] .th-back a,body[framestack-theme="dark"] .th-back a{color:var(--cs-ld,var(--cs-cd,#91C2EE))}
.th-back a:hover span{text-decoration:underline;text-underline-offset:.2em}
.th-ref{font:var(--small);letter-spacing:var(--small-tracking);overflow-wrap:anywhere}
.th-toc{margin:0 0 clamp(32px,4vw,48px);font:var(--body)}
.th-toc summary{cursor:pointer;color:var(--cs-c,#466F9D);font-weight:500;list-style:none;display:inline-flex;align-items:center;gap:8px;min-height:44px}
body[data-framer-theme="dark"] .th-toc summary,body[framestack-theme="dark"] .th-toc summary{color:var(--cs-ld,var(--cs-cd,#91C2EE))}
.th-toc summary::-webkit-details-marker{display:none}
.th-toc summary::after{content:"";width:7px;height:7px;border:solid currentColor;border-width:0 1.5px 1.5px 0;transform:translateY(-2px) rotate(45deg)}
.th-toc[open] summary::after{transform:translateY(2px) rotate(-135deg)}
.th-toc ol{margin:4px 0 0;padding:0;list-style:none} /* sections, not chapters: no numbers, flush left */
.th-toc li{margin:0;padding:0}
.th-toc a{display:inline-block;padding:6px 0;color:inherit;text-decoration:none}
.th-toc a:hover{text-decoration:underline}
.cs-story h2{scroll-margin-top:24px}
/* Back to top: a one-button copy of the nav pill (NavPill.tsx), same plane and parts. Capsule 53px in the page colour the pill shares (--kd-pill) with 4px padding,
   white 45px circle with the same faint ring, Phosphor icon at 26px in the pill colour, 32px from the bottom like the pill. */
.th-top{position:fixed;right:max(16px,3vw);bottom:32px;z-index:9;width:53px;height:53px;border-radius:26.5px;border:0;padding:4px;cursor:pointer;
  background:var(--kd-pill,var(--token-8a69b34a-8370-4c21-beba-f81e23211748,#91C2EE));box-shadow:var(--shadow,2px 4px 12px rgba(0,0,0,.08));transition:background-color .25s}
.th-top span{display:flex;align-items:center;justify-content:center;width:45px;height:45px;border-radius:22.5px;
  background:var(--token-9fdb3344-18e9-42cb-9795-df4d7b19463f,#fff);color:var(--token-8a69b34a-8370-4c21-beba-f81e23211748,#91C2EE);
  box-shadow:inset 0 0 0 1px rgba(0,0,0,.06)}
.th-top svg{display:block}
/* Slides away with the nav pill (NavPill sets data-np-hidden), same distance and easing. */
.th-top{transition:transform .35s cubic-bezier(.2,.8,.2,1)}
body[data-np-hidden] .th-top{transform:translateY(117px)}
/* When the nav wears Blend (NavPill sets data-np-look and its --np-* values on body), this wears it too. */
body[data-np-look="blend"] .th-top{background:var(--np-fill);box-shadow:var(--np-rim);-webkit-backdrop-filter:var(--np-bar);backdrop-filter:var(--np-bar)}
body[data-np-look="blend"] .th-top span{background:none;box-shadow:none;color:var(--np-ink)}
.th-top[hidden]{display:none}
.th-top:focus-visible{outline:2px solid #466F9D;outline-offset:4px}
`;

function style() {
  if (document.getElementById("th-css")) return;
  const st = document.createElement("style"); st.id = "th-css";
  st.textContent = `@font-face{font-family:"Jost KD";src:url(${ROOT}fonts/Jost-VF.woff2) format("woff2");font-weight:100 900;font-display:swap}` + followDevice(CSS);
  document.head.appendChild(st);
}

// Internal links stay relative on kunaldutt.co so Framer keeps the page in place.
const href = h => /^https?:/.test(h) || location.hostname.endsWith("kunaldutt.co") ? h : "https://kunaldutt.co" + h;

// An essay's colours as CSS variables, matched by its address (only hex values get through).
let ESSAYS = [];
const hex = c => /^#[0-9a-f]{3,8}$/i.test(c || "");
const colours = h => { const e = ESSAYS.find(q => q.href === h);
  return e ? [["--e-c", hex(e.color) ? readableText(e.color, { on: PAGE.surface }) : ""], ["--e-cd", e.colorDark]].filter(([, c]) => hex(c)).map(([k, c]) => `${k}:${c}`).join(";") : ""; };

const list = items => `<ul class="th-list">${items.map(e => { const meta = [e.year, e.where].filter(Boolean).map(esc).join(" · ");
  return `<li><a href="${esc(href(e.href))}"><span class="th-name" style="${colours(e.href)}">${esc(e.title)}</span>${meta ? `<span class="th-where">${meta}</span>` : ""}</a></li>`; }).join("")}</ul>`;

// The hub. `src` is JSON: { title, lede, essays: [{year,title,href,where}], open: [...], note }
export const mountHub = (root, src) => reveal(root, async () => {
  const [, t] = await Promise.all([loadType(), getJSON("data/thoughts.json").catch(() => null)]); style();
  ESSAYS = (t && t.essays) || [];
  const d = JSON.parse(src);
  root.innerHTML = `<section class="th">
  <h1 class="th-title">${esc(d.title || "Thoughts")}</h1>
  ${d.lede ? `<p class="th-lede">${esc(d.lede)}</p>` : ""}
  ${list(d.essays || [])}
  ${d.open && d.open.length ? `<p class="th-sec">${esc(d.openLabel || "About this site")}</p>${list(d.open)}` : ""}
  ${d.note ? `<p class="th-note">${esc(d.note)}</p>` : ""}
</section>`;
  return { ready: opticalHeadings(root, "h1,.th-name") }; // the title and every essay title
});

// One essay: Markdown with frontmatter, same format as a case study.
export const mountEssay = (root, src) => reveal(root, async () => {
  await loadType(); style();
  const ready = renderCase(root, src, ROOT);
  // The way back sits in the text column, flush with the essay's left edge.
  const back = document.createElement("p"); back.className = "th-back";
  back.innerHTML = `<a href="${esc(href("/thoughts"))}">${chevron("left")}<span>All thoughts</span></a>`;
  (root.querySelector(".cs-story") || root).appendChild(back);
  // References read as notes, a step down from the essay, and long links wrap instead of running wide.
  const refs = [...root.querySelectorAll(".cs-story h2")].find(h => /^references$/i.test(h.textContent.trim()));
  for (let n = refs && refs.nextElementSibling; n && n.tagName !== "H2"; n = n.nextElementSibling) n.classList.add("th-ref");
  contents(root);
  upArrow(root);
  return { ready };
});

const slug = t => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// Chapters: a plain <details> list of the essay's section headings, only when there are a few.
// Jumps are instant (no smooth scroll) and move focus to the heading, for keyboards and screen readers.
function contents(root) {
  const story = root.querySelector(".cs-story"); if (!story) return;
  const hs = [...story.querySelectorAll("h2")].filter(h => !/^(thanks|acknowledg)/i.test(h.textContent));
  if (hs.filter(h => !/^references$/i.test(h.textContent)).length < 3) return;
  hs.forEach(h => { h.id = h.id || "ch-" + slug(h.textContent); h.tabIndex = -1; });
  const d = document.createElement("details"); d.className = "th-toc";
  d.innerHTML = `<summary>Contents</summary><ol>${hs.map(h => `<li><a href="#${h.id}">${esc(h.textContent)}</a></li>`).join("")}</ol>`;
  d.addEventListener("click", e => {
    const a = e.target.closest("a"); if (!a) return;
    e.preventDefault();
    const h = document.getElementById(a.hash.slice(1));
    h.scrollIntoView({ block: "start" }); h.focus({ preventScroll: true });
  });
  story.prepend(d);
}

// Back to top: one button for the page. It appears after about 1.5 screens of reading, jumps straight up,
// then focuses the title. Framer can mount an essay more than once (one per layout), so it follows whichever is showing.
function upArrow(root) {
  root.classList.add("th-essay");
  if (document.querySelector(".th-top")) return;
  const b = document.createElement("button"); b.className = "th-top"; b.hidden = true;
  b.setAttribute("aria-label", "Back to top");
  b.innerHTML = `<span>${chevron("up", "26")}</span>`;
  document.body.appendChild(b);
  const shown = () => [...document.querySelectorAll(".th-essay")].find(r => r.offsetParent);
  const on = () => {
    if (!document.querySelector(".th-essay")) { b.remove(); removeEventListener("scroll", on); return; } // left the essay
    b.hidden = !shown() || scrollY < innerHeight * 1.5;
  };
  b.addEventListener("click", () => {
    scrollTo(0, 0);
    const t = shown()?.querySelector("h1"); if (t) { t.tabIndex = -1; t.focus({ preventScroll: true }); }
  });
  addEventListener("scroll", on, { passive: true }); on();
}
