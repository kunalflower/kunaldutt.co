// @ts-nocheck
// The stretchy capitals in the pink box on Home (HomeDuo.tsx uses this file).
// Jost's capitals as single center lines, stretched to any size and drawn with one even stroke.
// Every line was measured from Jost's own outlines, so the proportions are Jost's: pointed A,
// round O, splayed M, low waist. Straight ends are cut flat and flush. Nothing sticks out.

const SRC = "https://kunalflower.github.io/kunaldutt.co/assets/optical.js"

// The room Jost leaves on the left and right of each letter at weight 600.
const SIDE = {"A":[1,0],"B":[76,46],"C":[36,66],"D":[76,35],"E":[76,65],"F":[76,55],"G":[36,41],"H":[76,75],"I":[76,75],"J":[-147,76],"K":[76,1],"L":[76,6],"M":[36,36],"N":[76,76],"O":[36,35],"P":[76,35],"Q":[36,-3],"R":[76,6],"S":[35,41],"T":[6,5],"U":[71,70],"V":[1,0],"W":[6,5],"X":[6,6],"Y":[1,1],"Z":[11,15],"0":[40,40],"1":[71,113],"2":[20,46],"3":[51,34],"4":[16,38],"5":[39,40],"6":[50,50],"7":[30,3],"8":[53,53],"9":[50,50],"&":[40,18],"-":[5,5]}

