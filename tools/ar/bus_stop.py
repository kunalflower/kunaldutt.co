#!/usr/bin/env python3
"""Builds the Please Look Inside bus stop: spatial/models/bus-stop.usdz and .glb.  python3 tools/ar/bus_stop.py

The acrylic and the bench are Kunal's CAD, part by part. The bench isn't in the photos: it was never printed. The board and the
lantana follow the photos on /pleaselookinside: bus-stop/board.jpg is the printed board, flattened from those photos, and
bus-stop/plants.jpg holds real leaves from them, plus petals, bark and plywood. Real size: the acrylic is 25.4 cm tall.
Work is in centimetres with Y up and the open front facing +Z; the files are written in metres.
"""
import pathlib
import numpy as np
from model3d import merge, write_glb, write_usdz

HERE = pathlib.Path(__file__).resolve().parent
OUT = HERE.parent.parent / "spatial" / "models" / "bus-stop"
rng = np.random.default_rng(11)
BOARD = (53, .7, 31.3)
SHIFT = np.array([1.1, 0, -.25])     # where the acrylic stands on the board, from the photos
FLOOR, RIM = 24.45, 25.38            # the roof the flowers lie on, and the top of its rim

MATS = {
    "board": {"color": (1, 1, 1), "alpha": 1, "metallic": 0, "roughness": .85, "tex": (HERE / "bus-stop/board.jpg").read_bytes()},
    "plants": {"color": (1, 1, 1), "alpha": 1, "metallic": 0, "roughness": .6, "tex": (HERE / "bus-stop/plants.jpg").read_bytes()},
    "white acrylic": {"color": (.88, .9, .9), "alpha": 1, "metallic": 0, "roughness": .18},
    "printed bench": {"color": (.66, .68, .67), "alpha": 1, "metallic": 0, "roughness": .5},
    "clear acrylic": {"color": (.66, .80, .80), "alpha": .12, "metallic": 0, "roughness": .04},
    "acrylic edge": {"color": (.42, .60, .60), "alpha": .42, "metallic": 0, "roughness": .1},
}
parts = []


def add(name, mat, v, n, f, uv=None, shift=True):
    v = np.asarray(v, float) + (SHIFT if shift else 0) + [0, BOARD[1], 0]
    parts.append({"name": name, "mat": mat, "v": v / 100, "n": np.asarray(n, float), "f": np.asarray(f, int), "uv": None if uv is None else np.asarray(uv, float)})


# ---------------------------------------------------------------- acrylic
def box(name, lo, hi, mat="clear acrylic", skip=(), c=.035):
    """A sheet with polished edges. Wide faces are clear; narrow faces and the bevels catch the light, as cut acrylic does."""
    lo, hi = np.array(lo, float), np.array(hi, float)
    mid, half = (lo + hi) / 2, (hi - lo) / 2
    thin = half.min() * 2
    faces = {mat: [], "acrylic edge" if mat == "clear acrylic" else mat: []}
    edge = list(faces)[-1]

    def quad(p, n, m):
        p = np.array(p)
        if np.dot(np.cross(p[1] - p[0], p[2] - p[0]), n) < 0:
            p = p[::-1]
        faces[m].append((p, n))
    for ax in range(3):
        u, w = [k for k in range(3) if k != ax]
        for s in (-1, 1):
            if (ax, s) in skip:
                continue
            q = []
            for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
                p = mid.copy()
                p[ax] += s * half[ax]; p[u] += a * (half[u] - c); p[w] += b * (half[w] - c)
                q.append(p)
            n = np.zeros(3); n[ax] = s
            quad(q, n, edge if min(half[u], half[w]) * 2 <= thin * 1.01 else mat)
    for ax in range(3):
        u, w = [k for k in range(3) if k != ax]
        for a in (-1, 1):
            for b in (-1, 1):
                if (u, a) in skip or (w, b) in skip:
                    continue
                q = []
                for s, k in ((-1, 0), (1, 0), (1, 1), (-1, 1)):
                    p = mid.copy()
                    p[ax] += s * (half[ax] - c); p[u] += a * (half[u] - c * k); p[w] += b * (half[w] - c * (1 - k))
                    q.append(p)
                n = np.zeros(3); n[u], n[w] = a * .7071, b * .7071
                quad(q, n, edge)
    for m, qs in faces.items():
        if qs:
            v = np.vstack([p for p, _ in qs])
            add(name if m == "clear acrylic" else m, m, v, np.repeat([n for _, n in qs], 4, 0), [[4 * i + a for a in t] for i in range(len(qs)) for t in ((0, 1, 2), (0, 2, 3))])


