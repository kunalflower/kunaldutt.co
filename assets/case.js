// Case study renderer. Reads cases/<slug>/index.md (frontmatter + markdown) and its photos.
// Used by cases/<slug>/index.html and, by URL, by the KunalCase Framer component.
import { ROOT, esc, getText, loadType } from "./site.js";

const CSS = `
.cs{--cs-ink:var(--token-c0c6063f-99de-4982-a866-e8d552315ca4,#27272a);--cs-card:var(--token-9fdb3344-18e9-42cb-9795-df4d7b19463f,#fff);
  --cs-soft:color-mix(in srgb,var(--cs-ink) 62%,transparent);--cs-line:color-mix(in srgb,var(--cs-ink) 12%,transparent);
  color:var(--cs-ink);font-family:"Jost KD",Jost,Futura,sans-serif;font-feature-settings:"ss01";max-width:1120px;margin:0 auto;
  padding:clamp(40px,8vw,112px) max(16px,4vw) clamp(120px,14vw,180px)}
.cs *{box-sizing:border-box}
.cs-title{font:var(--title);letter-spacing:var(--title-tracking);margin:0;max-width:18ch;text-wrap:balance}
.cs-lede{font:var(--statement);letter-spacing:var(--statement-tracking);color:var(--cs-soft);margin:24px 0 0;max-width:46ch;text-wrap:pretty}
.cs-cover{margin:clamp(32px,5vw,56px) 0 0}
.cs img{width:100%;display:block;border-radius:24px;background:var(--cs-card)}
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
@media (max-width:1100px){.cs-figs{margin-left:0;margin-right:0}}
@media (max-width:640px){.cs-figs.n3{grid-template-columns:1fr 1fr}.cs-figs.n3 figure:first-child{grid-column:span 2}.cs-figs.n3 figure:first-child img{aspect-ratio:4/3}}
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

function story(body, base) {
  const url = u => esc(new URL(u, base).href);
  const inline = s => esc(s).replace(/\*([^*]+)\*/g, "<em>$1</em>");
  const imgRe = /!\[([^\]]*)\]\(([^)\s]+)\)/g;
  return body.trim().split(/\n{2,}/).map(b => {
    const h = b.match(/^(#{2,3})\s+(.*)$/);
    if (h) return `<h${h[1].length}>${inline(h[2])}</h${h[1].length}>`;
    const imgs = [...b.matchAll(imgRe)];
    if (imgs.length && !b.replace(imgRe, "").trim())
      return `<div class="cs-figs n${imgs.length}">${imgs.map(([, a, u]) => `<figure><img src="${url(u)}" alt="${esc(a)}" loading="lazy"></figure>`).join("")}</div>`;
    return `<p>${inline(b.replace(/\n/g, " "))}</p>`;
  }).join("\n");
}

export function renderCase(root, src, base) {
  const { data: d, body } = parse(src);
  if (!document.getElementById("cs-css")) {
    const st = document.createElement("style"); st.id = "cs-css";
    st.textContent = `@font-face{font-family:"Jost KD";src:url(${ROOT}fonts/Jost-VF.woff2) format("woff2");font-weight:100 900;font-display:swap}` + CSS;
    document.head.appendChild(st);
  }
  root.innerHTML = `<article class="cs">
  <h1 class="cs-title">${esc(d.title)}</h1>
  ${d.lede ? `<p class="cs-lede">${esc(d.lede)}</p>` : ""}
  ${d.cover ? `<figure class="cs-cover" style="margin-left:0;margin-right:0"><img src="${esc(new URL(d.cover, base).href)}" alt="${esc(d.cover_alt || "")}"></figure>` : ""}
  ${Array.isArray(d.facts) ? `<dl class="cs-facts">${d.facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>` : ""}
  <div class="cs-story">${story(body, base)}</div>
</article>`;
}

export async function mountCase(root, slug) {
  const base = `${ROOT}cases/${slug}/`;
  const [, src] = await Promise.all([loadType(), getText(`cases/${slug}/index.md`)]);
  renderCase(root, src, base);
}
