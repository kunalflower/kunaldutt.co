// The 2022 paper was a white page in pink: John Gast's American Progress (1872) in a wide pink frame,
// then every word in pink. This turns the essay's cover into that framed painting and keeps the page white,
// in light and dark mode, like the paper. The frame is the paper's own pink (#DAADC4). The words use deeper
// pinks of the same hue, because the paper's text pink is too faint to read at length on a screen (about 2.4:1).
// Leaving the page puts the site's own background back.
const FRAME = "#DAADC4";
const INK = "#975B7C";   // body, 5.1:1 on white
const TITLE = "#B97C9C"; // title, headings and links, large type
const CSS = `
.ap-open{margin:clamp(32px,5vw,56px) 0 0}
.cs .ap-open .ap-frame{display:block;background:${FRAME};padding:clamp(14px,3.4vw,44px)}
.cs .ap-open img{display:block;width:100%;height:auto;border-radius:0;background:${FRAME}}
.ap-note{margin:12px 0 0;font:var(--fine);letter-spacing:var(--fine-tracking);color:color-mix(in srgb,${INK} 75%,transparent);text-wrap:pretty}
.ap-note a{color:inherit;text-decoration:underline;text-decoration-color:color-mix(in srgb,${INK} 35%,transparent);text-underline-offset:.18em}
html.ap-white,body.ap-white,[data-ap-bg]{background:#fff !important}
html body .cs.ap-page{--cs-ink:${INK};--cs-i:${INK};--cs-id:${INK};--cs-c:${TITLE};--cs-cd:${TITLE};--cs-card:#fdf6f9;color:${INK}}
html body .cs.ap-page .cs-title,html body .cs.ap-page .cs-story h2{color:${TITLE} !important}
html body .cs.ap-page a,html body .ap-white .th-back a,html body .ap-white .th-toc summary{color:${TITLE} !important}
`;

export default function scene(root) {
  const fig = root.querySelector(".cs-cover");
  if (!fig || fig.classList.contains("ap-open")) return;
  if (!document.getElementById("ap-css")) {
    const st = document.createElement("style"); st.id = "ap-css"; st.textContent = CSS; document.head.appendChild(st);
  }
  fig.classList.add("ap-open");
  fig.removeAttribute("style");
  const pic = fig.querySelector("picture") || fig.querySelector("img");
  const frame = document.createElement("span"); frame.className = "ap-frame";
  pic.replaceWith(frame); frame.appendChild(pic);
  const cap = document.createElement("figcaption");
  cap.innerHTML = `<p class="ap-note">American Progress (1872) John Gast. Public domain, scan from the <a href="https://hdl.loc.gov/loc.pnp/ppmsca.09855" target="_blank" rel="noopener">Library of Congress</a>.</p>`;
  fig.appendChild(cap);

  // White page: the essay's column plus every backdrop behind it (Framer's page frame and the body).
  const cs = root.querySelector(".cs");
  if (cs) cs.classList.add("ap-page");
  const painted = [];
  for (let n = root.parentElement; n && n !== document.body; n = n.parentElement)
    if (getComputedStyle(n).backgroundColor !== "rgba(0, 0, 0, 0)") { n.setAttribute("data-ap-bg", ""); painted.push(n); }
  document.documentElement.classList.add("ap-white"); document.body.classList.add("ap-white");
  const meta = document.querySelector('meta[name="theme-color"]'), prevMeta = meta && meta.content;
  if (meta) meta.content = "#ffffff";
  // Framer swaps pages in place, so watch for the essay leaving and undo all of it.
  const watch = setInterval(() => {
    if (root.isConnected) return;
    clearInterval(watch);
    if (document.querySelector(".cs.ap-page")) return; // another copy of this essay is still showing
    painted.forEach(n => n.removeAttribute("data-ap-bg"));
    document.documentElement.classList.remove("ap-white"); document.body.classList.remove("ap-white");
    if (meta && prevMeta != null) meta.content = prevMeta;
  }, 400);
}
