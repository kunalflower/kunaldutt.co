# The colour engine (plan)

One place that decides each page's colours, so the nav pill, titles, links, the back-to-top button and the work tiles all agree. The optical spacing engine does this job for letter spacing, and this engine does it for colour.

Status: plan only. Nothing here is built yet, except the hook it plugs into (`--kd-page`, below).

## The problem today

A project's colour is written down in up to three places that can drift apart:

- `data/work.json` has `color` and `colorDark` (work tiles, links to the project).
- `cases/<slug>/index.md` has `color` and `color_dark` in its front matter (titles and headings on the case page).
- Framer pages have their own background and text colours, set by hand.

The pill can't know any of these, so for now it reads the background behind itself (`framer/NavPill.tsx`). That works, but it guesses.

## What the engine does

For every page it decides four colours, for light and dark mode:

| Name | Used for |
| --- | --- |
| `page` | the page background, and the closed pill (rule 13 in DESIGN.md) |
| `accent` | the title, headings and links to the project |
| `ink` | body text, checked for contrast against `page` |
| `soft` | captions and labels, a step lighter than `ink` |

It decides them in this order, and the first one that exists wins:

1. **Set by hand.** A colour in the page's front matter or in `data/colors.json`. Kunal's choice always beats the engine.
2. **Taken from the project's own photos.** The cover image gives a source colour (see below), and the engine builds the four colours around it.
3. **The site default.** Dark Blue text, white or light grey page, Kunal Blue pill.

Then it checks every pair of colours it made against each other. If `ink` on `page` doesn't pass contrast, the engine moves `ink` lighter or darker until it does. It never changes a colour that Kunal set by hand. It warns instead.

## Open-source parts

Searched what's out there. The best fit is **Material Color Utilities** by Google (`@material/material-color-utilities`, Apache 2.0, version 0.4.0, updated January 2026). It is the code Android uses to pick a phone's colours from the wallpaper, and it does three things the engine needs:

- **Picks the colour from a photo.** `QuantizerCelebi` reduces the image to its main colours, then `Score.score()` ranks them for how well each would work as a theme colour. It doesn't just take the most common one, so a mostly grey photo with a red bubble machine gives red, not grey. `sourceColorFromImageBytes()` does both in one call.
- **Builds the rest around it.** Its HCT colour space (hue, chroma, tone) means "the same colour, darker" really looks like the same colour. `SchemeFidelity` and `SchemeContent` are its modes that stay closest to the original colour, which suits project colours better than its more playful modes.
- **Checks contrast.** `Contrast` works out which tones pass against each other. `DislikeAnalyzer` nudges the murky yellow-greens people tend to dislike.

The other options:

- **Color Thief** (`colorthief` 3.5, MIT) handles Display P3 and OKLCH and has a CLI. It picks colours from photos well, but it doesn't build palettes or check contrast, so it would need a second library.
- **node-vibrant** (4.0, MIT) gives named swatches (Vibrant, Muted, DarkVibrant). It's a good second opinion, but its picks are less steady than Material's scoring.
- **Color.js** (`colorjs.io` 0.7, MIT) converts and measures colour in any colour space, including P3 and APCA contrast. It's useful if the site moves fully to P3 colours.

Recommendation: Material Color Utilities for the engine, plus Color.js only if P3 output is needed.

## How it would run

The engine runs **when the site is built, not in the browser**, so pages don't wait on image maths:

1. `scripts/colors.mjs` reads every project: the front matter, `data/work.json` and the cover photo.
2. It writes `data/colors.json`, one entry per page path, with the four colours for light and dark mode, plus where each came from (hand, photo or default).
3. At page load, `assets/color.js` (loaded by `site.js`, so every GitHub-rendered page has it) looks up the current path and sets `--kd-page`, `--kd-accent`, `--kd-ink` and `--kd-soft` on `<html>`. It clears them when the page goes.
4. The nav pill already reads `--kd-page` first and only falls back to reading the background. Framer-only pages (home, work) get entries in `colors.json` by path too, so the pill can know them.
5. `data/work.json` and the case pages read their colours from `colors.json`, so a project's colour is written in one place.

The build prints a short report with each page, its colours, where they came from and any contrast warnings, so a bad pick shows up before it ships.

## Steps, smallest first

1. `data/colors.json` by hand for the pages that already have colours, plus `assets/color.js` to set the variables. No photo picking yet. This alone makes the pill exact.
2. Add Material Color Utilities and the photo step, only for projects with no colour set.
3. Point `work.json` and the case pages at `colors.json` and delete the duplicate colour fields.
