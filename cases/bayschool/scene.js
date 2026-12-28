// The 2023 Readymag page laid one continuous white line across two campus photos,
// 36 Lincoln over 35 Keys. This rebuilds that stack from the original positions
// (a 1025 × 693 frame) and plays it on scroll. The photos fade in, then the line
// draws itself from Lincoln to Keys. The page also brings back three bolder 2023
// moves: the title swells and dissolves as you start scrolling, the cover flies in from four times
// its size and the open book turns in from 45°. BOLD = false keeps only the stack.
// The page ends as the 2023 page did, on the whole line drawing, inverted to cover blue
// on the page itself, running edge to edge and draws itself as you arrive. Reduced motion shows it all still.
const BOLD = true;
const CSS = `
/* Squircle corners on cards and images, DESIGN.md rule 4b */
@supports (corner-shape:superellipse(1.4)){:root{--sq:superellipse(1.4);--sq-k:1.25}}
.bay-stack{position:relative;margin:0;aspect-ratio:1025/693;border-radius:calc(22px*var(--sq-k,1));corner-shape:var(--sq,round);overflow:hidden;background:#ADC9DD;container-type:inline-size;isolation:isolate}
.cs .bay-stack img{position:absolute;display:block;object-fit:cover;max-width:none;border-radius:0;background:none}
.bay-stack .keys{left:12.88%;top:0;width:93.66%;height:100%}
.bay-stack .lincoln{left:-39.8%;top:12.7%;width:91.9%;height:90.48%}
.bay-stack .line{left:-5.66%;top:4.04%;width:108.29%;height:90.48%;object-fit:fill;
  -webkit-mask-image:linear-gradient(90deg,#000 var(--m,100%),transparent calc(var(--m,100%) + 9%));
          mask-image:linear-gradient(90deg,#000 var(--m,100%),transparent calc(var(--m,100%) + 9%))}
.bay-stack span{position:absolute;top:87.5%;color:#fff;font:500 4.1cqw/1 "Jost KD",Jost,sans-serif;font-feature-settings:"ss01";text-shadow:0 1px 12px rgba(0,0,0,.25)}
.bay-stack .l1{left:3.2%}.bay-stack .l2{left:53.4%}
.bay-end{position:relative;margin:clamp(72px,10vw,140px) 0 0;overflow:hidden}
.bay-end img{display:block;width:min(100%,150vh);margin:0 auto;height:auto;max-width:none;border-radius:0;background:none;
  -webkit-mask-image:linear-gradient(90deg,#000 var(--m,100%),transparent calc(var(--m,100%) + 9%));
          mask-image:linear-gradient(90deg,#000 var(--m,100%),transparent calc(var(--m,100%) + 9%))}
.cs.bay-bold{overflow-x:clip}
.bay-bold .cs-title{transform-origin:0 0;position:relative;z-index:3;will-change:transform,opacity}
.bay-bold img.bay-fly{position:relative;z-index:2;will-change:transform,opacity}
`;

const clamp = x => Math.min(1, Math.max(0, x));
const ease = t => 1 - Math.pow(1 - t, 3);
const seg = (p, a, b) => ease(clamp((p - a) / (b - a)));

