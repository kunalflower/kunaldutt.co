"""Shared mesh helpers: smooth normals with hard creases, a GLB writer and a USDZ writer.

A part is a dict: name, v (n,3 metres, Y up), n (n,3), f (m,3), uv (n,2) or None, mat (material name),
and optionally group (the moving group it rides on).
A rig is {group: {on: parent group or None, pivot (metres), axis (unit), turns (whole, per loop)}}, parents first.
A material is a dict: color (linear RGB), alpha, metallic, roughness, and optionally tex (PNG or JPEG bytes).
"""
import json, struct
import numpy as np


def srgb_to_linear(c):
    c = np.asarray(c, float)
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)


def crease_normals(v, f, degrees=32):
    """Splits vertices where faces meet at more than `degrees`, so round parts look round and edges stay crisp."""
    e = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]])
    length = np.linalg.norm(e, axis=1)
    f, e, length = f[length > 0], e[length > 0], length[length > 0]
    unit = e / length[:, None]
    corners = f.ravel()
    face_of = np.repeat(np.arange(len(f)), 3)
    order = np.argsort(corners, kind="stable")
    starts = np.flatnonzero(np.r_[True, np.diff(corners[order]) > 0])
    out = np.empty((len(corners), 3))
    limit = np.cos(np.radians(degrees))
    for group in np.split(order, starts[1:]):
        faces = face_of[group]
        near = (unit[faces] @ unit[faces].T) >= limit
        total = near @ e[faces]
        size = np.linalg.norm(total, axis=1, keepdims=True)
        out[group] = np.where(size > 0, total / np.where(size > 0, size, 1), unit[faces])
    rows = np.c_[corners, np.round(out * 500)].astype(np.int64)
    _, first, inverse = np.unique(rows, axis=0, return_index=True, return_inverse=True)
    return v[corners[first]], out[first], inverse.reshape(-1, 3)


def polygon_mesh(shape):
    """A flat shapely shape as (points in 2D, triangles facing the viewer). Holes stay open."""
    import trimesh
    flat, faces = [], []
    for piece in getattr(shape, "geoms", [shape]):
        v, f = trimesh.creation.triangulate_polygon(piece, engine="earcut")
        faces.append(f + sum(map(len, flat)))
        flat.append(v)
    flat, faces = np.vstack(flat), np.vstack(faces)
    a, b, c = (flat[faces[:, i]] for i in range(3))
    away = (b - a)[:, 0] * (c - a)[:, 1] < (b - a)[:, 1] * (c - a)[:, 0]
    faces[away] = faces[away][:, ::-1]
    return flat, faces


def merge(parts):
    """Joins parts that share a material, so the browser makes few draw calls."""
    groups = {}
    for p in parts:
        groups.setdefault((p["name"], p["mat"], p.get("uv") is None, p.get("group")), []).append(p)
    out = []
    for (name, mat, plain, group), ps in groups.items():
        offsets = np.cumsum([0] + [len(p["v"]) for p in ps[:-1]])
        out.append({"name": name, "mat": mat, "group": group, "v": np.vstack([p["v"] for p in ps]), "n": np.vstack([p["n"] for p in ps]),
                    "f": np.vstack([p["f"] + o for p, o in zip(ps, offsets)]),
                    "uv": None if plain else np.vstack([p["uv"] for p in ps])})
    return out


