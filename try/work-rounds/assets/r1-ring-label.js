// A project's name, after the words engraved around the Rainbow Bubbles base plate (README, "Motif: the engraved ring").
// The letters come in around the work's edge, settle at the bottom on the curve, then straighten out.
// Around a capsule they round its end and run onto its flat side. Reduced motion shows the straight name at once.
import { space } from "./optical.js";

const ease = t => 1 - (1 - t) ** 3, swing = t => t < .5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2;
const COME = 850, REST = 260, FLATTEN = 520, SHRINK = .82;

/** Gives `li` its name. `text` is the name, `flat` half the straight part of its edge (0 for a circle). */
export function ringLabel(li, text, { flat = () => 0 } = {}) {
  let box = null, letters = [], frame = 0, shown = false;
  const still = matchMedia("(prefers-reduced-motion:reduce)");

  async function make() {
    const d = li.offsetHeight, size = Math.max(13, Math.min(21, d * .078));
    const gaps = await space(text, { weight: 500 }).catch(() => null);
    box = document.createElement("span");
    box.className = "wk-say";
    box.setAttribute("aria-hidden", "true");
    box.style.fontSize = `${size}px`;
    letters = [...text].map((ch, i) => {
      const s = document.createElement("i");
      s.textContent = ch === " " ? "\u00a0" : ch;
      box.append(s);
      return { el: s, gap: gaps ? gaps[0][i].em * size : 0 };
    });
    li.append(box);
    let x = 0;
    for (const l of letters) { l.w = l.el.getBoundingClientRect().width; l.s = x + l.w / 2; x += l.w + l.gap; }
    for (const l of letters) l.s -= x / 2;
  }

  // Along the edge, s is the distance from the bottom centre. `bend` 1 follows the circle, 0 is a straight line.
  function draw(slide, bend) {
    const R = li.offsetHeight / 2 - 4, L = flat() * SHRINK;
    for (const l of letters) {
      const s = l.s + slide, over = Math.max(0, Math.abs(s) - L), side = Math.sign(s), k = bend / R, a = over * k;
      const x = side * (Math.min(Math.abs(s), L) + (k > 1e-5 ? Math.sin(a) / k : over)), up = k > 1e-5 ? (1 - Math.cos(a)) / k : 0;
      l.el.style.transform = `translate(${(x - l.w / 2).toFixed(2)}px,${(-up).toFixed(2)}px) rotate(${(-side * a * 180 / Math.PI).toFixed(2)}deg)`;
    }
  }

  async function show() {
    if (shown) return;
    shown = true;
    if (box && box.dataset.for !== String(li.offsetHeight)) { box.remove(); box = null; }
    if (!box) { await make(); box.dataset.for = li.offsetHeight; }
    if (!shown) return;
    cancelAnimationFrame(frame);
    li.classList.add("say");
    if (still.matches) { li.classList.add("flat"); return draw(0, 0); }
    const R = li.offsetHeight / 2, from = flat() * SHRINK + R * 2.1, t0 = performance.now();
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
  return { show, hide, get shown() { return shown; } };
}
