// Shared helpers for the GitHub version of kunaldutt.co.
// ROOT is the repo root on any host (github.io/kunaldutt.co/ today, kunaldutt.co/ later).
export const ROOT = new URL("../", import.meta.url).href;
export const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export const getJSON = p => fetch(ROOT + p, { cache: "no-cache" }).then(r => { if (!r.ok) throw new Error(p); return r.json(); });
export const getText = p => fetch(ROOT + p, { cache: "no-cache" }).then(r => { if (!r.ok) throw new Error(p); return r.text(); });

// data/type.json -> CSS variables (--h1 ...) used by .t-h1 classes.
// Chevrons, never arrows (DESIGN.md). Phosphor "caret", the same icon set as the nav. Inline SVG so it stays sharp.
const CARET = {
  right: "M181.66,133.66l-80,80a8,8,0,0,1-11.32-11.32L164.69,128,90.34,53.66a8,8,0,0,1,11.32-11.32l80,80A8,8,0,0,1,181.66,133.66Z",
  left: "M165.66,202.34a8,8,0,0,1-11.32,11.32l-80-80a8,8,0,0,1,0-11.32l80-80a8,8,0,0,1,11.32,11.32L91.31,128Z",
  up: "M213.66,165.66a8,8,0,0,1-11.32,0L128,91.31,53.66,165.66a8,8,0,0,1-11.32-11.32l80-80a8,8,0,0,1,11.32,0l80,80A8,8,0,0,1,213.66,165.66Z",
  down: "M213.66,101.66l-80,80a8,8,0,0,1-11.32,0l-80-80A8,8,0,0,1,53.66,90.34L128,164.69l74.34-74.35a8,8,0,0,1,11.32,11.32Z",
};
export const chevron = (dir = "right", size = "0.7em") =>
  `<svg class="chev" width="${size}" height="${size}" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true" style="display:inline-block;vertical-align:-0.05em;flex:none"><path d="${CARET[dir]}"/></svg>`;

export async function loadType() {
  const t = await getJSON("data/type.json");
  const s = document.documentElement.style;
  for (const [name, v] of Object.entries(t.roles)) {
    let size = `${v.max}rem`;
    if (v.min !== v.max) {
      const slope = (v.max - v.min) * 16 / 840, inter = v.min * 16 - slope * 360;
      size = `clamp(${v.min}rem, ${(inter / 16).toFixed(3)}rem + ${(slope * 100).toFixed(3)}vw, ${v.max}rem)`;
    }
    s.setProperty(`--${name}`, `${v.weight} ${size}/${v.leading} "Jost KD",${t.family},Futura,sans-serif`);
    s.setProperty(`--${name}-tracking`, v.tracking);
  }
  return t;
}

// Frontmatter: simple `key: value` lines, values optionally quoted.
export function parseFrontmatter(src) {
  const m = src.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) return { data: {}, body: src };
  const data = {};
  for (const line of m[1].split("\n")) {
    const kv = line.match(/^([A-Za-z0-9_]+):\s*(.*)$/);
    if (!kv) continue;
    let v = kv[2].trim();
    if (/^".*"$/.test(v)) v = JSON.parse(v);
    else if (v === "true" || v === "false") v = v === "true";
    else if (/^-?\d+(\.\d+)?$/.test(v)) v = Number(v);
    data[kv[1]] = v;
  }
  return { data, body: m[2] };
}

// Links: known project slugs stay on this site; other root paths go to the live Framer site.
export function resolveLink(href, slugs = []) {
  const p = href.match(/^\/projects\/([\w-]+)\/?$/);
  if (p && slugs.includes(p[1])) return `${ROOT}projects/${p[1]}/`;
  if (href.startsWith("/")) return "https://kunaldutt.co" + href;
  return href;
}

// Small markdown renderer: headings, paragraphs, lists, links, bold, italic, images, [placeholders].
export function markdown(src, { slugs = [], base = "" } = {}) {
  const inline = s => esc(s)
    .replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (_, a, u) => `<img src="${esc(new URL(u, base).href)}" alt="${a}" loading="lazy">`)
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, t, u) => `<a href="${esc(resolveLink(u.replace(/&amp;/g, "&"), slugs))}">${t}</a>`)
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/(^|[^*])\*([^*]+)\*/g, "$1<em>$2</em>")
    .replace(/\[(Your story:[^\]]*)\]/g, '<span class="todo">$1</span>');
  const out = []; let list = null;
  for (const block of src.trim().split(/\n{2,}/)) {
    const lines = block.split("\n");
    const h = block.match(/^(#{1,4})\s+(.*)$/);
    if (h && lines.length === 1) { out.push(`<h${h[1].length + 1} class="t-${["h2", "h3", "lead", "body"][h[1].length - 1]}">${inline(h[2])}</h${h[1].length + 1}>`); continue; }
    if (lines.every(l => /^[-*]\s+/.test(l))) { out.push(`<ul>${lines.map(l => `<li>${inline(l.replace(/^[-*]\s+/, ""))}</li>`).join("")}</ul>`); continue; }
    out.push(`<p>${lines.map(inline).join("<br>")}</p>`);
  }
  return out.join("\n");
}

export async function loadProjects() {
  const idx = await getJSON("data/projects.json");
  const items = await Promise.all(idx.projects.map(async slug => {
    const path = `${idx.folder}${slug}.md`;
    const { data, body } = parseFrontmatter(await getText(path));
    const base = ROOT + path;
    const img = p => p ? new URL(p, base).href : "";
    const photos = [];
    for (let i = 1; i <= 8; i++) {
      const k = String(i).padStart(2, "0");
      if (data[`photo_${k}`]) photos.push({ src: img(data[`photo_${k}`]), caption: data[`caption_${k}`] || "" });
    }
    return { slug, ...data, base, body, photos, coverSrc: img(data.cover), fallbackCover: photos[0]?.src || "" };
  }));
  return { idx, items: items.sort((a, b) => (a.order ?? 99) - (b.order ?? 99)) };
}
