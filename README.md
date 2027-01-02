# kunaldutt.co

The code, words and photos behind [kunaldutt.co](https://kunaldutt.co), Kunal Dutt's website. It's moving here from Framer one page at a time.

- Design rules: [DESIGN.md](DESIGN.md)
- Colour engine: [docs/color-engine.md](docs/color-engine.md)
- Plans and notes: the private `kunaldutt-site-docs` repository

## How it publishes

Framer serves kunaldutt.co. The menu, About, the CV, the case studies and Thoughts run on files from this repository, which GitHub Pages serves from `main` at `kunalflower.github.io/kunaldutt.co`.

**A merge to `main` can change the live site, with no Framer publish.** Work on a branch and open a pull request.

## What the live site loads

Framer finds these by their exact path. Don't move or rename them without changing the matching component in `framer/` and publishing Framer.

| Path | What it is | Framer component |
| --- | --- | --- |
| `assets/about.js` | Renders About from `data/about.json` | `KunalAbout.tsx` |
| `assets/case.js` | Renders a case study from `cases/<slug>/index.md` and the photos beside it | `KunalCase.tsx` |
| `assets/thoughts.js` | Renders the Thoughts list from `data/thoughts.json`, and the essays | `KunalWriting.tsx` |
| `assets/optical.js` | Optical letter spacing | `NavPill.tsx`, `OpticalText.tsx`, `OpticalOverride.tsx` |
| `assets/palette.js` | The colour engine | `NavPill.tsx` |
| `data/nav.json`, `data/work.json` | The menu, and each project's colours | `NavPill.tsx` |
| `data/work-page.json`, `work/covers/` | The new Work page, bubble gallery and list (not live yet). After changing a loose picture, run `python3 scripts/outlines.py`. `work/pill.js` is a stand-in menu for its test page only. The real menu shows the view switch and the search when this page asks for them | `KunalWork.tsx`, `NavPill.tsx` |
| `data/cv.json`, `cv/Kunal-Dutt-CV.pdf` | The CV and its PDF | `KunalCV.tsx` |
| `fonts/Jost-VF.woff2` | The original Jost. Google Fonts' copy drops the single-storey "a" (ss01) | `NavPill.tsx`, `KunalCV.tsx`, `OpticalText.tsx` |

Those scripts load the rest of `assets/`, `data/type.json` (the type scale) and the scenes in `thoughts/`. `bubbles/` is live too: the Little Bubbles card on Work links straight to it.

## Everything else

| Folder | What it is |
| --- | --- |
| `about/`, `resume/`, `bubbles/`, `sensing/` | Pages served by GitHub Pages: About, the paged web CV, Little Bubbles, Rainbow Sensing |
| `spatial/` | Experiment: the site as a set of 3D worlds, with models for Vision Pro |
| `mockup/` | Tests: the homepage grid from `data/home.json`, a type trial and a dark mode check |
| `projects/`, `imports/` | Prototype project pages, and the markdown drafts they're built from (`data/projects.json`) |
| `framer/` | Copies of the Framer code components |
| `backups/framer/` | Copies of the content stored in Framer. [What's covered](backups/framer/README.md) |
| `archive/` | Old versions of the site that still open in a browser. `2023/` is the whole Readymag site, `2027-01/` is the Work page and menu before the gallery |
| `scripts/`, `tools/` | Checks and helpers, below, and the type playground |

`index.html` sends visitors to the CV until the homepage moves over.

## Common edits

| To change | Edit | Then |
| --- | --- | --- |
| The CV | `data/cv.json` | `sh scripts/cv-pdf.sh` remakes the PDF (on a Mac with Chrome) |
| About | `data/about.json` | |
| A case study | `cases/<slug>/index.md` | `python3 scripts/check-copy.py` |
| The opening of a case study or About | as above | `node scripts/page-text.mjs`, then copy `framer/PageText.tsx` to Framer, so search engines get the new words |
| The menu | `data/nav.json` | `python3 scripts/sync-nav-fallback.py`, then copy `framer/NavPill.tsx` to Framer |
| A project's colours | `data/work.json`, and the front matter in `cases/<slug>/index.md` | `node scripts/contrast.mjs` |

The copy check also runs on GitHub on every push.

## Motif: the engraved ring

`assets/motifs/base-ring-1f.svg` is the ring of words laser-engraved on the Rainbow Bubbles base plate
(Base v15 bottom plate, Set 1f, outside face, 1:1 in mm, 185 mm across). Six phrases sit between the
screw bosses: kunaldutt.co · Rainbow Bubbles · Designed by · Kunal Dutt · New York City · Parsons MFA DT.
Source: iCloud › Parsons › S1 2025-26 › major studio › Base v15 print + cut files › Laser (clean).

Rules for new versions of the ring (on the site or on a plate):
- Jost with ss01 (the single-storey a), Medium weight.
- Space each phrase with the optical spacing engine (`assets/optical.js`, `assets/optical/jost.json`)
  before bending it onto the circle, not with even tracking.
- Keep a version per change; never overwrite an earlier set.
