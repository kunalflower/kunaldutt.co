"""A second USDZ with speed buttons standing on the floor in front of the model, for iPhone, iPad and Vision Pro.

The page's own buttons can't reach into Apple's AR viewer, so these are part of the model. Tapping one starts the
model's animation at that speed. Apple's rules for this: https://developer.apple.com/documentation/usd/actions-and-triggers
"""
import os, pathlib, tempfile, zipfile
import numpy as np
from model3d import polygon_mesh, srgb_to_linear

FONT = pathlib.Path(__file__).resolve().parent.parent.parent / "fonts" / "Jost-VF.woff2"
PILL, INK = (145, 194, 238), (4, 77, 126)  # Kunal Blue with deep ink
WIDE, TALL, THICK = 0.054, 0.024, 0.004  # metres
LEAN = 40  # degrees back from upright, to face someone looking down

# playbackMode and sceneName are Apple's own words. The model runs by itself, round and round, until someone taps a button.
SCENE = """#usda 1.0
(
    defaultPrim = "Root"
    framesPerSecond = 24
    metersPerUnit = 1
    playbackMode = "loop"
    startTimeCode = 0
    timeCodesPerSecond = 24
    upAxis = "Y"
)
def Xform "Root"
{
    def Scope "Scenes" (
        kind = "sceneLibrary"
    )
    {
        def Xform "Scene" (
            apiSchemas = ["Preliminary_AnchoringAPI"]
            customData = {
                bool preliminary_collidesWithEnvironment = 0
                string sceneName = "Scene"
            }
            sceneName = "Scene"
        )
        {
            uniform token preliminary:anchoring:type = "plane"
            uniform token preliminary:planeAnchoring:alignment = "horizontal"
        }
    }
}
"""


def lettering(words, height=0.0092):
    """Each word in the site's own Jost, as flat shapes centred on 0, 0."""
    from fontTools.ttLib import TTFont
    from fontTools.varLib.instancer import instantiateVariableFont
    from matplotlib.font_manager import FontProperties
    from matplotlib.textpath import TextPath
    from shapely.affinity import scale, translate
    from shapely.geometry import Polygon
    with tempfile.TemporaryDirectory() as tmp:
        font = instantiateVariableFont(TTFont(FONT), {"wght": 500})
        font.flavor = None
        font.save(tmp + "/jost.ttf")
        out = {}
        for word in words:
            path, shape = TextPath((0, 0), word, 100, prop=FontProperties(fname=tmp + "/jost.ttf")), Polygon()
            path.should_simplify = False
            loops = [Polygon(loop) for loop in path.to_polygons(closed_only=True)]
            # Jost's strokes overlap, and holes run the opposite way round from strokes.
            stroke = max(loops, key=lambda p: p.area).exterior.is_ccw
            for loop in sorted(loops, key=lambda p: p.exterior.is_ccw != stroke):
                shape = shape.union(loop.buffer(0)) if loop.exterior.is_ccw == stroke else shape.difference(loop.buffer(0))
            left, _, right, _ = shape.bounds
            # 35 is half the height of Jost's capitals at this size, so every word sits on the same line.
            out[word] = scale(translate(shape, -(left + right) / 2, -35), height / 70, height / 70, origin=(0, 0)).simplify(2e-5)
        return out


def pill():
    """A rounded button, as (points, directions, triangles)."""
    from shapely.geometry import LineString
    outline = LineString([(-(WIDE - TALL) / 2, 0), ((WIDE - TALL) / 2, 0)]).buffer(TALL / 2, quad_segs=16)
    flat, faces = polygon_mesh(outline)
    n = len(flat)
    front, back = np.c_[flat, np.full(n, THICK / 2)], np.c_[flat, np.full(n, -THICK / 2)]
    edge = np.array(outline.exterior.coords)[:-1]
    if not outline.exterior.is_ccw:
        edge = edge[::-1]
    k = len(edge)
    core = np.clip(edge[:, 0], -(WIDE - TALL) / 2, (WIDE - TALL) / 2)
    out = np.c_[edge[:, 0] - core, edge[:, 1], np.zeros(k)]
    out /= np.linalg.norm(out, axis=1, keepdims=True)
    i, j = np.arange(k), (np.arange(k) + 1) % k
    a, b = 2 * n + i, 2 * n + j
    side = np.r_[np.c_[a, b, b + k], np.c_[a, b + k, a + k]]
    v = np.vstack([front, back, np.c_[edge, np.full(k, -THICK / 2)], np.c_[edge, np.full(k, THICK / 2)]])
    d = np.vstack([np.tile([0, 0, 1], (n, 1)), np.tile([0, 0, -1], (n, 1)), out, out])
    return v, d, np.vstack([faces, faces[:, ::-1] + n, side])


