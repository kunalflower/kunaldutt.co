// A project's 3D model on its own page: the model in a circle, a button that puts it in your room, and speed buttons
// if it moves. Google's viewer draws it in every browser, Vision Pro included, so the see-through acrylic looks the same
// everywhere. Used by assets/case.js ("%%model name | Title"), assets/bubbles.js and framer/KunalModel.tsx.
import { arButtonHTML, modelHTML, moodsHTML, watchModels } from "./model3d.js?v=20270102c";
import { followDevice } from "./dark.js?v=20261230b";
import MODEL_INFO from "./models3d.js";

const CSS = `
.ms{overflow-x:clip;--ms-c:var(--ms-ink,#466F9D);--c:var(--ms-c);max-width:640px;margin:clamp(40px,6vw,72px) auto;padding:0;font:400 1rem/1.4 "Jost KD",Jost,Futura,sans-serif;font-feature-settings:"ss01"}
.ms-round{position:relative;width:min(100%,560px);aspect-ratio:1;margin:0 auto;border-radius:50%;background:var(--token-9fdb3344-18e9-42cb-9795-df4d7b19463f,#fff)}
.ms .m3d{position:absolute;inset:-3%;width:106%;height:106%}
.ms .m3d>img{width:100%;height:100%;object-fit:contain;padding:9%;background:none;border-radius:0}
.ms-wide{width:100%;aspect-ratio:3/2;border-radius:0;background:none}.ms-wide .m3d{inset:-24% -10%;width:120%;height:148%}.ms:has(.ms-wide){margin-block:clamp(16px,3vw,32px)}
.ms model-viewer{cursor:grab}.ms model-viewer:active{cursor:grabbing}
.ms-under{position:relative;display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:8px;margin:20px 0 0}
.ms button{min-height:44px;padding:0 18px!important;border:0;border-radius:999px;font:500 1rem/1 "Jost KD",Jost,Futura,sans-serif!important;font-feature-settings:"ss01";cursor:pointer;touch-action:manipulation}
.ms-room{background:var(--ms-c);color:#fff}.ms .m3d-moods{justify-content:center}
.ms-says{flex-basis:100%;text-align:center;margin:0;color:var(--ms-c)}
body[framestack-theme="dark"] .ms,body[data-framer-theme="dark"] .ms{--ms-c:var(--ms-ink-dark,#91C2EE)}
body[framestack-theme="dark"] .ms-room,body[data-framer-theme="dark"] .ms-room,body[framestack-theme="dark"] .ms .m3d-moods [aria-pressed=true],body[data-framer-theme="dark"] .ms .m3d-moods [aria-pressed=true]{color:#0A0A0B}
@media (any-pointer:coarse) and (min-width:1000px){.ms button{min-height:60px;padding:0 26px!important}}
`;

/** The markup. `still` is the picture shown until the model is ready, `color` and `dark` are the project's. `wide` is a wide
 *  space with no circle, for a wide model on a white page. */
export function stageHTML(name, title, { still, color, dark, wide } = {}) {
  const ink = [color && `--ms-ink:${color}`, dark && `--ms-ink-dark:${dark}`].filter(Boolean).join(";");
  return `<div class="ms"${ink ? ` style="${ink}"` : ""}><div class="ms-round${wide ? " ms-wide" : ""}">${modelHTML(name, title, { still, clear: true, whole: true })}</div><div class="ms-under">${MODEL_INFO[name]?.speeds ? moodsHTML(name, title) : ""}<p class="ms-says">Drag to turn it.</p>${arButtonHTML(name, "ms-room")}</div></div>`;
}

/** Call once the markup is on the page. */
export function startStages(root) {
  if (!root.querySelector(".ms")) return;
  if (!document.getElementById("ms-css")) {
    const st = document.createElement("style"); st.id = "ms-css"; st.textContent = followDevice(CSS);
    document.head.append(st);
  }
  watchModels(root);
}

export function mountModel(root, name, title, options) {
  root.innerHTML = stageHTML(name, title, options);
  startStages(root);
}
