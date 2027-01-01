// The colour engine, first part: a project page's pill.
// Main pages keep Kunal Ultra Blue. A project page hands the engine its own colours (the case page's
// `color` and `color_dark`), and the engine builds that page's pill from them, for light and dark mode,
// checking that the pill's icons stay readable. See docs/color-engine.md and DESIGN.md rule 13.
//
// The maths is OKLCH (lightness, chroma, hue), where "same colour, darker" really looks like the same colour.
// Output is oklch() in CSS, so on screens that show Display P3 the pill is as vivid as Ultra Blue is.

// ---- Tuning. Change these, not the code below. ----
export const TUNING = {
  // "sibling": the project's hue at Ultra Blue's lightness and loudness, so every project pill is a relative
  //            of the main pill (the Ultra pastel recipe, studies/ultra-colours in the docs repo).
  // "project": the project's own colour, as written.
  mode: "sibling",
  // Loudness (OKLCH chroma) as a share of Ultra Blue's 0.121. Never past what a Display P3 screen can show.
  // Don't use the P3 edge itself: for greens and yellows it is neon (Ultra Blue only stays soft because blue's
  // most vivid point sits dark).
  loudness: 1,
  // 0: icons wear the pill's colour, like the main pill. 3: icons are shifted until they reach 3:1 on their chip
  // (WCAG's ask for icons). The main pill's Ultra Blue icons are about 1.9:1, so 3 would set projects apart.
  iconContrast: 0,
  // Dark mode shows the pill at this opacity, like the Ultra Blue token does (80%).
  darkAlpha: 0.8,
};

// Kunal Ultra Blue, the Framer token "Kunal Ultra Blue": color(display-p3 .541 .747 1).
export const ULTRA_P3 = [0.541, 0.747, 1];
const CHIP_LIGHT = [1, 1, 1];            // white chips (Background token, light)
const CHIP_DARK = [0.039, 0.039, 0.043]; // #0a0a0b chips (Background token, dark)

// ---- Colour maths (Björn Ottosson's OKLab, CSS Color 4 matrices) ----
const lin = c => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const mul = (m, v) => m.map(r => r[0] * v[0] + r[1] * v[1] + r[2] * v[2]);
const P3_TO_SRGB = [[1.2249401, -0.2249404, 0], [-0.0420569, 1.0420571, 0], [-0.0196376, -0.0786361, 1.0982735]];
const SRGB_TO_P3 = [[0.8224621, 0.177538, 0], [0.0331941, 0.9668058, 0], [0.0170827, 0.0723974, 0.9105199]];

function linSrgbToOklch([r, g, b]) {
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return [L, Math.hypot(A, B), ((Math.atan2(B, A) * 180) / Math.PI + 360) % 360];
}
function oklchToLinSrgb([L, C, H]) {
  const A = C * Math.cos((H * Math.PI) / 180), B = C * Math.sin((H * Math.PI) / 180);
  const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3;
  const m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3;
  const s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
}
export const hexToOklch = hex => {
  const h = hex.replace("#", ""), v = [0, 2, 4].map(i => lin(parseInt(h.slice(i, i + 2), 16) / 255));
  return linSrgbToOklch(v);
};
// "#a6cee3" or "rgb(166, 206, 227)" (what getComputedStyle gives).
const toOklch = c => { const m = /rgba?\(([^)]+)\)/.exec(c); if (!m) return hexToOklch(c);
  return linSrgbToOklch(m[1].split(/[ ,/]+/).slice(0, 3).map(n => lin(parseFloat(n) / 255))); };
const p3ToOklch = p3 => linSrgbToOklch(mul(P3_TO_SRGB, p3.map(lin)));
const inP3 = lch => mul(SRGB_TO_P3, oklchToLinSrgb(lch)).every(c => c >= -1e-4 && c <= 1 + 1e-4);
// Keep lightness and hue, lower chroma until the colour fits Display P3.
const fitP3 = ([L, C, H]) => { let lo = 0, hi = C; if (inP3([L, C, H])) return [L, C, H];
  for (let i = 0; i < 24; i++) { const mid = (lo + hi) / 2; inP3([L, mid, H]) ? (lo = mid) : (hi = mid); } return [L, lo, H]; };
