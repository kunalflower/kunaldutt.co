// Thoughts: the writing hub and its essays.
// Only the code lives here. The essays' words live in the Framer project and reach this
// renderer as a property, so they aren't in this public repo for anything to crawl.
// Essays use the case-study typography (assets/case.js); the hub has its own list.
import { ROOT, esc, loadType } from "./site.js";
import { renderCase } from "./case.js";

const CSS = `
.th,.th *{font-feature-settings:"ss01" !important;box-sizing:border-box}
.th{--th-ink:var(--token-c0c6063f-99de-4982-a866-e8d552315ca4,#27272a);
  --th-soft:color-mix(in srgb,var(--th-ink) 62%,transparent);--th-line:color-mix(in srgb,var(--th-ink) 12%,transparent);
  --th-c:var(--token-7ec26e75-92c2-4011-a270-542a66eb0ccb,#466F9D);
  color:var(--th-ink);font-family:"Jost KD",Jost,Futura,sans-serif;max-width:880px;margin:0 auto;
  padding:clamp(56px,10vw,128px) max(20px,5vw) clamp(120px,14vw,180px)}
.th-title{font:var(--title);letter-spacing:var(--title-tracking);color:var(--th-c);margin:0}
.th-lede{font:var(--statement);letter-spacing:var(--statement-tracking);color:var(--th-soft);margin:24px 0 0;max-width:30ch;text-wrap:pretty}
.th-list{list-style:none;margin:clamp(48px,7vw,88px) 0 0;padding:0;border-top:1px solid var(--th-line)}
.th-list li{border-bottom:1px solid var(--th-line)}
.th-list a{display:grid;grid-template-columns:6.5rem 1fr;gap:4px 24px;padding:clamp(20px,3vw,28px) 0;color:inherit;text-decoration:none;
  -webkit-tap-highlight-color:transparent;touch-action:manipulation}
.th-year{font:var(--label);letter-spacing:var(--label-tracking);color:var(--th-soft);padding-top:.35em}
.th-name{font:var(--card);letter-spacing:var(--card-tracking);margin:0;transition:color .2s}
.th-list a:hover .th-name,.th-list a:focus-visible .th-name{color:var(--th-c)}
.th-where{font:var(--body);color:var(--th-soft);margin:6px 0 0;grid-column:2;text-wrap:pretty}
.th-sec{font:var(--label);letter-spacing:var(--label-tracking);color:var(--th-soft);margin:clamp(56px,8vw,96px) 0 0}
.th-sec+.th-list{margin-top:16px}
.th-note{font:var(--fine);color:var(--th-soft);margin:clamp(48px,6vw,72px) 0 0;max-width:44ch;text-wrap:pretty}
@media (max-width:560px){.th-list a{grid-template-columns:1fr}.th-year{padding:0}.th-where{grid-column:1}}
.th-back{max-width:42rem;margin:-48px auto 0;padding:0 max(16px,4vw) 140px;font-family:"Jost KD",Jost,Futura,sans-serif}
.th-back a{font:var(--body);color:var(--token-7ec26e75-92c2-4011-a270-542a66eb0ccb,#466F9D);text-decoration:none}
.th-back a:hover{text-decoration:underline}
`;

function style() {
  if (document.getElementById("th-css")) return;
  const st = document.createElement("style"); st.id = "th-css";
  st.textContent = `@font-face{font-family:"Jost KD";src:url(${ROOT}fonts/Jost-VF.woff2) format("woff2");font-weight:100 900;font-display:swap}` + CSS;
  document.head.appendChild(st);
}

// Internal links stay relative on kunaldutt.co so Framer keeps the page in place.
const href = h => /^https?:/.test(h) || location.hostname.endsWith("kunaldutt.co") ? h : "https://kunaldutt.co" + h;

const list = items => `<ul class="th-list">${items.map(e => `<li><a href="${esc(href(e.href))}">
  <span class="th-year">${esc(e.year || "")}</span>
  <span><span class="th-name">${esc(e.title)}</span></span>
  ${e.where ? `<span class="th-where">${esc(e.where)}</span>` : ""}</a></li>`).join("")}</ul>`;

// The hub. `src` is JSON: { title, lede, essays: [{year,title,href,where}], open: [...], note }
export async function mountHub(root, src) {
  await loadType(); style();
  const d = JSON.parse(src);
  root.innerHTML = `<section class="th">
  <h1 class="th-title">${esc(d.title || "Thoughts")}</h1>
  ${d.lede ? `<p class="th-lede">${esc(d.lede)}</p>` : ""}
  ${list(d.essays || [])}
  ${d.open && d.open.length ? `<p class="th-sec">${esc(d.openLabel || "About this site")}</p>${list(d.open)}` : ""}
  ${d.note ? `<p class="th-note">${esc(d.note)}</p>` : ""}
</section>`;
  const h = root.querySelector(".th-title"), cs = getComputedStyle(h);
  const track = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--title-tracking")) || -0.03;
  import("./optical.js").then(m => m.render(h, h.textContent, { weight: parseFloat(cs.fontWeight) || 500, track })).catch(() => {});
}

// One essay: Markdown with frontmatter, same format as a case study.
export async function mountEssay(root, src) {
  await loadType(); style();
  renderCase(root, src, ROOT);
  const back = document.createElement("p"); back.className = "th-back";
  back.innerHTML = `<a href="${esc(href("/thoughts"))}">← All thoughts</a>`;
  root.appendChild(back);
}
