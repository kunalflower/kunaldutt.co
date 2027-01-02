// Optical spacing for big type on kunaldutt.co.
//
// Browsers only know a font's built-in kerning plus one even letter-spacing, so tight
// display type collides in some pairs (the r and t in "Art"). This measures the letters'
// real shapes and spaces each pair on its own, like "optical kerning" in design apps.
//
// The shapes come from assets/optical/jost.json, made from fonts/Jost-VF.woff2 by
// tools/type-playground/make-profiles.py: for each character at weights 100–900, the left
// and right edge of its ink on 64 horizontal slices (font units, 1000 per em), its advance
// width, and the centres of its first and last vertical strokes at half x-height.
//
// For each pair:
//  1. Area (the idea behind HT Letterspacer, applied to pairs): within the height both
//     letters share (baseline to x-height, or cap height for two capitals), average the
//     white between them. White deeper than `depth` past each letter's closest point is
//     ignored, so an open side (r's arm, c, T) counts as partly closed. Move the pair so
//     its white matches "nn" (lowercase) or "HH" (capitals): those keep the font's spacing.
//  2. Rhythm (Kernagic's idea), optional: blend toward an even distance between the last
//     stroke of the left letter and the first stroke of the right one.
//  3. Bubble guard: after tracking, no slice of one letter may come closer than `min` to
//     the next, diagonal neighbours included.
//
// Usage:
//   import { render } from ".../assets/optical.js"
//   await render(el, "Design & Art Projects", { weight: 400, track: -0.04 })
// The element keeps the real words for screen readers, Reader view, search and copying;
// the spaced letters are drawn on top and hidden from assistive tech.

const DEFAULTS = { weight: 400, track: 0, strength: 1, depth: 0.2, rhythm: 0, min: 0.03, font: "jost" }
const fonts = {}

export function load(font = "jost") {
    if (!fonts[font]) {
        fonts[font] = fetch(new URL(`./optical/${font}.json`, import.meta.url))
            .then((r) => { if (!r.ok) throw new Error("optical: no data for " + font); return r.json() })
            .then((P) => ({ P, cache: new Map() }))
    }
    return fonts[font]
}

function glyph(F, ch, w) {
    const { P, cache } = F
    const g = P.g[ch]
    if (!g) return null
    const key = ch + w
    if (cache.has(key)) return cache.get(key)
    const W = P.weights
    let i = 0
    while (i < W.length - 2 && w > W[i + 1]) i++
    const f = Math.min(1, Math.max(0, (w - W[i]) / (W[i + 1] - W[i])))
    const mix = (a, b) => (a == null || b == null ? a ?? b : a + (b - a) * f)
    const s0 = g.s[i], s1 = g.s[i + 1]
    const out = {
        adv: mix(g.w[i], g.w[i + 1]),
        L: g.L[i].map((v, k) => mix(v, g.L[i + 1][k])),
        R: g.R[i].map((v, k) => mix(v, g.R[i + 1][k])),
        s: s0 && s1 ? [mix(s0[0], s1[0]), mix(s0[1], s1[1])] : s0 || s1,
        cap: /[A-Z0-9&@?!]/.test(ch),
    }
    if (cache.size > 4000) cache.clear()
    cache.set(key, out)
    return out
}

function extent(G, side) {
    let a = -1, b = -1
    G[side].forEach((v, k) => { if (v != null) { if (a < 0) a = k; b = k } })
    return [a, b]
}

