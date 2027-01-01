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

/** `calm` leaves out the small dots and gives the rest more air; the projects stay where they are.
    `meet` shortens a capsule until its two circles touch.
    `outline(i, size, step)` gives thing i's outline round its centre in px, `label(i, size)` its name's { w, h, y }. */
export function bubbles(w, cells, rand, { calm, meet }, outline, label) {
  const base = seat(w, cells, rand), { size, gap, things, height } = base, step = meet ? size : base.step, most = size * .24, least = size * (calm ? .085 : .045), air = gap * (calm ? 2.4 : 1), clear = gap * (calm ? 1.5 : 1), cell = Math.max(5, size / 30);
  const solid = things.map((t, i) => {
    const line = outline(i, size, step), half = cells[i] > 1 ? step / 2 : 0, name = label(i, size), reach = Math.max(...line.map(([x, y]) => Math.hypot(x, y)));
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
  return { ...base, step, dots };
}
