// About page renderer. Used by about/index.html, and importable from Framer by URL.
// Everything is scoped under .ab; type comes from the --h1 / --body ... variables that loadType() sets.
import { ROOT, esc, getJSON, loadType, opticalHeadings } from "./site.js?v=20261226c";
import { reveal } from "./reveal.js?v=20261230a";
import { followDevice } from "./dark.js?v=20261230b";
import { readableText, PAGE } from "./palette.js?v=20261230a";

const CSS = `
/* Squircle corners on cards and images, DESIGN.md rule 4b */
@supports (corner-shape:superellipse(1.4)){:root{--sq:superellipse(1.4);--sq-k:1.25}}
/* Colours come from the site's own Framer tokens (page, card, text), with the same values as fallbacks off Framer. */
/* ss01 = the single-storey a. The font: shorthand resets it, so set it on every element. */
.ab,.ab *{font-feature-settings:"ss01" !important}
.ab{--ab-ink:#466F9D;--ab-ink:color(display-p3 .27451 .435294 .615686);--ab-card:var(--token-9fdb3344-18e9-42cb-9795-df4d7b19463f,#fff);
  --ab-soft:var(--ab-ink);--ab-line:color-mix(in srgb,var(--ab-ink) 12%,transparent);
  --ab-dot:#91C2EE;--ab-dot-ink:#3870A1;
  color:var(--ab-ink);font-family:"Jost KD",Jost,Futura,sans-serif;font-feature-settings:"ss01";max-width:1120px;margin:0 auto;
  padding:clamp(40px,8vw,112px) max(16px,4vw) clamp(120px,14vw,180px)}
.ab *{box-sizing:border-box}
body[framestack-theme="dark"] .ab,body[data-framer-theme="dark"] .ab{--ab-soft:color-mix(in srgb,var(--ab-ink) 87%,transparent);--ab-dot-ink:#91C2EE;--ab-ink:#91C2EE} /* stays blue in the dark: Kunal Blue, not white */
/* Each school in its own colour (from about.json): the name, its dot on the route, its course tags. */
.ab-school,.ab-stop{--ab-dot:var(--sc-soft,#91C2EE);--ab-dot-ink:color-mix(in srgb,var(--sc,#3870A1) 78%,var(--ab-ink))}
.ab-name,.ab-stop .ab-place{color:var(--sc,inherit)}
body[framestack-theme="dark"] .ab-school,body[data-framer-theme="dark"] .ab-school,body[framestack-theme="dark"] .ab-stop,body[data-framer-theme="dark"] .ab-stop{--ab-dot-ink:var(--sc-d,#91C2EE)}
body[framestack-theme="dark"] .ab-name,body[data-framer-theme="dark"] .ab-name,body[framestack-theme="dark"] .ab-stop .ab-place,body[data-framer-theme="dark"] .ab-stop .ab-place{color:var(--sc-d,inherit)}
.ab-headline{font:var(--title);letter-spacing:var(--title-tracking);margin:0;max-width:16ch;text-wrap:balance}
.ab-intro{font:var(--statement);letter-spacing:var(--statement-tracking);color:var(--ab-soft);margin:28px 0 0;max-width:58ch;text-wrap:pretty}

/* The route: oldest to newest, left to right, joined by a line. The filled dot is now. */
.ab-route{list-style:none;margin:clamp(56px,9vw,104px) 0 0;padding:0;display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));position:relative}
.ab-route::before{content:"";position:absolute;left:7px;right:calc(100% / var(--n) - 7px);top:7px;height:2px;background:var(--route,var(--ab-dot));opacity:.7}
.ab-stop{position:relative;padding:34px 16px 0 0}
.ab-stop::before{content:"";position:absolute;left:0;top:0;width:16px;height:16px;border-radius:8px;background:var(--ab-card);box-shadow:inset 0 0 0 2px var(--ab-dot)}
.ab-stop:last-child::before{background:var(--ab-dot)}
.ab-stop a{text-decoration:none;color:inherit;display:block;border-radius:8px}
.ab-stop a:focus-visible{outline:2px solid var(--ab-dot-ink);outline-offset:4px}
.ab-place{font:var(--card);letter-spacing:var(--card-tracking);display:block}
.ab-stop-meta{font:var(--fine);letter-spacing:var(--fine-tracking);color:var(--ab-soft);display:block;margin-top:4px}
.ab-stop a:hover .ab-place{color:var(--ab-dot-ink)}

.ab-tally{font:var(--fine);letter-spacing:var(--fine-tracking);color:var(--ab-soft);margin:clamp(48px,7vw,80px) 0 clamp(20px,3vw,28px)}
.ab-tally b{font-weight:500;color:var(--ab-ink)}

/* One card per school, same 24px corners as the Work cards. */
.ab-school{background:var(--ab-card);border-radius:calc(24px*var(--sq-k,1));corner-shape:var(--sq,round);padding:clamp(24px,4vw,48px);scroll-margin-top:24px}
.ab-school+.ab-school{margin-top:16px}
/* Years and city share the title line, same size as the name in a light weight, so they belong to it instead of floating in a column. */
.ab-head{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:2px 24px}
.ab-years{font:var(--card);letter-spacing:var(--card-tracking);font-weight:300;color:var(--sc,var(--ab-soft));margin:0;font-variant-numeric:tabular-nums;white-space:nowrap}
body[framestack-theme="dark"] .ab-years,body[data-framer-theme="dark"] .ab-years{opacity:.75;color:var(--sc-d,var(--ab-soft))}
.ab-name{font:var(--card);letter-spacing:var(--card-tracking);margin:0}
.ab-cred{font:var(--body);letter-spacing:var(--body-tracking);font-weight:500;margin:8px 0 0}
.ab-focus{font:var(--body);letter-spacing:var(--body-tracking);color:var(--ab-soft);margin:6px 0 0}
.ab-field{margin:32px 0 0}
.ab-field-label{font:var(--label);letter-spacing:var(--label-tracking);color:var(--ab-soft);margin:0 0 14px}
.ab-group+.ab-group{margin-top:32px}
/* Like the menu: no rules and no section label, the words and spacing do the grouping. */
.ab-at{font:var(--lead);letter-spacing:var(--lead-tracking);font-weight:500;color:var(--ab-soft);margin:0 0 8px} /* a step above the courses it heads (type.json lead) */
.ab-list{list-style:none;margin:0;padding:0;columns:2;column-gap:clamp(24px,4vw,48px)}
.ab-list li{font:var(--body);letter-spacing:var(--body-tracking);padding:5px 0;break-inside:avoid}
.ab-list-at{font:var(--fine);letter-spacing:var(--fine-tracking);color:var(--ab-dot-ink);white-space:nowrap}
/* A course that produced a project links to it: course → work. */
.ab-work{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0 2px}
/* Each pill takes its project's colour from data/work.json (--pc, --pc-d in dark), the site ink when there is none. */
.ab-work a{--p:var(--pc,var(--ab-ink));font:var(--fine);letter-spacing:var(--fine-tracking);line-height:1.25em;color:var(--p);text-decoration:none;
  border:1px solid color-mix(in srgb,var(--p) 40%,transparent);border-radius:999px;
  display:inline-flex;align-items:center;gap:6px;padding:2px 2px 2px 10px;white-space:nowrap;transition:background .15s}
/* Like the Work cards: a filled circle, chevron cut out, sitting 3px inside the capsule end so the curves are concentric.
   Inline SVG, not a mask, so it stays sharp at any zoom. */
.ab-work svg{flex:none;width:1.25em;height:1.25em;display:block}
.ab-work a:hover,.ab-work a:focus-visible{background:color-mix(in srgb,var(--p) var(--hover,1%),transparent)}
body[framestack-theme="dark"] .ab-work a,body[data-framer-theme="dark"] .ab-work a{--p:var(--pc-d,var(--pc,var(--ab-ink)))}

.ab-foot{font:var(--fine);letter-spacing:var(--fine-tracking);color:var(--ab-soft);margin:40px 0 0}
.ab-foot a{color:inherit}

@media (max-width:720px){
  .ab-route{grid-template-columns:1fr;row-gap:28px}
  .ab-route::before{background:var(--route-v,var(--ab-dot));left:7px;right:auto;top:8px;bottom:calc((100% - (var(--n) - 1) * 28px) / var(--n) - 8px);width:2px;height:auto}
  .ab-stop{padding:0 0 0 36px}
  .ab-list{columns:1}
}
`;

