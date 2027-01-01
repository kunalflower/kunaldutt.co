# The colour engine (plan)

One place that decides each page's colours, so the nav pill, titles, links, the back-to-top button and the work tiles all agree. The optical spacing engine does this job for letter spacing, and this engine does it for colour.

Status: first part live (December 27). Dark-mode text checks added December 29, see "Dark mode" below. `assets/palette.js` gives a project page's pill the project's hue at Kunal Ultra Blue's lightness and loudness, in light and dark mode; `case.js` calls it, the Framer pill reads `--kd-pill-fill` and `--kd-pill-icon`. The rest below is still a plan. The pill no longer reads `--kd-page` or `data-kd-surface` (the page-coloured pill was dropped).

Why Ultra Blue's loudness and not the screen's limit: see the Ultra colours study in the docs repo (`studies/ultra-colours`). Each hue's most vivid point sits at a different lightness, and only blue's sits dark enough that "all the way up" stays a pastel.

## The problem today

A project's colour is written down in up to three places that can drift apart:

- `data/work.json` has `color` and `colorDark` (work tiles, links to the project).
- `cases/<slug>/index.md` has `color` and `color_dark` in its front matter (titles and headings on the case page).
- Framer pages have their own background and text colours, set by hand.

The pill can't know any of these, so for now it reads the background behind itself (`framer/NavPill.tsx`). That works, but it guesses.

## Second opinion (ChatGPT, December 27) and what changed

ChatGPT looked at the live home, Work, Rainbow Bubbles, Translucent Horizons and Butterfly Manifesto pages. Its contrast numbers check out (re-measured with the WCAG formula):

| Live example | Contrast | Needs |
| --- | --- | --- |
| White statement on the home page's sage tile | 2.0:1 | 3:1 for large text |
| Butterfly orange `#C8641E` title on `#F5F5F5` | 3.64:1 | fine for a big title, not for small text |
| Butterfly green body text | 5.5:1 | passes |
| Butterfly subtitle, the green at 62% opacity | 2.6:1 | 4.5:1, so opacity is what breaks it |
| Pill blue `#91C2EE` icons on white chips (found after) | 1.9:1 | 3:1 for icons |

So the plan changes in four ways:

1. **Kunal's colours are the source of truth, not something the engine works out.** Each page gets an authored palette. The engine only derives the supporting colours (readable text, muted text, borders, focus) and checks them. It never replaces a colour Kunal chose.
2. **Color.js does the maths, not Material Color Utilities.** Material makes its own palette decisions, and this site already has deliberate ones (Rainbow Bubbles' blue and pink, Butterfly's orange and green). Color.js (`colorjs.io`, MIT) converts and measures colour in OKLCH and P3, maps colours into gamut, and calculates WCAG and APCA contrast. The one rule Adobe Leonardo would bring, "find the shade of this colour that reaches 4.5:1 on this background", is a short loop on top of Color.js. Leonardo stays the fallback if that loop turns out to be harder than it looks.
3. **Photos only suggest colours.** Butterfly Manifesto's photo is mostly white paper and a pink base. Its orange comes from Kunal, and no pixel count would find it. Picking colours from a photo (node-vibrant or Material's scorer) can suggest a palette for a new project. Kunal approves the suggestion once, and it's saved. Nothing is picked live.
4. **Sections declare their pill colour.** Over a photo there's no single colour behind the pill, so a section can say what the pill should be with `data-kd-surface="#hex"`. The pill uses that first, then `--kd-page`, and only then reads the background. Current page, menu open and pressed all use blue, but each also has its own cue: `aria-current` and the dot for current page, the X icon and the open panel for menu open, and the press itself for pressed.

Also, fixed on 2026-12-30: muted text (`--cs-soft` in `case.js`) was the ink at 62% opacity, which failed on Butterfly. On light pages it is now the full ink (DESIGN.md rule 20).

## Roles in a page palette

| Role | Purpose |
| --- | --- |
| `surface` | page background, and the closed pill |
| `heading` | the project's main expressive colour (titles, headings) |
| `accent2` | a second deliberate project colour, when there is one |
| `ink` | body text, checked at 4.5:1 on `surface` |
| `muted` | captions and labels, a solid colour checked at 4.5:1 (no opacity) |
| `navInk` | icons and words on the closed pill, checked at 3:1 |
| `focus` | keyboard focus ring and borders |
| `policy` | `adapt` (follows light and dark mode) or `authored` (keeps its look in both, like Future of Art) |

The shared blue for pressed, here and open stays outside every project palette, so a project's orange can never take over what blue means.

## How it would run

The engine runs **when the site is built, not in the browser**, so pages don't wait on colour maths:

1. `scripts/colors.mjs` reads the authored palettes in `data/colors.json` (and, until step 3 below, the colours still in front matter and `data/work.json`).
2. With Color.js it derives the missing roles, checks every pair against its contrast target, and writes `data/palette.css` plus `data/palette.json`: one entry per page path, light and dark, with where each colour came from (Kunal, derived or default). It never edits a colour Kunal set. It warns instead.
3. At page load, `assets/color.js` (loaded by `site.js`, so every GitHub-rendered page has it) looks up the current path and sets `--kd-page` and the other roles (`--kd-heading`, `--kd-ink`, `--kd-muted`, `--kd-nav-ink`, `--kd-focus`) on `<html>`. It clears them when the page goes.
4. The nav pill already reads `--kd-page` first and only falls back to reading the background. Framer-only pages (home, work) get entries in `colors.json` by path too, so the pill can know them. A GitHub colour file is only the source of truth once the Framer components and pages actually read it.
5. `data/work.json` and the case pages read their colours from `colors.json`, so a project's colour is written in one place.

