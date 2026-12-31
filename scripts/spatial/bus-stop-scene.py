#!/usr/bin/env python3
"""Builds the walk-in bus stop for Safari on visionOS 27 from spatial/models/bus-stop.usdz.

  pip install usd-core pillow numpy
  python3 scripts/spatial/bus-stop-scene.py

The model is about 25 cm tall, so it is taken as a 1:10 scale model and enlarged ten times.
That puts the seat 42 cm off the ground, which is how a real one sits.
Safari puts the scene's origin at the visitor's feet, in real metres, Y up, looking down -Z.
STAND and TURN place the visitor. Change them here, not in the page, then rebuild.
"""
import pathlib, tempfile
import numpy as np
from PIL import Image
from pxr import Gf, Sdf, Usd, UsdGeom, UsdShade, UsdUtils

ROOT = pathlib.Path(__file__).resolve().parent.parent.parent
SRC = ROOT / "spatial/models/bus-stop.usdz"
OUT = ROOT / "spatial/bus-stop"
SCALE = 10
FLOOR = -1.27           # the foot of the walls in the enlarged model (there is no floor slab, the ground is the floor)
STAND = (1.0, 0.5)      # where the visitor stands, in metres: just under the open front edge, facing in
TURN = 25               # degrees the bus stop turns, so the seat sits beside Safari's window and not behind it
ZENITH, HORIZON, GROUND = (0x8F, 0xB4, 0xDC), (0xF1, 0xE9, 0xF3), (0xB4, 0xA9, 0xC0)  # the last is the project page's lilac

rgb = lambda c: np.array(c, float)
work = pathlib.Path(tempfile.mkdtemp())

def sky():
    """Equirect gradient: ground lilac below the horizon, pale at it, blue overhead."""
    h, w = 512, 1024
    lat = np.linspace(1, -1, h)[:, None]
    up = np.clip(lat, 0, 1) ** .6
    col = np.where(lat >= 0, rgb(HORIZON) * (1 - up) + rgb(ZENITH) * up, rgb(HORIZON))
    img = np.repeat(col[:, None, :], w, 1)
    img += np.random.default_rng(1).uniform(-.5, .5, img.shape)  # dither, or the gradient bands
    Image.fromarray(img.clip(0, 255).astype("uint8")).save(work / "sky.png")

def ground(radius, footprint):
    """Lilac floor that fades into the horizon, with a soft shadow where the bus stop stands."""
    n = 1024
    g = np.linspace(-radius, radius, n)
    x, z = np.meshgrid(g, g)
    t = np.clip(np.hypot(x, z) / radius, 0, 1) ** .7
    col = rgb(GROUND) * (1 - t[..., None]) + rgb(HORIZON) * t[..., None]
    cx, cz, hx, hz, a = footprint
    dx, dz = x - cx, z - cz
    u, v = dx * np.cos(a) - dz * np.sin(a), dx * np.sin(a) + dz * np.cos(a)
    d = np.hypot(np.maximum(abs(u) - hx, 0), np.maximum(abs(v) - hz, 0))
    col *= (1 - .32 * np.exp(-(d / .35) ** 2))[..., None]
    Image.fromarray(col.clip(0, 255).astype("uint8")).save(work / "ground.png")

def unlit(stage, path, png):
    mat = UsdShade.Material.Define(stage, path)
    st = UsdShade.Shader.Define(stage, path + "/st"); st.CreateIdAttr("UsdPrimvarReader_float2")
    st.CreateInput("varname", Sdf.ValueTypeNames.String).Set("st")
    tex = UsdShade.Shader.Define(stage, path + "/tex"); tex.CreateIdAttr("UsdUVTexture")
    tex.CreateInput("file", Sdf.ValueTypeNames.Asset).Set(png)
    tex.CreateInput("sourceColorSpace", Sdf.ValueTypeNames.Token).Set("sRGB")
    tex.CreateInput("st", Sdf.ValueTypeNames.Float2).ConnectToSource(st.CreateOutput("result", Sdf.ValueTypeNames.Float2))
    s = UsdShade.Shader.Define(stage, path + "/surface"); s.CreateIdAttr("UsdPreviewSurface")
    s.CreateInput("diffuseColor", Sdf.ValueTypeNames.Color3f).Set((0, 0, 0))
    s.CreateInput("specularColor", Sdf.ValueTypeNames.Color3f).Set((0, 0, 0))
    s.CreateInput("useSpecularWorkflow", Sdf.ValueTypeNames.Int).Set(1)
    s.CreateInput("roughness", Sdf.ValueTypeNames.Float).Set(1)
    s.CreateInput("emissiveColor", Sdf.ValueTypeNames.Color3f).ConnectToSource(tex.CreateOutput("rgb", Sdf.ValueTypeNames.Float3))
    mat.CreateSurfaceOutput().ConnectToSource(s.CreateOutput("surface", Sdf.ValueTypeNames.Token))
    return mat

def solid(stage, path, opacity, roughness):
    mat = UsdShade.Material.Define(stage, path)
    s = UsdShade.Shader.Define(stage, path + "/surface"); s.CreateIdAttr("UsdPreviewSurface")
    for k, t, v in (("diffuseColor", "Color3f", (1, 1, 1)), ("roughness", "Float", roughness), ("metallic", "Float", 0), ("opacity", "Float", opacity), ("ior", "Float", 1.45)):
        s.CreateInput(k, getattr(Sdf.ValueTypeNames, t)).Set(v)
    mat.CreateSurfaceOutput().ConnectToSource(s.CreateOutput("surface", Sdf.ValueTypeNames.Token))
    return mat