const luminance = lch => { const [r, g, b] = oklchToLinSrgb(lch).map(c => Math.min(1, Math.max(0, c))); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const lumOf = rgb => { const [r, g, b] = rgb.map(lin); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
export const contrast = (y1, y2) => (Math.max(y1, y2) + 0.05) / (Math.min(y1, y2) + 0.05);
const css = ([L, C, H], a = 1) => `oklch(${(L * 100).toFixed(1)}% ${C.toFixed(4)} ${H.toFixed(1)}${a < 1 ? ` / ${a}` : ""})`;

// Step lightness (darker on light chips, lighter on dark chips) until the icon reaches the target contrast.
function readable(lch, chipRgb, target, towardLight) {
  const chipY = lumOf(chipRgb); let c = fitP3(lch);
  for (let i = 0; i < 60 && contrast(luminance(c), chipY) < target; i++)
    c = fitP3([Math.min(0.98, Math.max(0.05, c[0] + (towardLight ? 0.01 : -0.01))), lch[1], lch[2]]);
  return c;
}

// The pill for one project. `color` is the case page's colour, `colorDark` its dark-mode one.
// `surface` is the page's own background, for older pages painted in their project colour. When the pill would
// sit at almost the page's lightness it blends in, so it goes deeper (DEEP_GAP darker than the page).
// mode "project" (Baby Bubbles) uses the colours exactly as written, dark mode included, at full strength.
const DEEP_GAP = 0.23;
export function pillFor({ color, colorDark, surface, mode = TUNING.mode, iconContrast = TUNING.iconContrast, loudness = TUNING.loudness } = {}) {
  const ultra = p3ToOklch(ULTRA_P3);
  if (!color) return null;
  const base = toOklch(color), baseDark = colorDark ? toOklch(colorDark) : base;
  // An almost grey project colour has no hue to borrow: stay on Ultra Blue.
  if (base[1] < 0.03) return null;
  let fillLight = mode === "project" ? fitP3(base) : fitP3([ultra[0], ultra[1] * loudness, base[2]]);
  const page = surface ? toOklch(surface) : null;
  if (mode !== "project" && page && page[1] >= 0.03 && Math.abs(page[0] - fillLight[0]) < 0.12)
    fillLight = fitP3([Math.max(0.42, page[0] - DEEP_GAP), ultra[1] * loudness, base[2]]);
  const fillDark = mode === "project" ? fitP3(baseDark) : fillLight;
  const a = mode === "project" ? 1 : TUNING.darkAlpha;
  return {
    light: { fill: css(fillLight), icon: iconContrast ? css(readable(fillLight, CHIP_LIGHT, iconContrast, false)) : css(fillLight) },
    dark: { fill: css(fillDark, a), icon: iconContrast ? css(readable(fillDark, CHIP_DARK, iconContrast, true)) : css(fillDark, a) },
    report: { ultra: css(ultra), base: css(base) },
  };
}

// Put a page's pill on the page while `root` is showing, and take it off when the page goes
// (Framer swaps pages in place). The pill reads --kd-pill-fill and --kd-pill-icon.
// `weak: true` is for the Framer pill's own guess on older pages (from data/work.json): it uses :where(), so a
// page that names its colours (case.js, bubbles.js) always wins, whichever loads first.
export function applyPill(root, opts = {}) {
  const p = pillFor(opts);
  const id = opts.weak ? "kd-palette-weak" : "kd-palette";
  document.getElementById(id)?.remove();
  if (!p) return null;
  const st = document.createElement("style"); st.id = id;
  const v = s => `--kd-pill-fill:${s.fill};--kd-pill-icon:${s.icon}`;
  const w = sel => (opts.weak ? `:where(${sel})` : sel);
  st.textContent = `${w("body")}{${v(p.light)}}
${w('body[framestack-theme="dark"],body[data-framer-theme="dark"]')}{${v(p.dark)}}
@media (prefers-color-scheme:dark){${w('body:not([framestack-theme="light"]):not([data-framer-theme="light"])')}{${v(p.dark)}}}`;
  document.head.appendChild(st);
  const remove = () => { clearInterval(watch); if (st.isConnected) st.remove(); };
  const watch = setInterval(() => { if (!root || root.isConnected) return; remove(); }, 500);
  if (!root) clearInterval(watch);
  return { ...p, remove };
}

// ---- Dark mode: readable text (DESIGN.md rule 19, docs/color-engine.md "Dark mode") ----
// Kunal's colours stay the source of truth. Before a colour is used for text, the engine checks it against the
// background it will sit on. If it already reads, it is used exactly as written. If not, the engine keeps its hue,
// lifts its lightness (on a dark page) or lowers it (on a light page) in OKLCH, and lowers chroma only as far as
// the colour needs to stay a real sRGB colour, until it reaches the target contrast.
// Targets are WCAG AA: 4.5 for body text and links, 3 for big titles and headings (24px and up).
export const PAGE = { light: "#ffffff", surface: "#f5f5f5", dark: "#0a0a0b" }; // the Background token, light and dark; surface is the light grey the coded pages sit on
export const AA = { text: 4.5, large: 3 };

const enc = v => { v = Math.min(1, Math.max(0, v)); return v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055; };
const inSrgb = lch => oklchToLinSrgb(lch).every(c => c >= -1e-4 && c <= 1 + 1e-4);
const fitSrgb = ([L, C, H]) => { if (inSrgb([L, C, H])) return [L, C, H]; let lo = 0, hi = C;
  for (let i = 0; i < 24; i++) { const mid = (lo + hi) / 2; inSrgb([L, mid, H]) ? (lo = mid) : (hi = mid); } return [L, lo, H]; };
const toHex = lch => "#" + oklchToLinSrgb(lch).map(c => Math.round(enc(c) * 255).toString(16).padStart(2, "0")).join("");
const hexOk = c => /^#[0-9a-f]{6}$/i.test(String(c || ""));

// Contrast of two "#rrggbb" colours (WCAG 2).
export const contrastOf = (a, b) => contrast(luminance(toOklch(a)), luminance(toOklch(b)));

// The colour to use for text of `color` on `on`. Returns `color` itself (as written) when it already passes.
export function readableText(color, { on = PAGE.dark, target = AA.text } = {}) {
  if (!hexOk(color)) return color;
  const bgY = luminance(toOklch(on));
  if (contrast(luminance(toOklch(color)), bgY) >= target) return color;
  const lighter = bgY < 0.18; // a dark background wants a lighter colour
  const [L0, C0, H] = toOklch(color);
  for (let L = L0; L >= 0 && L <= 1; L += lighter ? 0.005 : -0.005) {
    const c = fitSrgb([L, C0, H]);
    if (contrast(luminance(c), bgY) >= target) return toHex(c);
  }
  return lighter ? "#ffffff" : "#000000";
}

// A project's dark-mode colours: what Kunal wrote for dark mode when he wrote it, else his light colour,
// each checked on the dark page. `heading` is for titles and h2s, `link` and `text` for body-sized words.
export function darkRoles({ color, colorDark, ink, inkDark, on = PAGE.dark } = {}) {
  const base = colorDark || color;
  return {
    heading: base ? readableText(base, { on, target: AA.large }) : null,
    link: base ? readableText(base, { on, target: AA.text }) : null,
    text: inkDark || ink ? readableText(inkDark || ink, { on, target: AA.text }) : null,
  };
}

// ---- The colour wash (DESIGN.md rule 23, docs/color-engine.md "The colour wash") ----
// One formula for every washed video and photo: the frame goes grey, gets a light stretch, then is mapped through
// three colours of one hue. The deep shade keeps the punch of the first video rule (Dec 27), the middle and the
// highlights are the soft fade of the sheep photo study (Dec 30). Kunal picked the mix of the two on December 30.
// Every wash is the same lightness and loudness at its stops, so a blue clip and a yellow one feel like a set;
// only the hue changes. Input: a preset name below, or any colour (a project's `color`), which gives its hue.
export const WASH = {
  // [OKLCH lightness, chroma] at each stop. Chroma is lowered only where sRGB can't show it.
  deep: [0.42, 0.13],
  mid: [0.80, 0.06],
  light: [0.96, 0.028],
  stops: [0, 0.55, 1],   // where deep, mid and light sit along the grey (0 black, 1 white)
  stretch: 0.005,        // clip 0.5% at each end of the grey before mapping, like an auto levels
  // Video timing (seconds): washed until `washed`, eased (smoothstep) to natural by `natural`,
  // then back into the wash over the last `back`, so the loop point goes wash to wash.
  timing: { washed: 0.6, natural: 1.6, back: 1.0 },
  // The named colours from the first video rule, kept as hues so old clips can be redone in their own colour.
  presets: { blue: 249, pink: 346, lavender: 300, mint: 165, yellow: 90 },
  // Yellow is Kunal's signature, and the one named exception. Yellow only reads as yellow when it's light and
  // vivid: at the shared stops it goes muddy in the middle and cream at the top (cream is a no). So it gets amber
  // shadows, a saturated butter-yellow middle and a pale lemon highlight that keeps its colour. Each stop has its
  // own hue too, warming toward amber in the shadows. Used for the preset and for any colour with a hue in `band`.
  yellow: { band: [70, 110], deep: [0.52, 0.12, 72], mid: [0.87, 0.16, 90], light: [0.955, 0.11, 100] },
};

// The three colours of one wash, as "#rrggbb". `color` is a preset name or a hex.
export function washFor(color = "blue") {
  const H = typeof color === "number" ? color : WASH.presets[color] ?? (hexOk(color) ? toOklch(color)[2] : WASH.presets.blue);
  const Y = WASH.yellow, yellow = H >= Y.band[0] && H <= Y.band[1];
  const at = ([L, C, h = H]) => toHex(fitSrgb([L, C, h]));
  const [deep, mid, light] = yellow ? [Y.deep, Y.mid, Y.light] : [WASH.deep, WASH.mid, WASH.light];
  return { hue: H, deep: at(deep), mid: at(mid), light: at(light), stops: WASH.stops, stretch: WASH.stretch, timing: WASH.timing };
}
