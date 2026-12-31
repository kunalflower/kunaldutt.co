# Reads the visible parts of the open Fusion 360 design, in place, and writes <name>.bin and <name>.json to ~/tmp/kunaldutt-ar-export.
# Run it inside Fusion (a script, or the Fusion MCP's execute_code). It never changes or saves the design.
import adsk.core, adsk.fusion, array, json, os

NAME = "model"

app = adsk.core.Application.get()
design = adsk.fusion.Design.cast(app.activeProduct)
root = design.rootComponent
out = os.path.expanduser("~/tmp/kunaldutt-ar-export")
os.makedirs(out, exist_ok=True)
bodies, apps, pos = [], {}, 0
with open(f"{out}/{NAME}.bin", "wb") as f:
    owners = [("", root.bRepBodies)] + [(o.fullPathName, o.bRepBodies) for o in root.allOccurrences if o.isVisible]
    for path, group in owners:
        for b in group:
            if not b.isVisible:
                continue
            calc = b.meshManager.createMeshCalculator()
            size = b.boundingBox.minPoint.distanceTo(b.boundingBox.maxPoint)
            calc.surfaceTolerance = max(0.004, min(0.03, size * 0.004))
            m = calc.calculate()
            parts = array.array("f", m.nodeCoordinatesAsFloat), array.array("f", m.normalVectorsAsFloat), array.array("I", m.nodeIndices)
            for a in parts:
                a.tofile(f)
            bodies.append({"name": b.name, "path": path, "app": b.appearance.name, "size": size, "nv": len(parts[0]) // 3, "ni": len(parts[2]), "off": pos})
            pos += 4 * sum(map(len, parts))
            if b.appearance.name not in apps:
                colours = {}
                for p in b.appearance.appearanceProperties:
                    v = getattr(p, "value", None)
                    if hasattr(v, "red"):
                        colours[p.id] = [v.red, v.green, v.blue, v.opacity]
                apps[b.appearance.name] = colours
with open(f"{out}/{NAME}.json", "w") as f:
    json.dump({"bodies": bodies, "apps": apps}, f)
