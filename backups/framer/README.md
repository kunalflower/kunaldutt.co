# Framer backups

Copies of data that lives in Framer, so the site's content is not stored only there.

| File | What | Source |
|---|---|---|
| `cms-projects.json` | All 16 items of the `projects` CMS collection, every field | Framer CMS `QaFq66D6I` |
| `cms-thoughts.json` | The 6 `thoughts` items (metadata; bodies are template placeholder text) | Framer CMS `Gf5InkjBY` |

Related copies kept elsewhere in this repo:
- `data/nav.json`: the menu. `framer/NavPill.tsx` also carries a built-in copy
  (refresh with `python3 scripts/sync-nav-fallback.py`), so the menu works even if GitHub Pages is down.
- `framer/NavPill.tsx`: the nav component's source of truth.

Not backed up yet: Framer's other code files (about 48, ~480 KB, many are
ConfettiTile drafts) and image assets (the JSON keeps their Framer asset ids).

Refresh: ask Claude to "refresh the Framer backups"; it reads the collections
through the Framer connector and rewrites these files.
