#!/usr/bin/env python3
"""Tones a video in one project color, the whole way through. The original file is never changed, and its sound is copied as it is.

  python3 tools/tone/tone-video.py "#2A62B8" cases/rainbow-bubbles/shell-turning.mp4 [more.mp4 ...] [--crf 24]

--crf is the quality: 21 for short clips, 24 for a long film so the file stays near the original's size. Lower is finer and bigger.

Each toned copy goes in a "toned" folder next to the original, with the poster (x.jpg) toned the same way and the captions
(x.vtt) copied. See README.md here. Needs Python 3 and ffmpeg, nothing else.
"""
import math, pathlib, shutil, subprocess, sys

# Lightness and strength (OKLCH) of the shadows, middle and highlights. Only the hue comes from the project's color.
STOPS = [(0.42, 0.13), (0.80, 0.06), (0.96, 0.028)]
MIDDLE = 0.55    # how bright a grey lands on the middle color
STRETCH = 0.005  # share of pixels clipped at each end, so a dull clip still has real darks and lights
GREY = (0.299, 0.587, 0.114)


def hue(hex_):
    r, g, b = (((c + 0.055) / 1.055) ** 2.4 if c > 0.04045 else c / 12.92 for c in (int(hex_[i:i + 2], 16) / 255 for i in (1, 3, 5)))
    l = (0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b) ** (1 / 3)
    m = (0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b) ** (1 / 3)
    s = (0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b) ** (1 / 3)
    return math.atan2(0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s, 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s)


def rgb(L, C, h):
    while True:
        a, b = C * math.cos(h), C * math.sin(h)
        l, m, s = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, (L - 0.0894841775 * a - 1.2914855480 * b) ** 3
        lin = (4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s)
        if all(-1e-4 <= v <= 1.0001 for v in lin) or C <= 0:
            return [round(255 * (1.055 * v ** (1 / 2.4) - 0.055 if v > 0.0031308 else 12.92 * max(v, 0))) for v in (min(v, 1) for v in lin)]
        C -= 0.001  # a color the screen can't show gets a little softer, never a different hue


def ends(src):  # the darkest and lightest greys in the whole clip, so the tone never flickers from shot to shot
    d = subprocess.run(["ffmpeg", "-v", "error", "-i", src, "-vf", "fps=2,scale=160:160,format=rgb24", "-f", "rawvideo", "-"], capture_output=True, check=True).stdout
    count = [0] * 256
    for r, g, b in zip(d[::3], d[1::3], d[2::3]):
        count[int(r * GREY[0] + g * GREY[1] + b * GREY[2])] += 1
    def at(values):
        seen = 0
        for v in values:
            seen += count[v]
            if seen > STRETCH * sum(count):
                return v
    return at(range(256)), at(range(255, -1, -1))


def tone(color, src, crf):
    src = pathlib.Path(src)
    out = src.parent / "toned"
    out.mkdir(exist_ok=True)
    stops = [rgb(L, C, hue(color)) for L, C in STOPS]
    lo, hi = ends(str(src))
    y = f"clip((val-{lo})/{max(hi - lo, 1)}\\,0\\,1)"
    line = lambda c: (f"if(lt({y}\\,{MIDDLE})\\,{stops[0][c]}+({stops[1][c] - stops[0][c]})*{y}/{MIDDLE}\\,"
                      f"{stops[1][c]}+({stops[2][c] - stops[1][c]})*({y}-{MIDDLE})/{1 - MIDDLE})")
    mix = ":".join(f"{a}{b}={v}" for a in "rgb" for b, v in zip("rgb", GREY))
    look = f"format=rgb24,colorchannelmixer={mix},lutrgb=r={line(0)}:g={line(1)}:b={line(2)}"
    ff = ["ffmpeg", "-v", "error", "-y", "-i"]
    subprocess.run([*ff, str(src), "-vf", look + ",scale=out_color_matrix=bt709:out_range=tv,format=yuv420p", "-map", "0:v:0", "-map", "0:a?",
                    "-c:a", "copy", "-c:v", "libx264", "-preset", "medium", "-crf", crf, "-color_primaries", "bt709", "-color_trc", "bt709",
                    "-colorspace", "bt709", "-map_metadata", "-1", "-movflags", "+faststart", str(out / src.name)], check=True)
    if src.with_suffix(".jpg").exists():
        subprocess.run([*ff, str(src.with_suffix(".jpg")), "-vf", look, "-q:v", "3", "-map_metadata", "-1", str(out / (src.stem + ".jpg"))], check=True)
    if src.with_suffix(".vtt").exists():
        shutil.copy(src.with_suffix(".vtt"), out)
    fallback = src.with_name(src.stem + "-h264.mp4")  # the page looks for this name beside every silent clip
    if fallback.exists():
        shutil.copy(out / src.name, out / fallback.name)
    print(out / src.name, "#%02x%02x%02x #%02x%02x%02x #%02x%02x%02x" % tuple(sum(stops, [])), f"greys {lo} to {hi}")


if __name__ == "__main__":
    args, crf = sys.argv[1:], "21"
    if "--crf" in args:
        i = args.index("--crf")
        crf = args[i + 1]
        del args[i:i + 2]
    if len(args) < 2:
        sys.exit(__doc__)
    for f in args[1:]:
        tone(args[0], f, crf)
