#!/usr/bin/env python3
"""Copy data/nav.json into framer/NavPill.tsx as its built-in FALLBACK.

The Framer nav fetches nav.json from GitHub Pages. If that fetch ever fails,
it uses this built-in copy instead, so the menu never goes empty.
Run after editing data/nav.json:  python3 scripts/sync-nav-fallback.py
"""
import json, pathlib, re

root = pathlib.Path(__file__).resolve().parent.parent
nav = json.loads((root / "data/nav.json").read_text())
data = {k: nav[k] for k in ("workHref", "sections", "projects") if k in nav}
tsx = root / "framer/NavPill.tsx"
src = tsx.read_text()
block = "// FALLBACK:START (generated from data/nav.json by scripts/sync-nav-fallback.py, do not edit by hand)\n" \
        f"const FALLBACK: Nav = {json.dumps(data, indent=4, ensure_ascii=False)}\n// FALLBACK:END"
pat = re.compile(r"// FALLBACK:START.*?// FALLBACK:END", re.S)
if pat.search(src):
    src = pat.sub(lambda m: block, src)
else:
    old = re.compile(r"const FALLBACK: Nav = \{.*?\n\}\n", re.S)
    assert old.search(src), "FALLBACK block not found"
    src = old.sub(lambda m: block + "\n", src, count=1)
tsx.write_text(src)
print("FALLBACK updated:", len(data["sections"]), "sections,", len(data["projects"]), "projects")