def write_glb(path, parts, mats, rig=None, seconds=0):
    """Plain glTF 2.0 with no extensions, so Android's Scene Viewer and every web viewer can open it."""
    blob, views, accessors, images, textures = bytearray(), [], [], [], []

    def view(data, target=None):
        while len(blob) % 4:
            blob.append(0)
        views.append({"buffer": 0, "byteOffset": len(blob), "byteLength": len(data), **({"target": target} if target else {})})
        blob.extend(data)
        return len(views) - 1

    def accessor(a, kind, component, target, bounds=False):
        accessors.append({"bufferView": view(a.tobytes(), target), "componentType": component, "count": a.size if kind == "SCALAR" else len(a), "type": kind,
                          **({"min": a.min(0).tolist(), "max": a.max(0).tolist()} if bounds else {})})
        return len(accessors) - 1

    names, materials = list(mats), []
    for name in names:
        m = mats[name]
        pbr = {"baseColorFactor": [*map(float, m["color"]), float(m["alpha"])], "metallicFactor": float(m["metallic"]), "roughnessFactor": float(m["roughness"])}
        if m.get("tex"):
            images.append({"bufferView": view(m["tex"]), "mimeType": "image/png" if m["tex"][:4] == b"\x89PNG" else "image/jpeg"})
            textures.append({"source": len(images) - 1})
            pbr["baseColorTexture"] = {"index": len(textures) - 1}
        materials.append({"name": name, "pbrMetallicRoughness": pbr, **({"alphaMode": "BLEND"} if m["alpha"] < 1 else {}), **({"doubleSided": True} if m.get("double") else {})})
    meshes = []
    for p in parts:
        attributes = {"POSITION": accessor(p["v"].astype("<f4"), "VEC3", 5126, 34962, True), "NORMAL": accessor(p["n"].astype("<f4"), "VEC3", 5126, 34962)}
        if p.get("uv") is not None:
            attributes["TEXCOORD_0"] = accessor(p["uv"].astype("<f4"), "VEC2", 5126, 34962)
        short = len(p["v"]) < 65535
        index = accessor(p["f"].ravel().astype("<u2" if short else "<u4"), "SCALAR", 5123 if short else 5125, 34963)
        meshes.append({"name": p["name"], "primitives": [{"attributes": attributes, "indices": index, "material": names.index(p["mat"])}]})
    rig = rig or {}
    nodes = [{"name": m["name"], "mesh": i} for i, m in enumerate(meshes)]
    at = {g: len(nodes) + i for i, g in enumerate(rig)}
    here = lambda g: rig[g]["pivot"] if g else np.zeros(3)
    for p, node in zip(parts, nodes):
        if p.get("group"):
            node["translation"] = (-here(p["group"])).tolist()
    samplers, channels = [], []
    for g, r in rig.items():
        nodes.append({"name": g, "translation": (here(g) - here(r["on"])).tolist(),
                      "children": [i for i, p in enumerate(parts) if p.get("group") == g] + [at[k] for k in rig if rig[k]["on"] == g]})
        steps = np.arange(r["turns"] * 4 + 1)  # quarter turns, so each step has one shortest way round
        half = steps * np.pi / 4
        times = accessor((steps / steps[-1] * seconds).astype("<f4")[:, None], "SCALAR", 5126, None, True)
        spins = accessor(np.c_[np.sin(half)[:, None] * r["axis"], np.cos(half)].astype("<f4"), "VEC4", 5126, None)
        samplers.append({"input": times, "output": spins, "interpolation": "LINEAR"})
        channels.append({"sampler": len(samplers) - 1, "target": {"node": at[g], "path": "rotation"}})
    ridden = {c for n in nodes for c in n.get("children", [])}
    while len(blob) % 4:
        blob.append(0)
    doc = {"asset": {"version": "2.0", "generator": "kunaldutt.co tools/ar"}, "scene": 0, "scenes": [{"nodes": [i for i in range(len(nodes)) if i not in ridden]}],
           "nodes": nodes, "meshes": meshes, "materials": materials,
           "accessors": accessors, "bufferViews": views, "buffers": [{"byteLength": len(blob)}]}
    if channels:
        doc["animations"] = [{"name": "Run", "samplers": samplers, "channels": channels}]
    if images:
        doc.update(images=images, textures=textures)
    text = json.dumps(doc, separators=(",", ":")).encode()
    text += b" " * (-len(text) % 4)
    with open(path, "wb") as out:
        out.write(struct.pack("<4sII", b"glTF", 2, 28 + len(text) + len(blob)))
        out.write(struct.pack("<I4s", len(text), b"JSON") + text)
        out.write(struct.pack("<I4s", len(blob), b"BIN\0") + blob)


