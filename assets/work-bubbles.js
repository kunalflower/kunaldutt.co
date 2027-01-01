// The Work gallery's grid. Projects are seated on the nested rows of the live footer's dots, then the space between them
// fills with dots of every size. Each dot grows until it is one gap away from everything round it, so nothing touches.
// The gap is measured to the real outline of a picture (data/work-outlines.json) and to the name under it.
const RING = [[0, 0], [0, -1], [0, 1], [-1, -.5], [-1, .5], [1, -.5], [1, .5]];
const NEXT = [[0, -2], [0, 2], [-1, -1.5], [-1, 1.5], [1, -1.5], [1, 1.5], [-2, -1], [-2, 0], [-2, 1], [2, -1], [2, 0], [2, 1]];
const RISE = Math.sqrt(3) / 2;

// Each project goes as high up as it can while keeping some dots between neighbours. Cells are [row, x].
function nest(cells, n, rand, air) {
  const taken = new Set(), key = (r, x) => `${r},${x}`, spots = [];
  const patch = (r, x, c) => c === 1 ? RING.map(([a, b]) => [r + a, x + b]) : [...RING.flatMap(([a, b]) => [[r + a, x + b], [r + a, x + 3 + b]]), [r - 1, x + 1.5], [r + 1, x + 1.5]];
  let rows = 0;
  for (const c of cells) {
    let best = null;
    for (let r = 1; r < rows + 5; r++) for (let x = r % 2 ? 1.5 : 1; x + (c - 1) * 3 + 1 <= n - 1 + 1e-9; x++) {
      const mine = patch(r, x, c);
      if (mine.some(([a, b]) => taken.has(key(a, b)))) continue;
      const close = [0, 3].slice(0, c).flatMap(s => NEXT.map(([a, b]) => key(r + a, x + s + b))).filter(k => taken.has(k)).length;
      const score = r + close * air + rand() * 1.4;
      if (!best || score < best.score) best = { score, r, x, mine };
    }
    best.mine.forEach(([a, b]) => taken.add(key(a, b)));
    spots.push([best.r, best.x]);
    rows = Math.max(rows, best.r + 2);
  }
  return { spots, rows };
}

// Where each project goes, and the one gap the whole grid keeps. `cells` is how many places each needs, a capsule needs two.
function seat(w, cells, rand) {
  const phone = w <= 640, gapK = phone ? .13 : .15;
  const n = phone ? 6 : w < 1000 ? 8 : Math.round(w / 118), dot = 1 - gapK, big = 2 * (2 * RISE - dot / 2 - gapK);
  const pitch = phone ? w / (3 + big + 2 * gapK) : w / (n - gapK), left = (w - (n - 1) * pitch) / 2;
  const { spots, rows } = nest(cells, n, rand, .1);
  return { size: big * pitch, step: 3 * pitch, gap: gapK * pitch, things: spots.map(([r, x]) => ({ x: left + x * pitch, y: (r * RISE + dot / 2) * pitch })), height: ((rows - 1) * RISE + dot) * pitch };
}

// How far a point is from a closed outline, 0 inside it.
function away(x, y, line) {
  let best = Infinity, inside = false;
  for (let i = 0, j = line.length - 1; i < line.length; j = i++) {
    const [ax, ay] = line[j], [bx, by] = line[i], dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
    best = Math.min(best, Math.hypot(x - ax - t * dx, y - ay - t * dy));
    if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) inside = !inside;
  }
  return inside ? 0 : best;
}

// Seats leave room for circles. Corners and handles reach further, so anything too close is nudged apart.
function nudge(solid, w, height, gap) {
  for (let round = 0; round < 40; round++) {
    let moved = false;
    for (let i = 0; i < solid.length; i++) for (let j = 0; j < i; j++) {
      const a = solid[i], b = solid[j], dx = b.x - a.x, dy = b.y - a.y, far = Math.hypot(dx, dy);
      if (far > a.reach + b.reach + gap) continue;
      const room = Math.min(...a.line.map(([x, y]) => away(x - dx, y - dy, b.line)), ...b.line.map(([x, y]) => away(x + dx, y + dy, a.line)));
      if (room >= gap - .5) continue;
      const k = (gap - room) / 2 / far;
      a.x -= dx * k; a.y -= dy * k; b.x += dx * k; b.y += dy * k;
      moved = true;
    }
    for (const s of solid) {
      const xs = s.line.map(p => p[0]), ys = s.line.map(p => p[1]);
      s.x = Math.max(gap - Math.min(...xs), Math.min(w - gap - Math.max(...xs), s.x));
      s.y = Math.max(-Math.min(...ys), Math.min(height - Math.max(...ys), s.y));
    }
    if (!moved) return;
  }
}

