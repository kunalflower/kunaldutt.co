// The Work gallery's grid. Projects sit in rows that reach both sides of the page, all but a sliver, and nestle up into the
// row above. Then the space between them fills with dots of every size. Each dot grows until it is one gap away from
// everything round it, so nothing touches. The gap is measured to the real outline of a picture (data/work-outlines.json)
// and to the name under it.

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

// Which things share a row. On a phone a project has the row to itself and small pieces go two by two. Wider, the rows are
// split wherever that keeps everything closest to the same size.
function share(ext, kinds, room, gap, want, phone) {
  const size = row => (room - gap * (row.length - 1)) / row.reduce((a, i) => a + ext[i].w, 0);
  if (phone) {
    const rows = [], spare = [];
    let last = null;
    kinds.forEach((k, i) => { if (k) return rows.push([i]); spare.push(i); if (spare.length === 2) rows.push(last = spare.splice(0)); });
    if (spare.length) last ? last.push(...spare) : rows.push(spare);
    return rows.map(row => ({ row, size: Math.min(size(row), ...row.map(i => room * 1.42 / ext[i].h)) }));
  }
  const n = ext.length, best = [{ cost: 0 }];
  for (let j = 1; j <= n; j++) for (let i = j - 1; i >= 0 && j - i < 12; i--) {
    const row = Array.from({ length: j - i }, (_, k) => i + k), s = size(row), cost = best[i].cost + Math.log(s / want) ** 2;
    if (!best[j] || cost < best[j].cost) best[j] = { cost, i, row, size: s };
  }
  const rows = [];
  for (let j = n; j; j = best[j].i) rows.unshift(best[j]);
  return rows;
}

const box = (x, y, n) => Math.hypot(Math.max(0, Math.abs(x) - n.w / 2), Math.max(0, n.y - n.h - y, y - n.y)); // to a name, 0 inside it

// Whether b can sit here: `gap` from a's outline, and clear of its name.
function clears(a, b, gap, name) {
  const dx = b.x - a.x, dy = b.y - a.y;
  if (Math.hypot(dx, dy) > a.far + b.far + gap) return true;
  return b.line.every(([x, y]) => away(x + dx, y + dy, a.line) >= gap && box(x + dx, y + dy, a.name) >= name) && a.line.every(([x, y]) => away(x - dx, y - dy, b.line) >= gap && box(x - dx, y - dy, b.name) >= name);
}

/** `kinds` says what each thing is: 2 a capsule, 1 a project, 0 a small piece. `calm` leaves out the small dots and gives
    the rest more air; the projects stay where they are. `meet` is how far apart a capsule's two circles are, 1 is touching.
    `outline(i, size, step)` gives thing i's outline round its centre in px, `label(i, size)` its name's { w, h, y }. */
export function bubbles(w, kinds, rand, { calm, meet }, outline, label) {
  const phone = w <= 640, side = Math.max(8, Math.min(24, w * .018)), gap = Math.max(12, Math.min(28, w * .018)), want = Math.max(230, Math.min(430, w * .27)), unit = phone ? w * .5 : want;
  const ext = kinds.map((k, i) => { const l = outline(i, 1, k > 1 ? meet : 0), xs = l.map(p => p[0]), ys = l.map(p => p[1]); return { x: -Math.min(...xs), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys), top: -Math.min(...ys) }; });
  const solid = [], between = unit * .2;
  let from = 0;
  for (const { row, size } of share(ext, kinds, w - 2 * side, gap, want, phone)) {
    const above = solid.filter(Boolean), total = row.reduce((a, i) => a + ext[i].w * size, 0);
    // A row held back from being too tall is centred.
    let x = row.length > 1 ? side : (w - total) / 2;
    const free = row.length > 1 ? (w - 2 * side - total) / (row.length - 1) : 0;
    for (const i of row) {
      const step = kinds[i] > 1 ? size * meet : 0, line = outline(i, size, step), name = label(i, size), reach = Math.max(...line.map(([a, b]) => Math.hypot(a, b)));
      const s = { x: x + ext[i].x * size, y: 0, size, step, line, name, reach, round: line.every(([a, b]) => reach - Math.hypot(a, b) < .1), far: Math.max(reach, Math.hypot(name.w / 2, name.y)) };
      s.y = Math.max(from, ext[i].top * size) + (above.length || phone ? 0 : rand() * size * .16);
      while (!above.every(a => clears(a, s, between, gap * .6))) s.y += 4;
      solid[i] = s;
      x += ext[i].w * size + free;
    }
    from = Math.min(...row.map(i => solid[i].y));
  }
  const things = solid.map(s => ({ x: s.x - s.step / 2, y: s.y, size: s.size, step: s.step })), height = Math.max(...solid.map(s => s.y + s.name.y));
  const most = unit * .24, least = unit * (calm ? .085 : .045), air = gap * (calm ? 2 : 1), clear = gap * (calm ? 1.2 : .9), cell = Math.max(5, unit / 30);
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
  return { things, height, dots };
}
