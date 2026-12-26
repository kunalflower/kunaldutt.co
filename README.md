# kunaldutt.co

Kunal Dutt's website, moving here from Framer one page at a time. Served by GitHub Pages.

- `resume/` is the paged web CV (zoom, paper size, print to PDF).
- `data/cv.json` holds the CV content. Edit it and push; the GitHub page and the Framer `/resume` page both read it.
- `index.html` redirects to the CV until the homepage moves over.
- `framer/KunalCV.tsx` is a copy of the Framer code component behind kunaldutt.co/resume. It fetches `data/cv.json`.
