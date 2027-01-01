// Writes framer/PageText.tsx: the opening words of every page that GitHub draws.
// Framer puts them in the page's HTML, so search engines and AI tools that don't run JavaScript can read them.
// Run: node scripts/page-text.mjs, then copy framer/PageText.tsx to Framer and publish.
import { readFileSync, readdirSync, writeFileSync, existsSync } from "node:fs";
const at = p => new URL(`../${p}`, import.meta.url);
const json = p => JSON.parse(readFileSync(at(p), "utf8"));
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const inline = s => esc(s).replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2">$1</a>').replace(/\*([^*]+)\*/g, "<em>$1</em>");
const facts = list => `<dl>${list.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join("")}</dl>`;
const pages = {};

// Case studies: title, lede, facts, and the paragraphs before the first heading.
for (const slug of readdirSync(at("cases/")).sort()) {
  if (!existsSync(at(`cases/${slug}/index.md`))) continue;
  const [, front, body] = readFileSync(at(`cases/${slug}/index.md`), "utf8").match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  const get = k => front.match(new RegExp(`^${k}: *(.+)$`, "m"))?.[1].trim().replace(/\*$/, "");
  const rows = [...(front.match(/^facts:\n((?: +- .*\n?)+)/m)?.[1] || "").matchAll(/- (\[.*\])/g)].map(m => JSON.parse(m[1]));
  const words = body.split(/^## /m)[0].trim().split(/\n{2,}/).filter(b => b && !/^(!\[|%%|#|- )/.test(b));
  pages[slug] = `<h1>${esc(get("title"))}</h1>${get("lede") ? `<p>${esc(get("lede"))}</p>` : ""}${rows.length ? facts(rows) : ""}${words.map(w => `<p>${inline(w.replace(/\n/g, " "))}</p>`).join("")}`;
}

const b = json("data/bubbles.json");
pages["baby-bubbles"] = `<h1>${esc(b.title)}</h1><p>${esc(b.headline)}</p><p>${esc(b.intro)}</p><p>${esc(b.status)}</p>`;

// About: the intro, then each school with its courses and the work made in them.
const a = json("data/about.json");
const course = i => typeof i === "string" ? esc(i) : esc(i.name) + (i.at ? `, ${esc(i.at)}` : "") + (i.work ? ` (${i.work.map(w => `<a href="${esc(w.href)}">${esc(w.title)}</a>`).join(", ")})` : "");
pages.about = `<h1>${esc(a.headline)}</h1><p>${esc(a.intro)}</p>${a.schools.map(s => `<h2>${esc(s.name)}</h2><p>${[s.credential, s.years, s.focus].filter(Boolean).map(esc).join(" · ")}</p>${(s.courses || []).map(g => `<h3>${esc(g.label)}</h3><ul>${g.items.map(i => `<li>${course(i)}</li>`).join("")}</ul>`).join("")}`).join("")}`;

writeFileSync(at("framer/PageText.tsx"), `// Made by scripts/page-text.mjs in the site repository. Don't edit by hand.
// The opening words of each page GitHub draws, for search engines and AI tools that don't run JavaScript.
// People see them only if the real page hasn't arrived after four seconds.
const PAGES: Record<string, string> = ${JSON.stringify(pages, null, 4)}

const CSS = "@keyframes kd-late{to{visibility:visible}}.kd-text{visibility:hidden;animation:kd-late 0s 4s forwards;max-width:42rem;margin:0 auto;padding:clamp(40px,8vw,112px) 24px;font:400 1.1rem/1.5 Jost,sans-serif;color:var(--token-c0c6063f-99de-4982-a866-e8d552315ca4,#27272a)}.kd-text a{color:inherit}"

export function pageText(slug: string): { __html: string } {
    const text = PAGES[slug]
    return { __html: text ? \`<style>\${CSS}</style><div class="kd-text">\${text}</div>\` : "" }
}
`);