// Curves, in Jost's own units. A "~" marks a curve's control point. "|" starts a new line.
const CURVE = {
  B: "94,-300 94,700 196,700 243,700~ 316,678~ 367,636~ 393,577~ 393,541 393,500~ 364,442~ 314,405~ 245,390~ 207,390 94,390|94,390 217,390 247,390~ 321,368~ 388,320~ 430,248~ 430,200 430,148~ 398,72~ 339,23~ 257,0~ 206,0 94,0 94,700z",
  C: "604,628 560,667~ 456,708~ 379,708 306,708~ 186,655~ 98,559~ 51,428~ 51,350 51,272~ 98,141~ 186,45~ 306,-8~ 379,-8 456,-8~ 560,33~ 604,72",
  D: "94,700 247,700 324,700~ 447,650~ 535,557~ 581,428~ 581,350 581,272~ 535,143~ 447,50~ 324,0~ 247,0 94,0z",
  G: "667,556 637,599~ 557,667~ 455,708~ 390,708 317,708~ 193,655~ 102,559~ 51,428~ 51,350 51,272~ 102,141~ 193,45~ 317,-8~ 390,-8 462,-8~ 580,48~ 664,146~ 709,270~ 709,337 421,337",
  J: "103,1000 103,-60 103,-101~ 92,-161~ 65,-201~ 17,-220~ -18,-220 -44,-220~ -93,-201~ -128,-175~ -136,-165",
  O: "51,350 51,272~ 100,141~ 191,45~ 314,-8~ 386,-8 459,-8~ 582,45~ 672,141~ 722,272~ 722,350 722,428~ 672,559~ 582,655~ 459,708~ 386,708 314,708~ 191,655~ 100,559~ 51,428~ 51,350z",
  P: "94,-300 94,700 211,700 274,700~ 370,652~ 425,562~ 425,497 425,449~ 393,374~ 336,322~ 258,298~ 211,298 94,298",
  R: "94,-300 94,700 201,700 269,700~ 375,658~ 437,573~ 437,508 437,460~ 402,387~ 338,340~ 252,319~ 201,319 94,319",
  S: "423,578 417,607~ 372,667~ 298,708~ 244,708 208,708~ 148,687~ 105,648~ 80,591~ 80,556 80,516~ 111,456~ 164,411~ 231,375~ 267,363 301,352~ 362,322~ 410,276~ 439,212~ 439,169 439,131~ 415,67~ 369,19~ 300,-8~ 255,-8 206,-8~ 134,23~ 86,77~ 59,147~ 57,186",
  U: "86,1000 86,219 86,167~ 110,83~ 160,23~ 236,-10~ 286,-10 337,-10~ 412,23~ 463,83~ 487,167~ 487,219 487,1000",
  0: "56,350 56,290~ 75,182~ 111,92~ 163,26~ 232,-10~ 273,-10 315,-10~ 383,26~ 436,92~ 472,182~ 491,290~ 491,350 491,410~ 472,518~ 436,608~ 383,674~ 315,710~ 273,710 232,710~ 163,674~ 111,608~ 75,518~ 56,410~ 56,350z",
  2: "57,460 55,516~ 84,608~ 138,675~ 214,711~ 260,711 310,711~ 381,675~ 426,618~ 447,552~ 447,520 447,458~ 388,368~ 350,329 40,0 477,0",
  3: "98,526 95,581~ 141,663~ 225,710~ 282,710 327,710~ 395,680~ 441,630~ 465,567~ 465,535 465,493~ 427,429~ 364,386~ 286,366~ 236,366|236,366 279,366~ 345,352~ 407,321~ 456,275~ 485,213~ 485,174 485,134~ 455,66~ 400,17~ 325,-10~ 278,-10 227,-10~ 148,20~ 93,73~ 65,144~ 67,185",
  5: "66,150 78,92~ 130,26~ 210,-10~ 263,-10 310,-10~ 391,20~ 452,80~ 487,170~ 487,230 487,278~ 456,357~ 401,414~ 329,445~ 288,445 240,445~ 147,408~ 90,340 178,710 500,710",
  6: "50,219 50,170~ 80,86~ 136,24~ 216,-10~ 267,-10 335,-10~ 431,49~ 483,153~ 483,219 483,264~ 451,342~ 394,402~ 319,436~ 276,436 219,436~ 125,391~ 50,280~ 50,219z|50,219 50,262~ 87,351~ 107,379 333,700 550,1008",
  8: "85,542 85,505~ 115,442~ 165,395~ 226,369~ 257,369 288,369~ 349,395~ 399,442~ 429,505~ 429,542 429,574~ 403,635~ 357,683~ 295,710~ 257,710 207,710~ 130,663~ 85,586~ 85,542z|66,185 66,144~ 90,73~ 138,20~ 210,-10~ 257,-10 304,-10~ 376,20~ 424,73~ 448,144~ 448,185 448,225~ 417,293~ 363,343~ 295,369~ 257,369 220,369~ 151,343~ 97,293~ 66,225~ 66,185z",
  "&": "607,313 577,271~ 518,181~ 456,97~ 383,29~ 298,-10~ 244,-10 201,-10~ 126,14~ 71,60~ 40,127~ 40,172 40,216~ 71,282~ 121,331~ 179,367~ 234,394~ 256,404 290,425~ 344,465~ 381,507~ 402,551~ 402,575 402,607~ 374,669~ 314,711~ 267,711 230,711~ 173,690~ 136,653~ 117,605~ 117,577 117,541~ 135,489~ 164,449~ 182,433 520,0 751,-296",
}
// Points outside these heights only run on past the row, so the row's edge cuts them flat.
const shape = {}
for (const [k, s] of Object.entries(CURVE)) {
  const lines = s.split("|").map((l) => ({ z: l.endsWith("z"), p: l.replace("z", "").split(" ").map((q) => { const [a, b] = q.replace("~", "").split(","); return [+a, +b, q.endsWith("~")] }) }))
  const on = lines.flatMap((l) => l.p).filter((p) => p[1] > -250 && p[1] < 750), X = on.map((p) => p[0]), Y = on.map((p) => p[1])
  const x0 = Math.min(...X), tall = "JPRU".includes(k), y0 = "PR".includes(k) ? 0 : Math.min(...Y), y1 = tall ? 700 : Math.max(...Y)
  shape[k] = { w: Math.max(...X) - x0, lines: lines.map((l) => ({ z: l.z, p: l.p.map((p) => [p[0] - x0, (y1 - p[1]) / (y1 - y0), p[2]]) })) }
}
shape[9] = { w: shape[6].w, lines: shape[6].lines.map((l) => ({ z: l.z, p: l.p.map((p) => [shape[6].w - p[0], 1 - p[1], p[2]]) })) }
const WIDE = { A: 558, E: 337, F: 297, H: 458, I: 0, K: 342, L: 317, M: 709, N: 537, Q: 690, T: 387, V: 564, W: 906, X: 455, Y: 472, Z: 490, 1: 174, 4: 491, 7: 469, "-": 200 }
for (const k in shape) if (k !== "Q") WIDE[k] = shape[k].w
// Letters with three or four strokes side by side need a little more room as the stroke gets bolder.
const ROOM = { A: .3, K: .25, M: .9, N: .45, W: 1.3, X: .2, R: .15, "&": .5, 4: .2 }

