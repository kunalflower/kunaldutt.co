// Even, the Work gallery's other grid. Dots of one size in nested rows, like the live footer, half a dot showing at each side.
// A project takes the place of a dot and the six around it, a capsule the place of two such groups side by side, so one gap
// runs through the whole page.
const RING = [[0, 0], [0, -1], [0, 1], [-1, -.5], [-1, .5], [1, -.5], [1, .5]], RISE = Math.sqrt(3) / 2;
const NEXT = [[0, -2], [0, 2], [-1, -1.5], [-1, 1.5], [1, -1.5], [1, 1.5], [-2, -1], [-2, 0], [-2, 1], [2, -1], [2, 0], [2, 1]];

// Each project goes as high up as it can while keeping some dots between neighbours. `spans` is how many places apart a
// thing's two ends are, 0 for a single circle. Places are [row, x], and every other row sits half a place along.
function nest(spans, n, rand) {
  const taken = new Set(), key = (r, x) => `${r},${x}`, spots = [];
  let rows = 0, last = -9; // the row of the last capsule, as two close together look like a repeat
  for (const span of spans) {
    const ends = span ? [0, span] : [0];
    let best = null;
    for (let r = span ? Math.max(1, last + 5) : 1; r < Math.max(rows, last + 5) + 5; r++) for (let x = r % 2 ? 1.5 : 1; x + span + 1 <= n - 1 + 1e-9; x++) {
      const mine = ends.flatMap(s => RING.map(([a, b]) => [r + a, x + s + b]));
      if (span > 2) mine.push([r - 1, x + 1.5], [r + 1, x + 1.5]);
      if (mine.some(([a, b]) => taken.has(key(a, b)))) continue;
      const close = ends.flatMap(s => NEXT.map(([a, b]) => key(r + a, x + s + b))).filter(k => taken.has(k)).length, score = r + close * .1 + rand() * 1.4;
      if (!best || score < best.score) best = { score, r, x, mine };
    }
    best.mine.forEach(([a, b]) => taken.add(key(a, b)));
    if (span) last = best.r;
    spots.push([best.r, best.x + span / 2]);
    rows = Math.max(rows, best.r + 2);
  }
  const free = [];
  for (let r = 0; r < rows; r++) for (let x = r % 2 ? -1.5 : -1; x <= n; x++) if (!taken.has(key(r, x))) free.push([r, x]);
  return { spots, free, rows };
}

/** Takes and gives the same as bubbles() in work-bubbles.js. */
export function even(w, kinds, rand, { meet, grand }, outline) {
  const phone = w <= 640, share = phone ? .13 : .15, dot = 1 - share, big = 2 * (2 * RISE - dot / 2 - share);
  const n = phone ? 6 : Math.max(7, Math.round(w / (grand ? 185 : 128)));
  const pitch = phone ? w / (3 + big + 2 * share) : w / (n - share), left = (w - (n - 1) * pitch) / 2, size = big * pitch;
  const { spots, free, rows } = nest(kinds.map(k => k > 1 ? (meet * big > 2.1 ? 3 : 2) : 0), n, rand);
  const at = ([r, x]) => [left + x * pitch, (r * RISE + dot / 2) * pitch];
  // A picture that isn't a circle fills its place until a corner is one gap from a dot round it, or a little past the circle.
  const fill = line => {
    let k = (big / 2 + .1) / Math.max(...line.map(p => Math.hypot(...p)));
    while (line.some(([x, y]) => NEXT.some(([r, c]) => Math.hypot(x * k - c, y * k - r * RISE) < dot / 2 + share))) k *= .99;
    return k * pitch;
  };
  const things = spots.map((s, i) => {
    const [x, y] = at(s), step = kinds[i] > 1 ? size * meet : 0;
    const line = outline(i, 1, 0), own = step || line.every(p => Math.abs(Math.hypot(...p) - .5) < .001) ? size : fill(line);
    return { x: x - step / 2, y, size: own, step };
  });
  return { things, dots: free.map(s => { const [x, y] = at(s); return { x, y, r: dot * pitch / 2 }; }), height: ((rows - 1) * RISE + dot) * pitch };
}