# Fifteen strips, clear and white in turn, make the left wall and the roof: Kunal's nod to corrugated metal.
for i in range(15):
    z0, z1 = -7.11 + i * .9675, -7.11 + (i + 1) * .9675
    mat, inner = ("white acrylic" if i % 2 else "clear acrylic"), [(2, s) for s, end in ((-1, i == 0), (1, i == 14)) if not end]
    box(f"wall {i}", (-12.06, 0, z0), (-11.75, 24.12, z1), mat, inner)
    box(f"roof {i}", (-12.06, 24.13, z0), (12.07, 24.45, z1), mat, inner)
box("back", (-12.06, 0, -7.42), (12.06, 24.76, -7.12))
box("back post", (11.09, 0, -7.10), (12.06, 24.12, -6.79))
box("front post", (11.09, 0, 6.78), (12.06, 24.12, 7.41))
box("ledge right", (11.11, 24.46, -7.10), (12.07, 24.76, 7.42))
box("ledge left", (-12.07, 24.46, -7.10), (-11.10, 24.76, 7.42))
box("ledge front", (-11.09, 24.46, 6.44), (11.10, 24.76, 7.41))
box("rim right", (11.75, 24.78, -7.09), (12.07, RIM, 7.10))
box("rim left", (-12.06, 24.78, -7.09), (-11.75, RIM, 7.10))
box("rim back", (-12.07, 24.78, -7.42), (12.07, RIM, -7.10))
box("rim front", (-12.07, 24.78, 7.11), (12.07, RIM, 7.42))

# The bench, in the back left corner: one L-shaped profile (z, y) run from x0 to x1, with a curve where the seat meets the back.
def bench(x0=-11.746, x1=.319, back=-7.103, rest=-6.595, front=-2.023, seat=4.493, top=8.128, r=.476, soft=.09):
    seat, prof = seat - .254, []                                       # the CAD floats it .254 above the ground; it stands here

    def arc(cz, cy, rad, a0, a1, steps, sign=1):
        for a in np.radians(np.linspace(a0, a1, steps)):
            prof.append((cz + rad * np.cos(a), cy + rad * np.sin(a), sign * np.cos(a), sign * np.sin(a)))
    prof.append((front, 0, 1, 0))
    arc(front - soft, seat - soft, soft, 0, 90, 5)
    arc(rest + r, seat + r, r, 270, 180, 11, -1)
    arc(rest - soft, top - soft, soft, 0, 90, 5)
    arc(back + soft, top - soft, soft, 90, 180, 5)
    prof.append((back, 0, -1, 0))
    prof = np.array(prof)
    m, v, n, f = len(prof), [], [], []

    def tri(a, b, c):
        flip = np.dot(np.cross(np.subtract(v[b], v[a]), np.subtract(v[c], v[a])), n[a] + n[b] + n[c]) < 0
        f.append((a, c, b) if flip else (a, b, c))
    rows = [(x0, soft, -1), (x0 + soft * .3, soft * .3, -.7071), (x0 + soft, 0, 0), (x1 - soft, 0, 0), (x1 - soft * .3, soft * .3, .7071), (x1, soft, 1)]
    for x, inset, nx in rows:
        for z, y, nz, ny in prof:
            v.append((x, y - ny * inset, z - nz * inset))
            n.append(np.array([nx, ny * np.sqrt(1 - nx * nx), nz * np.sqrt(1 - nx * nx)]))
    for k in range(len(rows) - 1):
        for i in range(m - 1):
            a, b = k * m + i, (k + 1) * m + i
            tri(a, a + 1, b + 1); tri(a, b + 1, b)
    for k, x, s in ((0, x0, -1), (len(rows) - 1, x1, 1)):              # the ends, fanned from a point that sees the whole profile
        v.append((x, 1, back + .2)); n.append(np.array([s, 0, 0]))
        for i in range(m):
            tri(len(v) - 1, k * m + i, k * m + (i + 1) % m)
    add("bench", "printed bench", v, n, f)


