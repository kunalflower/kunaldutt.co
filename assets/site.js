// Shared helpers for the GitHub version of kunaldutt.co.
// ROOT is the repo root on any host (github.io/kunaldutt.co/ today, kunaldutt.co/ later).
export const ROOT = new URL("../", import.meta.url).href;
export const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export const getJSON = p => fetch(ROOT + p, { cache: "no-cache" }).then(r => { if (!r.ok) throw new Error(p); return r.json(); });
export const getText = p => fetch(ROOT + p, { cache: "no-cache" }).then(r => { if (!r.ok) throw new Error(p); return r.text(); });

// data/type.json -> CSS variables (--h1 ...) used by .t-h1 classes.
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

// Optical spacing (assets/optical.js) on every display heading in `root`: titles, section heads, card titles.
// Not body text: it wraps every letter in a span. Headings stay hidden until spaced (at most 1.5s), so nothing jumps.
// Text beside icons (a chevron, a colour dot) is spaced on its own and the icons stay put.
export const DISPLAY = "h1,h2,h3,.optical";
export async function opticalHeadings(root, sel = DISPLAY) {
  const els = [...root.querySelectorAll(sel)].filter(el => !el.dataset.optical && el.textContent.trim());
  if (!els.length) return;
  els.forEach(el => { el.dataset.optical = "1"; el.style.visibility = "hidden"; });
  try {
    const fonts = document.fonts;
    const ready = fonts && fonts.load ? fonts.load('500 1em "Jost KD"').catch(() => {}) : null;
    const [m] = await Promise.race([Promise.all([import("./optical.js"), ready]), new Promise((_, no) => setTimeout(no, 1500))]);
    await Promise.all(els.map(el => {
      const cs = getComputedStyle(el);
      const size = parseFloat(cs.fontSize) || 16;
      const ls = cs.letterSpacing === "normal" ? 0 : parseFloat(cs.letterSpacing) / size; // the role's tracking, in em
      const opts = { weight: parseFloat(cs.fontWeight) || 500, track: Number.isFinite(ls) ? ls : 0 };
      if (!el.children.length) return m.render(el, el.textContent, opts);
      // Mixed content: space each run of text in its own span, leave the icons alone.
      const runs = [...el.childNodes].filter(n => n.nodeType === 3 && n.textContent.trim());
      return Promise.all(runs.map(n => {
        const span = document.createElement("span");
        n.replaceWith(span);
        return m.render(span, n.textContent, opts);
      }));
    }));
  } catch (e) { /* the plain headings stay */ }
  els.forEach(el => { el.style.visibility = ""; });
}

export { chevron } from "./icons.js?v=20261226c"; // kept here too, for older copies that import it from site.js
