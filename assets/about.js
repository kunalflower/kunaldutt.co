// About page renderer. Used by about/index.html, and importable from Framer by URL.
// Everything is scoped under .ab; type comes from the --h1 / --body ... variables that loadType() sets.
import { ROOT, esc, getJSON, loadType } from "./site.js";

const CSS = `
.ab{--ab-ink:#1F2937;--ab-soft:#5b6472;--ab-line:rgba(31,41,55,.14);--ab-dot:#91C2EE;--ab-dot-ink:#466F9D;--ab-chip:#fff;
  color:var(--ab-ink);font-family:"Jost KD",Jost,Futura,sans-serif;font-feature-settings:"ss01";max-width:1120px;margin:0 auto;
  padding:clamp(40px,8vw,112px) max(20px,5vw) clamp(120px,14vw,180px)}
.ab *{box-sizing:border-box}
body[framestack-theme="dark"] .ab,body[data-framer-theme="dark"] .ab{--ab-ink:#F2F1ED;--ab-soft:#A3ABB8;--ab-line:rgba(242,241,237,.16);--ab-dot-ink:#91C2EE;--ab-chip:#1E232A}
.ab-kicker{font:var(--meta);letter-spacing:.08em;text-transform:uppercase;color:var(--ab-soft);margin:0 0 18px}
.ab-headline{font:var(--display);letter-spacing:var(--display-tracking);margin:0;max-width:16ch;text-wrap:balance}
.ab-intro{font:var(--lead);color:var(--ab-soft);margin:28px 0 0;max-width:58ch;text-wrap:pretty}

/* The route: three stops, oldest to newest, joined by a line. */
.ab-route{list-style:none;margin:clamp(56px,9vw,104px) 0 0;padding:0;display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));position:relative}
.ab-route::before{content:"";position:absolute;left:7px;right:calc(100% / var(--n) - 7px);top:7px;height:2px;background:linear-gradient(90deg,var(--ab-dot) 0 100%);opacity:.6}
.ab-stop{position:relative;padding:34px 16px 0 0}
.ab-stop::before{content:"";position:absolute;left:0;top:0;width:16px;height:16px;border-radius:8px;background:var(--ab-chip);box-shadow:inset 0 0 0 2px var(--ab-dot)}
.ab-stop:last-child::before{background:var(--ab-dot)}
.ab-stop a{text-decoration:none;color:inherit;display:block;border-radius:8px}
.ab-stop a:focus-visible{outline:2px solid var(--ab-dot-ink);outline-offset:4px}
.ab-place{font:var(--h2);letter-spacing:var(--h2-tracking);display:block}
.ab-stop-meta{font:var(--small);color:var(--ab-soft);display:block;margin-top:4px}
.ab-stop a:hover .ab-place{color:var(--ab-dot-ink)}

.ab-tally{font:var(--small);color:var(--ab-soft);margin:clamp(48px,7vw,80px) 0 0;padding-top:20px;border-top:1px solid var(--ab-line)}
.ab-tally b{font-weight:500;color:var(--ab-ink)}

/* One block per school. */
.ab-school{display:grid;grid-template-columns:minmax(160px,1fr) minmax(0,2.6fr);gap:12px clamp(24px,5vw,72px);padding:clamp(36px,5vw,56px) 0;border-bottom:1px solid var(--ab-line);scroll-margin-top:24px}
.ab-years{font:var(--meta);letter-spacing:var(--meta-tracking);color:var(--ab-soft);margin:6px 0 0;font-variant-numeric:tabular-nums}
.ab-name{font:var(--h1);letter-spacing:var(--h1-tracking);margin:0}
.ab-cred{font:var(--h3);letter-spacing:var(--h3-tracking);margin:10px 0 0}
.ab-focus{font:var(--body);color:var(--ab-soft);margin:6px 0 0}
.ab-field{margin:28px 0 0}
.ab-field-label{font:var(--meta);letter-spacing:.08em;text-transform:uppercase;color:var(--ab-soft);margin:0 0 12px}
.ab-group+.ab-group{margin-top:22px}
.ab-at{font:var(--small);color:var(--ab-soft);margin:0 0 8px}
.ab-chips{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:8px}
.ab-chip-at{color:var(--ab-dot-ink)}
.ab-chip{font:var(--small);background:var(--ab-chip);border-radius:999px;padding:7px 14px;box-shadow:inset 0 0 0 1px var(--ab-line)}

.ab-foot{font:var(--small);color:var(--ab-soft);margin:40px 0 0}

@media (max-width:720px){
  .ab-route{grid-template-columns:1fr;row-gap:28px}
  .ab-route::before{left:7px;right:auto;top:8px;bottom:calc((100% - (var(--n) - 1) * 28px) / var(--n) - 8px);width:2px;height:auto}
  .ab-stop{padding:0 0 0 36px}
  .ab-school{grid-template-columns:1fr}
}
`;

