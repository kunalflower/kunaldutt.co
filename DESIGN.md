# Design rules

The rules kunaldutt.co follows. Each one came from something that looked wrong on the live site. Check a change against this list before it ships, whoever makes it, person or AI.

## Principles

When a new page or idea isn't covered below, these decide it. The rules further down are how they work out in detail, and they can change. These shouldn't need to.

1. **The work brings the colour.** The site is quiet, and each project colours its own page and nav.
2. **One of everything.** One typeface, one shadow, one hover, one nav. A new thing starts from a part that exists.
3. **Readable first.** Words reach 4.5:1 and icons and big titles 3:1, in light and dark mode, whatever is behind them.
4. **Quiet comes from space and size.** Not from lines, boxes or faded text.
5. **Glass is only for what floats.** The nav, its menu, and the one card over the circles on Work. Everything else is solid. If glass goes out of style, the material changes and the rest of the system stays.

## Shared values

These live in one place each. Change them there, never per element.

| What | Value | Where |
| --- | --- | --- |
| Hover | `--hover: 1%`, a 1% wash or 1% scale and nothing stronger | `framer/NavPill.tsx`, `:root` |
| Shadow | `--shadow: 2px 4px 12px rgba(0,0,0,.08)`, one layer and never stacked | `framer/NavPill.tsx`, `:root` |
| Text colour | Dark Blue `#466F9D` (P3 `.27451 .435294 .615686`), never black. Dark mode uses the light token, except About and the Thoughts list, which stay blue (Kunal Blue `#91C2EE`). A page with its own dark background (Future of Art) is white throughout, in both modes. | `about.js`, `case.js`, `thoughts.js`, `NavPill.tsx`, `KunalCV.tsx` |
| Type | Roles in `data/type.json` (meta, small, body, lead, h3, h2, h1, display, title, card, statement, label, fine) | `assets/site.js` `loadType()` sets `--role` and `--role-tracking` |
| Project colours | `color` and `colorDark` per project | `data/work.json` |
| Pill colour | Kunal Ultra Blue `color(display-p3 .541 .747 1)`, oklch(78.9% 0.121 249). On a project page, `--kd-pill-fill` and `--kd-pill-icon` on `<body>`, from the colour engine. | `assets/palette.js`, `assets/case.js`, `framer/NavPill.tsx` |
| Pressed / here | Kunal Blue, the pill token `#91C2EE` | `framer/NavPill.tsx` `PILL_FILL` |
| Essay colours | `color`, `colorDark` per essay, `small` for small text | `data/thoughts.json` |
| Dark-mode text | `readableText()` and `darkRoles()` check every project colour on the dark page (4.5:1 words, 3:1 titles) | `assets/palette.js`, report `scripts/contrast.mjs` |
| School colours | `color`, `color_dark`, `soft` per school | `data/about.json` |

## Rules

1. **Chevrons, not arrows.** Use `chevron()` from `assets/site.js` (Phosphor "caret", the same set as the nav icons). Don't use the arrow characters → ← ↑ ↓ ↗, as text or in CSS `content`. Write values in words, "20 V to 5 V", not with arrows.
2. **Icons are inline SVG.** CSS masks with data URIs render blurry in Safari.
3. **Align to the column.** Anything after a block of text (back links, pills, notes) starts at that text's left edge. Never give it its own padding or centring.
4. **Concentric radii.** Something round inside something round shares its centre. Inner radius = outer radius − the gap, like the nav pill: 45px buttons, 4px padding, 53px pill.
   **4b. Squircles for rectangles, circles for round things.** Cards and images use `corner-shape:superellipse(1.4)` with the radius × 1.25 (24px becomes 30px), which matches Figma's 60% smoothing, the iOS shape. In code that is `border-radius:calc(24px*var(--sq-k,1));corner-shape:var(--sq,round)`, so older browsers keep the plain 24px. In Framer it is Squircle 40% with the same larger radius. Videos get their corners from a clipping frame around them (`.bb-clip`, `.cs-clip`), never on the video itself, because Safari’s controls ignore `corner-shape`. The nav pill, tags and round buttons stay truly round. A round button in a card's corner is concentric with the 24px curve you see, not the 30px setting: the 38px chevron button on the work cards sits 5px in (19 + 5 = 24).
