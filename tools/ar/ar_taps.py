"""A second USDZ for iPhone, iPad and Vision Pro, where tapping the model itself moves it on to its next speed.

The page's own buttons can't reach into Apple's AR viewer, so the taps are part of the model. Nothing extra shows.
Apple's rules for this: https://developer.apple.com/documentation/usd/actions-and-triggers
"""
import os, pathlib, tempfile, zipfile
import numpy as np

# sceneName is Apple's own word.
SCENE = """#usda 1.0
(
    defaultPrim = "Root"
    metersPerUnit = 1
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


def take_out_animation(machine):
    """Stops the model's own animation and returns what it did, as (path, axis, whole turns). A file with an animation
    makes Apple's viewer show a video player along the bottom, so here Spin actions do the turning instead."""
    found = []
    for p in machine.GetStage().Traverse():
        for a in p.GetAttributes():
            if p.GetPath().HasPrefix(machine.GetPath()) and a.GetNumTimeSamples():
                turn = np.array(a.Get(a.GetTimeSamples()[-1])) / 360
                a.Clear()
                a.Set((0, 0, 0))
                turns = np.abs(turn).max()
                # Spin goes clockwise about its axis, the other way from an animation.
                found.append((str(p.GetPath()), tuple(map(float, -turn / turns)), float(turns)))
    return found


def shell(radius, height, sides=48):
    """An upright tube with a lid, to catch taps from the side and from above."""
    a = np.arange(sides) * 2 * np.pi / sides
    ring = np.c_[radius * np.sin(a), np.zeros(sides), radius * np.cos(a)]
    v = np.vstack([ring, ring + [0, height, 0], [[0, height, 0]]])
    i, j = np.arange(sides), (np.arange(sides) + 1) % sides
    return v, np.r_[np.c_[i, j, j + sides], np.c_[i, j + sides, i + sides], np.c_[i + sides, j + sides, np.full(sides, 2 * sides)]]


