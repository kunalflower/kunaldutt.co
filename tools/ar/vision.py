#!/usr/bin/env python3
"""Makes <name>-vision.usdz, the copy of a model the Work gallery shows on Apple Vision Pro, from spatial/models/<name>.usdz.

    pip install usd-core pillow numpy && python3 tools/ar/vision.py bubble-machine bubble-box

Vision Pro draws models with RealityKit, which is stricter and brighter than the other viewers. This repairs materials that
are attached without MaterialBindingAPI and mirror-like index of refraction values, and gives see-through parts more colour.
Kunal saw the bus stop in colour there and the
bubble models without, and the bus stop is the one whose colours come from pictures. So `paint` puts every plain colour
into a small picture of swatches, and points each part at its own swatch. `--solid` and `--glow` are for the test page.
`--plain` only repairs, and is how bus-stop-vision.usdz was made, because that one already looked right."""
import math, sys, tempfile, zipfile
from pathlib import Path
import numpy as np
from PIL import Image
from pxr import Gf, Sdf, Usd, UsdGeom, UsdShade, Vt

MODELS = Path(__file__).resolve().parents[2] / "spatial/models"


def stronger(color, opacity):
    """A tint seen through little of it looks white against white. Deepen the tint, then let more of it show."""
    hi, lo = max(color), min(color)
    tinted = hi - lo > .2
    if not tinted:
        return color, opacity
    ratio = max(lo, .004) / hi
    if color[2] == hi:  # blues, which the headset greys the most
        power = max(1, min(2.6, math.log(.05) / math.log(ratio)))
    else:  # pale pinks need more than strong ones
        power = max(1.7, math.log(.35) / math.log(ratio))
    return Gf.Vec3f(*[hi * (max(c, .004) / hi) ** power for c in color]), min(.86, max(.66, opacity + .3))


def pieces(stage):
    """Vision Pro draws see-through parts in order of their centres. Panels saved as one part that wraps the whole box
    share a centre, so the far ones can land on top of the near ones. This gives every panel a part of its own."""
    made = 0
    for prim in [p for p in stage.TraverseAll() if p.IsA(UsdGeom.Mesh)]:
        material = UsdShade.MaterialBindingAPI(prim).ComputeBoundMaterial()[0]
        opacity = material and material.ComputeSurfaceSource()[0].GetInput("opacity")
        if not opacity or (opacity.Get() or 1) >= 1:
            continue
        mesh = UsdGeom.Mesh(prim)
        points = np.array(mesh.GetPointsAttr().Get())
        faces = np.array(mesh.GetFaceVertexIndicesAttr().Get()).reshape(-1, 3)
        _, weld = np.unique(np.round(points, 6), axis=0, return_inverse=True)
        weld = weld.ravel()
        parent = list(range(weld.max() + 1))

        def root(i):
            while parent[i] != i:
                parent[i] = parent[parent[i]]
                i = parent[i]
            return i
        for a, b, c in weld[faces]:
            parent[root(a)] = root(b)
            parent[root(b)] = root(c)
        owner = np.array([root(i) for i in weld[faces[:, 0]]])
        groups = np.unique(owner)
        if len(groups) < 2:
            continue
        layer, path = stage.GetRootLayer(), prim.GetPath()
        whole = {}
        for a in prim.GetAttributes():
            v = a.Get()
            if v is not None and hasattr(v, "__len__") and not isinstance(v, str) and len(v) == len(points):
                whole[a.GetName()] = (type(v), np.array(v))
        for n, g in enumerate(groups):
            to = path if n == len(groups) - 1 else path.ReplaceName(f"{prim.GetName()}_piece_{n}")
            if to != path:
                Sdf.CopySpec(layer, path, layer, to)
            part, mine = UsdGeom.Mesh(stage.GetPrimAtPath(to)), faces[owner == g]
            used, index = np.unique(mine, return_inverse=True)
            for name, (kind, value) in whole.items():
                part.GetPrim().GetAttribute(name).Set(kind.FromNumpy(value[used]))
            part.GetFaceVertexIndicesAttr().Set(Vt.IntArray.FromNumpy(index.reshape(-1).astype(np.int32)))
            part.GetFaceVertexCountsAttr().Set(Vt.IntArray(len(mine), 3))
            part.GetExtentAttr().Set(UsdGeom.PointBased.ComputeExtent(part.GetPointsAttr().Get()))
            made += 1
    return made


SOFTEN = {"bubble-box": .45}  # roughness of see-through panels, so a glare doesn't hide the wand
TURN = {"bubble-box": 45}  # degrees, so the headset meets the side with the wand, as in the photo