const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export function renderAbout(root, d) {
  if (!document.getElementById("ab-css")) {
    const st = document.createElement("style");
    st.id = "ab-css";
    st.textContent = `@font-face{font-family:"Jost KD";src:url("${ROOT}fonts/Jost-VF.woff2") format("woff2");font-weight:100 900;font-display:swap}` + CSS;
    document.head.appendChild(st);
  }
  const schools = d.schools || [];
  const item = (c, g, s) => typeof c === "string" ? { name: c, at: g.at || null, home: s.short } : { name: c.name, at: c.at || g.at || null, home: s.short };
  const courses = schools.flatMap(s => (s.courses || []).flatMap(g => g.items.map(c => item(c, g, s))));
  courses.forEach(x => x.where = x.at || x.home);
  const colleges = new Set(courses.map(x => x.where));

  const route = schools.map(s => `
    <li class="ab-stop"><a href="#${slug(s.short)}">
      <span class="ab-place">${esc(s.place)}</span>
      <span class="ab-stop-meta">${esc(s.short)} · ${esc(s.years)}</span>
    </a></li>`).join("");

  const blocks = schools.map(s => {
    const groups = (s.courses || []).map(g => `
      <div class="ab-group">
        ${g.label ? `<p class="ab-at">${esc(g.label)}</p>` : ""}
        <ul class="ab-chips">${g.items.map(c => { const x = item(c, g, s);
          return `<li class="ab-chip">${esc(x.name)}${x.at ? `<span class="ab-chip-at"> · ${esc(x.at)}</span>` : ""}</li>`; }).join("")}</ul>
      </div>`).join("");
    return `
    <section class="ab-school" id="${slug(s.short)}" aria-labelledby="${slug(s.short)}-name">
      <p class="ab-years">${esc(s.years)}<br>${esc(s.place)}</p>
      <div>
        <h2 class="ab-name" id="${slug(s.short)}-name">${esc(s.name)}</h2>
        ${s.credential ? `<p class="ab-cred">${esc(s.credential)}</p>` : ""}
        ${s.focus ? `<p class="ab-focus">${esc(s.focus)}</p>` : ""}
        ${groups ? `<div class="ab-field"><p class="ab-field-label">Courses</p>${groups}</div>` : ""}
      </div>
    </section>`;
  }).join("");

  root.innerHTML = `
  <article class="ab">
    <p class="ab-kicker">About</p>
    <h1 class="ab-headline">${esc(d.headline)}</h1>
    <p class="ab-intro">${esc(d.intro)}</p>
    <ol class="ab-route" style="--n:${schools.length}" aria-label="Schools, oldest to newest">${route}</ol>
    <p class="ab-tally"><b>${courses.length} courses</b> across <b>${colleges.size} colleges</b>, with a semester in Copenhagen, from a psychology degree on one coast to a design M.F.A. on the other.</p>
    ${blocks}
    <p class="ab-foot">Want the formal version? <a href="https://kunaldutt.co/resume">Read the CV</a>.</p>
  </article>`;
}

// Fetch the data and type scale, then render. Used by the GitHub page and the Framer component.
export async function mountAbout(root) {
  const [, d] = await Promise.all([loadType(), getJSON("data/about.json")]);
  renderAbout(root, d);
}
