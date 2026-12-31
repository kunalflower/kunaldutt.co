"""A second USDZ for iPhone, iPad and Vision Pro, where tapping the model itself moves it on to its next speed.

The page's own buttons can't reach into Apple's AR viewer, so the taps are part of the model. Nothing extra shows.
Apple's rules for this: https://developer.apple.com/documentation/usd/actions-and-triggers
"""
import os, pathlib, tempfile, zipfile
import numpy as np

# playbackMode and sceneName are Apple's own words. The model runs by itself, round and round, until someone taps it.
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


def lay_out_speeds(machine, speeds, seconds):
    """Repeats the machine's animation once per speed, one after another, and returns {word: (start, length) in seconds}.

    Apple's own animationSpeed can't loop: it changes how fast the clip runs but not when it starts again.
    """
    runs, at = {}, 0
    for word in (w for w in speeds if speeds[w]):  # the first is the one it opens at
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
        runs = lay_out_speeds(stage.GetPrimAtPath(machine), speeds, seconds)

        def prim(where, kind, rels=(), **values):
            p = stage.DefinePrim(where, kind)
            for name, (type_, value) in values.items():
                fixed = Sdf.VariabilityUniform if name in ("exclusive", "info_id") else Sdf.VariabilityVarying
                p.CreateAttribute(name.replace("info_id", "info:id"), getattr(Sdf.ValueTypeNames, type_), False, fixed).Set(value)
            for name, targets in dict(rels).items():
                p.CreateRelationship(name, False).SetTargets([Sdf.Path(t) for t in targets])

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
            # There is no stop action, so Stop plays a moment too short to see. It is exclusive, which ends the others.
            start, length = runs.get(word, (0, 0.02))
            prim(tap + "/Do/Loop", "Preliminary_Action", {"actions": [tap + "/Do/Loop/Run"]}, info_id=("Token", "Group"), type=("Token", "serial"),
                 loops=("Bool", word in runs), performCount=("Int", 0 if word in runs else 1))
            # Without reversed and reverses, iPhone ignores the tap.
            prim(tap + "/Do/Loop/Run", "Preliminary_Action", {"affectedObjects": [machine]}, info_id=("Token", "StartAnimation"), start=("Double", start),
                 duration=("Double", length), animationSpeed=("Double", 1.0), reversed=("Bool", False), reverses=("Bool", False),
                 multiplePerformOperation=("Token", "allow"))
        stage.GetRootLayer().Export(layer)
        UsdUtils.CreateNewUsdzPackage(Sdf.AssetPath(layer), str(out))