// Two equal circles that touch, inside the one that holds them both, is where a Pappus chain starts. The chain shrinks
// along the gap between the outer circle and each inner one, 1/3, 1/6, 1/11, 1/18 of the outer circle, and smaller ones
// (1/14, 1/15, 1/23) fit in the corners left over. Descartes: of four circles that all touch, swapping one for the circle
// on the other side of its three neighbours is a sum, for the curvature k and for k times the centre.
function chain(R, least) {
  const c = (k, x, y) => ({ k, x: k * x, y: k * y }), out = [], outer = c(-1, 0, 0), left = c(2, -.5, 0), right = c(2, .5, 0);
  const swap = (a, b, c, d) => {
    const e = {};
    for (const q of ["k", "x", "y"]) e[q] = 2 * (a[q] + b[q] + c[q]) - d[q];
    if (R / e.k < least) return;
    out.push(e);
    swap(a, b, e, c); swap(a, c, e, b); swap(b, c, e, a);
  };
  for (const side of [-1, 1]) {
    const top = c(3, 0, side * 2 / 3);
    out.push(top);
    swap(outer, left, top, right); swap(outer, right, top, left); swap(left, right, top, outer);
  }
  return out.map(({ k, x, y }) => ({ x: x / k * R, y: y / k * R, r: R / k }));
}

// Seats for the chains: each pair needs a whole circle, `R`, so things drop in one by one at the highest place they fit.
// Pairs keep to alternate sides and never share a row.
function drop(w, cells, rand, size, R, gap) {
  const put = [], step = size / 14;
  let side = rand() < .5 ? 0 : 1, last = -Infinity;
  for (const c of cells) {
    const r = c > 1 ? R : size / 2, from = Math.min(r + gap, w / 2), to = Math.max(w - r - gap, w / 2), n = Math.max(1, Math.round((to - from) / step));
    let y = c > 1 ? Math.max(r, last + 2 * R) : r, x = null;
    for (; x === null; y += step) for (let i = 0; i <= n && x === null; i++) {
      const at = c > 1 ? (side ? to : from) : from + (to - from) * (put.length % 2 ? n - i : i) / n;
      if (put.every(p => Math.hypot(p.x - at, p.y - y) >= p.r + r + gap * 1.5)) x = at;
      if (c > 1) break;
    }
    y -= step;
    if (c > 1) { side = 1 - side; last = y; }
    put.push({ x, y, r });
  }
  return { things: put, height: Math.max(...put.map(p => p.y + p.r)) };
}

/** `calm` leaves out the small dots and gives the rest more air; the projects stay where they are.
    `meet` shortens a capsule until its two circles touch, and `pappus` rings them with a chain.
    `outline(i, size, step)` gives thing i's outline round its centre in px, `label(i, size)` its name's { w, h, y }. */
export function bubbles(w, cells, rand, { calm, meet, pappus }, outline, label) {
  const base = seat(w, cells, rand), { size, gap } = base, step = meet || pappus ? size : base.step,
    inset = gap * .36, R = Math.min(size + 2 * inset, w / 2 - gap / 2);
  if (pappus) Object.assign(base, drop(w, cells, rand, size, R, gap));
  const { things, height } = base, most = size * .24, least = size * (calm ? .085 : .045), air = gap * (calm ? 2.4 : 1), clear = gap * (calm ? 1.5 : 1), cell = Math.max(5, size / 30);
  const solid = things.map((t, i) => {
    const line = outline(i, size, step), half = cells[i] > 1 ? step / 2 : 0, name = label(i, size), reach = Math.max(...line.map(([x, y]) => Math.hypot(x, y)));
    if (pappus && half) return { x: t.x, y: t.y, line: Array.from({ length: 72 }, (_, k) => [Math.cos(k * Math.PI / 36) * R, Math.sin(k * Math.PI / 36) * R]), name: { w: 0, h: 0, y: 0 }, half, reach: R, round: true, far: R, ring: i };
    return { x: t.x + (half && base.step / 2), y: t.y, line, name, half, reach, round: line.every(([x, y]) => reach - Math.hypot(x, y) < .1), far: Math.max(reach, Math.hypot(name.w / 2, name.y)) };
  });
  nudge(solid, w, height, gap);
  solid.forEach((s, i) => { things[i] = { x: s.x - s.half, y: s.y }; });
  // How much room there is around each point of a fine grid. The roomiest point gets the next dot.
  const points = [], cols = Math.ceil(w / cell);
  for (let y = least; y <= height - least; y += cell) for (let i = 0; i <= cols; i++) {
    const x = i * cell + (rand() - .5) * cell * .6;
    let room = Math.min(most, y, height - y);
    for (const s of solid) {
      const dx = x - s.x, dy = y - s.y;
      if (Math.hypot(dx, dy) - s.far - clear > room) continue;
      room = Math.min(room, (s.round ? Math.hypot(dx, dy) - s.reach : away(dx, dy, s.line)) - clear, Math.hypot(Math.max(0, Math.abs(dx) - s.name.w / 2), Math.max(0, s.name.y - s.name.h - dy, dy - s.name.y)) - gap / 2);
      if (room <= least) break;
    }
    if (room > least) points.push({ x, y, room, luck: 1 - rand() * .22 });
  }
  const dots = [];
  for (let left = points; left.length && dots.length < 600;) {
    let b = left[0];
    for (const p of left) if (p.room * p.luck > b.room * b.luck) b = p;
    const { x, y, room: r } = b;
    dots.push({ x, y, r });
    left = left.filter(p => (p.room = Math.min(p.room, Math.hypot(p.x - x, p.y - y) - r - air)) > least);
  }
  // Each chain circle gives up `inset` all round, so the chain keeps its curve and still nothing touches.
  if (pappus) for (const s of solid) if (s.ring !== undefined) for (const o of chain(R, inset + size * .018)) dots.push({ x: s.x + o.x, y: s.y + o.y, r: o.r - inset, of: s.ring });
  return { ...base, step, dots };
}