def add_taps(src, out, speeds, seconds, radius, height):
    """speeds is {word: 1 for the animation as made, 0 to stop}, in the order the taps go through them. The first is the
    one it opens at. radius and height, in metres, are the space the model takes up.
    """
    from pxr import Gf, Sdf, Usd, UsdGeom, UsdShade, UsdUtils, Vt
    with tempfile.TemporaryDirectory() as tmp:
        path, layer = os.path.join(tmp, "inner.usdc"), os.path.join(tmp, "model.usdc")
        with zipfile.ZipFile(src) as z:
            pathlib.Path(path).write_bytes(z.read(next(n for n in z.namelist() if n.endswith(".usdc"))))
        old = Sdf.Layer.FindOrOpen(path)
        text = Sdf.Layer.CreateAnonymous(".usda")
        text.ImportFromString(SCENE)
        stage = Usd.Stage.Open(text)
        base = "/Root/Scenes/Scene"
        machine = base + "/Machine"
        Sdf.CopySpec(old, "/" + old.defaultPrim, stage.GetRootLayer(), machine)
        stage.GetPrimAtPath(machine).ClearMetadata("kind")
        spins = take_out_animation(stage.GetPrimAtPath(machine))

        def prim(where, kind, rels=(), **values):
            p = stage.DefinePrim(where, kind)
            for name, (type_, value) in values.items():
                fixed = Sdf.VariabilityUniform if name in ("exclusive", "info_id") else Sdf.VariabilityVarying
                p.CreateAttribute(name.replace("info_id", "info:id"), getattr(Sdf.ValueTypeNames, type_), False, fixed).Set(value)
            for name, targets in dict(rels).items():
                p.CreateRelationship(name, False).SetTargets([Sdf.Path(t) for t in targets])

        def run(where, speed):
            """Every part goes round and round. There is no stop action, so Stop is a turn of nothing. A tap is exclusive, which ends the rest."""
            each = [f"{where}/Turn_{i}" for i in range(len(spins))]
            prim(where, "Preliminary_Action", {"actions": each}, info_id=("Token", "Group"), type=("Token", "parallel"), loops=("Bool", False), performCount=("Int", 1))
            for group, (path, axis, turns) in zip(each, spins):
                prim(group, "Preliminary_Action", {"actions": [group + "/Spin"]}, info_id=("Token", "Group"), type=("Token", "serial"),
                     loops=("Bool", speed > 0), performCount=("Int", 0 if speed else 1))
                prim(group + "/Spin", "Preliminary_Action", {"affectedObjects": [path]}, info_id=("Token", "Spin"), axis=("Vector3d", axis),
                     revolutions=("Double", 1.0 if speed else 0.0), duration=("Double", seconds / turns / speed if speed else 0.02),
                     multiplePerformOperation=("Token", "allow"))

        UsdGeom.Xform.Define(stage, base + "/Taps")
        unseen = UsdShade.Material.Define(stage, base + "/Taps/Unseen")
        shader = UsdShade.Shader.Define(stage, base + "/Taps/Unseen/Surface")
        shader.CreateIdAttr("UsdPreviewSurface")
        shader.CreateInput("opacity", Sdf.ValueTypeNames.Float).Set(0.0)
        shader.CreateInput("opacityThreshold", Sdf.ValueTypeNames.Float).Set(0.5)  # cut away, so it can't catch a reflection
        unseen.CreateSurfaceOutput().ConnectToSource(shader.ConnectableAPI(), "surface")
        stage.DefinePrim(base + "/Behaviors", "Scope")
        # Apple's behaviours can't count taps. So there is an unseen shell for each speed, one inside the other. A tap lands
        # on the outermost, which starts its speed and steps aside for the next. The innermost brings the others back.
        words = [*speeds][1:] + [*speeds][:1]
        shells = {word: f"{base}/Taps/{word}" for word in words}
        for i, word in enumerate(words):
            UsdGeom.Xform.Define(stage, shells[word])
            v, f = shell(radius + 0.001 * (len(words) - i), height + 0.001 * (len(words) - i))
            m = UsdGeom.Mesh.Define(stage, shells[word] + "/Shape")
            m.CreatePointsAttr(Vt.Vec3fArray.FromNumpy(v.astype(np.float32)))
            m.CreateFaceVertexCountsAttr(Vt.IntArray.FromNumpy(np.full(len(f), 3, np.int32)))
            m.CreateFaceVertexIndicesAttr(Vt.IntArray.FromNumpy(f.ravel().astype(np.int32)))
            m.CreateSubdivisionSchemeAttr("none")
            m.CreateExtentAttr([Gf.Vec3f(*map(float, v.min(0))), Gf.Vec3f(*map(float, v.max(0)))])
            UsdShade.MaterialBindingAPI.Apply(m.GetPrim()).Bind(unseen)
            prim(shells[word] + "/Touch", "RealityKitComponent", info_id=("Token", "RealityKit.InputTarget"),
                 allowsDirectInput=("Bool", True), allowsIndirectInput=("Bool", True))
            tap = f"{base}/Behaviors/{word}"
            last = i == len(words) - 1
            prim(tap, "Preliminary_Behavior", {"triggers": [tap + "/Tap"], "actions": [tap + "/Do"]}, exclusive=("Bool", True))
            prim(tap + "/Tap", "Preliminary_Trigger", {"affectedObjects": [shells[word]]}, info_id=("Token", "TapGesture"))
            prim(tap + "/Do", "Preliminary_Action", {"actions": [tap + "/Do/Next", tap + "/Do/Loop"]}, info_id=("Token", "Group"),
                 type=("Token", "parallel"), loops=("Bool", False), performCount=("Int", 1))
            prim(tap + "/Do/Next", "Preliminary_Action", {"affectedObjects": [shells[w] for w in words[:-1]] if last else [shells[word]]},
                 info_id=("Token", "Visibility"), type=("Token", "show" if last else "hide"), duration=("Double", 0.0), style=("Token", "basic"),
                 motionType=("Token", "none"), moveDistance=("Double", 0.0), easeType=("Token", "none"), multiplePerformOperation=("Token", "allow"))
            run(tap + "/Do/Loop", speeds[word])
        # It starts by itself, as soon as it opens.
        go = base + "/Behaviors/Start"
        prim(go, "Preliminary_Behavior", {"triggers": [go + "/Enter"], "actions": [go + "/Loop"]}, exclusive=("Bool", True))
        prim(go + "/Enter", "Preliminary_Trigger", info_id=("Token", "SceneTransition"), type=("Token", "enter"))
        run(go + "/Loop", speeds[words[-1]])
        stage.GetRootLayer().Export(layer)
        UsdUtils.CreateNewUsdzPackage(Sdf.AssetPath(layer), str(out))