bench()

# ---------------------------------------------------------------- board
W, T, D = BOARD
x, z = W / 2, D / 2
top = [[-x, 0, -z], [-x, 0, z], [x, 0, z], [x, 0, -z]]
add("board", "board", top, [[0, 1, 0]] * 4, [[0, 1, 2], [0, 2, 3]], [[0, 0], [0, 1], [1, 1], [1, 0]], False)
for a, b, n in ((top[1], top[2], (0, 0, 1)), (top[2], top[3], (1, 0, 0)), (top[3], top[0], (0, 0, -1)), (top[0], top[1], (-1, 0, 0))):
    a, b = np.array(a), np.array(b)
    k = np.linalg.norm(b - a) / W
    add("plants", "plants", [a, a - [0, T, 0], b - [0, T, 0], b], [n] * 4, [[0, 1, 2], [0, 2, 3]], [[0, .88], [0, .995], [k, .995], [k, .88]], False)
low = np.array(top) - [0, T, 0]
add("plants", "plants", low, [[0, -1, 0]] * 4, [[0, 2, 1], [0, 3, 2]], [[.02, .885], [.02, .895], [.9, .895], [.9, .885]], False)

# ---------------------------------------------------------------- lantana
unit = lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)
where = lambda px, py: ((px - 985) / 43.4, (py - 408) / 43.4)       # the overhead photo's pixels to centimetres on the roof


def settle(v, gap=.03):
    """Nothing sinks into the acrylic: rest on the roof, or on the rim where a plant hangs over it."""
    ax, az = abs(v[:, 0]), abs(v[:, 2])
    inside, over = (ax < 11.7) & (az < 7.05), (ax < 12.15) & (az < 7.5)
    v[:, 1] = np.maximum(v[:, 1], np.where(inside, FLOOR + .32 * ((ax > 11.05) | (v[:, 2] > 6.4)) + gap, np.where(over, RIM + gap, -99)))
    return v


def surface(v, f, uv, two_sided=True):
    """Smooth normals. Thin things get a real back, because not every AR viewer draws the back of a face."""
    v, f, uv = np.asarray(v, float), np.asarray(f, int), np.asarray(uv, float)
    face = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]])
    n = np.zeros_like(v)
    for k in range(3):
        np.add.at(n, f[:, k], face)
    n = unit(n)
    if two_sided:
        f, v, n, uv = np.vstack([f, f[:, ::-1] + len(v)]), np.vstack([v, v - n * .006]), np.vstack([n, -n]), np.vstack([uv, uv])
    add("plants", "plants", v, n, f, uv)


def frame(d, up=(0, 1, 0)):
    d = unit(np.asarray(d, float))
    s = np.cross(d, up)
    s = unit(s) if np.linalg.norm(s) > 1e-3 else np.array([1., 0, 0])
    return d, s, np.cross(s, d)


