// The 2022 paper opened on a black page: Mapplethorpe's Two Men Dancing (1984), framed in black,
// with an italic caption underneath (set here in Jost, the site's face). This turns the essay's cover into that page, edge to edge,
// and adds a quiet note on where the original print lives. The whole page goes black, in light and dark mode,
// like the paper, with every word in white. Leaving the page puts the site's own background back.
const CSS = `
.fa-open{position:relative;margin:clamp(40px,6vw,72px) 0 0;background:#050505;color:#fff;
  padding:clamp(40px,7vw,96px) max(20px,5vw) clamp(28px,4vw,48px);box-sizing:border-box;text-align:center}
.cs .fa-open img{display:block;width:auto;max-width:100%;max-height:min(86vh,1100px);height:auto;margin:0 auto;border-radius:0;background:#050505}
.fa-cap{margin:clamp(18px,2.4vw,28px) 0 0;font-family:"Jost KD",Jost,sans-serif;font-style:italic;font-weight:500;
  font-size:clamp(15px,1.5vw,19px);letter-spacing:.01em}
.fa-note{margin:clamp(10px,1.4vw,14px) auto 0;max-width:46ch;font:400 13px/1.45 "Jost KD",Jost,sans-serif;color:#fff;text-wrap:pretty}
.fa-note a{color:inherit;text-decoration:underline;text-decoration-color:rgba(255,255,255,.35);text-underline-offset:.18em}
.fa-note a:hover{color:#fff}
html.fa-black,body.fa-black,[data-fa-bg]{background:#050505 !important}
/* All of it white, in light and dark mode alike: titles, headings, links, labels. */
html body .cs.fa-page{--cs-ink:#fff;--cs-soft:#fff;--cs-c:#fff;--cs-cd:#fff;--cs-card:#151515;color:#fff}
html body .cs.fa-page .cs-title,html body .cs.fa-page .cs-story h2,html body .cs.fa-page .cs-lede,html body .cs.fa-page a,
html body .fa-black .th-back a,html body .fa-black .th-toc summary{color:#fff !important}
`;

export default function scene(root) {
  const fig = root.querySelector(".cs-cover");
  if (!fig || fig.classList.contains("fa-open")) return;
  if (!document.getElementById("fa-css")) {
    const st = document.createElement("style"); st.id = "fa-css"; st.textContent = CSS; document.head.appendChild(st);
  }
  fig.classList.add("fa-open");
  fig.removeAttribute("style");
  const cap = document.createElement("figcaption");
  cap.innerHTML = `<p class="fa-cap">Two Men Dancing (1984) Robert Mapplethorpe</p>
<p class="fa-note">© Robert Mapplethorpe Foundation. It’s here because this essay is about it. The original print is in the collection at <a href="https://collections.lacma.org/node/2155756" target="_blank" rel="noopener">LACMA</a>.</p>`;
  fig.appendChild(cap);

  // Edge to edge, whatever column the essay sits in.
  const fit = () => {
    if (!fig.isConnected) return removeEventListener("resize", fit);
    fig.style.marginLeft = "0px";
    fig.style.width = document.documentElement.clientWidth + "px";
    fig.style.marginLeft = -fig.getBoundingClientRect().left + "px";
  };
  fit(); addEventListener("resize", fit);

  // Black page: the essay's own column plus every backdrop behind it (Framer's page frame and the body).
  const cs = root.querySelector(".cs");
  if (cs) cs.classList.add("fa-page");
  const painted = [];
  for (let n = root.parentElement; n && n !== document.body; n = n.parentElement)
    if (getComputedStyle(n).backgroundColor !== "rgba(0, 0, 0, 0)") { n.setAttribute("data-fa-bg", ""); painted.push(n); }
  document.documentElement.classList.add("fa-black"); document.body.classList.add("fa-black");
  document.documentElement.style.setProperty("--kd-page", "#050505"); // the nav pill wears the page colour
  const meta = document.querySelector('meta[name="theme-color"]'), prevMeta = meta && meta.content;
  if (meta) meta.content = "#050505";
  // Framer swaps pages in place, so watch for the essay leaving and undo all of it.
  const watch = setInterval(() => {
    if (root.isConnected && root.offsetParent !== null) return;
    if (root.isConnected) return; // hidden layout copy; it may come back
    clearInterval(watch);
    if (document.querySelector(".cs.fa-page")) return; // another copy of this essay is still showing
    painted.forEach(n => n.removeAttribute("data-fa-bg"));
    document.documentElement.classList.remove("fa-black"); document.body.classList.remove("fa-black");
    document.documentElement.style.removeProperty("--kd-page");
    if (meta && prevMeta != null) meta.content = prevMeta;
  }, 400);
}
