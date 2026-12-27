// The 2023 Readymag page laid one continuous white line across two campus photos,
// 36 Lincoln over 35 Keys. This rebuilds that stack from the original positions
// (a 1025 × 693 frame) and plays it on scroll. The photos fade in, then the line
// draws itself from Lincoln to Keys. Reduced motion shows the finished stack.
const CSS = `
.bay-stack{position:relative;margin:0;aspect-ratio:1025/693;border-radius:22px;overflow:hidden;background:#ADC9DD;container-type:inline-size;isolation:isolate}
.cs .bay-stack img{position:absolute;display:block;object-fit:cover;max-width:none;border-radius:0;background:none}
.bay-stack .keys{left:12.88%;top:0;width:93.66%;height:100%}
.bay-stack .lincoln{left:-39.8%;top:12.7%;width:91.9%;height:90.48%}
.bay-stack .line{left:-5.66%;top:4.04%;width:108.29%;height:90.48%;object-fit:fill;
  -webkit-mask-image:linear-gradient(90deg,#000 var(--m,100%),transparent calc(var(--m,100%) + 9%));
          mask-image:linear-gradient(90deg,#000 var(--m,100%),transparent calc(var(--m,100%) + 9%))}
.bay-stack span{position:absolute;top:87.5%;color:#fff;font:500 4.1cqw/1 "Jost KD",Jost,sans-serif;font-feature-settings:"ss01";text-shadow:0 1px 12px rgba(0,0,0,.25)}
.bay-stack .l1{left:3.2%}.bay-stack .l2{left:53.4%}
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

  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const [keys, lincoln, line] = fig.querySelectorAll("img"), labels = fig.querySelectorAll("span");
  let queued = false;
  const draw = () => {
    queued = false;
    const r = fig.getBoundingClientRect(), vh = innerHeight;
    // 0 when the frame's top meets the bottom of the screen, 1 when its middle reaches the middle.
    const p = clamp((vh - r.top) / (vh / 2 + r.height / 2));
    keys.style.opacity = seg(p, 0, .4);
    const l = seg(p, .12, .5);
    lincoln.style.opacity = l;
    lincoln.style.transform = `translateX(${(1 - l) * -3}%)`;
    line.style.setProperty("--m", `${-9 + seg(p, .4, 1) * 109}%`);
    labels.forEach(s => (s.style.opacity = seg(p, .85, 1)));
  };
  const onScroll = () => { if (!queued) { queued = true; requestAnimationFrame(draw); } };
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting) { addEventListener("scroll", onScroll, { passive: true }); addEventListener("resize", onScroll); draw(); }
    else { removeEventListener("scroll", onScroll); removeEventListener("resize", onScroll); draw(); }
  }).observe(fig);
  draw();
}
