# Fusion 360 to 3D and AR on the site

Each model is three files in `spatial/models/`, all with the same name.

| File | Who sees it |
| --- | --- |
| `<name>.usdz` | Safari 27 on iPhone, iPad and Mac, Vision Pro, and AR Quick Look |
| `<name>.glb` | Chrome, Firefox, Edge, older Safari, and AR on Android |
| `<name>.jpg` | Everyone, while the model loads, and browsers with no 3D |

`assets/model3d.js` picks the right one. On a page, put `modelHTML("bubble-machine", "Rainbow Bubbles")` in the markup and call `watchModels()` once.

## Add a model from Fusion

You need `pip install usd-core numpy` and `npm i meshoptimizer playwright` (in this folder, `node_modules` is ignored).

1. Open the design in Fusion and show only what visitors should see. Set `NAME` in `fusion_export.py` and run it in Fusion. It reads the design and never changes it.
2. Write `tools/ar/models/<name>.json`. It needs a `title`, and `turn` in degrees to face the front towards the visitor. `same` merges look-alike materials, because Google's AR viewer wants 10 or fewer.
3. `python3 tools/ar/build.py ~/tmp/kunaldutt-ar-export/<name>.json <name>` makes the USDZ and GLB at real size, standing on the floor.
4. `python3 -m http.server` in the site root, then `node tools/ar/poster.mjs http://localhost:8000 <name>` takes the poster.

Curves stay within 0.1 mm of the design (0.2 mm on parts under 2 cm). Fusion's appearances become the colours. Clear acrylic becomes see-through.

## Make it move

`moving` in the model's JSON lists the groups that turn. Each has an `axis` and `pivot` in Fusion's own centimetres, whole `turns` per loop, and the `parts` that ride on it, matched against Fusion's component paths. All groups share one loop of `seconds`, because Safari's `<model>` plays a single animation. `moodsHTML()` adds the buttons. AR viewers play the loop as made, at 1x.

Already have a USDZ? `python3 tools/ar/usdz_to_glb.py spatial/models/<name>.usdz` makes the GLB.

`assets/vendor/model-viewer-4.4.0.min.js` is Google's model-viewer (Apache 2.0), kept here so the page loads nothing from other sites.

## The bus stop

`python3 tools/ar/bus_stop.py` builds it, then take the poster as in step 3. The acrylic and the bench use the sizes from Kunal's CAD. The bench was never printed, so it isn't in the photos. The flowers and the printed board follow the photos on /pleaselookinside, and their pictures are in `bus-stop/`.
