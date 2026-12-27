#!/usr/bin/env python3
"""Fails if page copy breaks the writing rules in DESIGN.md. Run: python3 scripts/check-copy.py"""
import re, sys, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
bad = []
for p in sorted(ROOT.glob("cases/*/index.md")):
    text = p.read_text()
    body = text.split("\n---", 2)[-1] if text.startswith("---") else text
    start = text.count("\n", 0, len(text) - len(body)) + 1
    for i, line in enumerate(body.split("\n"), start):
        clean = re.sub(r"\]\([^)]*\)|https?://\S+|`[^`]*`|<[^>]+>", "", line)
        if ":" in clean:
            bad.append(f"{p.relative_to(ROOT)}:{i}  colon  {line.strip()[:90]}")
        if re.search(r"[←→↑↓]", clean):
            bad.append(f"{p.relative_to(ROOT)}:{i}  arrow (use a chevron)  {line.strip()[:90]}")
for b in bad: print(b)
sys.exit(1 if bad else 0)