function areaGap(P, A, B, depth) {
    const H = A.cap && B.cap ? P.cap : P.xh
    const D = depth * P.xh
    const [a0, a1] = extent(A, "R"), [b0, b1] = extent(B, "L")
    const rows = []
    for (let k = Math.max(a0, b0); k <= Math.min(a1, b1); k++) {
        const y = P.y0 + P.step * (k + 0.5)
        if (y >= 0 && y <= H) rows.push(k)
    }
    if (!rows.length) return null
    const ra = rows.map((k) => (A.R[k] == null ? Infinity : A.adv - A.R[k]))
    const lb = rows.map((k) => (B.L[k] == null ? Infinity : B.L[k]))
    const ma = Math.min(...ra), mb = Math.min(...lb)
    if (!isFinite(ma) || !isFinite(mb)) return null
    let sum = 0
    rows.forEach((k, i) => { sum += Math.min(ra[i], ma + D) + Math.min(lb[i], mb + D) })
    return sum / rows.length
}

const strokeGap = (A, B) => (A.s && B.s ? A.adv - A.s[1] + B.s[0] : null)

// Extra space after `a` (in font units) when followed by `b`, on top of tracking.
function pair(F, a, b, o) {
    const { P } = F
    const A = glyph(F, a, o.weight), B = glyph(F, b, o.weight)
    if (!A || !B || a === " " || b === " ") return 0
    const n = glyph(F, "n", o.weight), H = glyph(F, "H", o.weight)
    const ref = (fn) => {
        const lo = fn(n, n), up = fn(H, H)
        return A.cap && B.cap ? up : !A.cap && !B.cap ? lo : (lo + up) / 2
    }
    const g = areaGap(P, A, B, o.depth)
    const area = g == null ? 0 : ref((x, y) => areaGap(P, x, y, o.depth)) - g
    const sg = strokeGap(A, B)
    const rhythm = sg == null ? area : ref(strokeGap) - sg
    const adj = ((1 - o.rhythm) * area + o.rhythm * rhythm) * o.strength
    const m = o.min * 1000, tr = o.track * 1000, win = Math.ceil(m / P.step)
    let need = -Infinity
    for (let i = 0; i < P.n; i++) {
        if (A.R[i] == null) continue
        for (let j = Math.max(0, i - win); j <= Math.min(P.n - 1, i + win); j++) {
            if (B.L[j] == null) continue
            const dy = Math.abs(i - j) * P.step
            if (dy >= m) continue
            need = Math.max(need, Math.sqrt(m * m - dy * dy) - (A.adv - A.R[i]) - B.L[j] - tr)
        }
    }
    return Math.max(adj, need)
}

// Letter-spacing for every character of each line, in em (tracking included).
// Lines are split on "\n". Characters the data doesn't know keep plain tracking.
export async function space(text, options = {}) {
    const o = { ...DEFAULTS, ...options }
    const F = await load(o.font)
    return String(text).split("\n").map((line) => {
        const ch = [...line]
        return ch.map((c, i) => ({ c, em: o.track + (i < ch.length - 1 ? pair(F, c, ch[i + 1], o) / 1000 : 0) }))
    })
}

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
const SR = "position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0"

// Fill `el` with `text`, optically spaced. Turns off the font's own kerning inside it,
// since the measured spacing replaces it. Each "\n" starts a new line.
export async function render(el, text, options = {}) {
    const lines = await space(text, options)
    el.style.fontKerning = "none"
    el.style.fontVariantLigatures = "none"
    el.style.letterSpacing = "0"
    const multi = lines.length > 1
    // Screen readers get the words whole, not letter by letter. A heading carries them as its label: a hidden second copy shows
    // up twice in Safari's Reader and in spatial browsing on Vision Pro, which drop the page's styles.
    const whole = String(text).replace(/\n/g, " "), heading = /^H[1-6]$/.test(el.tagName)
    if (heading) el.setAttribute("aria-label", whole)
    el.innerHTML =
        (heading ? "" : `<span style="${SR}">${esc(whole)}</span>`) +
        `<span aria-hidden="true">${lines
            .map((l) => `<span${multi ? ' style="display:block"' : ""}>${l.map((x) => `<span style="letter-spacing:${x.em.toFixed(4)}em">${esc(x.c)}</span>`).join("")}</span>`)
            .join(multi ? " " : "")}</span>`
    return lines
}