def mesh(stage, path, pts, counts, idx, mat, st=None, normals=None, double=False):
    m = UsdGeom.Mesh.Define(stage, path)
    m.CreatePointsAttr([Gf.Vec3f(*map(float, p)) for p in pts]); m.CreateFaceVertexCountsAttr(counts); m.CreateFaceVertexIndicesAttr(idx)
    m.CreateSubdivisionSchemeAttr("none"); m.CreateDoubleSidedAttr(double)
    lo, hi = np.min(pts, 0), np.max(pts, 0)
    m.CreateExtentAttr([Gf.Vec3f(*map(float, lo)), Gf.Vec3f(*map(float, hi))])
    if st is not None:
        UsdGeom.PrimvarsAPI(m).CreatePrimvar("st", Sdf.ValueTypeNames.TexCoord2fArray, UsdGeom.Tokens.vertex).Set([Gf.Vec2f(*map(float, t)) for t in st])
    if normals is not None:
        m.CreateNormalsAttr(normals[0]); m.SetNormalsInterpolation(normals[1])
    UsdShade.MaterialBindingAPI.Apply(m.GetPrim()).Bind(mat)

def grid(fn, rows, cols):
    pts, st, idx = [], [], []
    for i in range(rows + 1):
        for j in range(cols + 1):
            p, t = fn(i / rows, j / cols); pts.append(p); st.append(t)
    for i in range(rows):
        for j in range(cols):
            a = i * (cols + 1) + j; idx += [a, a + cols + 1, a + cols + 2, a + 1]
    return np.array(pts), [4] * (rows * cols), idx, st

a = np.radians(TURN)
turn = np.array([[np.cos(a), 0, np.sin(a)], [0, 1, 0], [-np.sin(a), 0, np.cos(a)]])
# The model is Z up with its back wall at -X. Y up with the back wall ahead (-Z) is (y, z, x).
def place(p):
    x, y, z = np.asarray(p, float).T * SCALE
    return (np.stack([y - STAND[1], z - FLOOR, x - STAND[0]], 1)) @ turn.T
def place_dir(n):
    x, y, z = np.asarray(n, float).T
    return np.stack([y, z, x], 1) @ turn.T

sky()
c = place([[0, 0, 0]])[0]
ground(24, (c[0], c[2], 1.21, .74, a))

layer = work / "bus-stop.usdc"
stage = Usd.Stage.CreateNew(str(layer))
UsdGeom.SetStageMetersPerUnit(stage, 1); UsdGeom.SetStageUpAxis(stage, UsdGeom.Tokens.y)
stage.SetDefaultPrim(UsdGeom.Xform.Define(stage, "/Scene").GetPrim())
skym, groundm = unlit(stage, "/Scene/SkyMat", str(work / "sky.png")), unlit(stage, "/Scene/GroundMat", str(work / "ground.png"))
frosted, white = solid(stage, "/Scene/Frosted", .75, .25), solid(stage, "/Scene/White", 1, .45)

R = 40
def dome(u, v):
    th, ph = u * np.pi, v * 2 * np.pi
    return (R * np.sin(th) * np.cos(ph), R * np.cos(th), R * np.sin(th) * np.sin(ph)), (v, 1 - u)
mesh(stage, "/Scene/Sky", *grid(dome, 32, 64)[:3], skym, st=grid(dome, 32, 64)[3], double=True)
def disc(u, v):
    r, ph = 24 * u, v * 2 * np.pi
    x, z = r * np.cos(ph), r * np.sin(ph)
    return (x, 0, z), (x / 48 + .5, .5 - z / 48)
mesh(stage, "/Scene/Ground", *grid(disc, 12, 64)[:3], groundm, st=grid(disc, 12, 64)[3], double=True)

src = Usd.Stage.Open(str(SRC))
for n, mat in ((0, frosted), (1, white)):
    m = UsdGeom.Mesh(src.GetPrimAtPath(f"/root/mesh_{n}"))
    nrm = place_dir(m.GetNormalsAttr().Get())
    mesh(stage, f"/Scene/BusStop{n}", place(m.GetPointsAttr().Get()), m.GetFaceVertexCountsAttr().Get(), m.GetFaceVertexIndicesAttr().Get(), mat,
         normals=([Gf.Vec3f(*map(float, v)) for v in nrm], m.GetNormalsInterpolation()), double=True)
stage.GetRootLayer().Save()
OUT.mkdir(exist_ok=True)
assert UsdUtils.CreateNewUsdzPackage(str(layer), str(OUT / "bus-stop-walk-in.usdz"))

# The light, as Radiance HDR (flat RGBE): the same sky, with a brighter patch overhead for the sun.
h, w = 128, 256
sk = (np.asarray(Image.open(work / "sky.png").resize((w, h)), float) / 255) ** 2.2
lat = np.linspace(np.pi / 2, -np.pi / 2, h)[:, None]; lon = np.linspace(-np.pi, np.pi, w)[None]
sun = np.exp(-(((lat - .9) / .22) ** 2 + ((lon - .8) / .3) ** 2)) * 9
px = sk * .72 + sun[..., None] * np.array([1, .96, .9])
e = np.ceil(np.log2(px.max(-1))); rgbe = np.dstack([(px / 2 ** e[..., None] * 256).clip(0, 255), e + 128]).astype("uint8")
(OUT / "light.hdr").write_bytes(f"#?RADIANCE\nFORMAT=32-bit_rle_rgbe\n\n-Y {h} +X {w}\n".encode() + rgbe.tobytes())
print("built", *(f"{p.name} {p.stat().st_size // 1024} KB" for p in OUT.iterdir()))
