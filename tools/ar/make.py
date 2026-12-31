#!/usr/bin/env python3
"""The recipe for putting a Fusion model on the site. See README.md.

python3 tools/ar/make.py new paper-butterfly "Paper Butterfly"      starts its settings file
python3 tools/ar/make.py build path/to/paper-butterfly.json         makes every file the site needs, and checks them
"""
import http.server, json, pathlib, re, struct, subprocess, sys, threading, zipfile

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parent.parent
OUT = ROOT / "spatial" / "models"
START = {"title": "", "turn": 0, "same": {}}


def new(name, title):
    if not re.fullmatch(r"[a-z0-9]+(-[a-z0-9]+)*", name):
        sys.exit("Use small letters, numbers and dashes for the name, like paper-butterfly.")
    path = HERE / "models" / f"{name}.json"
    if path.exists():
        sys.exit(f"{path.relative_to(ROOT)} is already there.")
    path.write_text(json.dumps({**START, "title": title}, indent=2) + "\n")
    print(f'Made {path.relative_to(ROOT)}.\nNext, set NAME = "{name}" in tools/ar/fusion_export.py and run it in Fusion.')


def catalog():
    """Writes assets/models3d.js, so the page knows each model's speeds and view without anyone editing code."""
    info = {}
    for path in sorted((HERE / "models").glob("*.json")):
        plan, entry = json.loads(path.read_text()), {}
        if "view" in plan:
            entry["view"] = plan["view"]
        if "speeds" in plan:
            made = 60 * plan["moving"][plan["speeds"]["of"]]["turns"] / plan.get("seconds", 10)
            rpm = {word: r for word, r in plan["speeds"]["rpm"].items() if r}
            entry.update(speeds={word: round(r / made, 4) for word, r in sorted(rpm.items(), key=lambda x: x[1])}, ar=True)
        if entry:
            info[path.stem] = entry
    (ROOT / "assets" / "models3d.js").write_text("// Written by tools/ar/make.py from tools/ar/models/. Change those files, not this one.\n"
                                                f"export default {json.dumps(info, indent=2)};\n")


def poster(name):
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def __init__(self, *a):
            super().__init__(*a, directory=str(ROOT))

        def log_message(self, *a):
            pass

    with http.server.ThreadingHTTPServer(("127.0.0.1", 0), Quiet) as server:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        subprocess.run(["node", str(HERE / "poster.mjs"), f"http://127.0.0.1:{server.server_port}", name], check=True)
        server.shutdown()


def check(name, plan):
    """What has gone wrong before, looked for by name."""
    wrong = []
    for file in [f"{name}.usdz", f"{name}.glb", f"{name}.jpg"] + [f"{name}-ar.usdz"] * ("speeds" in plan):
        size = (OUT / file).stat().st_size / 1e6 if (OUT / file).exists() else 0
        if not size:
            wrong.append(f"{file} is missing.")
        elif size > 6:
            wrong.append(f"{file} is {size:.1f} MB, which is slow on a phone. Hide parts nobody sees in Fusion.")
        elif file.endswith("usdz") and any(z.compress_type for z in zipfile.ZipFile(OUT / file).infolist()):
            wrong.append(f"{file} is compressed, and Apple's viewer won't open it.")
    if (OUT / f"{name}.glb").exists():
        with open(OUT / f"{name}.glb", "rb") as f:
            doc = json.loads(f.read(4 + struct.unpack("<4I", f.read(16))[3])[4:])
        if len(doc["materials"]) > 10:
            wrong.append(f"It has {len(doc['materials'])} materials, and Google's AR viewer wants 10 or fewer. Merge look-alikes under \"same\": "
                         + ", ".join(m["name"] for m in doc["materials"]))
    return wrong


def build(export):
    export = pathlib.Path(export).expanduser().absolute()
    name = export.stem
    path = HERE / "models" / f"{name}.json"
    if not path.exists():
        sys.exit(f'There are no settings for {name} yet. Run: python3 tools/ar/make.py new {name} "Its title"')
    plan = json.loads(path.read_text())
    subprocess.run([sys.executable, str(HERE / "build.py"), str(export), name], check=True)
    catalog()
    poster(name)
    wrong = check(name, plan)
    print("\n".join(["", "To fix:"] + [f"- {w}" for w in wrong]) if wrong else "\nEvery file is there and looks right.")
    print("\nIf it isn't on the page yet, add this to a world in spatial/spatial.js:")
    print(f'  {{ t: {json.dumps(plan["title"], ensure_ascii=False)}, s: "What it is, year", model: "{name}"{", moods: true" if "speeds" in plan else ""} }},')
    sys.exit(bool(wrong))


if __name__ == "__main__":
    todo = {"new": (new, 2), "build": (build, 1)}.get(sys.argv[1] if len(sys.argv) > 1 else "")
    if not todo or len(sys.argv) != 2 + todo[1]:
        sys.exit(__doc__)
    todo[0](*sys.argv[2:])
