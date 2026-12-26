# kunaldutt.co

Kunal Dutt's website, moving here from Framer one page at a time. Served by GitHub Pages.

- `resume/` is the paged web CV (zoom, paper size, print to PDF).
- `cases/<slug>/` holds a case study: `index.md` (words, with photo lines) and its photos, rendered by `assets/case.js`. Framer shows it with the KunalCase component (`framer/KunalCase.tsx`). First one: `cases/ability-first/`, on /sensorygarden.
- `bubbles/` is the Rainbow Bubbles page (`data/bubbles.json`, rendered by `assets/bubbles.js`). Built to move to bubbles.kunaldutt.co later.
- `about/` is the About page. Its content is `data/about.json` (schools oldest to newest, each with a `courses` field); `assets/about.js` renders it, for this page and for Framer.
- `data/cv.json` holds the CV content. Edit it and push; the GitHub page and the Framer `/resume` page both read it.
- `index.html` redirects to the CV until the homepage moves over.
- `framer/KunalCV.tsx` is a copy of the Framer code component behind kunaldutt.co/resume. It fetches `data/cv.json`.
- `fonts/Jost-VF.woff2` is the original Jost (OFL, see `fonts/OFL.txt`). Google Fonts' Jost drops the ss01 single-story "a", so the site serves its own copy.
- `data/type.json` is the type scale (Minor third, rem, fluid with `clamp()`). Pages turn it into CSS variables like `--h1` and classes like `.t-h1`.
- `data/home.json` lists the homepage tiles in order. `mockup/` renders them, plus a type specimen. It's a mockup only; the live homepage is still on Framer.
- `projects/` builds one page per markdown file in `imports/claude-duet/portfolio-markdown/projects/`, listed in `data/projects.json`. Photos live in that folder's `images/`. `assets/site.js` has the shared loaders (type tokens, frontmatter, markdown).