def tube(points, r0, r1, bark, sides=5, steps=4):
    p = np.asarray(points, float)
    q = np.vstack([2 * p[0] - p[1], p, 2 * p[-1] - p[-2]])
    line = [.5 * (2 * q[i] + (q[i + 1] - q[i - 1]) * t + (2 * q[i - 1] - 5 * q[i] + 4 * q[i + 1] - q[i + 2]) * t ** 2 + (3 * q[i] - q[i - 1] - 3 * q[i + 1] + q[i + 2]) * t ** 3)
            for i in range(1, len(q) - 2) for t in np.arange(steps) / steps]
    line = settle(np.array(line + [p[-1]]), max(r0, r1))
    way = unit(np.gradient(line, axis=0))
    v, uv, f = [], [], []
    for i, (c, d) in enumerate(zip(line, way)):
        _, s, u = frame(d)
        r, t = r0 + (r1 - r0) * i / (len(line) - 1), i / (len(line) - 1)
        for k in range(sides + 1):
            a = 2 * np.pi * k / sides
            v.append(c + r * (np.cos(a) * s + np.sin(a) * u))
            uv.append((.76 + .23 * k / sides, .51 + .22 * t) if bark else (.01 + .22 * k / sides, .76 + .1 * t))
    m = sides + 1
    for i in range(len(line) - 1):
        for k in range(sides):
            a = i * m + k
            f += [[a, a + 1, a + m], [a + 1, a + m + 1, a + m]]
    surface(v, f, uv, False)
    return line, way


# Half-widths of the two photographed leaves from stalk to tip, as a share of their length.
SHAPE = lambda rows: np.interp(np.linspace(0, 1, rows), [0, .05, .12, .3, .5, .75, .9, 1], [.0, .1, .165, .19, .172, .12, .06, 0])


def leaf(base, direction, size, dark, up=(0, 1, 0), droop=None):
    rows, across = (15, 4) if size > 1.3 else (7, 2)
    d, s, u = frame(direction, up)
    kind, droop, fold, twist = rng.integers(2), rng.uniform(.1, .5) if droop is None else droop, rng.uniform(.1, .4), rng.uniform(-.3, .3)
    s, u = s * np.cos(twist) + u * np.sin(twist), u * np.cos(twist) - s * np.sin(twist)
    v, uv, f = [], [], []
    mid_u = (.505, .43)[kind]
    for i, w in enumerate(SHAPE(rows)):
        t = i / (rows - 1)
        w = w * (1 + (.07 if i % 2 else -.07) * (0 < i < rows - 1))    # the toothed edge
        for j in np.linspace(-1, 1, across + 1):
            curl = .035 * np.sin(t * 9 + j * 2.2)
            v.append(base + size * (d * t + s * j * w * 1.25 + u * (abs(j) * w * fold - droop * t * t + curl * abs(j) * .6)))
            uv.append(((kind + 2 * dark + mid_u + j * w * 1.12) / 4, (.89 - .85 * t) / 2))
    for i in range(rows - 1):
        for j in range(across):
            a = i * (across + 1) + j
            f += [[a, a + 1, a + across + 1], [a + 1, a + across + 2, a + across + 1]]
    surface(settle(np.array(v)), f, uv)


def ball(c, r, tile, d=(0, 1, 0), squash=1.0):
    d, s, u = frame(d, (.3, .2, 1))
    v, uv, f = [], [], []
    for i in range(5):
        for k in range(8):
            a, b = np.pi * i / 4, 2 * np.pi * k / 7
            v.append(c + r * (d * np.cos(a) * squash + np.sin(a) * (s * np.cos(b) + u * np.sin(b))))
            uv.append((tile + .01 + .22 * k / 7, .76 + .1 * i / 4))
    for i in range(4):
        for k in range(7):
            a = i * 8 + k
            f += [[a, a + 8, a + 1], [a + 1, a + 8, a + 9]]
    f = np.array(f)
    if np.dot(np.cross(np.subtract(v[f[8][1]], v[f[8][0]]), np.subtract(v[f[8][2]], v[f[8][0]])), np.subtract(v[f[8][0]], c)) < 0:
        f = f[:, ::-1]
    surface(settle(np.array(v)), f, uv, False)