def turn(stage, degrees):
    """Turns the model, and stands it up: Safari on Vision Pro ignores upAxis, so a Z-up model lies on its back."""
    spin = np.array(Gf.Matrix3d(Gf.Rotation(Gf.Vec3d(0, 1, 0), degrees)))
    if UsdGeom.GetStageUpAxis(stage) == UsdGeom.Tokens.z:
        spin = np.array([[1, 0, 0], [0, 0, -1], [0, 1, 0]]) @ spin
        UsdGeom.SetStageUpAxis(stage, UsdGeom.Tokens.y)
    for prim in stage.TraverseAll():
        if prim.IsA(UsdGeom.Xformable):
            assert not UsdGeom.Xformable(prim).GetOrderedXformOps(), "only for models without moved parts"
        if prim.IsA(UsdGeom.Mesh):
            mesh = UsdGeom.Mesh(prim)
            for a in (mesh.GetPointsAttr(), mesh.GetNormalsAttr()):
                a.Set(Vt.Vec3fArray.FromNumpy((np.array(a.Get()) @ spin).astype(np.float32)))
            mesh.GetExtentAttr().Set(UsdGeom.PointBased.ComputeExtent(mesh.GetPointsAttr().Get()))


def srgb(c):
    return round(255 * (12.92 * c if c <= .0031308 else 1.055 * c ** (1 / 2.4) - .055))


def paint(stage, tmp, glow=False, solid=False):
    """Moves plain colours into swatches.png, so the materials are built the way the bus stop's are."""
    plain = []
    for prim in stage.TraverseAll():
        shader = UsdShade.Shader(prim)
        if shader and shader.GetIdAttr().Get() == "UsdPreviewSurface":
            color = shader.GetInput("diffuseColor")
            for extra in ("clearcoat", "clearcoatRoughness"):
                if shader.GetInput(extra):
                    prim.RemoveProperty(f"inputs:{extra}")
            if color and not color.HasConnectedSource():
                plain.append((prim.GetParent(), shader, color))
    side = 1
    while side * side < len(plain):
        side *= 2
    picture = Image.new("RGB", (side * 8, side * 8), "white")
    spots = {}
    for i, (material, shader, color) in enumerate(plain):
        x, y = i % side, i // side
        picture.paste(tuple(srgb(c) for c in color.Get()), (x * 8, y * 8, x * 8 + 8, y * 8 + 8))
        spots[material.GetPath()] = Gf.Vec2f((x + .5) / side, 1 - (y + .5) / side)
        path = material.GetPath()
        uv = UsdShade.Shader.Define(stage, path.AppendChild("SwatchUV"))
        uv.CreateIdAttr("UsdPrimvarReader_float2")
        uv.CreateInput("varname", Sdf.ValueTypeNames.String).Set("st")
        tex = UsdShade.Shader.Define(stage, path.AppendChild("Swatch"))
        tex.CreateIdAttr("UsdUVTexture")
        tex.CreateInput("file", Sdf.ValueTypeNames.Asset).Set("./swatches.png")
        tex.CreateInput("sourceColorSpace", Sdf.ValueTypeNames.Token).Set("sRGB")
        tex.CreateInput("st", Sdf.ValueTypeNames.Float2).ConnectToSource(uv.CreateOutput("result", Sdf.ValueTypeNames.Float2))
        rgb = tex.CreateOutput("rgb", Sdf.ValueTypeNames.Float3)
        color.GetAttr().Clear()
        color.ConnectToSource(rgb)
        if glow:
            shader.CreateInput("emissiveColor", Sdf.ValueTypeNames.Color3f).ConnectToSource(rgb)
        if solid and shader.GetInput("opacity"):
            shader.GetInput("opacity").Set(1.0)
    picture.save(Path(tmp) / "swatches.png")
    for prim in stage.TraverseAll():
        if prim.IsA(UsdGeom.Mesh):
            spot = spots.get(UsdShade.MaterialBindingAPI(prim).ComputeBoundMaterial()[0].GetPath())
            if spot is not None:
                st = UsdGeom.PrimvarsAPI(prim).CreatePrimvar("st", Sdf.ValueTypeNames.TexCoord2fArray, UsdGeom.Tokens.vertex)
                st.Set(Vt.Vec2fArray(len(UsdGeom.Mesh(prim).GetPointsAttr().Get()), spot))
    return len(plain)