function curve(c, k, x, y, w, h, T) {
  const { w: sw, lines } = shape[k], s = (w - T) / sw, X = (v) => x + T / 2 + v * s, Y = (v) => y + T / 2 + v * (h - T)
  c.beginPath()
  for (const { p, z } of lines) {
    c.moveTo(X(p[0][0]), Y(p[0][1]))
    for (let i = 1; i < p.length; i++) {
      const a = p[i], b = p[i + 1]
      if (!a[2]) c.lineTo(X(a[0]), Y(a[1]))
      else if (b[2]) c.quadraticCurveTo(X(a[0]), Y(a[1]), X((a[0] + b[0]) / 2), Y((a[1] + b[1]) / 2))
      else { c.quadraticCurveTo(X(a[0]), Y(a[1]), X(b[0]), Y(b[1])); i++ }
    }
    if (z) c.closePath()
  }
  c.stroke()
}
// How wide a sloped stroke is when cut flat.
const cut = (T, dx, dy) => T * Math.hypot(dx, dy) / Math.abs(dy)
const settle = (f, v) => { for (let i = 0; i < 6; i++) v = f(v); return v }
const poly = (c, p) => { c.beginPath(); p.forEach(([a, b], i) => c[i ? "lineTo" : "moveTo"](a, b)); c.closePath(); c.fill() }
const line = (c, p) => { c.beginPath(); p.forEach(([a, b], i) => c[i ? "lineTo" : "moveTo"](a, b)); c.stroke() }
const bar = (c, x, y, w, h) => c.fillRect(x, y, w, h)
// A point on the line through (x0,y0) and (x1,y1), at height y.
const on = (x0, y0, x1, y1, y) => x0 + (x1 - x0) * (y - y0) / (y1 - y0)

// Straight letters. 0,0 is the top left of the letter's box, w and h its size, T the stroke.
const peak = (c, w, h, T, up) => {
  // Two legs that lean together. The point is cut flat, about one stroke wide.
  const m = w / 2, a = Math.min(T, w * .4), d = cut(T, m - a / 2, h), k = (v) => up ? v : h - v, foot = d / 2, slope = (m - a / 2) / h
  const at = (y) => foot + slope * (h - y), tip = h - (m - foot) / slope
  line(c, [[at(h * 1.5), k(h * 1.5)], [m, k(tip)], [w - at(h * 1.5), k(h * 1.5)]])
  return at
}
const DRAW = {
  A(c, w, h, T) { const at = peak(c, w, h, T, true), y = h * .715; bar(c, at(y), y - T * .46, w - at(y) * 2, T * .92) },
  V(c, w, h, T) { peak(c, w, h, T, false) },
  E(c, w, h, T) { bar(c, 0, 0, T, h); bar(c, T / 2, 0, w - T / 2, T); bar(c, T / 2, h * .455 - T / 2, w * .95 - T / 2, T); bar(c, T / 2, h - T, w - T / 2, T) },
  F(c, w, h, T) { bar(c, 0, 0, T, h); bar(c, T / 2, 0, w - T / 2, T); bar(c, T / 2, h * .475 - T / 2, w * .96 - T / 2, T) },
  H(c, w, h, T) { bar(c, 0, 0, T, h); bar(c, w - T, 0, T, h); bar(c, T / 2, h * .455 - T / 2, w - T, T) },
  I(c, w, h, T) { bar(c, 0, 0, T, h) },
  L(c, w, h, T) { bar(c, 0, 0, T, h); bar(c, T / 2, h - T, w - T / 2, T) },
  T(c, w, h, T) { bar(c, 0, 0, w, T); bar(c, w / 2 - T / 2, T / 2, T, h - T / 2) },
  "-"(c, w, h, T) { bar(c, 0, h * .56 - T / 2, w, T) },
  N(c, w, h, T) { const d = settle((v) => cut(T, w - v, h), T); bar(c, 0, 0, T, h); bar(c, w - T, 0, T, h); poly(c, [[0, 0], [d, 0], [w, h], [w - d, h]]) },
  Z(c, w, h, T) { const d = Math.min(w * .6, settle((v) => cut(T * .96, w - v, h - T * 2), T)); bar(c, 0, 0, w, T); bar(c, 0, h - T, w, T); poly(c, [[w - d, T], [w, T], [d, h - T], [0, h - T]]); bar(c, w - d, 0, d, T); bar(c, 0, h - T, d, T) },
  M(c, w, h, T) {
    const m = w / 2, s = Math.min(w * .1, h * .2), a = T * 1.02, d1 = cut(T, s, h), low = h * .9 - T * .35, d2 = settle((v) => cut(T * .94, m - s - a + v / 2, low), T)
    const leg = (y) => on(d1 / 2, h, s + d1 / 2, 0, y), arm = (y) => on(s + a - d2 / 2, 0, m, low, y)
    let lo = -h * 2, hi = h; for (let i = 0; i < 30; i++) { const y = (lo + hi) / 2; leg(y) > arm(y) ? lo = y : hi = y }
    line(c, [[leg(h * 1.5), h * 1.5], [leg(lo), lo], [m, low], [w - leg(lo), lo], [w - leg(h * 1.5), h * 1.5]])
  },
  W(c, w, h, T) {
    const m = w / 2, a = T; let d = T, v = w / 4
    for (let i = 0; i < 8; i++) { v = (m - a / 2 + d) / 2; d = cut(T, v - a / 2, h) }
    const dx = v - a / 2, low = h * (v - d / 2) / dx, top = h - h * (m - v - a / 2 + d / 2) / dx, far = d / 2 - dx * .5
    line(c, [[far, -h * .5], [v, low], [m, top], [w - v, low], [w - far, -h * .5]])
  },
  X(c, w, h, T) {
    const i = w * .05, d = settle((v) => cut(T, w - v - i / 2, h), T)
    for (const [a, b] of [[i + d / 2, w - d / 2], [w - i - d / 2, d / 2]]) line(c, [[on(a, 0, b, h, -h), -h], [on(a, 0, b, h, h * 2), h * 2]])
  },
  Y(c, w, h, T) { const m = w / 2, j = h * .6, d = settle((v) => cut(T, m - v / 2, j), T), x = on(d / 2, 0, m, j, -h); line(c, [[x, -h], [m, j], [w - x, -h]]); bar(c, m - T / 2, j, T, h - j) },
  K(c, w, h, T) {
    bar(c, 0, 0, T, h); c.save(); c.beginPath(); c.rect(T / 2, 0, w, h); c.clip()
    const j = h * .48, x = T * .8, d = settle((v) => cut(T, w - v / 2 - x, j), T), e = settle((v) => cut(T, w - v / 2 - x, h - j), T)
    line(c, [[on(w - d / 2, 0, x, j, -h), -h], [x, j], [on(w - e / 2, h, x, j, h * 2), h * 2]]); c.restore()
  },
  Q(c, w, h, T) { const o = w * .97; curve(c, "O", 0, 0, o, h, T); const x = w * .5, y = h * .6, d = settle((v) => cut(T, w - v / 2 - x, h - y), T); line(c, [[x, y], [on(x, y, w - d / 2, h, h * 1.5), h * 1.5]]) },
  R(c, w, h, T) { curve(c, "R", 0, 0, w, h, T); const x = T / 2 + (w - T) * .36, y = T / 2 + (h - T) * .544, d = settle((v) => cut(T, w - v / 2 - x, h - y), T); line(c, [[x, y], [on(x, y, w - d / 2, h, h * 1.5), h * 1.5]]) },
  1(c, w, h, T) { bar(c, w - T, 0, T, h); const f = Math.min(h * .1, w * .5); poly(c, [[w - T, 0], [w, 0], [w, T * .2], [w - T, T * 1.2], [0, f + T * 1.2], [0, f]]) },
  4(c, w, h, T) { const s = w * .72, y = h * .79, d = settle((v) => cut(T, s, y), T); bar(c, s, 0, T, h); bar(c, 0, y - T / 2, w, T); poly(c, [[s + T - d, 0], [s + T, 0], [d, y - T / 2], [0, y - T / 2]]) },
  7(c, w, h, T) { const b = w * .18, d = settle((v) => cut(T, w - b - v, h - T), T); bar(c, 0, 0, w, T); poly(c, [[w - d, T], [w, T], [b + d, h], [b, h]]); bar(c, w - d, 0, d, T) },
}