The build prints a short report with each page, its colours, where they came from and any contrast warnings, so a bad pick shows up before it ships.

## Dark mode (December 29)

Ferril pointed out that dark mode was hard to read. The cause was mostly hand-set colours that only had a light value:

- Case pages and essays coloured their links with the light project colour (`color`) in dark mode too. Rainbow Bubbles' `#2A62B8` was 3.3:1 on the dark page, and the essays' `#466F9D` 3.8:1. The headings already used `color_dark`.
- About's course pills fell back to the light project colour when `work.json` had no `colorDark`. Please Look Inside's `#77168E` was 2.2:1.
- In Framer, the Presidio, /presidio and Painting System pages had their text set by hand to `rgb(17, 75, 117)`, which sat on the presidio token's dark value `rgb(45, 76, 112)` at 1.04:1.

What the engine does now (`assets/palette.js`):

- `readableText(color, { on, target })` checks a colour as text on the background it will sit on. If it passes, it comes back exactly as written. If not, the engine keeps its hue, lifts its lightness on a dark page (or lowers it on a light one) in OKLCH, and lowers chroma only as far as sRGB needs, until it reaches the target. Targets are WCAG AA, 4.5 for words and links, 3 for titles and headings.
- `darkRoles({ color, colorDark, ink, inkDark })` gives a page's dark heading, link and body colours, starting from Kunal's dark colours when he wrote them.
- `case.js` sets `--cs-cd` (headings), `--cs-ld` (links) and `--cs-id` (body) from `darkRoles`. Links in dark mode use `--cs-ld`. The `%%ideas` words get a checked dark colour too.
- `about.js` passes every pill and school colour through `readableText` for dark mode.
- `thoughts.js` gives the essay Contents toggle and the "All thoughts" link the checked dark link colour.
- `node scripts/contrast.mjs` prints every project, case, essay and school colour as text on the light and dark page, with what the engine uses in dark mode. It changes no file.
- In Framer, the Presidio text uses a new colour style, "presidio ink", `rgb(17, 75, 117)` in light and `rgb(166, 206, 227)` in dark, the presidio blue itself (5.3:1). The "presidio link" style uses it too.

Light mode is unchanged. The report lists light-mode colours under 4.5:1 too (pale pills like Strive2Thrive's on white, Translucent Horizons links), for Kunal to decide on.

## Steps, smallest first

1. `data/colors.json` by hand for the pages that already have colours, plus `assets/color.js` to set the variables. This alone makes the pill exact.
2. Add Color.js and the checks: derive `ink`, `muted` and `navInk`, fix the opacity-based muted text, and report every pair that misses its target (starting with the five in the table above).
3. Point `work.json`, the case pages and the Framer components at the palette and delete the duplicate colour fields.
4. Later, and only as a suggestion for new projects: pick candidate colours from the cover photo (node-vibrant or Material's scorer), for Kunal to approve once.

## The colour wash (December 30)

One formula for every washed video and photo, so they belong together (DESIGN.md rule 23). `washFor(color)` in `assets/palette.js` returns the three colours of a wash; `tools/wash/wash.py` renders photos and clips with them, and `tools/wash/stops.mjs` prints them for anything else.

How it came about: the first video rule (December 27) mapped grey from one deep shade straight to one bright pastel. The sheep photo study (December 30) used a three-step fade in the Home colours, softer and paler. Kunal looked at both on his pages and picked a mix: the deep shadows of the first, the soft middle and pale highlights of the second. Then he asked for it as one formula, so it stays consistent.

| Stop | Where on the grey | OKLCH lightness | OKLCH chroma |
| --- | --- | --- | --- |
| deep | 0 (black) | 0.42 | 0.13 |
| middle | 0.55 | 0.80 | 0.06 |
| light | 1 (white) | 0.96 | 0.028 |

Only the hue changes. Chroma is lowered where sRGB can't show it (yellows and some blues at the deep end).

| Preset | Hue | deep | middle | light |
| --- | --- | --- | --- | --- |
| blue | 249 | `#004F89` | `#A0C2E3` | `#E8F3FF` |
| pink | 346 | `#7C285C` | `#DBAFC6` | `#FFECF5` |
| lavender | 300 | `#593888` | `#C3B6DF` | `#F4EFFF` |
| mint | 165 | `#005C41` | `#9ACBB4` | `#E1F8ED` |

| yellow (the exception) | 72 / 90 / 100 | `#905C00` | `#FDCE3E` | `#FFF2A6` |

A project colour works too (`washFor("#2C3983")`): it takes that colour's hue.

Yellow is Kunal's signature, so it stays, with its own stops. On the shared stops it came out khaki in the middle and cream at the top: yellow only reads as yellow when it's light and vivid. Its stops are amber shadows (lightness 0.52, chroma 0.12, hue 72), a saturated butter-yellow middle (0.87, 0.16, hue 90) and a pale lemon highlight that keeps its colour (0.955, 0.11, hue 100). Any input with a hue from 70 to 110 gets them. Oranges outside that band still fade toward cream at the light end, so check one before using it.

Video timing: washed until 0.6 s, eased (smoothstep) to natural by 1.6 s, back into the wash over the last 1 s.

Where it's used (December 30): Baby Bubbles' six "It works" clips (blue, pink, lavender, yellow, mint, blue) and Rainbow Bubbles' laser cutting (yellow), shell turning (blue) and assembly (mint) clips. These were redone from the clips already on the site, keeping only their natural middle, so each is about 2.6 s shorter. Redo them from the originals in Photos when convenient (`wash.py clip`). The Rainbow Bubbles film has its washes baked into each cut, so it needs a re-render from its shots (process/film in the docs repo) with these colours. Butterfly Manifesto's clip has no wash.