def lay_out_speeds(machine, speeds, seconds):
    """Repeats the machine's animation once per speed, one after another, and returns {word: (start, length) in seconds}.

    Apple's own animationSpeed can't loop: it changes how fast the clip runs but not when it starts again.
    """
    runs, at = {}, 0
    for word in sorted((w for w in speeds if speeds[w]), key=lambda w: abs(speeds[w] - 1)):  # nearest the real pace first
        frames = round(seconds * 24 / speeds[word])
        runs[word] = (at, frames)
        at += frames
    for attribute in [a for p in machine.GetStage().Traverse() if p.GetPath().HasPrefix(machine.GetPath()) for a in p.GetAttributes() if a.GetNumTimeSamples()]:
        old = [(t, attribute.Get(t)) for t in attribute.GetTimeSamples()]
        turn = old[-1][1] - old[0][1]  # whole turns, so carrying on from there looks the same as starting again
        attribute.Clear()
        for i, (start, frames) in enumerate(runs.values()):
            for t, value in old:
                attribute.Set(value + turn * i, start + t * frames / (seconds * 24))
    machine.GetStage().SetEndTimeCode(at)
    return {word: (start / 24, frames / 24) for word, (start, frames) in runs.items()}


def add_buttons(src, out, speeds, seconds, radius):
    """speeds is {word: 1 for the animation as made, 0 to stop}. radius is how far the buttons stand from the middle."""
    from pxr import Gf, Sdf, Usd, UsdGeom, UsdShade, UsdUtils, Vt
    with tempfile.TemporaryDirectory() as tmp:
        with zipfile.ZipFile(src) as z:
            path = os.path.join(tmp, "inner.usdc")
            pathlib.Path(path).write_bytes(z.read(next(n for n in z.namelist() if n.endswith(".usdc"))))
        old = Sdf.Layer.FindOrOpen(path)
        layer = os.path.join(tmp, "model.usdc")
        text = Sdf.Layer.CreateAnonymous(".usda")
        text.ImportFromString(SCENE)
        stage = Usd.Stage.Open(text)
        base = "/Root/Scenes/Scene"
        machine = base + "/Machine"
        Sdf.CopySpec(old, "/" + old.defaultPrim, stage.GetRootLayer(), machine)
        stage.GetPrimAtPath(machine).ClearMetadata("kind")
        runs = lay_out_speeds(stage.GetPrimAtPath(machine), speeds, seconds)

        def material(name, rgb, rough):
            made = UsdShade.Material.Define(stage, f"{base}/Buttons/{name}")
            shader = UsdShade.Shader.Define(stage, f"{base}/Buttons/{name}/Surface")
            shader.CreateIdAttr("UsdPreviewSurface")
            shader.CreateInput("diffuseColor", Sdf.ValueTypeNames.Color3f).Set(Gf.Vec3f(*map(float, srgb_to_linear(np.array(rgb) / 255))))
            shader.CreateInput("roughness", Sdf.ValueTypeNames.Float).Set(rough)
            shader.CreateInput("metallic", Sdf.ValueTypeNames.Float).Set(0.0)
            made.CreateSurfaceOutput().ConnectToSource(shader.ConnectableAPI(), "surface")
            return made

        def mesh(where, v, n, f, look):
            m = UsdGeom.Mesh.Define(stage, where)
            m.CreatePointsAttr(Vt.Vec3fArray.FromNumpy(v.astype(np.float32)))
            m.CreateNormalsAttr(Vt.Vec3fArray.FromNumpy(n.astype(np.float32)))
            m.SetNormalsInterpolation(UsdGeom.Tokens.vertex)
            m.CreateFaceVertexCountsAttr(Vt.IntArray.FromNumpy(np.full(len(f), 3, np.int32)))
            m.CreateFaceVertexIndicesAttr(Vt.IntArray.FromNumpy(f.ravel().astype(np.int32)))
            m.CreateSubdivisionSchemeAttr("none")
            m.CreateExtentAttr([Gf.Vec3f(*map(float, v.min(0))), Gf.Vec3f(*map(float, v.max(0)))])
            UsdShade.MaterialBindingAPI.Apply(m.GetPrim()).Bind(look)

        def prim(where, kind, rels=(), **values):
            p = stage.DefinePrim(where, kind)
            for name, (type_, value) in values.items():
                fixed = Sdf.VariabilityUniform if name in ("exclusive", "info_id") else Sdf.VariabilityVarying
                p.CreateAttribute(name.replace("info_id", "info:id"), getattr(Sdf.ValueTypeNames, type_), False, fixed).Set(value)
            for name, targets in dict(rels).items():
                p.CreateRelationship(name, False).SetTargets([Sdf.Path(t) for t in targets])

        UsdGeom.Xform.Define(stage, base + "/Buttons")
        blue, ink = material("Pill", PILL, 0.4), material("Ink", INK, 0.6)
        shape, step = pill(), np.degrees((WIDE + 0.006) / radius)
        for i, (word, letters) in enumerate(lettering(speeds).items()):
            here = f"{base}/Buttons/{word}"
            button = UsdGeom.Xform.Define(stage, here)
            angle = (i - (len(speeds) - 1) / 2) * step
            a, lift = np.radians(angle), TALL / 2 * np.cos(np.radians(LEAN)) + THICK
            button.AddTranslateOp().Set(Gf.Vec3d(radius * np.sin(a), lift, radius * np.cos(a)))
            button.AddRotateXYZOp().Set(Gf.Vec3f(-LEAN, float(angle), 0))
            mesh(here + "/Shape", *shape, blue)
            flat, f = polygon_mesh(letters)
            mesh(here + "/Word", np.c_[flat, np.full(len(flat), THICK / 2 + 0.001)], np.tile([0, 0, 1], (len(flat), 1)), f, ink)
            prim(here + "/Touch", "RealityKitComponent", info_id=("Token", "RealityKit.InputTarget"),
                 allowsDirectInput=("Bool", True), allowsIndirectInput=("Bool", True))
            tap = f"{base}/Behaviors/{word}"
            # There is no stop action, so Stop plays a moment too short to see. It is exclusive, which ends the others.
            start, length = runs.get(word, (0, 0.02))
            stage.DefinePrim(base + "/Behaviors", "Scope")
            prim(tap, "Preliminary_Behavior", {"triggers": [tap + "/Tap"], "actions": [tap + "/Loop"]}, exclusive=("Bool", True))
            prim(tap + "/Tap", "Preliminary_Trigger", {"affectedObjects": [here]}, info_id=("Token", "TapGesture"))
            prim(tap + "/Loop", "Preliminary_Action", {"actions": [tap + "/Loop/Run"]}, info_id=("Token", "Group"), type=("Token", "serial"),
                 loops=("Bool", word in runs), performCount=("Int", 0 if word in runs else 1))
            # Without reversed and reverses, iPhone ignores the tap.
            prim(tap + "/Loop/Run", "Preliminary_Action", {"affectedObjects": [machine]}, info_id=("Token", "StartAnimation"), start=("Double", start),
                 duration=("Double", length), animationSpeed=("Double", 1.0), reversed=("Bool", False), reverses=("Bool", False),
                 multiplePerformOperation=("Token", "allow"))
        stage.GetRootLayer().Export(layer)
        UsdUtils.CreateNewUsdzPackage(Sdf.AssetPath(layer), str(out))