// A school's colours as CSS variables (only hex values from about.json get through).
const hex = c => /^#[0-9a-f]{3,8}$/i.test(c || "") ? c : "";
// Dark mode: a project or essay colour is checked on the dark card before it colours words (DESIGN.md rule 19).
// One that already reads stays as written. One that doesn't (Please Look Inside's purple) keeps its hue and gets lighter.
// Light mode: the same check on the light page, so LA and NYC go a little deeper.
const light = c => hex(c) ? readableText(c, { on: PAGE.surface }) : "";
const dark = c => hex(c) ? readableText(c, { on: PAGE.dark }) : "";
// The chevron circle: chevron knocked out with even-odd fill, so it shows whatever is behind the pill.
const CHEV = `<svg viewBox="0 0 20 20" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="M10 0a10 10 0 1 1 0 20a10 10 0 1 1 0-20ZM7.9 5.7a1.1 1.1 0 0 0 0 1.56L10.64 10 7.9 12.74a1.1 1.1 0 1 0 1.56 1.56l3.52-3.52a1.1 1.1 0 0 0 0-1.56L9.46 5.7a1.1 1.1 0 0 0-1.56 0Z"/></svg>`;
// Project colours from work.json, matched by page link or title. Essays bring theirs from thoughts.json.
let PROJECTS = [], ESSAYS = [];
const pathOf = h => String(h || "").replace(/^https?:\/\/[^/]+/, "").replace(/\/+$/, "").toLowerCase();
const pc = w => {
  const e = ESSAYS.find(q => pathOf(q.href) === pathOf(w.href));
  if (e) return [["--pc", e.small || e.color], ["--pc-d", dark(e.colorDark || e.color)]].filter(([, c]) => hex(c)).map(([k, c]) => `${k}:${c}`).join(";");
  const t = String(w.title || "").toLowerCase();
  const p = PROJECTS.find(q => (q.link && pathOf(q.link) === pathOf(w.href)) || String(q.title).toLowerCase() === t || String(q.title).toLowerCase().endsWith(" " + t));
  return p ? [["--pc", p.color], ["--pc-d", dark(p.colorDark || p.color)]].filter(([, c]) => hex(c)).map(([k, c]) => `${k}:${c}`).join(";") : "";
};
const vars = s => [["--sc", light(s.color)], ["--sc-d", dark(s.color_dark)], ["--sc-soft", s.soft]].filter(([, c]) => hex(c)).map(([k, c]) => `${k}:${c}`).join(";");
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export function renderAbout(root, d) {
  if (!document.getElementById("ab-css")) {
    const st = document.createElement("style");
    st.id = "ab-css";
    st.textContent = `@font-face{font-family:"Jost KD";src:url("${ROOT}fonts/Jost-VF.woff2") format("woff2");font-weight:100 900;font-display:swap}` + followDevice(CSS);
    document.head.appendChild(st);
  }
  const schools = d.schools || [];
  const item = (c, g, s) => typeof c === "string" ? { name: c, at: g.at || null, home: s.short, work: [] } : { name: c.name, at: c.at || g.at || null, home: s.short, work: c.work || [] };
  // On kunaldutt.co stay on the site (in-page navigation); anywhere else point at it.
  const site = h => /(^|\.)kunaldutt\.co$/.test(location.hostname) ? h : "https://kunaldutt.co" + h;
  const courses = schools.flatMap(s => (s.courses || []).flatMap(g => g.items.map(c => item(c, g, s))));
  courses.forEach(x => x.where = x.at || x.home);
  const homes = schools.filter(s => s.courses).map(s => s.short);
  const away = [...new Set(courses.filter(x => x.at).map(x => x.at))];
  const made = courses.some(x => x.work.length);
  const list = a => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];

  const route = [...schools].reverse().map(s => `
    <li class="ab-stop" style="${vars(s)}"><a href="#${slug(s.short)}">
      <span class="ab-place">${esc(s.place)}</span>
      <span class="ab-stop-meta">${esc(s.short)} · ${esc(s.years)}</span>
    </a></li>`).join("");

  const blocks = schools.map(s => {
    const groups = (s.courses || []).map(g => `
      <div class="ab-group">
        ${g.label ? `<p class="ab-at">${esc(g.label)}</p>` : ""}
        <ul class="ab-list">${g.items.map(c => { const x = item(c, g, s);
          return `<li>${esc(x.name)}${x.at ? ` <span class="ab-list-at">· ${esc(x.at)}</span>` : ""}${x.work.length ? `<span class="ab-work">${x.work.map(w => `<a href="${esc(site(w.href))}" style="${pc(w)}" aria-label="${esc(w.title)}, made in ${esc(x.name)}">${esc(w.title === x.name ? "See the work" : w.title)}${CHEV}</a>`).join("")}</span>` : ""}</li>`; }).join("")}</ul>
      </div>`).join("");
    return `
    <section class="ab-school" style="${vars(s)}" id="${slug(s.short)}" aria-labelledby="${slug(s.short)}-name">
      <div>
        <div class="ab-head"><h2 class="ab-name" id="${slug(s.short)}-name">${esc(s.name)}</h2><p class="ab-years">${esc(s.place)} · ${esc(s.years)}</p></div>
        ${s.credential ? `<p class="ab-cred">${esc(s.credential)}</p>` : ""}
        ${s.focus ? `<p class="ab-focus">${esc(s.focus)}</p>` : ""}
        ${groups ? `<div class="ab-field" aria-label="Courses">${groups}</div>` : ""}
      </div>
    </section>`;
  }).join("");

  root.innerHTML = `
  <article class="ab">
    <h1 class="ab-headline">${esc(d.headline)}</h1>
    <p class="ab-intro">${esc(d.intro)}</p>
    <ol class="ab-route" style="--n:${schools.length};--route:linear-gradient(90deg,${[...schools].reverse().map(s => hex(s.soft) || "#91C2EE").join(",")});--route-v:linear-gradient(180deg,${[...schools].reverse().map(s => hex(s.soft) || "#91C2EE").join(",")})" aria-label="Schools, oldest to newest">${route}</ol>
    <p class="ab-tally"><b>${courses.length} courses</b> at ${esc(list(homes))}${away.length ? `, plus classes at ${esc(list(away))}` : ""}. Newest first. ${made ? "Where a course became a project, it links there." : ""}</p>
    ${blocks}
    <p class="ab-foot">Want the formal version? <a href="${esc(site("/resume"))}">Read the CV</a>. Writing I’ve kept lives in <a href="${esc(site("/thoughts"))}">Thoughts</a>, and here’s <a href="${esc(site("/colophon"))}">how this site was made</a>.</p>
  </article>`;
}

// Fetch the data and type scale, then render. Used by the GitHub page and the Framer component.
export const mountAbout = root => reveal(root, async () => {
  const [, d, w, t] = await Promise.all([loadType(), getJSON("data/about.json"), getJSON("data/work.json").catch(() => null), getJSON("data/thoughts.json").catch(() => null)]);
  PROJECTS = (w && w.projects) || [];
  ESSAYS = (t && t.essays) || [];
  renderAbout(root, d);
  // Fades in once Jost is in. Otherwise the text appears in a stand-in font and jumps sideways when Jost swaps in.
  return { ready: opticalHeadings(root, "h1,h2,.ab-cred,.ab-years") }; // headline, school names, degrees, years
});
