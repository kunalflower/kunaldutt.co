#!/usr/bin/env python3
"""Fusion export to the USDZ and GLB in spatial/models/, using tools/ar/models/<name>.json. make.py runs this. See README.md.

python3 tools/ar/build.py path/to/export.json bubble-machine
"""
import json, pathlib, re, subprocess, sys, tempfile
import numpy as np
from model3d import crease_normals, merge, polygon_mesh, srgb_to_linear, write_glb, write_usdz

HERE = pathlib.Path(__file__).resolve().parent
OUT = HERE.parent.parent / "spatial" / "models"


def weld(v, n, f):
    """Joins points that share a place and a direction. Points on a crease keep one copy for each side."""
    key = np.c_[np.round(v / 1e-4), np.round(n * 200)].astype(np.int64)
    _, first, inverse = np.unique(key, axis=0, return_index=True, return_inverse=True)
    f = inverse.ravel()[f]
    return v[first], n[first], f[(f[:, 0] != f[:, 1]) & (f[:, 1] != f[:, 2]) & (f[:, 0] != f[:, 2])]


def engraving(plan):
    """A laser file (SVG in mm, drawn as seen from outside the bottom face) as a flat layer, in Fusion's centimetres."""
    from shapely.affinity import rotate
    from shapely.geometry import Polygon
    text = (HERE.parent.parent / plan["svg"]).read_text()
    shape = Polygon()
    for loop in re.search(r'<path d="([^"]+)"', text).group(1).split("Z"):
        points = np.array(re.findall(r"(-?[\d.]+),(-?[\d.]+)", loop), float)
        if len(points) > 2:
            shape = shape.symmetric_difference(Polygon(points).buffer(0))  # letters with their holes left open
    shape = rotate(shape, plan.get("rotate", 0), origin=(0, 0)).simplify(0.01)
    flat, faces = polygon_mesh(shape)
    # From below, right is +X and up is -Y, so the drawing's x and y are already Fusion's. It faces down.
    v, faces = np.c_[flat / 10, np.full(len(flat), plan["z"])], faces[:, ::-1]
    return v, faces


def material(props):
    rgb = lambda key: srgb_to_linear(np.array(props[key][:3]) / 255)
    if "transparent_color" in props:
        c = props["transparent_color"][:3]
        clear = min(c) > 230
        return {"color": rgb("transparent_color"), "alpha": 0.22 if clear else 0.42, "metallic": 0, "roughness": 0.08}
    if "metal_f0" in props:
        return {"color": rgb("metal_f0"), "alpha": 1, "metallic": 1, "roughness": 0.32}
    return {"color": rgb("opaque_albedo"), "alpha": 1, "metallic": 0, "roughness": 0.55}


