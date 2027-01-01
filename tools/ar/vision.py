#!/usr/bin/env python3
"""Makes <name>-vision.usdz, the copy of a model the Work gallery shows on Apple Vision Pro, from spatial/models/<name>.usdz.

    pip install usd-core && python3 tools/ar/vision.py bubble-machine bubble-box bus-stop

Vision Pro draws models with RealityKit, which is stricter and brighter than the other viewers. This repairs materials that
are attached without MaterialBindingAPI and mirror-like index of refraction values, and gives see-through parts more colour.
`--plain` only repairs. `--light` writes the soft, even studio light the models are shown in."""
import math, struct, sys, tempfile, zipfile
from pathlib import Path
from pxr import Gf, Sdf, Usd, UsdGeom, UsdShade

MODELS = Path(__file__).resolve().parents[2] / "spatial/models"


def stronger(color, opacity):
    """A tint seen through little of it looks white against white. Deepen the tint, then let more of it show."""
    hi, lo = max(color), min(color)
    tinted = hi - lo > .2
    if not tinted:
        return color, opacity
    return Gf.Vec3f(*[hi * (max(c, .004) / hi) ** 1.7 for c in color]), min(.86, opacity + .3)


def convert(name, out, plain=False):
    with tempfile.TemporaryDirectory() as tmp:
        with zipfile.ZipFile(MODELS / f"{name}.usdz") as z:
            files = z.namelist()
            z.extractall(tmp)
        stage = Usd.Stage.Open(str(Path(tmp) / files[0]))
        bound = fixed = tints = 0
        for prim in stage.TraverseAll():
            if prim.GetRelationship("material:binding").HasAuthoredTargets() and not prim.HasAPI(UsdShade.MaterialBindingAPI):
                UsdShade.MaterialBindingAPI.Apply(prim)
                bound += 1
            shader = UsdShade.Shader(prim)
            if not shader or shader.GetIdAttr().Get() != "UsdPreviewSurface":
                continue
            ior, opacity, color = (shader.GetInput(k) for k in ("ior", "opacity", "diffuseColor"))
            if ior and not 1 <= (ior.Get() or 1.5) <= 3:
                ior.Set(1.5)
                fixed += 1
            if not plain and opacity and color and not color.HasConnectedSource() and 0 < (opacity.Get() or 0) < 1:
                c, o = stronger(color.Get(), opacity.Get())
                color.Set(c); opacity.Set(o)
                tints += 1
        stage.GetRootLayer().Save()
        with Sdf.ZipFileWriter.CreateNew(str(out)) as z:
            for f in files:
                z.AddFile(str(Path(tmp) / f), f)
    print(f"{out.name}: {bound} materials attached, {fixed} mirror values fixed, {tints} see-through colours looked at")


def light(out, w=256, h=128):
    """An even grey room with a soft light overhead, so colours read and little glares. Radiance HDR."""
    rows = bytearray()
    for y in range(h):
        up = math.cos(math.pi * (y + .5) / h)
        v = .62 + .18 * up + 1.5 * math.exp(-((1 - up) / .22) ** 2)
        m, e = math.frexp(v)
        rows += struct.pack("4B", *[int(m * 256)] * 3, e + 128) * w
    out.write_bytes(b"#?RADIANCE\nFORMAT=32-bit_rle_rgbe\n\n-Y %d +X %d\n" % (h, w) + rows)


if __name__ == "__main__":
    flags = {a for a in sys.argv[1:] if a.startswith("--")}
    for name in (a for a in sys.argv[1:] if not a.startswith("--")):
        convert(name, MODELS / f"{name}-{'repaired' if '--plain' in flags else 'vision'}.usdz", "--plain" in flags)
    if "--light" in flags:
        light(MODELS / "studio.hdr")