def floret(c, d, r):
    """Five soft lobes around a pale throat, a little cupped and never quite alike."""
    d, s, u = frame(d, unit(rng.normal(size=3)))
    lobes = rng.uniform(.88, 1.1, 5)
    v, uv, f, tile, n = [c - d * r * .22], [], [], rng.integers(3), 15
    uv.append(((tile + .5) / 4, .625))
    for ring, (rad, lift) in enumerate(((.24, 0), (.62, .1), (1, .02))):
        for k in range(n):
            a = 2 * np.pi * k / n
            edge = 1 if ring == 0 else 1 - (.09, .3)[ring - 1] * (k % 3 == 0)
            q = rad * edge * (lobes[k // 3] if ring else 1)
            v.append(c + r * (q * (np.cos(a) * s + np.sin(a) * u) + d * (lift + (.09 * np.sin(a * 5 + 1) + rng.normal(0, .035)) * (ring == 2))))
            uv.append(((tile + .5 + .47 * rad * edge * np.cos(a)) / 4, .625 + .1175 * rad * edge * np.sin(a)))
    f += [[0, 1 + k, 1 + (k + 1) % n] for k in range(n)]
    for ring in range(2):
        for k in range(n):
            a, b = 1 + ring * n + k, 1 + ring * n + (k + 1) % n
            f += [[a, a + n, b], [b, a + n, b + n]]
    f = np.array(f)
    if np.dot(np.cross(v[f[0][1]] - v[0], v[f[0][2]] - v[0]), d) < 0:
        f = f[:, ::-1]
    surface(v, f, uv)


vines = []


def head(px, py, radius, lift, lean=(0, 0)):
    """One flower head on its own stalk, from the nearest vine."""
    X, Z = where(px, py)
    R = radius / 43.4
    c = np.array([X, FLOOR + lift, Z])
    d = unit(np.array([lean[0], 1, lean[1]], float) + rng.normal(0, .12, 3))
    near = min((p for line in vines for p in line), key=lambda p: np.linalg.norm(p - c) + 2 * (np.linalg.norm(p - c) < 1.2))
    foot = c - d * R * .55
    tube([near, (near + foot) / 2 + [0, -.15, 0], foot], .05, .07, False)
    ball(foot + d * .1, R * .5, 0, d, .8)
    for k in range(6):
        a = k * np.pi / 3
        _, s, u = frame(d)
        leaf(foot - d * .05, s * np.cos(a) + u * np.sin(a) + d * .55, R * .95, 0, d, .1)
    ball(c - d * R * .05, R * .42, .25, d, .7)
    n = int(np.clip(11 * R ** 1.2 + 5, 9, 22))
    _, s, u = frame(d)
    for i in range(n):
        h = 1 - (i + .35) / n * 1.05
        a = i * 2.39996
        q = d * h + np.sqrt(max(0, 1 - h * h)) * (s * np.cos(a) + u * np.sin(a))
        q = unit(q + rng.normal(0, .13, 3))
        floret(c + q * R * np.array([1, .75, 1]) * rng.uniform(.72, 1.02), q + d * .25 + rng.normal(0, .16, 3), rng.uniform(.46, .6))


# Vines traced over the overhead photo: pixels, height above the roof, woody or green.
for pts, h, woody in (
    ([(740, 130), (1000, 130), (1150, 125), (1380, 125), (1485, 60)], .7, 0),
    ([(690, 235), (900, 265), (1100, 270), (1300, 265), (1490, 250)], .5, 1),
    ([(475, 357), (700, 350), (900, 335), (1120, 340), (1280, 300)], .9, 0),
    ([(510, 440), (800, 440), (960, 410), (1100, 345)], .4, 0),
    ([(330, 400), (430, 470), (560, 500), (690, 490)], 1.1, 0),
    ([(840, 520), (1050, 480), (1300, 440), (1545, 437)], 1.15, 1),
    ([(480, 550), (650, 545), (840, 520), (950, 470)], .5, 0),
    ([(935, 578), (1180, 575), (1405, 568)], .8, 1),
    ([(505, 700), (620, 716), (760, 695), (940, 685), (1100, 600), (1180, 575)], 1.05, 0),
    ([(1450, 330), (1500, 470), (1525, 520)], 1.2, 0),
    ([(660, 680), (670, 500), (690, 340), (760, 200)], .8, 0),
    ([(1150, 560), (1230, 640), (1350, 690)], .8, 0),
    ([(560, 150), (640, 230), (690, 300)], .8, 0),
):
    line = []
    for i, (px, py) in enumerate(pts):
        X, Z = where(px, py)
        line.append([X, FLOOR + max(.12, h + rng.uniform(-.25, .3)), Z])
    line, way = tube(line, .1 if woody else .075, .05, woody, steps=5)
    vines.append(line)
    run = np.r_[0, np.cumsum(np.linalg.norm(np.diff(line, axis=0), axis=1))]
    turn = rng.uniform(0, np.pi)
    for at in np.arange(.5, run[-1], 1.45):                            # lantana leaves grow in opposite pairs
        i = np.searchsorted(run, at)
        turn += np.pi / 2 + rng.normal(0, .3)
        _, s, u = frame(way[i])
        for k in (0, np.pi):
            if rng.random() < .16:
                continue
            side = s * np.cos(turn + k) + u * abs(np.sin(turn + k)) * .8
            size = rng.uniform(1.4, 2.75)
            start = line[i] + unit(side) * .3
            tube([line[i], line[i] + unit(side) * .2, start], .035, .03, False, 4, 1)
            leaf(start, unit(side) + way[i] * rng.uniform(.1, .7), size, int(rng.random() < .62))

for px, py, r, lift, lean in (
    (510, 190, 38, 1.5, (-.5, 0)), (735, 275, 62, 2.3, (0, 0)), (565, 312, 36, 1.5, (-.3, .1)), (825, 340, 46, 1.9, (.4, .2)), (765, 470, 48, 1.5, (0, .3)),
    (975, 500, 54, 1.6, (-.2, .3)), (1065, 505, 58, 1.8, (.1, .4)), (1135, 495, 42, 1.4, (.4, .2)), (1255, 308, 46, 2.0, (-.2, 0)), (1325, 382, 50, 1.7, (0, .2)),
    (1412, 362, 54, 2.2, (.2, .1)), (1265, 455, 46, 1.6, (-.1, .4)), (1497, 60, 42, 2.4, (.3, -.2)), (1470, 230, 28, 1.7, (.4, 0)), (1540, 530, 44, 1.6, (.9, .1)),
    (1235, 625, 44, 1.6, (.1, .5)), (1365, 712, 58, 1.35, (.1, 1.1)), (605, 612, 50, 1.9, (-.1, .4)), (680, 682, 58, 1.7, (0, .7)), (478, 690, 50, 1.35, (-.8, .8)),
):
    head(px, py, r, lift, lean)
for px, py, lift in ((910, 75, 2.6), (1200, 65, 2.0), (1330, 225, 2.4), (795, 390, 2.2), (1095, 365, 2.5), (1360, 580, 1.8)):    # green heads, still closed
    X, Z = where(px, py)
    c = np.array([X, FLOOR + lift, Z])
    near = min((p for line in vines for p in line), key=lambda p: np.linalg.norm(p - c) + 3 * (np.linalg.norm(p - c) < 1.5))
    tube([near, (near + c) / 2 + [0, .25, 0], c], .05, .045, False)
    ball(c, .3, 0, (0, 1, 0), .9)
    for k in range(7):
        a = k * 2 * np.pi / 7
        leaf(c, np.array([np.cos(a), .9, np.sin(a)]), .62, 0, droop=-.2)
X, Z = where(660, 712)                                                 # the leaf that hangs over the front rim
leaf(np.array([X, RIM + .35, Z + .3]), (-.45, -.1, 1), 3.0, 0, droop=.75)
X, Z = where(355, 400)
leaf(np.array([X, FLOOR + 1.3, Z]), (-.8, .1, .5), 2.4, 1, droop=.7)

if __name__ == "__main__":
    done = merge(parts)
    write_glb(OUT.with_suffix(".glb"), done, MATS)
    write_usdz(OUT.with_suffix(".usdz"), done, MATS, "Please Look Inside")
    every = np.vstack([p["v"] for p in done]) * 100
    print(len(done), "parts,", sum(len(p["f"]) for p in done), "triangles,", np.round(np.ptp(every, axis=0), 1), "cm,",
          *(f"{OUT.with_suffix(s).stat().st_size // 1024} KB {s}" for s in (".glb", ".usdz")))
