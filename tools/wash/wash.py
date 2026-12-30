#!/usr/bin/env python3
"""The colour wash (DESIGN.md rule 23), for photos and looping clips.

The colours and timing come from washFor() in assets/palette.js (through stops.mjs), so this file holds no colours.

  Photo:  python3 tools/wash/wash.py photo IN.jpg OUT_BASE pink [--crop x0,y0,x1,y1] [--widths 1200,800]
          writes OUT_BASE-1200.webp, OUT_BASE-1200.jpg, ...
  Clip:   python3 tools/wash/wash.py clip IN.mov OUT.mp4 blue [--start S] [--dur D] [--poster OUT.jpg] [--hevc]
          from an original: washed at the start, natural in the middle, back into the wash at the loop.
  Rewash: python3 tools/wash/wash.py rewash OLD.mp4 OUT.mp4 blue [--poster OUT.jpg] [--hevc]
          from a clip that is already washed: keeps only its natural middle (about 2.6 s shorter), then washes that.
          Use it when the original isn't to hand; redo from the original when it is.

Needs Python 3 with numpy and Pillow, ffmpeg, and node.
"""
import argparse, json, pathlib, subprocess, sys
import numpy as np
from PIL import Image, ImageOps

ROOT = pathlib.Path(__file__).resolve().parents[2]


def wash_for(color):
    out = subprocess.run(["node", str(ROOT / "tools/wash/stops.mjs"), color], capture_output=True, text=True, check=True)
    return json.loads(out.stdout)


def lut(w):
    hexes = [w["deep"], w["mid"], w["light"]]
    rgb = [[int(h[i:i + 2], 16) for i in (1, 3, 5)] for h in hexes]
    x = np.arange(256) / 255
    return np.stack([np.interp(x, w["stops"], [c[i] for c in rgb]) for i in range(3)], 1)


def grey(rgb):  # Rec. 601 luma, what Pillow's "L" uses
    return rgb[..., 0] * 0.299 + rgb[..., 1] * 0.587 + rgb[..., 2] * 0.114


def photo(a):
    w = wash_for(a.color)
    im = ImageOps.exif_transpose(Image.open(a.src)).convert("RGB")  # exif_transpose, then a new image: no metadata kept
    if a.crop:
        im = im.crop(tuple(int(v) for v in a.crop.split(",")))
    g = ImageOps.autocontrast(im.convert("L"), cutoff=w["stretch"] * 100)
    table = lut(w)
    for width in (int(v) for v in a.widths.split(",")):
        gg = np.asarray(g.resize((width, round(g.height * width / g.width)), Image.LANCZOS))
        out = Image.fromarray(np.clip(table[gg] + 0.5, 0, 255).astype(np.uint8))
        out.save(f"{a.out}-{width}.webp", "WEBP", quality=68, method=6)
        out.save(f"{a.out}-{width}.jpg", "JPEG", quality=74, optimize=True, progressive=True)
        print(f"{a.out}-{width}.webp/.jpg")


def probe(path):
    s = json.loads(subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
                                   "stream=width,height,r_frame_rate:format=duration", "-of", "json", path],
                                  capture_output=True, text=True, check=True).stdout)
    st = s["streams"][0]
    n, d = st["r_frame_rate"].split("/")
    return st["width"], st["height"], round(int(n) / int(d)), float(s["format"]["duration"])


def smooth(x):
    x = min(1, max(0, x))
    return x * x * (3 - 2 * x)


def clip(a, rewash=False):
    w = wash_for(a.color)
    t = w["timing"]
    W, H, fps, dur = probe(a.src)
    start, length = (t["natural"] + 0.1, dur - t["natural"] - 0.1 - t["back"] - 0.05) if rewash else (a.start, a.dur or dur - a.start)
    dec = subprocess.run(["ffmpeg", "-v", "error", "-ss", str(start), "-t", str(length), "-i", a.src, "-vf", f"fps={fps}",
                          "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True, check=True).stdout
    frames = np.frombuffer(dec, np.uint8).reshape(-1, H, W, 3)
    n = len(frames)
    D = n / fps
    sample = np.concatenate([grey(frames[i].astype(float)).ravel()[::7] for i in range(0, n, max(1, n // 12))])
    lo, hi = np.percentile(sample, [w["stretch"] * 100, 100 - w["stretch"] * 100])
    table = lut(w)
    tmp = a.out + ".video.mp4"
    codec = ["-c:v", "libx265", "-tag:v", "hvc1", "-crf", "26"] if a.hevc else ["-c:v", "libx264", "-crf", "23"]
    enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(fps),
                            "-i", "-", *codec, "-preset", "slow", "-pix_fmt", "yuv420p", "-movflags", "+faststart",
                            "-an", "-map_metadata", "-1", tmp], stdin=subprocess.PIPE)
    span = t["natural"] - t["washed"]
    for i, f in enumerate(frames):
        s = i / fps
        m = max(1 - smooth((s - t["washed"]) / span), smooth((s - (D - t["back"])) / t["back"]))
        ff = f.astype(float)
        if m > 0:
            y = np.clip((grey(ff) - lo) / (hi - lo), 0, 1)
            ff = ff * (1 - m) + table[(y * 255).astype(int)] * m
        o = np.clip(ff + 0.5, 0, 255).astype(np.uint8)
        if i == 0 and a.poster:
            Image.fromarray(o).save(a.poster, quality=80, optimize=True, progressive=True)
        enc.stdin.write(o.tobytes())
    enc.stdin.close()
    if enc.wait():
        sys.exit("ffmpeg failed")
    # Keep the clip's own sound (the page plays it full screen with sound), cut to the same stretch. Nothing else.
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-ss", str(start), "-t", f"{D:.3f}", "-i", a.src,
                    "-map", "0:v", "-map", "1:a?", "-c:v", "copy", "-c:a", "aac", "-b:a", "128k", "-shortest",
                    "-map_metadata", "-1", "-movflags", "+faststart", a.out], check=True)
    pathlib.Path(tmp).unlink()
    print(a.out, f"{D:.2f} s")


p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
p.add_argument("mode", choices=["photo", "clip", "rewash"])
p.add_argument("src"); p.add_argument("out"); p.add_argument("color", help="a preset (blue, pink, lavender, mint) or a hex")
p.add_argument("--crop"); p.add_argument("--widths", default="1200,800")
p.add_argument("--start", type=float, default=0); p.add_argument("--dur", type=float)
p.add_argument("--poster"); p.add_argument("--hevc", action="store_true")
a = p.parse_args()
photo(a) if a.mode == "photo" else clip(a, rewash=a.mode == "rewash")
