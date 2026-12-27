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
export function pillFor({ color, colorDark, mode = TUNING.mode, iconContrast = TUNING.iconContrast, loudness = TUNING.loudness } = {}) {
  const ultra = p3ToOklch(ULTRA_P3);
  if (!color) return null;
  const base = hexToOklch(color), baseDark = colorDark ? hexToOklch(colorDark) : base;
  // An almost grey project colour has no hue to borrow: stay on Ultra Blue.
  if (base[1] < 0.03) return null;
  const fillLight = mode === "project" ? fitP3(base) : fitP3([ultra[0], ultra[1] * loudness, base[2]]);
  const fillDark = mode === "project" ? fitP3(baseDark) : fillLight;
  return {
    light: { fill: css(fillLight), icon: iconContrast ? css(readable(fillLight, CHIP_LIGHT, iconContrast, false)) : css(fillLight) },
    dark: { fill: css(fillDark, TUNING.darkAlpha), icon: iconContrast ? css(readable(fillDark, CHIP_DARK, iconContrast, true)) : css(fillDark, TUNING.darkAlpha) },
    report: { ultra: css(ultra), base: css(base) },
  };
}

// Put a page's pill on the page while `root` is showing, and take it off when the page goes
// (Framer swaps pages in place). The pill reads --kd-pill-fill and --kd-pill-icon.
export function applyPill(root, opts) {
  const p = pillFor(opts);
  const id = "kd-palette";
  document.getElementById(id)?.remove();
  if (!p) return null;
  const st = document.createElement("style"); st.id = id;
  const v = s => `--kd-pill-fill:${s.fill};--kd-pill-icon:${s.icon}`;
  st.textContent = `body{${v(p.light)}}
body[framestack-theme="dark"],body[data-framer-theme="dark"]{${v(p.dark)}}
@media (prefers-color-scheme:dark){body:not([framestack-theme="light"]):not([data-framer-theme="light"]){${v(p.dark)}}}`;
  document.head.appendChild(st);
  const watch = setInterval(() => { if (root.isConnected) return; clearInterval(watch); if (st.isConnected) st.remove(); }, 500);
  return p;
}
