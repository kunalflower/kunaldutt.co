// Spatial kunaldutt.co: builds the worlds, picks the layer the browser can do, and brings the world you reach forward.
const SITE = "https://kunaldutt.co";
const CASES = new URL("../cases/", import.meta.url).href;
const M = new URL("models/", import.meta.url).href;

// The worlds from the work inventory (kunaldutt-site-docs/work-inventory.md).
const WORLDS = [
  { name: "Bubbles", color: "#2A62B8", blurb: "Machines that make bubbles, and everything they needed to work.", items: [
    { t: "Rainbow Bubbles", s: "Major Studio 1, 2026", href: "/rainbowbubbles", img: CASES + "rainbow-bubbles/cover.jpg" },
    { t: "Baby Bubbles", s: "The seven-day prototype", href: "/babybubbles", model: "bubble-box" },
    { t: "Rainbow Sensing", s: "The base, the radars, the fit", href: "/rainbowsensing", img: new URL("../sensing/plate.jpg", import.meta.url).href },
    { t: "Rainbow Maker", s: "Coming soon", soon: true },
  ]},
  { name: "Spaces & objects", color: "#2E9D6B", blurb: "Things you can stand inside, walk around or hold.", items: [
    { t: "Please Look Inside", s: "A bus stop, Design & Equity", href: "/pleaselookinside", model: "bus-stop" },
    { t: "A World of Circles", s: "Independent study with Mita", model: "world-of-circles", note: "No page yet" },
    { t: "Sensory Garden", s: "AbilityFirst, Biomimicry", href: "/sensorygarden", img: CASES + "ability-first/table-after.jpg" },
    { t: "Translucent Horizons", s: "Painting, layered acrylic", href: "/translucenthorizons", img: CASES + "translucent-horizons/finished.jpg" },
    { t: "Presidio", s: "Acrylic painting", href: "/presidi" },
  ]},
  { name: "Systems & identity", color: "#8A2E62", blurb: "Brands, books and systems that other people use.", items: [
    { t: "Strive2Thrive", s: "Redesigning wellness", href: "/strive2thrive", img: CASES + "strive2thrive/adaptable-logo.jpg" },
    { t: "The Painting System", s: "A modular workstation", href: "/paintingsystem" },
    { t: "The Bay Yearbook", s: "2022", href: "/bayschool" },
    { t: "Pitzer Garden Logo", s: "2024", href: "/sonoma" },
    { t: "Snoopy", s: "Watercolor", href: "/snoopy" },
  ]},
  { name: "Words", color: "#C8641E", blurb: "Manifestos, and the objects they became.", items: [
    { t: "Butterfly Manifesto", s: "Milkweed paper, two servos", href: "/butterfly-manifesto", img: CASES + "butterfly-manifesto/poster.jpg" },
  ]},
  { name: "Play", color: "#7B4FD9", blurb: "The door to kunalblue.com.", items: [
    { t: "Rainbow Bike", s: "Digital self portrait" },
  ]},
];

const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const spatial = CSS.supports("spatial: portal");
const models = "HTMLModelElement" in window;
document.documentElement.classList.toggle("has-spatial", spatial);

function media(it) {
  if (it.model) {
    const poster = `<img src="${M + it.model}.jpg" alt="${esc(it.t)}, 3D model" loading="lazy">`;
    // <model> shows the USDZ in Safari 27; elsewhere the browser ignores the tag and shows the poster inside it.
    return `<div class="sp-media model"><model ${spatial ? "" : 'stagemode="orbit"'} aria-label="${esc(it.t)}, 3D model"><source src="${M + it.model}.usdz" type="model/vnd.usdz+zip">${poster}</model></div>`;
  }
  if (it.img) return `<div class="sp-media"><img src="${esc(it.img)}" alt="" loading="lazy"></div>`;
  return `<div class="sp-media"><span class="sp-tile">${esc(it.t)}</span></div>`;
}

function card(it) {
  const tag = it.href ? "a" : "div";
  const attrs = it.href ? ` href="${SITE + it.href}"` : "";
  const room = it.model && spatial && "requestVolumetricScene" in Element.prototype
    ? `<button class="sp-room" type="button" data-room>Bring into your room</button>` : "";
  const badge = it.soon ? `<span class="sp-badge">Soon</span>` : it.note ? `<span class="sp-badge">${esc(it.note)}</span>` : "";
  return `<${tag} class="sp-card${it.soon ? " soon" : ""}"${attrs}>${media(it)}${badge}${room}<div class="sp-meta"><h3>${esc(it.t)}</h3><p>${esc(it.s)}</p></div></${tag}>`;
}

document.getElementById("sp-worlds").innerHTML = WORLDS.map(w =>
  `<section class="sp-world" style="--c:${w.color}" aria-label="${esc(w.name)}"><h2>${esc(w.name)}</h2><p>${esc(w.blurb)}</p><div class="sp-row">${w.items.map(card).join("")}</div></section>`
).join("");

// "Bring into your room": pulls a portal's model out into a connected volumetric scene (needs a tap).
document.addEventListener("click", e => {
  const b = e.target.closest("[data-room]"); if (!b) return;
  e.preventDefault(); e.stopPropagation();
  const portal = b.closest(".sp-card").querySelector(".sp-media.model");
  try { portal.requestVolumetricScene(); } catch (err) { console.warn("Volumetric scene not available", err); }
});

// The world you reach comes forward.
const io = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle("near", e.isIntersecting)), { rootMargin: "-30% 0px -30% 0px" });
document.querySelectorAll(".sp-world").forEach(s => io.observe(s));

const st = document.getElementById("sp-status");
const [label, dot] = spatial ? ["Spatial CSS is on: the worlds have real depth, and the 3D models sit in portals.", "#2E9D6B"]
  : models ? ["This browser shows the 3D models. On Vision Pro with Spatial CSS Portals turned on, the whole page gains depth.", "#2A62B8"]
  : ["This browser shows a light 3D version. Open it in Safari on a Vision Pro, with Spatial CSS Portals turned on, to see it in real depth.", "#C8641E"];
st.textContent = label; st.style.setProperty("--dot", dot);
