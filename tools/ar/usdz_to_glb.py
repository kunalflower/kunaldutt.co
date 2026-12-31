#!/usr/bin/env python3
"""Makes <name>.glb next to an existing <name>.usdz. python3 tools/ar/usdz_to_glb.py spatial/models/bus-stop.usdz"""
import pathlib, sys
import numpy as np
from pxr import Ar, Usd, UsdGeom, UsdShade
from model3d import merge, write_glb


def surface(material):
    shader = material.ComputeSurfaceSource()[0]
    m = {"color": (0.8, 0.8, 0.8), "alpha": 1, "metallic": 0, "roughness": 0.5}
    for key, name in (("color", "diffuseColor"), ("alpha", "opacity"), ("metallic", "metallic"), ("roughness", "roughness")):
        port = shader.GetInput(name)
        if not port:
            continue
        if port.HasConnectedSource():
            if key == "color":
                texture = UsdShade.Shader(port.GetConnectedSources()[0][0].source.GetPrim())
                asset = Ar.GetResolver().OpenAsset(Ar.ResolvedPath(texture.GetInput("file").Get().resolvedPath))
                m.update(tex=bytes(asset.GetBuffer()), color=(1, 1, 1))
        elif port.Get() is not None:
            m[key] = port.Get()
    return m


def convert(path):
    path = pathlib.Path(path)
    stage = Usd.Stage.Open(str(path))
    scale, z_up = UsdGeom.GetStageMetersPerUnit(stage), UsdGeom.GetStageUpAxis(stage) == UsdGeom.Tokens.z
    places, mats, parts = UsdGeom.XformCache(), {}, []
    for prim in stage.Traverse():
        if not prim.IsA(UsdGeom.Mesh):
            continue
        mesh = UsdGeom.Mesh(prim)
        world = np.array(places.GetLocalToWorldTransform(prim))
        v = np.array(mesh.GetPointsAttr().Get(), float) @ world[:3, :3] + world[3, :3]
        n = np.array(mesh.GetNormalsAttr().Get(), float) @ np.linalg.inv(world[:3, :3]).T
        n /= np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-12)
        assert set(mesh.GetFaceVertexCountsAttr().Get()) == {3} and len(n) == len(v), "expects triangles with a normal per point"
        if z_up:
            v, n = v[:, [0, 2, 1]] * [1, 1, -1], n[:, [0, 2, 1]] * [1, 1, -1]
        material = UsdShade.MaterialBindingAPI(prim).ComputeBoundMaterial()[0]
        name = material.GetPrim().GetName()
        mats.setdefault(name, surface(material))
        uv = None
        if mats[name].get("tex"):
            uv = np.array(UsdGeom.PrimvarsAPI(prim).GetPrimvar("uv").Get(), float) * [1, -1] + [0, 1]
        mats[name]["double"] = mats[name].get("double") or bool(mesh.GetDoubleSidedAttr().Get())
        parts.append({"name": prim.GetName() if mats[name]["alpha"] < 1 else name, "v": v * scale, "n": n, "uv": uv, "mat": name,
                      "f": np.array(mesh.GetFaceVertexIndicesAttr().Get()).reshape(-1, 3)})
    out = path.with_suffix(".glb")
    write_glb(out, merge(parts), mats)
    print(out.name, sum(len(p["f"]) for p in parts), "triangles", out.stat().st_size // 1024, "KB")


for p in sys.argv[1:]:
    convert(p)