// The air between letters comes from Jost's own semi-bold spacing, kerning included.
// If the optical engine doesn't load, Jost's plain spacing is used.
export async function spacing(text) {
  const ch = [...text]
  let g = null
  try { g = (await (await import(/* @vite-ignore */ SRC)).space(text, { weight: 600, track: 0 }))[0] } catch (e) {}
  return ch.map((c, i) => (i && SIDE[c] && SIDE[ch[i - 1]] ? SIDE[ch[i - 1]][1] + SIDE[c][0] + (g ? g[i - 1].em * 1000 : 0) : 0))
}
// Draw one line of capitals into a box W wide and H tall, with a stroke T thick.
export function stretch(c, text, air, x, y, W, H, T) {
  const L = [...text], has = (k) => k in WIDE
  const gap = (i, s) => (i && has(L[i]) && has(L[i - 1]) ? Math.max(air[i] * s, (.42 + air[i] / 260) * T) : 0)
  const wide = (k, s) => WIDE[k] * s + T * (1 + (ROOM[k] || 0))
  const total = (s) => L.reduce((n, k, i) => n + (has(k) ? wide(k, s) + gap(i, s) : 250 * s + T * .8), 0)
  // Find the stretch that makes the line exactly as wide as the box.
  let lo = 0, hi = W / 60
  for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; total(m) > W ? hi = m : lo = m }
  c.lineWidth = T; c.lineCap = "butt"; c.lineJoin = "miter"; c.miterLimit = 40
  L.forEach((k, i) => {
    x += gap(i, lo)
    if (!has(k)) { x += 250 * lo + T * .8; return }
    const w = wide(k, lo)
    c.save(); c.translate(x, y); c.beginPath(); c.rect(-1, 0, w + 2, H); c.clip()
    DRAW[k] ? DRAW[k](c, w, H, T) : curve(c, k, 0, 0, w, H, T)
    c.restore(); x += w
  })
}
