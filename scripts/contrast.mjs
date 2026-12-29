// The colour engine's contrast report. Run: node scripts/contrast.mjs
// Checks every project, case page, essay and school colour as text on the light and dark page (WCAG AA:
// 4.5 for words, 3 for big titles), and shows what the engine uses in dark mode (assets/palette.js readableText).
// It changes no file. A colour that passes is used exactly as written.
import fs from "fs";
import { readableText, contrastOf, PAGE, AA } from "../assets/palette.js";

const root = new URL("../", import.meta.url).pathname;
const json = f => JSON.parse(fs.readFileSync(root + f, "utf8"));
const rows = [];
const check = (where, role, color, colorDark, target) => {
  if (!color) return;
  const light = contrastOf(color, PAGE.light);
  const darkIn = colorDark || color;
  const dark = contrastOf(darkIn, PAGE.dark);
  const used = readableText(darkIn, { on: PAGE.dark, target });
  rows.push({ where, role, target, color, light: light.toFixed(2), lightOk: light >= target, darkIn, dark: dark.toFixed(2), darkOk: dark >= target, used, usedRatio: contrastOf(used, PAGE.dark).toFixed(2) });
};

const work = json("data/work.json"); const items = Array.isArray(work) ? work : Object.values(work).find(Array.isArray);
for (const p of items) check(`work: ${p.title}`, "pill and link", p.color, p.colorDark, AA.text);
for (const d of fs.readdirSync(root + "cases")) {
  const f = `${root}cases/${d}/index.md`; if (!fs.existsSync(f)) continue;
  const fm = Object.fromEntries([...fs.readFileSync(f, "utf8").split("---")[1].matchAll(/^([a-z_]+):\s*(#[0-9A-Fa-f]{6})/gm)].map(m => [m[1], m[2]]));
  check(`case: ${d}`, "title, h2", fm.color, fm.color_dark, AA.large);
  check(`case: ${d}`, "links", fm.color, fm.color_dark, AA.text);
  check(`case: ${d}`, "body", fm.ink, fm.ink_dark, AA.text);
}
for (const e of json("data/thoughts.json").essays) check(`essay: ${e.href}`, "title in lists", e.small || e.color, e.colorDark, AA.large);
for (const s of json("data/about.json").schools || []) check(`school: ${s.short || s.name}`, "name, tags", s.color, s.color_dark, AA.text);

const mark = ok => (ok ? "ok  " : "LOW ");
console.log("Contrast on the page background: light #ffffff, dark #0a0a0b. Targets 4.5 words, 3 titles.\n");
for (const r of rows) {
  const fix = r.used.toLowerCase() === r.darkIn.toLowerCase() ? "as written" : `engine uses ${r.used} (${r.usedRatio})`;
  console.log(`${r.where.padEnd(42)} ${r.role.padEnd(15)} light ${mark(r.lightOk)}${r.light.padStart(5)}  dark ${mark(r.darkOk)}${r.dark.padStart(5)}  ${fix}`);
}
const lowLight = rows.filter(r => !r.lightOk).length, lowDark = rows.filter(r => !r.darkOk).length;
console.log(`\n${lowDark} low in dark mode, all lifted by the engine. ${lowLight} low in light mode, left as written for Kunal to decide.`);