export default function scene(root, base) {
  const pair = [...root.querySelectorAll(".cs-figs")].find(f => f.querySelector('img[src*="keys.jpg"]'));
  if (!pair) return;
  if (!document.getElementById("bay-css")) {
    const st = document.createElement("style"); st.id = "bay-css"; st.textContent = CSS; document.head.appendChild(st);
  }
  const u = f => new URL(f, base).href;
  const fig = document.createElement("figure");
  fig.className = "bay-stack";
  fig.setAttribute("role", "img");
  fig.setAttribute("aria-label", "36 Lincoln and 35 Keys side by side, joined by the cover's one continuous white line");
  fig.innerHTML = `<img class="keys" src="${u("keys.jpg")}" alt="" loading="lazy"><img class="lincoln" src="${u("lincoln.jpg")}" alt="" loading="lazy"><img class="line" src="${u("line.png")}" alt="" loading="lazy"><span class="l1">36 Lincoln</span><span class="l2">35 Keys Avenue</span>`;
  pair.className = "cs-figs n1"; // keep the row, so the stack is as wide as the other figures
  pair.replaceChildren(fig);

  // The whole drawing becomes the end of the page, outside the article so it can
  // run the full width of the window instead of sitting in a card.
  const wrapRow = [...root.querySelectorAll(".cs-figs")].find(f => f.querySelector('img[src*="wrap.jpg"]'));
  let end = null;
  if (wrapRow) {
    end = document.createElement("figure");
    end.className = "bay-end";
    end.setAttribute("role", "img");
    end.setAttribute("aria-label", wrapRow.querySelector("img").alt);
    end.innerHTML = `<img src="${u("line-blue.png")}" alt="" loading="lazy">`;
    wrapRow.remove();
    root.appendChild(end);
    const fit = () => {
      if (!end.isConnected) return removeEventListener("resize", fit);
      end.style.marginLeft = "0px";
      end.style.width = document.documentElement.clientWidth + "px";
      end.style.marginLeft = -end.getBoundingClientRect().left + "px";
    };
    fit(); addEventListener("resize", fit);
  }

  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (BOLD) root.querySelector(".cs").classList.add("bay-bold");
  const title = BOLD && root.querySelector(".cs-title");
  const img = n => BOLD && root.querySelector(`.cs-story img[src*="${n}"]`);
  const hero = img("presidio.jpg"), cover = img("cover.jpg"), open = img("open.jpg");
  const endLine = end && end.querySelector("img");
  [cover, open].forEach(i => i && i.classList.add("bay-fly"));
  const [keys, lincoln, line] = fig.querySelectorAll("img"), labels = fig.querySelectorAll("span");
  // 0 when an element's top meets the bottom of the screen, 1 when its middle reaches the middle.
  const enter = (el, vh) => { const r = el.getBoundingClientRect(); return clamp((vh - r.top) / (vh / 2 + r.height / 2)); };
  let queued = false;
  const draw = () => {
    queued = false;
    if (!fig.isConnected) { removeEventListener("scroll", onScroll); removeEventListener("resize", onScroll); return; }
    const vh = innerHeight;
    if (title) {
      // The title lingers as you start to scroll, swells and dissolves, like "Yearbook" did in 2023.
      const t = title.getBoundingClientRect().top + scrollY < vh ? clamp(scrollY / (vh * .5)) : 0;
      title.style.transform = t ? `translateY(${scrollY * .65}px) scale(${1 + 3.5 * t * t})` : "";
      title.style.opacity = 1 - clamp(t / .9);
    }
    if (hero) {
      const r = hero.getBoundingClientRect();
      hero.style.opacity = 1 - .85 * clamp((vh / 2 - (r.top + r.height / 2)) / (vh / 2));
    }
    if (cover) {
      // Flying in, the cover multiplies onto the page so its white mount drops away
      // and only the book crosses the photo above. It lands as a normal card.
      const e = ease(enter(cover, vh)), dark = !!document.querySelector('[framestack-theme="dark"],[data-framer-theme="dark"]');
      cover.style.transform = `scale(${4 - 3 * e})`;
      cover.style.opacity = dark ? clamp((e - .4) / .5) : clamp(e * 1.6);
      cover.style.mixBlendMode = e < .985 && !dark ? "multiply" : "";
    }
    if (open) open.style.transform = `rotate(${45 * (1 - ease(enter(open, vh)))}deg)`;
    const p = enter(fig, vh);
    keys.style.opacity = seg(p, 0, .4);
    const l = seg(p, .12, .5);
    lincoln.style.opacity = l;
    lincoln.style.transform = `translateX(${(1 - l) * -3}%)`;
    line.style.setProperty("--m", `${-9 + seg(p, .4, 1) * 109}%`);
    labels.forEach(s => (s.style.opacity = seg(p, .85, 1)));
    if (endLine) {
      // Draws from 36 Lincoln to BAY as the band rises into view, finishing as the page ends.
      const r = end.getBoundingClientRect();
      endLine.style.setProperty("--m", `${-9 + clamp(((vh - r.top) / r.height - .15) / .85) * 109}%`); // even pace, BAY lands at the bottom
    }
  };
  const onScroll = () => { if (!queued) { queued = true; requestAnimationFrame(draw); } };
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", onScroll);
  [hero, cover, open, endLine].forEach(i => i && !i.complete && i.addEventListener("load", onScroll, { once: true }));
  draw();
}
