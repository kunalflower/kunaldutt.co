# Fusion 360 to 3D and AR on the site

Each model is three files in `spatial/models/`, all with the same name. One that moves can have a fourth.

| File | Who sees it |
| --- | --- |
| `<name>.usdz` | Safari 27 on iPhone, iPad and Mac, Vision Pro, and AR Quick Look |
| `<name>-ar.usdz` | AR Quick Look, when tapping the model changes its speed |
| `<name>.glb` | Chrome, Firefox, Edge, older Safari, and AR on Android |
| `<name>.jpg` | Everyone, while the model loads, and browsers with no 3D |

`assets/model3d.js` picks the right one. On a page, put `modelHTML("bubble-machine", "Rainbow Bubbles")` in the markup and call `watchModels()` once.

## The recipe

Once per computer, run `pip install usd-core numpy trimesh shapely mapbox_earcut` and, in this folder, `npm i meshoptimizer playwright && npx playwright install chromium`.

1. **Name it.** `python3 tools/ar/make.py new paper-butterfly "Paper Butterfly"` starts its settings in `tools/ar/models/`.
2. **Export it.** Open the design in Fusion and show only what visitors should see. Set `NAME` in `fusion_export.py` and run it in Fusion. It reads the design and never changes it.
3. **Build it.** `python3 tools/ar/make.py build ~/tmp/kunaldutt-ar-export/paper-butterfly.json` makes every file at real size, takes the poster, and says what to fix.
4. **Show it.** Paste the line it prints into `spatial/spatial.js`.

Then change the settings and run step 3 again until it looks right.

## The settings

Only `title` is needed. `models/bubble-machine.json` uses nearly all of them.

| Setting | What it does |
| --- | --- |
| `title` | The model's name |
| `turn` | Degrees to turn it, so the front faces the visitor |
| `view` | Where the page looks from, like `{ "camera-orbit": "-24deg 74deg 78%" }` |
| `same` | Merges look-alike materials, because Google's AR viewer wants 10 or fewer |
| `parts`, `look` | Another appearance for a part, or another colour for an appearance |
| `engraving` | Adds a laser file (SVG) to a flat face |
| `moving`, `seconds` | What turns, around what, and how long one loop takes |
| `speeds` | The speed buttons on the page, and tapping to change speed in iPhone AR |

`make.py` also writes `assets/models3d.js`, which tells the page about speeds and views. Don't edit that one by hand.

Curves stay within 0.1 mm of the design (0.2 mm on parts under 2 cm). Fusion's appearances become the colours. Clear acrylic becomes see-through. Use `parts` and `look` when the real object differs from Fusion. Round parts keep Fusion's own surface directions, so they shade smoothly.

## Make it move

`moving` in the model's JSON lists the groups that turn. Each has an `axis` and `pivot` in Fusion's own centimetres, whole `turns` per loop, and the `parts` that ride on it, matched against Fusion's component paths. All groups share one loop of `seconds`, because Safari's `<model>` plays a single animation. `moodsHTML()` adds the buttons. Android's Scene Viewer plays the loop as made, at 1x.

The page's buttons can't reach into Apple's AR viewer. `speeds` in the JSON makes `<name>-ar.usdz`, where each tap on the model moves it to the next speed in the list (`ar_taps.py`). It opens at the first. That file has no animation of its own, because Apple's viewer puts a video player under any animation of 10 seconds or more.

Already have a USDZ? `python3 tools/ar/usdz_to_glb.py spatial/models/<name>.usdz` makes the GLB.

`assets/vendor/model-viewer-4.4.0.min.js` is Google's model-viewer (Apache 2.0), kept here so the page loads nothing from other sites.

## The bus stop

`python3 tools/ar/bus_stop.py` builds it. For the poster, run `python3 -m http.server` in the site root and `node tools/ar/poster.mjs http://localhost:8000 bus-stop`. The acrylic and the bench use the sizes from Kunal's CAD. The bench was never printed, so it isn't in the photos. The flowers and the printed board follow the photos on /pleaselookinside, and their pictures are in `bus-stop/`.

After a rebuild, run `python3 scripts/spatial/bus-stop-scene.py` too. It makes the walk-in scene for Vision Pro from the same USDZ.
