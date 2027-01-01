# 2D Design gallery draft

This is a standalone page in the site's own code. It does not need a Framer page or component. After merge, its entry point is `https://kunalflower.github.io/kunaldutt.co/2d-design/`. It remains a draft until reviewed.

The upload now contains 28 visually reviewed PNG exports in `cases/2d-design/`, with source-relative filenames, dates and SHA-256 hashes in `sources.json`. The original 16 were an initial selection, not the whole course. PNG text and EXIF chunks are omitted. Original pixels and color profiles are retained except for the large elevator export, resized with macOS sips to 1800 px on its long edge. Artboards are not cropped. Editable originals remain private.

The gallery uses the existing case-study renderer, type scale, optical spacing, palette and full-artboard layout. An opt-in `layout: gallery` flag stacks the complete artboards at phone widths; other case pages keep their existing layout. Open `2d-design/index.html` through a local HTTP server. GitHub also renders the images in `cases/2d-design/index.md` directly on this branch.

## Selection

- Three Grand Arthropod Assembly typographic posters
- Three letterform studies from Composition 2
- Three grayscale studies from Composition 3
- Three Color One studies
- Two Pattern studies
- Two modular-dot name studies
- Six Color Two studies
- The Disposal event poster
- The Ella V. elevator poster
- Three student book-cover studies
- One Change Meaning composition

The 2025 date follows the export timestamps and the fourth-year course listing. The source folder has an inconsistent semester label, so check the date before publication. Captions describe visible content rather than reconstructing the assignment briefs.

## Prepared process material

Four further reviewed PNG exports are in `cases/2d-design/process/`, two for The Disposal and two for Ella V. They are recorded with the other exports in `sources.json`, bringing its total to 32. `process.json` maps the comparisons and supplies neutral descriptions. These four images are prepared assets; they are not yet shown by the gallery. Export numbers do not establish a chronology.

See `docs/2d-design-handoff.md` for the remaining process interface work and review steps.

## Remaining material

A full folder inventory found 139 files excluding hidden files and Keynote/Pages internals: 92 PNGs, 22 JPEGs, 13 PDFs, 5 Illustrator files, 4 Photoshop files, 2 SVGs and 1 DXF. These are files, not 139 separate artworks. There are versions, references, blank exports and editable sources.

Remaining material includes additional composition, pattern and dot variants; process photographs; multiple book PDFs and source layouts; historical poster references and remixes; designer research; and elevator iterations. No unseen reference image is presented as Kunal's original work. Composition 1, Scent, Technique and meaning with photos are currently empty folders; their work may be stored elsewhere.

Confirm photographic credits in the student book studies before publication. Captions identify these as coursework proposals, not commissioned or published covers.

## Connect after review

1. Review and merge the standalone gallery branch. GitHub Pages serves `/2d-design/` directly from the repository.
2. Point a Work card or website link to that deployed URL. No Framer-hosted gallery is needed.
3. Add shared navigation and About links only once the destination is deployed.
4. When the whole site leaves Framer, preserve `/2d-design/` and serve the same page from the main domain.

No live page, menu, or About data is changed by this draft.