def write_usdz(path, parts, mats, title, rig=None, seconds=0):
    """Metres and Y up, the units AR Quick Look and Safari's <model> expect."""
    import os, re, tempfile
    from pxr import Gf, Sdf, Usd, UsdGeom, UsdShade, UsdUtils, Vt
    tokens = Sdf.ValueTypeNames
    safe = lambda s: re.sub(r"\W+", "_", s).strip("_") or "part"
    with tempfile.TemporaryDirectory() as tmp:
        layer = os.path.join(tmp, "model.usdc")
        stage = Usd.Stage.CreateNew(layer)
        UsdGeom.SetStageUpAxis(stage, UsdGeom.Tokens.y)
        UsdGeom.SetStageMetersPerUnit(stage, 1)
        root = UsdGeom.Xform.Define(stage, "/" + safe(title))
        stage.SetDefaultPrim(root.GetPrim())
        Usd.ModelAPI(root).SetKind("component")
        made = {}
        for i, (name, m) in enumerate(mats.items()):
            base = f"{root.GetPath()}/Materials/{safe(name)}_{i}"
            material, shader = UsdShade.Material.Define(stage, base), UsdShade.Shader.Define(stage, base + "/Surface")
            shader.CreateIdAttr("UsdPreviewSurface")
            for key, kind, value in (("diffuseColor", Sdf.ValueTypeNames.Color3f, Gf.Vec3f(*map(float, m["color"]))), ("opacity", Sdf.ValueTypeNames.Float, float(m["alpha"])),
                                     ("metallic", Sdf.ValueTypeNames.Float, float(m["metallic"])), ("roughness", Sdf.ValueTypeNames.Float, float(m["roughness"]))):
                shader.CreateInput(key, kind).Set(value)
            if m.get("tex"):
                picture = f"{safe(name)}.{'png' if m['tex'][:4] == bytes([137]) + b'PNG' else 'jpg'}"
                with open(os.path.join(tmp, picture), "wb") as f:
                    f.write(m["tex"])
                st, image = UsdShade.Shader.Define(stage, base + "/UV"), UsdShade.Shader.Define(stage, base + "/Picture")
                st.CreateIdAttr("UsdPrimvarReader_float2")
                st.CreateInput("varname", tokens.String).Set("st")
                image.CreateIdAttr("UsdUVTexture")
                image.CreateInput("file", tokens.Asset).Set("./" + picture)
                image.CreateInput("sourceColorSpace", tokens.Token).Set("sRGB")
                for wrap in ("wrapS", "wrapT"):
                    image.CreateInput(wrap, tokens.Token).Set("repeat")
                image.CreateInput("st", tokens.Float2).ConnectToSource(st.CreateOutput("result", tokens.Float2))
                shader.GetInput("diffuseColor").ConnectToSource(image.CreateOutput("rgb", tokens.Float3))
            material.CreateSurfaceOutput().ConnectToSource(shader.ConnectableAPI(), "surface")
            made[name] = material
        rig, where = rig or {}, {None: f"{root.GetPath()}/Geometry"}
        UsdGeom.Xform.Define(stage, where[None])
        here = lambda g: rig[g]["pivot"] if g else np.zeros(3)
        if rig:
            stage.SetTimeCodesPerSecond(24)
            stage.SetFramesPerSecond(24)
            stage.SetStartTimeCode(0)
            stage.SetEndTimeCode(seconds * 24)
        for g, r in rig.items():
            where[g] = f"{where[r['on']]}/{g}"
            xform = UsdGeom.Xform.Define(stage, where[g])
            xform.AddTranslateOp().Set(Gf.Vec3d(*map(float, here(g) - here(r["on"]))))
            spin = xform.AddRotateXYZOp()
            for frame in range(0, seconds * 24 + 1, 4):  # small steps, so no player can take a short cut
                spin.Set(Gf.Vec3f(*map(float, r["axis"] * 360 * r["turns"] * frame / (seconds * 24))), frame)
        for i, p in enumerate(parts):
            mesh = UsdGeom.Mesh.Define(stage, f"{where[p.get('group')]}/{safe(p['name'])}_{i}")
            v = (p["v"] - here(p.get("group"))).astype(np.float32)
            mesh.CreatePointsAttr(Vt.Vec3fArray.FromNumpy(v))
            mesh.CreateNormalsAttr(Vt.Vec3fArray.FromNumpy(p["n"].astype(np.float32)))
            mesh.SetNormalsInterpolation(UsdGeom.Tokens.vertex)
            mesh.CreateFaceVertexCountsAttr(Vt.IntArray.FromNumpy(np.full(len(p["f"]), 3, np.int32)))
            mesh.CreateFaceVertexIndicesAttr(Vt.IntArray.FromNumpy(p["f"].ravel().astype(np.int32)))
            mesh.CreateSubdivisionSchemeAttr("none")
            mesh.CreateDoubleSidedAttr(bool(mats[p["mat"]].get("double")))
            mesh.CreateExtentAttr([Gf.Vec3f(*map(float, v.min(0))), Gf.Vec3f(*map(float, v.max(0)))])
            if p.get("uv") is not None:  # USD measures pictures from the bottom, glTF from the top
                UsdGeom.PrimvarsAPI(mesh).CreatePrimvar("st", tokens.TexCoord2fArray, UsdGeom.Tokens.vertex).Set(
                    Vt.Vec2fArray.FromNumpy((p["uv"] * [1, -1] + [0, 1]).astype(np.float32)))
            UsdShade.MaterialBindingAPI.Apply(mesh.GetPrim()).Bind(made[p["mat"]])
        stage.Save()
        UsdUtils.CreateNewUsdzPackage(Sdf.AssetPath(layer), str(path))
