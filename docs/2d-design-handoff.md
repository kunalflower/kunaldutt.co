# Finish the 2D Design gallery

Continue PR #11 on `codex/2d-design-gallery`. The standalone gallery is implemented and contains 28 selected artworks. Four additional reviewed exports are prepared for process comparisons. The remaining task is to design and wire a restrained process view, then review the complete page. Keep this in the repository's own code.

## Files to read

- `DESIGN.md` is the site's design contract.
- `2d-design/index.html` is the standalone route.
- `cases/2d-design/index.md` contains the gallery's copy and 28 primary image references.
- `assets/case.js` supplies the shared case renderer. The gallery opts into phone stacking through `layout: gallery`.
- `cases/2d-design/process.json` maps four process exports to The Disposal and Ella V. It includes alt text and visible observations. The renderer does not consume it yet.
- `cases/2d-design/sources.json` records all 32 exports, source-relative names, dimensions and hashes. The four new files have `role: process`.
- `docs/2d-design-gallery.md` records the selection, course inventory and deployment plan.

## Finish the process view

Kunal said it could be cool to show the design process for some pieces. A small, initially collapsed "See the studies" disclosure beneath each selected poster is a suggested direction, not an approved final design. Let the finished work lead. Use the prepared images for comparison and preserve each complete artboard.

The new images are in `cases/2d-design/process/`. The Disposal studies compare a centered grayscale composition with a burgundy curved composition. Ella V. studies compare angled introductory lettering and shaded circles with a version containing technical information and solid circles. There is no verified chronology or account of why those choices changed. Use neutral labels and visible observations, and leave any first-person rationale for Kunal.

Grand Arthropod Assembly already has three comparable layouts. The book covers already include alternate backs. These could also support comparisons without importing more assets. Process photos and editable originals remain outside the repository.

Keep any renderer addition opt-in. Existing case pages must retain their behavior. Use native keyboard-accessible controls, visible focus, meaningful alt text and the existing type, color and spacing tokens. Preserve complete artboards at phone widths. Avoid extra card chrome or new animations.

## Review and checks

Run a local server from the repository root with `python3 -m http.server 8766 --bind 127.0.0.1` and open `http://127.0.0.1:8766/2d-design/`.

- Run `python3 scripts/check-copy.py` and `git diff --check`.
- Check desktop and a 390 px viewport, light and dark themes, keyboard operation and complete images without horizontal overflow.
- Run `node scripts/contrast.mjs` after color changes. Existing unrelated warnings should be distinguished from new failures.
- Confirm all referenced files load and retain the source hashes when adding exports.

Before live publication, confirm the course year and photographic credits for the student book-cover studies. Export timestamps suggest 2025, but the source folder's semester label conflicts with the fourth-year listing. Do not guess missing credits or assignment briefs.

The current branch changes no live Work, About or navigation data. After review and merge, the standalone destination is `https://kunalflower.github.io/kunaldutt.co/2d-design/`. Link it from the site once deployed. Keep the route independent of Framer and preserve it during the eventual migration. Leave the PR in draft until Kunal reviews the finished result.
