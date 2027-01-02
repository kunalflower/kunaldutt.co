// Three ways to set large projects among small dots, for the Work gallery. Each takes the gallery's width, how many
// places each project needs (a capsule needs two) and a random generator, and gives back where everything goes, in px.
// One gap runs through each grid, so the space between any two things that touch sides is the same.
//
//   even     The footer's nested rows. A project replaces a dot and the six around it.
//   square   Projects in straight columns with one dot in each hole. Of the nine ways two sizes of circle can pack
//            without loose ones (Kennedy, 2006, arxiv.org/abs/math/0407145) this is the squarest, ratio .414.
//   bubbles  The even grid's projects, with dots of any size that grow until they nearly touch.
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
  const free = [];
  for (let r = 0; r < rows; r++) for (let x = r % 2 ? -1.5 : -1; x <= n; x++) if (!taken.has(key(r, x))) free.push([r, x]);
  return { spots, free, rows };
}

function even(w, cells, rand) {
  const phone = w <= 640, gapK = phone ? .13 : .15;
  // Half a dot shows at each side on every other row, and a project never comes closer to the edge than a gap.
  const n = phone ? 6 : w < 1000 ? 8 : Math.round(w / 118), dot = 1 - gapK, big = 2 * (2 * RISE - dot / 2 - gapK);
  const pitch = phone ? w / (3 + big + 2 * gapK) : w / (n - gapK), left = (w - (n - 1) * pitch) / 2;
  const { spots, free, rows } = nest(cells, n, rand, .1);
  const at = ([r, x]) => ({ x: left + x * pitch, y: (r * RISE + dot / 2) * pitch });
  return { size: big * pitch, step: 3 * pitch, gap: gapK * pitch, things: spots.map(at), dots: free.map(c => ({ ...at(c), r: dot * pitch / 2 })), height: ((rows - 1) * RISE + dot) * pitch };
}

function square(w, cells, rand) {
  const n = w <= 640 ? 2 : Math.max(3, Math.round(w / 300)), step = w / n, gap = Math.max(10, step * .055), size = step - gap, r = (Math.SQRT2 * step - size) / 2 - gap;
  const rows = [], things = cells.map(c => {
    for (let y = 0; ; y++) {
      rows[y] ||= Array(n).fill(0);
      const open = [...Array(n - c + 1).keys()].filter(x => !rows[y][x] && (c === 1 || !rows[y][x + 1]));
      if (!open.length) continue;
      const x = c === 1 ? open[0] : open[Math.floor(rand() * open.length)];
      for (let i = 0; i < c; i++) rows[y][x + i] = i + 1 + (c > 1);
      return { x: (x + .5) * step, y: y * step + size / 2 + r + gap / 2 };
    }
  });
  const dots = [], covered = (y, x) => rows[y] && rows[y][x - 1] === 2 && rows[y][x] === 3;
  for (let y = 0; y <= rows.length; y++) for (let x = 0; x <= n; x++) if (!covered(y, x) && !covered(y - 1, x)) dots.push({ x: x * step, y: y * step - gap / 2 + r + gap / 2, r });
  // A place nobody took gets a dot of its own.
  rows.forEach((row, y) => row.forEach((v, x) => v || dots.push({ x: (x + .5) * step, y: y * step + size / 2 + r + gap / 2, r: size / 2 })));
  return { size, step, gap, things, dots, height: rows.length * step + 2 * r - gap / 2 };
}

function bubbles(w, cells, rand) {
  const base = even(w, cells, rand), { size, step, gap, things, height } = base, most = size * .24, least = size * .05, cell = Math.max(5, size / 36);
  // How much room there is around each point of a fine grid. The roomiest point gets the next dot.
  const pts = [], R = size / 2, cols = Math.ceil(w / cell);
  for (let y = least; y <= height - least; y += cell) for (let i = 0; i <= cols; i++) {
    const x = i * cell + (rand() - .5) * cell * .6;
    let room = Math.min(most, y, height - y);
    things.forEach((t, k) => { const cx = cells[k] > 1 ? Math.max(t.x, Math.min(x, t.x + step)) : t.x; room = Math.min(room, Math.hypot(x - cx, y - t.y) - R - gap); });
    if (room > least) pts.push({ x, y, room, luck: 1 - rand() * .22 });
  }
  const dots = [];
  for (let left = pts; left.length && dots.length < 600;) {
    let b = left[0];
    for (const p of left) if (p.room * p.luck > b.room * b.luck) b = p;
    const { x, y, room: r } = b;
    dots.push({ x, y, r });
    left = left.filter(p => (p.room = Math.min(p.room, Math.hypot(p.x - x, p.y - y) - r - gap)) > least);
  }
  return { ...base, dots };
}

export const GRIDS = { even, square, bubbles };
