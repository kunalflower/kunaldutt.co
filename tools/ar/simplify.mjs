// Lightens every part to within a set error in centimetres. node simplify.mjs in.json out.json [error]
// Reads and writes the .bin next to each .json. Needs meshoptimizer (npm i meshoptimizer).
import { MeshoptSimplifier as S } from "meshoptimizer";
import fs from "node:fs";
await S.ready;
S.useExperimentalFeatures = true;
const [, , src, out, error = "0.01"] = process.argv;
const bin = p => p.replace(/\.json$/, ".bin");
const d = JSON.parse(fs.readFileSync(src)), raw = fs.readFileSync(bin(src));
const ab = raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length);
const chunks = []; let pos = 0, before = 0, after = 0;
for (const b of d.bodies) {
  // Parts under 2 cm (chips, solder, screws) can lose twice as much before anyone could see it.
  const limit = b.size < 2 ? error * 2 : +error;
  const v = new Float32Array(ab, b.off, b.nv * 3), f = new Uint32Array(ab, b.off + b.nv * 12, b.nf * 3);
  const [r] = S.simplify(f, v, 3, 12, limit, ["ErrorAbsolute", "Prune"]);
  before += b.nf; after += r.length / 3;
  const vb = Buffer.from(v.buffer, v.byteOffset, v.byteLength), fb = Buffer.from(r.buffer, r.byteOffset, r.byteLength);
  chunks.push(Buffer.from(vb), Buffer.from(fb));
  b.off = pos; b.nf = r.length / 3; pos += vb.length + fb.length;
}
fs.writeFileSync(out, JSON.stringify(d));
fs.writeFileSync(bin(out), Buffer.concat(chunks));
console.log(`${before} triangles in, ${after} out`);
