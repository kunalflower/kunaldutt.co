// A project's name, after the words engraved around the Rainbow Bubbles base plate (README, "Motif: the engraved ring").
// The letters come in along the work's own outline, settle at the bottom of it, then straighten out. The work draws in
// to make room, so they run where its edge was. Reduced motion shows the straight name at once.
import { space } from "./optical.js";

const ease = t => 1 - (1 - t) ** 3, swing = t => t < .5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2;
const COME = 950, REST = 300, FLATTEN = 520, IN = 3;

export const nameSize = d => Math.max(13, Math.min(21, d * .078));

// The outline without its dents, so letters never fold into a handle or a neck.
function hull(points) {
  const p = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]), turn = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const half = list => { const h = []; for (const q of list) { while (h.length > 1 && turn(h.at(-2), h.at(-1), q) <= 0) h.pop(); h.push(q); } h.pop(); return h; };
  return [...half(p), ...half(p.reverse())];
}

// The outline as a path, sampled every 2 px with its corners rounded. at(s) is the point and lean s px along it from the
// middle of its foot, positive to the right. s is measured at the middle of the letters, which sit inside the line, so
// they keep their spacing round a corner instead of bunching up.
function track(points, size) {
  const line = hull(points), raw = [];
  line.forEach((a, i) => { const b = line[(i + 1) % line.length], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2)); for (let k = 0; k < n; k++) raw.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); });
  const n = raw.length, wrap = i => ((i % n) + n) % n, soft = Math.round(size * .7), foot = Math.max(...line.map(p => p[1]));
  const round = raw.map((_, i) => { let x = 0, y = 0; for (let k = -soft; k <= soft; k++) { const q = raw[wrap(i + k)]; x += q[0]; y += q[1]; } return [x / (2 * soft + 1), y / (2 * soft + 1)]; });
  // Start under the middle, or as near to it as the foot reaches, and go to the right.
  let zero = 0;
  raw.forEach((q, i) => { const miss = p => Math.abs(p[0]) + (p[1] > foot - 3 ? 0 : 1e4); if (miss(q) < miss(raw[zero])) zero = i; });
  const way = raw[wrap(zero + 2)][0] > raw[wrap(zero - 2)][0] ? 1 : -1, path = [];
  for (let i = 0, s = 0, last = null; i <= n; i++) {
    const q = round[wrap(zero + way * i)], a = round[wrap(zero + way * (i - 1))], b = round[wrap(zero + way * (i + 1))], lean = Math.atan2(b[1] - a[1], b[0] - a[0]);
    const mid = [q[0] + Math.sin(lean) * size * .35, q[1] - Math.cos(lean) * size * .35];
    if (last) s += Math.hypot(mid[0] - last[0], mid[1] - last[1]);
    path.push({ x: q[0], y: q[1], lean, s });
    last = mid;
  }
  const total = path[n].s;
  return { total, mid: raw[zero][0], foot, at: s => {
    s = ((s % total) + total) % total;
    let lo = 0, hi = n;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; path[m].s <= s ? lo = m : hi = m; }
    const a = path[lo], b = path[hi], t = (s - a.s) / (b.s - a.s || 1), turn = Math.atan2(Math.sin(b.lean - a.lean), Math.cos(b.lean - a.lean));
    return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, lean: Math.atan2(Math.sin(a.lean + turn * t), Math.cos(a.lean + turn * t)) };
  } };
}

/** Gives `li` its name. `outline()` returns the work's outline in px round the middle of `li`. */
export function ringLabel(li, text, outline) {
  let box = null, letters = [], path = null, frame = 0, shown = false;
  const still = matchMedia("(prefers-reduced-motion:reduce)");

  async function make() {
    const size = nameSize(li.offsetHeight), gaps = await space(text, { weight: 500 }).catch(() => null);
    box?.remove();
    box = document.createElement("span");
    box.className = "wk-say";
    box.setAttribute("aria-hidden", "true");
    box.style.fontSize = `${size}px`;
    letters = [...text].map((ch, i) => {
      const el = document.createElement("i");
      el.textContent = ch === " " ? "\u00a0" : ch;
      box.append(el);
      return { el, gap: gaps ? gaps[0][i].em * size : 0 };
    });
    li.append(box);
    let x = 0;
    for (const l of letters) { l.w = l.el.offsetWidth; l.s = x + l.w / 2; x += l.w + l.gap; }
    for (const l of letters) l.s -= x / 2;
    path = track(outline(), size);
    box.dataset.for = `${li.offsetWidth} ${li.offsetHeight}`;
  }

  // `slide` is how far round the outline the name is, `bend` 1 follows it, 0 is a straight line at its foot.
  function draw(slide, bend) {
    for (const l of letters) {
      const p = path.at(l.s + slide), x = p.x * bend + (path.mid + l.s) * (1 - bend), y = p.y * bend + path.foot * (1 - bend) - IN;
      l.el.style.transform = `translate(${(x - l.w / 2).toFixed(2)}px,${y.toFixed(2)}px) rotate(${(p.lean * bend * 180 / Math.PI).toFixed(2)}deg)`;
    }
  }

  async function show() {
    if (shown) return;
    shown = true;
    if (!box || box.dataset.for !== `${li.offsetWidth} ${li.offsetHeight}`) await make();
    if (!shown) return;
    cancelAnimationFrame(frame);
    li.classList.add("say");
    if (still.matches) { li.classList.add("flat"); return draw(0, 0); }
    const from = path.total * .36, t0 = performance.now();
    (function step(now) {
      const t = Math.max(0, now - t0), come = ease(Math.min(1, t / COME)), straight = swing(Math.min(1, Math.max(0, (t - COME - REST) / FLATTEN)));
      if (t > COME + REST) li.classList.add("flat");
      draw(from * (1 - come), 1 - straight);
      if (shown && straight < 1) frame = requestAnimationFrame(step);
    })(t0);
  }
  function hide() {
    shown = false;
    cancelAnimationFrame(frame);
    li.classList.remove("say", "flat");
  }
  return { show, hide };
}