5. **Type comes only from the roles.** Write `font:var(--role);letter-spacing:var(--role-tracking)`, never a raw size. A heading is always bigger than the items under it. For example, a year heading uses `lead` over `body` courses, not `fine`.
6. **Space does the grouping.** No horizontal rules, divider lines or section labels where spacing already groups the content. The menu is the model.
7. **Colour comes from the data.** A link to a project uses that project's colour from `work.json`. Fall back to the text colour, never to a hard-coded colour. Essays do the same from `data/thoughts.json`: a title wears its own page’s colour wherever it’s listed.
8. **The optical engine is for display text** (`assets/optical.js`): titles, card titles, the nav name. Never body text. Framer text layers get it from the `withOptical` override (`framer/OpticalOverride.tsx`), as on Home's cards. Wait for Jost before showing text it spaces, or the letters jump.
9. **Nothing moves on load or on hover.** Load fonts before revealing text, then bring the page in as one fade (`assets/reveal.js`, opacity only, off under reduced motion), keep lists that swap in one place, and keep hover at `--hover`. Anything you tap turns off Android’s blue flash (`-webkit-tap-highlight-color:transparent`) and shows its own press effect instead.
10. **Pills sparingly.** Use a pill only for a link to a piece of work. It ends in the chevron circle, and the text never has an underline.
11. **Writing.** No colons in the user's copy. Short sentences are fine. Keep the user's own words, change as little as possible, never invent facts, and skip the "not X, it's Y" turn of phrase.
12. **Things on the nav's line move with the nav.** The back-to-top button copies the pill's size, its parts and its 32px from the bottom, and hides when the pill hides (`data-np-hidden`).
13. **The pill is Ultra Blue, and a project tints it.** Main pages keep Kunal Ultra Blue. A project page's pill takes the project's hue at Ultra Blue's lightness and loudness (OKLCH 78.9%, chroma 0.121), so every pill is a relative of the main one. Never the screen's limit: Ultra Blue only stays soft because blue's most vivid point sits dark, and the same push turns greens and yellows neon. Dark mode shows it at 80%, like the Ultra Blue token. The engine is `assets/palette.js`, called by `case.js` with the page's `color` and `color_dark`. (Tried and dropped, December 27: a pill that wears the page's background. On pale pages it disappeared.)
    **13b. Blend, the nav as glass** (`framer/NavPill.tsx`, the Look setting, on everywhere since December 30). One piece of tinted glass with no chips inside. A page's nav is one of three:
    - **Kunal Ultra Blue** on main pages, and wherever there is no project colour.
    - **The project's hue** on a project page. Every part comes from that one hue at fixed lightness and chroma, so any colour reads the same.
    - **Clear** with white icons, for a page that is its own artwork (rule 15). Set `"tone": "clear"` on the page in `data/nav.json`.

    The glass is adaptive. `contrast()` and `brightness()` in the backdrop filter lift dark spots behind it (and quiet bright ones on clear glass) before the tint goes on. That lets the light mode tint be 70% and still reach 3:1 for icons over pure black, where a plain tint would need 84%. If you change the tint, check black, white and a photo again. People who ask their device for less transparency or more contrast get a solid nav. The earlier solid nav is still there under Look, and `?nav=solid` shows it on any page for one visit.
14. **A page's colours come off when it goes.** Framer swaps pages in place, so anything a page sets on `<html>` or `<body>` (`--kd-page`, the pill's colour) is removed when the page's root leaves. See [docs/color-engine.md](docs/color-engine.md).
15. **Faithful to the original.** A page that rebuilds an older piece (a paper, the 2023 Readymag page) follows how the original looked, and that look overrides dark mode. The Future of Art essay is black from top to bottom with white text, like the paper. Set it in Jost even where the original used Futura.
16. **Other people's art.** Caption it with the title, year and artist, credit the copyright holder, and link to where the original lives. About 1600px on the long edge, sharp on a phone or a Mac and no bigger. Put it with the writing that discusses it. Strip location and camera data from every photo.
17. **Thanks go at the end.** A "Thanks" heading after the sources, the person's name linked to their own page, and their role said plainly ("my advisor").
18. **Draft before live.** Show a change before it ships. Before a Framer publish, check that the pending changes list only the pages you meant to change.
19. **Dark mode reads.** Every colour that colours words has a dark-mode value, and it passes on the dark page: 4.5:1 for words and links, 3:1 for titles. Write a dark colour (`colorDark`, `color_dark`, a Framer colour style's dark value) when you choose one. Where there isn't one, the colour engine keeps the hue and makes it lighter until it reads (`readableText` in `assets/palette.js`). In Framer, never set text colour by hand on a page with its own background; use a colour style with a dark value. Dark mode follows the device until someone uses the theme switch: `followDevice()` in `assets/dark.js` adds the device rule to every `body[framestack-theme="dark"]` rule, so write the switch rule only. Soft text (`--*-soft`: intros, ledes, captions) is about 60% of the text colour in light mode and 87% in dark, because thin light words on black read dimmer than the numbers say. Check with `node scripts/contrast.mjs` and a dark-mode look before it ships, on a device set to dark that has never used the switch.
20. **Small text wears the full ink.** On a light page, ledes, notes, years and captions use the page's ink at full strength, never faded with opacity or a see-through mix. Quiet comes from size and weight. School and essay colours go through `readableText()` on the light grey page (`PAGE.surface`), which only deepens the ones that don't read.
21. **A coloured card uses its own deep ink.** Words on a Home card take a deep version of the card's colour, not white: the Framer colours Ink/Kunal Blue `#044D7E`, Ink/Sage `#005136`, Ink/Pink `#84396C` and Ink/Ultra Blue `#004B7C`. In dark mode all four turn near black. Words on a photo stay white in both modes.
22. **An icon takes its text's colour.** The mail icon and the address share one colour (Ink/Pink), at full strength. Other companies' logos keep their own colours.
23. **One colour wash for every washed video and photo.** The frame goes grey, gets a light stretch (0.5% clipped at each end), then is mapped through three colours of one hue: a deep shade for the shadows, a soft middle, a pale highlight. Every wash uses the same OKLCH lightness and chroma at each stop (deep 0.42 / 0.13, middle 0.80 / 0.06, light 0.96 / 0.028, at 0, 55% and 100% of the grey), so only the hue changes and a set of clips reads as one family. The hue is a preset (blue 249, pink 346, lavender 300, mint 165, yellow 90) or a project's own `color`. **Yellow is the one exception, because it's Kunal's signature.** Yellow only reads as yellow when it's light and vivid, so at the shared stops it turns muddy and then cream (never cream). It gets its own stops: amber shadows (0.52 / 0.12, hue 72), a saturated butter-yellow middle (0.87 / 0.16, hue 90) and a pale lemon highlight that keeps its colour (0.955 / 0.11, hue 100). Any colour with a hue from 70 to 110 is washed the yellow way. A clip opens washed, settles to its real colour by 1.6 s and drifts back into the wash over its last second, so the loop point goes wash to wash. The formula is `washFor()` in `assets/palette.js` (the `WASH` constants); render with `tools/wash/wash.py`, which reads its colours from there. Kunal chose this mix of the first video rule and the sheep photo study on December 30. See [docs/color-engine.md](docs/color-engine.md), "The colour wash".
