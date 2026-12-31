// Takes each model's poster photo. Serve the site root, then: node tools/ar/poster.mjs http://localhost:8000 bubble-machine
import { chromium } from "playwright";
import { fileURLToPath } from "node:url";
const [, , site, ...names] = process.argv;
const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
const page = await browser.newPage({ viewport: { width: 800, height: 600 }, deviceScaleFactor: 1.5 });
for (const name of names) {
  await page.goto(`${site}/spatial/models/`);
  await page.setContent(`<base href="${site}/"><body style="margin:0;background:#fff"><script type="module" src="assets/vendor/model-viewer-4.4.0.min.js"></script>
    <model-viewer src="spatial/models/${name}.glb" style="width:800px;height:600px;background:#fff" interaction-prompt="none"></model-viewer>`);
  await page.evaluate(async ([site, name]) => {
    const { viewOf } = await import(`${site}/assets/model3d.js`);
    for (const [k, v] of Object.entries(viewOf(name))) document.querySelector("model-viewer").setAttribute(k, v);
  }, [site, name]);
  await page.waitForFunction(() => document.querySelector("model-viewer").loaded, null, { timeout: 25000 });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: fileURLToPath(new URL(`../../spatial/models/${name}.jpg`, import.meta.url)), type: "jpeg", quality: 85 });
  console.log(name);
}
await browser.close();
