# 2D Design gallery draft

The first upload contains 16 PNG exports in `cases/2d-design/`, with their source-relative filenames, dates and SHA-256 hashes in `sources.json`. The exports have been visually reviewed. PNG text and EXIF metadata are removed without recompressing or changing pixel data. Color profiles are preserved.

The gallery uses the existing case-study renderer, type scale, optical spacing, palette and full-artboard layout. An opt-in `layout: gallery` flag stacks the complete artboards at phone widths; other case pages keep their existing layout. No live navigation data changes are needed to review it. Open `cases/2d-design/index.html` through a local HTTP server. GitHub also renders the images in `index.md` directly on this branch.

## Selection

- Three Grand Arthropod Assembly typographic posters
- Three letterform studies from Composition 2
- Three grayscale studies from Composition 3
- Three Color One studies
- Two Pattern studies
- Two modular-dot name studies

The 2025 date follows the export timestamps and the fourth-year course listing. The source folder has an inconsistent semester label, so check the date before publication. Captions describe visible content rather than reconstructing the assignment briefs.

The book, photographs, source Illustrator and Photoshop files, designer research, and historical poster references are not uploaded. Other coursework can be added after review.

## Connect after review

1. Add `/2d-design` in Framer with the existing KunalCase component, Case set to `2d-design`. Use the current case-page layout and navigation.
2. Set its page title, description and share image. `pattern-01.png` is a candidate image; preserve the original artboard.
3. Add a Work card using the existing card component. Proposed copy is `2D Design Studies`, `Typography, composition, color and pattern`, `2025`, `Pomona College`. The proposed page color is the existing deep pink `#84396C`, with `#E4C3D7` for dark mode.
4. Add matching entries to `data/work.json` and `data/nav.json`, and link the gallery from the 2D Design course in `data/about.json`. Refresh the nav fallback with the existing script.
5. Check the Framer draft in desktop and mobile, confirm the date and selection, merge the content branch, and publish only the intended Framer changes.

Framer has no active connector session during this upload. No Framer canvas edits or live publication have been made.
