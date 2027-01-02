# Toned videos

One color, the whole way through, with the original sound. This is the treatment on the Rainbow Bubbles film in the Work gallery.

## Which projects

Only Rainbow Bubbles is toned, in `#2A62B8`, the `color` in `cases/rainbow-bubbles/index.md`. Butterfly Manifesto, Little Bubbles and Please Look Inside stay in their original colors. Kunal picks which projects join.

## A new video

1. Put the original in the project's folder, such as `cases/rainbow-bubbles/new-clip.mp4`.
2. Run `python3 tools/tone/tone-video.py "#2A62B8" cases/rainbow-bubbles/new-clip.mp4`. Add `--crf 24` for a long film. Keep the result under 50 MB.
3. In `index.md`, point at the copy, `toned/new-clip.mp4`. A film with sound keeps its ending, `toned/film.mp4#film`.

Originals are never changed. To go back, take `toned/` out of the path.

## What it does

The picture goes grey, and the darkest and lightest 0.5% are stretched to full range, measured once for the whole clip so it doesn't flicker. Then the greys become three shades of the project's hue: deep for shadows, soft in the middle, pale for highlights.

| Shade | Lightness | Strength | For `#2A62B8` |
|---|---|---|---|
| Shadows | 0.42 | 0.13 | `#1a4a92` |
| Middle, at 55% grey | 0.80 | 0.06 | `#a7bfe5` |
| Highlights | 0.96 | 0.028 | `#eaf2ff` |

Lightness and strength are OKLCH and stay the same for every project, so only the hue changes. Yellow projects need their own shades, which this tool doesn't have yet.
