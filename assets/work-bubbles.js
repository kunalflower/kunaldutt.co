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

// Things gather in clusters, so no two parts of the page look alike. A capsule stands alone, a project has two small pieces
// stacked beside it, or a large round photo has a smaller picture beside it. A cluster is a list of columns of [thing, size].
function gather(kinds, round, phone) {
  const pick = f => kinds.flatMap((k, i) => f(k, i) ? [i] : []), caps = pick(k => k > 1), discs = pick((k, i) => k === 1 && round[i]), flats = pick((k, i) => k === 1 && !round[i]), small = pick(k => !k);
  // A round photo's companion is the second flat picture, so the first one still comes first on the page.
  const stacks = Math.ceil(small.length / 2), duos = Math.max(0, Math.floor((discs.length + flats.length - stacks) / 2)), two = [], one = [];
  for (let i = 0; i < duos; i++) { const a = discs.shift() ?? flats.shift(), b = flats.splice(flats.length > 1 ? 1 : 0, 1)[0] ?? discs.shift(); two.push([[[a, 1]], [[b, .64]]]); }
  const rest = [...discs, ...flats].sort((a, b) => a - b);
  while (rest.length || small.length) { const c = [rest.splice(0, 1).map(i => [i, round[i] ? 1 : .8]), small.splice(0, 2).map(i => [i, .46])].filter(c => c.length); one.push(c); }
  const mixed = [];
  while (one.length || two.length) mixed.push(one.length / stacks >= two.length / (duos || 1) ? one.shift() : two.shift());
  mixed.forEach((c, i) => i % 2 && c.reverse()); // the large one changes sides
  const every = (mixed.length + 1) / (caps.length || 1) * (phone ? .9 : 1), out = []; // a little sooner in a phone's long column
  for (let i = 0; i <= mixed.length; i++) { while (caps.length && out.filter(c => c[0][0][0] === c.cap).length * every <= i) { const c = [[[caps[0], 1]]]; c.cap = caps.shift(); out.push(c); } if (mixed[i]) out.push(mixed[i]); }
  return out;
}

// Splits the clusters into rows wherever that keeps everything closest to the size wanted. On a phone each has its own.
function share(clusters, wide, room, gap, want, phone, grand) {
  const size = cols => (room - gap * (cols.length - 1)) / cols.reduce((a, c) => a + wide(c), 0), best = [{ cost: 0 }], n = clusters.length, rows = [];
  for (let j = 1; j <= n; j++) for (let i = j - 1; i >= (phone ? j - 1 : 0); i--) {
    const cols = clusters.slice(i, j).flat(), s = size(cols), cost = best[i].cost + Math.log(s / want) ** 2 + (!phone && (grand && clusters.slice(i, j).some(c => c.cap !== undefined) ? j - i > 1 : j - i < 2) ? 1 : 0);
    if (!best[j] || cost < best[j].cost) best[j] = { cost, i, cols, size: cols.length > 1 ? Math.min(s, want * 1.2) : s };
  }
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

/** `kinds` says what each thing is: 2 a capsule, 1 a project, 0 a small piece. `grand` is for
    Vision Pro, where a capsule can have a whole row and the sizes differ more. `meet` is how far apart a capsule's two circles are, 1 is touching.
    `outline(i, size, step)` gives thing i's outline round its centre in px, `label(i, size)` its name's { w, h, y }. */
export function bubbles(w, kinds, rand, { meet, grand }, outline, label) {
  const phone = w <= 640, side = Math.max(8, Math.min(24, w * .018)), gap = Math.max(12, Math.min(28, w * .018)), want = grand && !phone ? Math.min(760, w * .42) : Math.max(230, Math.min(430, w * .27)), unit = phone ? w * .5 : want;
  // Capsules and round photos are the full size. A flat or cut-out picture is heavier for its size, so it is drawn smaller.
  const ext = kinds.map((k, i) => {
    const own = outline(i, 1, k > 1 ? meet : 0), span = (l, q) => { const v = l.map(p => p[q]); return [-Math.min(...v), Math.max(...v) - Math.min(...v)]; }, plain = own.every(([x, y]) => Math.abs(Math.hypot(x, y) - .5) < .001);
    const scale = k > 1 || plain ? 1 : .86 / Math.sqrt(span(own, 0)[1] * span(own, 1)[1]), [x, wide] = span(own, 0), [top, tall] = span(own, 1);
    return { scale, plain, x: x * scale, w: wide * scale, h: tall * scale, top: top * scale };
  });
  const wide = col => Math.max(...col.map(([i, k]) => ext[i].w * k));
  const solid = [], between = unit * .17;
  let from = 0, turn = 0;
  for (const { cols, size } of share(gather(kinds, ext.map(e => e.plain), phone), wide, w - 2 * side, gap, phone ? w * .6 : want, phone, grand)) {
    const above = solid.filter(Boolean), row = [], free = cols.length > 1 ? (w - 2 * side - cols.reduce((a, c) => a + wide(c) * size, 0)) / (cols.length - 1) : 0;
    const tall = Math.max(...cols.flat().map(([i, k]) => ext[i].h * k * size));
    let x = side;
    for (const col of cols) {
      // A lone smaller thing hangs near the top or the foot of its neighbour in turn, and wide rows wander up and down.
      const alone = col.length < 2 && col[0][1] < 1, high = col.reduce((a, [i, k]) => a + ext[i].h * k * size, 0), room = Math.max(0, tall - high);
      let y = from + room * (alone ? (turn++ % 2 ? .95 : .05) : .3) + (phone || (!above.length && !row.length) ? 0 : rand() * size * .28);
      for (const [i, k] of col) {
        const e = ext[i], own = size * k * e.scale, step = kinds[i] > 1 ? own * meet : 0, line = outline(i, own, step), name = label(i, own), reach = Math.max(...line.map(([a, b]) => Math.hypot(a, b)));
        const slack = (wide(col) - e.w * k) * size, at = col === cols[0] ? 0 : col === cols.at(-1) ? 1 : .5; // the outer columns keep to the margins
        const s = { x: x + slack * at + e.x * k * size, y: y + e.top * k * size, size: own, step, line, name, reach, round: line.every(([a, b]) => reach - Math.hypot(a, b) < .1), far: Math.max(reach, Math.hypot(name.w / 2, name.y)) };
        while (!above.every(a => clears(a, s, between, gap * .6)) || !row.every(a => clears(a, s, gap * .98, gap * .5))) s.y += 3;
        row.push(solid[i] = s);
        y = s.y - e.top * k * size + e.h * k * size;
      }
      x += wide(col) * size + free;
    }
    from = Math.min(...row.map(s => s.y + Math.min(...s.line.map(p => p[1]))));
  }
  const things = solid.map(s => ({ x: s.x - s.step / 2, y: s.y, size: s.size, step: s.step })), height = Math.max(...solid.map(s => s.y + s.name.y));
  const most = unit * .24, least = unit * .045, clear = gap * .9, cell = Math.max(5, unit / 30);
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
    left = left.filter(p => (p.room = Math.min(p.room, Math.hypot(p.x - x, p.y - y) - r - gap)) > least);
  }
  return { things, height, dots };
}