def gather(stage):
    """Joins solid parts that differ only in colour. They share the picture of swatches, so one part can hold them all, and
    the headset has one surface and one copy of the picture to keep instead of fifty."""
    groups = {}
    for prim in stage.TraverseAll():
        if not prim.IsA(UsdGeom.Mesh) or UsdGeom.Xformable(prim).GetOrderedXformOps():
            continue
        material = UsdShade.MaterialBindingAPI(prim).ComputeBoundMaterial()[0]
        shader = material.ComputeSurfaceSource()[0]
        get = lambda k: round(v, 3) if (i := shader.GetInput(k)) and isinstance(v := i.Get(), float) else None
        if not stage.GetPrimAtPath(material.GetPath().AppendChild("Swatch")) or (get("opacity") or 1) < 1 or shader.GetInput("emissiveColor"):
            continue
        key = prim.GetParent().GetPath(), get("roughness"), get("metallic"), UsdGeom.Mesh(prim).GetDoubleSidedAttr().Get()
        groups.setdefault(key, []).append((prim, material.GetPath()))
    gone = 0
    for parts in groups.values():
        meshes = [UsdGeom.Mesh(p) for p, _ in parts]
        get = lambda f: [np.array(f(m).Get()) for m in meshes]
        points, normals = get(UsdGeom.Mesh.GetPointsAttr), get(UsdGeom.Mesh.GetNormalsAttr)
        uv, faces = get(lambda m: m.GetPrim().GetAttribute("primvars:st")), get(UsdGeom.Mesh.GetFaceVertexIndicesAttr)
        starts = np.cumsum([0] + [len(p) for p in points[:-1]])
        keep = meshes[0]
        keep.GetPointsAttr().Set(Vt.Vec3fArray.FromNumpy(np.vstack(points)))
        keep.GetNormalsAttr().Set(Vt.Vec3fArray.FromNumpy(np.vstack(normals)))
        keep.GetPrim().GetAttribute("primvars:st").Set(Vt.Vec2fArray.FromNumpy(np.vstack(uv)))
        faces = np.concatenate([f + s for f, s in zip(faces, starts)]).astype(np.int32)
        keep.GetFaceVertexIndicesAttr().Set(Vt.IntArray.FromNumpy(faces))
        keep.GetFaceVertexCountsAttr().Set(Vt.IntArray(len(faces) // 3, 3))
        keep.GetExtentAttr().Set(UsdGeom.PointBased.ComputeExtent(keep.GetPointsAttr().Get()))
        for prim, _ in parts[1:]:
            stage.RemovePrim(prim.GetPath())
            gone += 1
    used = {UsdShade.MaterialBindingAPI(p).ComputeBoundMaterial()[0].GetPath() for p in stage.TraverseAll() if p.IsA(UsdGeom.Mesh)}
    for path in [p.GetPath() for p in stage.TraverseAll() if p.IsA(UsdShade.Material)]:
        if path not in used:
            stage.RemovePrim(path)
    return gone


def convert(name, out, plain=False, **look):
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
                if name in SOFTEN:
                    shader.CreateInput("roughness", Sdf.ValueTypeNames.Float).Set(SOFTEN[name])
                c, o = stronger(color.Get(), opacity.Get())
                if o != opacity.Get():  # a little light of its own keeps the tint when the room washes it out
                    shader.CreateInput("emissiveColor", Sdf.ValueTypeNames.Color3f).Set(Gf.Vec3f(*[x * .3 for x in c]))
                color.Set(c); opacity.Set(o)
                tints += 1
        if not plain:
            print(f"{pieces(stage)} see-through pieces set apart")
            if name in TURN or UsdGeom.GetStageUpAxis(stage) == UsdGeom.Tokens.z:
                turn(stage, TURN.get(name, 0))
        if not plain and (n := paint(stage, tmp, **look)):
            files.append("swatches.png")
            print(f"{n} colours painted into a picture")
            print(f"{gather(stage)} solid parts joined to others")
        stage.GetRootLayer().Export(str(Path(tmp) / files[0]) + ".new.usdc")  # a fresh file, without what was removed
        (Path(tmp) / (files[0] + ".new.usdc")).replace(Path(tmp) / files[0])
        with Sdf.ZipFileWriter.CreateNew(str(out)) as z:
            for f in files:
                z.AddFile(str(Path(tmp) / f), f)
    print(f"{out.name}: {bound} materials attached, {fixed} mirror values fixed, {tints} see-through colours looked at")


if __name__ == "__main__":
    flags = {a for a in sys.argv[1:] if a.startswith("--")}
    for name in (a for a in sys.argv[1:] if not a.startswith("--")):
        look = {k: True for k in ("solid", "glow") if f"--{k}" in flags}
        kind = "-".join(look) or ("repaired" if "--plain" in flags else "vision")
        convert(name, MODELS / f"{name}-{kind}.usdz", "--plain" in flags, **look)
