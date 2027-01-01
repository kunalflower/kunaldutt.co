#!/usr/bin/env python3
"""Traces the loose pictures in the Work gallery. Run it after adding or changing one: python3 scripts/outlines.py

For each picture that isn't shown in a circle it writes 72 numbers to data/work-outlines.json, how far the picture
reaches from its centre every 5 degrees (clockwise from the right), as a share of the square it sits in. The bubbles keep
clear of that outline and the name travels along it. The soft shadow under a ceramic counts, all but its last
faint edge."""
import json, math, pathlib
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
N, SIDE, SOLID = 72, 360, 20

def trace(path):
    im = Image.open(ROOT / path).convert("RGBA")
    k = SIDE / max(im.size)
    a = im.getchannel("A").resize((round(im.width * k), round(im.height * k)))
    px, ox, oy = a.load(), (SIDE - a.width) / 2, (SIDE - a.height) / 2
    reach = [0.0] * N
    for y in range(a.height):
        for x in range(a.width):
            if px[x, y] < SOLID: continue
            # The pixel's outer corner, so a straight edge is traced at its edge.
            dx, dy = x + ox + .5 - SIDE / 2, y + oy + .5 - SIDE / 2
            dx, dy = dx + math.copysign(.5, dx), dy + math.copysign(.5, dy)
            r, i = math.hypot(dx, dy), round(math.atan2(dy, dx) / math.tau * N) % N
            reach[i] = max(reach[i], r)
    return [round(r / SIDE, 3) for r in reach]

projects = json.loads((ROOT / "data/work-page.json").read_text())["projects"]
files = []
for p in projects:
    if p.get("pieces"): files += p["pieces"]
    elif not p.get("model") and not p.get("shape"): files.append(p.get("gallery") or p["cover"])
(ROOT / "data/work-outlines.json").write_text("{\n" + ",\n".join(f'  "{f}": {json.dumps(trace(f))}' for f in files) + "\n}\n")
print(len(files), "outlines")