def main(src, name):
    plan = json.loads((HERE / "models" / f"{name}.json").read_text())
    title, turn, moving = plan["title"], plan.get("turn", 0), plan.get("moving", {})
    same = {old: new for new, olds in plan.get("same", {}).items() for old in olds}
    src = pathlib.Path(src)
    d, raw = json.loads(src.read_text()), np.memmap(src.with_suffix(".bin"), np.uint8, "r")
    with tempfile.TemporaryDirectory() as tmp:
        tmp = pathlib.Path(tmp)
        pos = 0
        with open(tmp / "a.bin", "wb") as f:
            for b in d["bodies"]:
                o, n = b["off"], b["nv"]
                v = np.frombuffer(raw[o:o + 12 * n].tobytes(), "<f4").reshape(-1, 3)
                way = np.frombuffer(raw[o + 12 * n:o + 24 * n].tobytes(), "<f4").reshape(-1, 3)
                o += 24 * n
                v, way, t = weld(v, way, np.frombuffer(raw[o:o + 4 * b["ni"]].tobytes(), "<u4").reshape(-1, 3))
                v, way, t = v.astype("<f4"), way.astype("<f4"), t.astype("<u4")
                f.write(v.tobytes() + way.tobytes() + t.tobytes())
                b.update(off=pos, nv=len(v), nf=len(t))
                pos += v.nbytes * 2 + t.nbytes
        (tmp / "a.json").write_text(json.dumps(d))
        subprocess.run(["node", str(HERE / "simplify.mjs"), str(tmp / "a.json"), str(tmp / "b.json"), *map(str, plan.get("detail", []))], check=True)
        d, raw = json.loads((tmp / "b.json").read_text()), (tmp / "b.bin").read_bytes()
    mats, parts = {}, []
    c, s = np.cos(np.radians(float(turn))), np.sin(np.radians(float(turn)))
    spin = np.array([[c, 0, -s], [0, 1, 0], [s, 0, c]])
    turned = np.array([[1, 0, 0], [0, 0, -1], [0, 1, 0]]) @ spin  # Fusion is Z up
    for b in d["bodies"]:
        b["app"] = plan.get("parts", {}).get(b["name"]) or same.get(b["app"], b["app"])
        v = np.frombuffer(raw, "<f4", b["nv"] * 3, b["off"]).reshape(-1, 3).astype(float)
        n = np.frombuffer(raw, "<f4", b["nv"] * 3, b["off"] + b["nv"] * 12).reshape(-1, 3).astype(float)
        f = np.frombuffer(raw, "<u4", b["nf"] * 3, b["off"] + b["nv"] * 24).reshape(-1, 3)
        if not len(f):
            continue
        v = v @ turned * 0.01  # and centimetres
        mats.setdefault(b["app"], material(d["apps"][b["app"]]))
        used, f = np.unique(f, return_inverse=True)
        v, n, f = v[used], n[used] @ turned, f.reshape(-1, 3)
        # Clear parts stay separate, so the browser can sort them back to front.
        parts.append({"name": b["name"] if mats[b["app"]]["alpha"] < 1 else b["app"], "v": v, "n": n, "f": f, "mat": b["app"],
                      "group": next((g for g in reversed(moving) if any(re.search(p, b["path"]) for p in moving[g]["parts"])), None)})
    if "engraving" in plan:
        e = plan["engraving"]
        v, f = engraving(e)
        v, n, f = crease_normals(v @ turned * 0.01, f)
        mats["Engraving"] = {"color": srgb_to_linear(np.array(e["color"]) / 255), "alpha": 1, "metallic": 0, "roughness": 0.9, "double": True}
        parts.append({"name": "Engraving", "v": v, "n": n, "f": f, "mat": "Engraving", "group": None})
    for name_, look in plan.get("look", {}).items():
        mats[name_].update({k: srgb_to_linear(np.array(x) / 255) if k == "color" else x for k, x in look.items()})
    parts = merge(parts)
    every = np.vstack([p["v"] for p in parts])
    low, high = every.min(0), every.max(0)
    # Stand it on the floor, centred. A model that turns is centred on the design's own middle, or it would wobble.
    shift = np.array([0, low[1], 0]) if moving else np.array([(low[0] + high[0]) / 2, low[1], (low[2] + high[2]) / 2])
    for p in parts:
        p["v"] = p["v"] - shift
    rig = {g: {"on": m.get("on"), "turns": m["turns"], "pivot": np.array(m["pivot"]) @ turned * 0.01 - shift,
               "axis": np.round(np.array(m["axis"]) @ turned, 6)} for g, m in moving.items()}
    seconds = plan.get("seconds", 10)
    write_glb(OUT / f"{name}.glb", parts, mats, rig, seconds)
    write_usdz(OUT / f"{name}.usdz", parts, mats, title, rig, seconds)
    if "speeds" in plan:
        from ar_taps import add_taps
        made = 60 * moving[plan["speeds"]["of"]]["turns"] / seconds  # rpm in the animation as made
        speeds = {word: rpm / made for word, rpm in plan["speeds"]["rpm"].items()}
        add_taps(OUT / f"{name}.usdz", OUT / f"{name}-ar.usdz", speeds, seconds, np.abs(np.r_[low, high][[0, 2, 3, 5]]).max(), high[1] - low[1])
    size = (high - low) * 100
    print(f"{len(parts)} parts, {sum(len(p['f']) for p in parts)} triangles, {size[0]:.1f} x {size[1]:.1f} x {size[2]:.1f} cm")


main(*sys.argv[1:3])
