import * as React from "react"
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react"
import { createPortal } from "react-dom"
import { addPropertyControls, ControlType, RenderTarget, Link as FramerLink } from "framer"

// Kunal's site nav: the bottom pill, a menu, and search.
// The menu list comes from data/nav.json on GitHub, so both sites share it.
// Light/dark uses the same mechanism as the Framestack Theme Toggle already on the site
// (the framestack-theme attribute, cookie and signal), so the two never disagree.
// Icons: Phosphor (MIT, phosphoricons.com), the set the site already uses: fill for house, sun and moon, regular for the rest. Concentric radii: outer radius = inner radius + gap.

const FONT_URL = "https://kunalflower.github.io/kunaldutt.co/fonts/Jost-VF.woff2"
// Optical spacing for the big "Kunal Dutt": measured from Jost's letter shapes (see assets/optical.js).
const OPTICAL_URL = "https://kunalflower.github.io/kunaldutt.co/assets/optical.js"
const PALETTE_URL = "https://kunalflower.github.io/kunaldutt.co/assets/palette.js?v=20261227b"
const WORK_URL = "https://kunalflower.github.io/kunaldutt.co/data/work.json"
const NAME_TRACK = -0.07 // tracking on top of the optical spacing, in em
type Spaced = { c: string; em: number }[]
const THEME_ATTR = "framestack-theme"
const SIGNAL = "framestack-theme-changed"
const STYLE_ID = "framestack-theme-toggle"
// Kunal Ultra Blue, unless a project page has handed the colour engine its colours (assets/palette.js sets
// --kd-pill-fill and --kd-pill-icon on body). Main pages stay blue. DESIGN.md rule 13.
const PILL_FILL = "var(--kd-pill-fill, var(--token-8a69b34a-8370-4c21-beba-f81e23211748, #91C2EE))"
const PILL_ICON = "var(--kd-pill-icon, " + PILL_FILL + ")"
// Same tokens the live nav uses: Card/Background chips, Text labels, dark blue v3 for the current page.
const CHIP = "var(--token-3f01bec1-aa6c-4fd5-8cfb-202f22af0cb3, #F5F5F5)"
const ICON = "var(--token-c0c6063f-99de-4982-a866-e8d552315ca4, #27272A)"
const BLUE = "var(--token-7ec26e75-92c2-4011-a270-542a66eb0ccb, #466F9D)"
// The live nav's two button states. Unselected: a solid chip with pill-blue content.
// Selected: the chip drops away to the pill colour, leaving only a faint ring, with content in the Background token.
const NAME_BLUE = "var(--token-a9f67911-d787-41bc-bd06-fad6892ad2b6, #91C2EE)" // Kunal Blue
const BG = "var(--token-9fdb3344-18e9-42cb-9795-df4d7b19463f, #FFFFFF)"
const RING = "inset 0 0 0 1px rgba(0,0,0,.06)" // a hairline edge only; the pill carries the one shadow
const on = { background: "transparent", color: BG }
const offRound = { background: BG, color: PILL_ICON }
const offWord = { background: CHIP, color: PILL_ICON }

// ---- Blend: the glass look (DESIGN.md, "Blend"). One piece of tinted glass with no chips inside. ----
// Every colour comes from one hue: --kd-pill-fill when the page has a project colour, Kunal Ultra Blue when it
// doesn't. Lightness and chroma are fixed, so every hue reads the same. A page that is its own artwork
// (tone "clear" in data/nav.json) gets clear glass with white icons instead.
// Adaptive: contrast + brightness lift dark spots behind the glass before the tint goes on (and quiet bright
// ones on clear glass), so it can stay see-through and still read over any photo. No script, works in Safari.
const HUE = (l: number, c: number, a = 1) => `oklch(from var(--kd-pill-fill, color(display-p3 .541 .747 1)) ${l} ${c} h${a < 1 ? ` / ${a}` : ""})`
const V = {
    // Browsers without relative colours keep the page's own pill colour and Kunal's deep blue ink.
    base: "--np-fill:var(--kd-pill-fill,#91C2EE);--np-ink:#044D7E;--np-text:#044D7E;--np-name:#044D7E;--np-panel:#DCECFD;--np-sheet:#DCECFD;--np-solid:#DCECFD;--np-field:rgba(255,255,255,.35);--np-bar:blur(9px) contrast(.45) brightness(1.38) saturate(220%);--np-soft:blur(16px) contrast(.45) brightness(1.38) saturate(220%);--np-rim:inset 0 0 0 1px rgba(255,255,255,.38),0 6px 24px rgba(0,0,0,.13);--np-scrim:rgba(31,41,55,.06);--np-knob:none",
    light: `--np-fill:${HUE(0.789, 0.121, 0.7)};--np-ink:${HUE(0.405, 0.1)};--np-text:${HUE(0.405, 0.1)};--np-name:${HUE(0.405, 0.1)};--np-panel:${HUE(0.9, 0.05, 0.74)};--np-sheet:${HUE(0.915, 0.045, 0.78)};--np-solid:${HUE(0.93, 0.035)}`,
    baseDark: "--np-ink:#0A0A0B;--np-text:#fff;--np-name:#91C2EE;--np-panel:#162A42;--np-sheet:#102032;--np-solid:#102032;--np-field:rgba(10,10,11,.15);--np-bar:blur(9px) saturate(140%);--np-soft:blur(16px) saturate(140%);--np-rim:inset 0 0 0 1px rgba(255,255,255,.2),0 6px 24px rgba(0,0,0,.4);--np-scrim:rgba(0,0,0,.2)",
    dark: `--np-fill:${HUE(0.789, 0.121, 0.8)};--np-ink:#0A0A0B;--np-text:#fff;--np-name:${HUE(0.8, 0.09)};--np-panel:${HUE(0.27, 0.045, 0.78)};--np-sheet:${HUE(0.235, 0.04, 0.83)};--np-solid:${HUE(0.2, 0.035)}`,
    clear: "--np-fill:rgba(64,64,64,.25);--np-ink:#fff;--np-text:#fff;--np-name:#fff;--np-panel:rgba(28,28,28,.66);--np-sheet:rgba(20,20,20,.72);--np-solid:#141414;--np-field:rgba(255,255,255,.12);--np-bar:blur(9px) contrast(.55) brightness(.6) saturate(0);--np-soft:blur(16px) saturate(0);--np-rim:inset 0 0 0 1px rgba(255,255,255,.26),0 6px 24px rgba(0,0,0,.4);--np-scrim:rgba(0,0,0,.2);--np-knob:grayscale(1)",
}
// The nav itself, and the page's body, so things that copy the pill (Thoughts' back to top) can use the same values.
const blendSel = (body: string) => `${body} .np-b,${body}[data-np-look="blend"]`
const DARK_SEL = `${blendSel('body[framestack-theme="dark"]')},${blendSel('body[data-framer-theme="dark"]')}`
const DEVICE_SEL = blendSel('body:not([framestack-theme="light"]):not([data-framer-theme="light"])')
const CLEAR_SEL = '.np-clear.np-clear.np-clear.np-clear,body[data-np-look][data-np-look][data-np-look="blend"][data-np-tone="clear"]'
const REL = "@supports (color:oklch(from red l c h))"
const BLEND_CSS = `.np-b,body[data-np-look="blend"]{${V.base}}${REL}{.np-b,body[data-np-look="blend"]{${V.light}}}
${DARK_SEL}{${V.baseDark}}${REL}{${DARK_SEL}{${V.dark}}}
@media (prefers-color-scheme:dark){${DEVICE_SEL}{${V.baseDark}}${REL}{${DEVICE_SEL}{${V.dark}}}}
${CLEAR_SEL}{${V.clear}}
@media (prefers-reduced-transparency:reduce),(prefers-contrast:more){.np-b .np-glass{background:linear-gradient(var(--np-fill),var(--np-fill)),var(--np-solid)!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important}.np-b .np-pane{background:var(--np-solid)!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important}}
.np-b .np-field::placeholder{color:currentColor;opacity:.75}`
type Look = "solid" | "blend"

// Geometry (matches the live pill): buttons 45, padding 4, so the pill is 53 with radius 26.5.
const B = 45
const PAD = 4
const R_BTN = B / 2
const R_PILL = R_BTN + PAD
const BOTTOM = 32

// Tools a page lends the menu. Only Work does so far (assets/work.js): a round button beside the pill that switches its view
// (kd-page-views, answered with kd-page-view), and a search of the page (kd-page-search, kd-page-query).
type PageViews = { views: { id: string; label: string; art: string }[]; now: string }
type PageSearch = { on: boolean; label: string }
// Vision Pro is picked by eye, so the pill is 1.5 times the size there (Kunal, 2027-01-01). It is the one Safari with both of these.
const VISION_SIZE = 1.5
const isVision = () => typeof window !== "undefined" && "HTMLModelElement" in window && "xr" in navigator && matchMedia("(any-pointer: coarse)").matches // Safari 27 on a Mac has the first two

type Item = { label: string; href?: string; aliases?: string[]; keywords?: string; tone?: "clear"; back?: string; backLabel?: string; hidden?: boolean; searchable?: boolean; pieces?: boolean; children?: Item[] }
type Nav = { workHref?: string; sections: Item[]; projects: Item[] }

// FALLBACK:START (generated from data/nav.json by scripts/sync-nav-fallback.py, do not edit by hand)
const FALLBACK: Nav = {
    "workHref": "/work",
    "sections": [
        {
            "label": "Home",
            "href": "/"
        },
        {
            "label": "Work",
            "href": "/work",
            "keywords": "projects portfolio"
        },
        {
            "label": "About",
            "href": "/about"
        },
        {
            "label": "Thoughts",
            "href": "/thoughts",
            "keywords": "writing essays papers blog",
            "pieces": true
        },
        {
            "label": "Contact",
            "keywords": "email linkedin cv resume",
            "children": [
                {
                    "label": "hello@kunaldutt.co",
                    "href": "mailto:hello@kunaldutt.co"
                },
                {
                    "label": "LinkedIn",
                    "href": "https://www.linkedin.com/in/kunaldutt27"
                },
                {
                    "label": "CV",
                    "href": "/resume"
                }
            ]
        }
    ],
    "projects": [
        {
            "label": "Please Look Inside",
            "href": "/pleaselookinside",
            "keywords": "bus stop pitzer equity acrylic flowers"
        },
        {
            "label": "Presidio",
            "href": "/presidi",
            "keywords": "painting golden gate trees",
            "aliases": [
                "/presidio"
            ]
        },
        {
            "label": "Painting System",
            "href": "/paintingsystem",
            "keywords": "painting workspace modular laser"
        },
        {
            "label": "Translucent Horizons",
            "href": "/translucenthorizons",
            "keywords": "glass acrylic sonoma painting"
        },
        {
            "label": "Rainbow Bubbles",
            "href": "/rainbowbubbles",
            "keywords": "bubble machine arduino"
        },
        {
            "label": "Rainbow Sensing",
            "href": "/rainbowsensing",
            "keywords": "radar base electronics esp32 bubble"
        },
        {
            "label": "Snoopy",
            "href": "/snoopy",
            "keywords": "painting"
        },
        {
            "label": "Sonoma",
            "href": "/sonoma",
            "keywords": "painting landscape",
            "hidden": true,
            "searchable": false
        },
        {
            "label": "Sensory Garden",
            "href": "/sensorygarden",
            "keywords": "garden"
        },
        {
            "label": "Summer House",
            "href": "/summer-house",
            "keywords": "house",
            "hidden": true,
            "searchable": false
        },
        {
            "label": "The Bay School Yearbook",
            "href": "/bayschool",
            "keywords": "book yearbook"
        },
        {
            "label": "Strive2Thrive",
            "href": "/strive2thrive",
            "keywords": "nonprofit"
        },
        {
            "label": "Major Studio 1",
            "href": "/majorstudio1",
            "keywords": "parsons",
            "hidden": true,
            "searchable": false
        },
        {
            "label": "Ceramics",
            "href": "/ceramics",
            "keywords": "clay pottery wheel glaze college of marin summer"
        },
        {
            "label": "Butterfly Manifesto",
            "href": "/butterfly-manifesto",
            "keywords": "paper milkweed servo manifesto"
        },
        {
            "label": "How this site was made",
            "href": "/colophon",
            "keywords": "colophon jost futura optical spacing framer github claude",
            "back": "/about",
            "backLabel": "About",
            "hidden": true
        },
        {
            "label": "Intentional fatherhood",
            "href": "/thoughts/intentional-fatherhood",
            "keywords": "thoughts essay gay fathers fatherhood surrogacy adoption",
            "back": "/thoughts",
            "backLabel": "Thoughts",
            "hidden": true,
            "searchable": false
        },
        {
            "label": "School design in India",
            "href": "/thoughts/school-design-india",
            "keywords": "thoughts essay india schools architecture children",
            "back": "/thoughts",
            "backLabel": "Thoughts",
            "hidden": true,
            "searchable": false
        },
        {
            "label": "Designing for Children",
            "href": "/thoughts/designing-for-children",
            "keywords": "thoughts essay children child development human centered design",
            "back": "/thoughts",
            "backLabel": "Thoughts",
            "hidden": true,
            "searchable": false
        },
        {
            "label": "The future of art in the United States",
            "href": "/thoughts/future",
            "keywords": "thoughts essay mapplethorpe queer art",
            "tone": "clear",
            "back": "/thoughts",
            "backLabel": "Thoughts",
            "hidden": true,
            "searchable": false
        },
        {
            "label": "Minimalism is a force for good",
            "href": "/thoughts/minimalism",
            "keywords": "thoughts essay asawa hesse chave minimalism",
            "back": "/thoughts",
            "backLabel": "Thoughts",
            "hidden": true,
            "searchable": false
        },
        {
            "label": "American Progress",
            "href": "/thoughts/american-progress",
            "keywords": "thoughts essay american progress gast manifest destiny columbia mask of elegance",
            "back": "/thoughts",
            "backLabel": "Thoughts",
            "hidden": true,
            "searchable": false
        }
    ]
}
// FALLBACK:END

const P = {
    house: "M224,120v96a8,8,0,0,1-8,8H160a8,8,0,0,1-8-8V164a4,4,0,0,0-4-4H108a4,4,0,0,0-4,4v52a8,8,0,0,1-8,8H40a8,8,0,0,1-8-8V120a16,16,0,0,1,4.69-11.31l80-80a16,16,0,0,1,22.62,0l80,80A16,16,0,0,1,224,120Z",
    list: "M224,128a8,8,0,0,1-8,8H40a8,8,0,0,1,0-16H216A8,8,0,0,1,224,128ZM40,72H216a8,8,0,0,0,0-16H40a8,8,0,0,0,0,16ZM216,184H40a8,8,0,0,0,0,16H216a8,8,0,0,0,0-16Z",
    x: "M205.66,194.34a8,8,0,0,1-11.32,11.32L128,139.31,61.66,205.66a8,8,0,0,1-11.32-11.32L116.69,128,50.34,61.66A8,8,0,0,1,61.66,50.34L128,116.69l66.34-66.35a8,8,0,0,1,11.32,11.32L139.31,128Z",
    search: "M229.66,218.34l-50.07-50.06a88.11,88.11,0,1,0-11.31,11.31l50.06,50.07a8,8,0,0,0,11.32-11.32ZM40,112a72,72,0,1,1,72,72A72.08,72.08,0,0,1,40,112Z",
    sun: "M120,40V16a8,8,0,0,1,16,0V40a8,8,0,0,1-16,0Zm8,24a64,64,0,1,0,64,64A64.07,64.07,0,0,0,128,64ZM58.34,69.66A8,8,0,0,0,69.66,58.34l-16-16A8,8,0,0,0,42.34,53.66Zm0,116.68-16,16a8,8,0,0,0,11.32,11.32l16-16a8,8,0,0,0-11.32-11.32ZM192,72a8,8,0,0,0,5.66-2.34l16-16a8,8,0,0,0-11.32-11.32l-16,16A8,8,0,0,0,192,72Zm5.66,114.34a8,8,0,0,0-11.32,11.32l16,16a8,8,0,0,0,11.32-11.32ZM48,128a8,8,0,0,0-8-8H16a8,8,0,0,0,0,16H40A8,8,0,0,0,48,128Zm80,80a8,8,0,0,0-8,8v24a8,8,0,0,0,16,0V216A8,8,0,0,0,128,208Zm112-88H216a8,8,0,0,0,0,16h24a8,8,0,0,0,0-16Z",
    moon: "M235.54,150.21a104.84,104.84,0,0,1-37,52.91A104,104,0,0,1,32,120,103.09,103.09,0,0,1,52.88,57.48a104.84,104.84,0,0,1,52.91-37,8,8,0,0,1,10,10,88.08,88.08,0,0,0,109.8,109.8,8,8,0,0,1,10,10Z",
}

function Icon({ d, size = 22, color = "currentColor" }: { d: string; size?: number; color?: string }) {
    return (
        <svg width={size} height={size} viewBox="0 0 256 256" fill={color} aria-hidden="true" style={{ display: "block", flex: "none" }}>
            <path d={d} />
        </svg>
    )
}

const clean = (p: string) => (p.length > 1 ? p.replace(/\/+$/, "") : p) || "/"
// The page's own background behind its middle: the first full-width layer with a solid colour (photos skipped).
const pageSurface = (): string | undefined => {
    for (const el of document.elementsFromPoint(window.innerWidth / 2, window.innerHeight / 2) as HTMLElement[]) {
        if (el.tagName === "IMG" || el.tagName === "VIDEO" || el.offsetWidth < window.innerWidth * 0.98) continue
        const bg = getComputedStyle(el).backgroundColor, m = /rgba?\(([^)]+)\)/.exec(bg)
        if (!m) continue
        const a = m[1].split(/[ ,/]+/)[3]
        if (a === undefined || parseFloat(a) >= 0.9) return bg
    }
}
const isAt = (i: Item, path: string) => (!!i.href && clean(i.href) === path) || (i.aliases || []).some((a) => clean(a) === path)
const isInternal = (href?: string) => !!href && href.startsWith("/")
// Internal links go through Framer's Link, so pages change in place (with the site's page fade) instead of reloading.
function A(props: React.AnchorHTMLAttributes<HTMLAnchorElement>) {
    return isInternal(props.href) ? (
        <FramerLink href={props.href as string}>
            <a {...props} />
        </FramerLink>
    ) : (
        <a {...props} />
    )
}

// ---- theme: shared with the Framestack Theme Toggle ----
function readTheme(): "light" | "dark" {
    if (typeof document === "undefined") return "light"
    const attr = document.body.getAttribute(THEME_ATTR) || (document.cookie.match(/(?:^|;\s*)framestack-theme=(\w+)/) || [])[1]
    if (attr === "light" || attr === "dark") return attr
    if (document.body.getAttribute("data-framer-theme") === "dark") return "dark"
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"
}
function bodyVars(s: string) {
    const m = s.match(/body\s*\{([^}]*)\}/)
    return m ? m[1] : ""
}
// Framer ships light tokens on body and dark ones inside a prefers-color-scheme media query.
// Copy both onto [framestack-theme] selectors so the switch can override the device setting.
// Handles both the older minified style tag and the current spaced one.
function ensureThemeStyle() {
    if (document.body.hasAttribute("data-framer-theme")) return // Framer preview handles itself
    if (document.head.querySelector(`style#${STYLE_ID}`)) return
    const tags = Array.from(document.querySelectorAll("style[data-framer-css-ssr-minified], style[data-framer-css-ssr]"))
    for (const tag of tags) {
        const text = tag.textContent || ""
        const dark = text.search(/@media\s*\(prefers-color-scheme:\s*dark\)\s*\{\s*body\s*\{\s*--token/)
        if (dark < 0) continue
        const el = document.createElement("style")
        el.id = STYLE_ID
        el.textContent = `body[${THEME_ATTR}="light"]{${bodyVars(text.substring(0, dark))}} body[${THEME_ATTR}="dark"]{${bodyVars(text.substring(dark))}} html[${THEME_ATTR}="light"]{color-scheme:light} html[${THEME_ATTR}="dark"]{color-scheme:dark}`
        document.head.appendChild(el)
        return
    }
}
function applyTheme(t: "light" | "dark") {
    ensureThemeStyle()
    if (document.body.hasAttribute("data-framer-theme")) document.body.setAttribute("data-framer-theme", t)
    document.body.setAttribute(THEME_ATTR, t)
    document.documentElement.setAttribute(THEME_ATTR, t)
    document.cookie = `framestack-theme=${t}; max-age=31536000; path=/`
    window.dispatchEvent(new CustomEvent(SIGNAL))
}

function useFont() {
    useEffect(() => {
        if (document.getElementById("navpill-font")) return
        const s = document.createElement("style")
        s.id = "navpill-font"
        s.textContent = `@font-face{font-family:"Jost KD";src:url("${FONT_URL}") format("woff2");font-weight:100 900;font-display:swap}
.np-chip{transition:transform .15s cubic-bezier(.3,1.4,.6,1),filter .15s,background-color .2s}
/* One hover strength for the whole site (About, Thoughts, sensing read it too): --hover */ :root{--hover:1%;--shadow:2px 4px 12px rgba(0,0,0,.08)} /* one shadow for the whole site: 2 right, 4 down, 12 blur, 8% black */ .np-chip:hover{filter:brightness(calc(100% - var(--hover,1%)))}.np-chip:active{transform:scale(.93)}
/* Android paints its own blue block over whatever is tapped; the press effects here replace it. */ .np-chip,.np-btn,.np-link,.np-field{-webkit-tap-highlight-color:transparent}
.np-link{transition:opacity .15s,transform .15s}.np-link:hover{opacity:calc(100% - var(--hover,1%))}.np-link:active{transform:translateX(4px);opacity:.55}
.np-scroll::-webkit-scrollbar{display:none}.np-field::-webkit-search-cancel-button{-webkit-appearance:none;display:none}\n.np-btn:focus-visible,.np-link:focus-visible{outline:2px solid currentColor;outline-offset:2px}
@keyframes npFade{from{opacity:0}}@keyframes npUp{from{opacity:0;transform:translateY(10px) scale(.97)}}
.np-sheet{animation:npFade .3s cubic-bezier(.2,.8,.2,1)}.np-pop{animation:npUp .26s cubic-bezier(.2,.9,.3,1.15)}
@keyframes npIn{from{opacity:0;transform:scale(.9)}}.np-in{animation:npIn .35s cubic-bezier(.2,.8,.2,1) both}
@media (prefers-reduced-motion:reduce){.np-sheet,.np-pop,.np-in{animation:none}.np-chip,.np-link{transition:none}}`
        document.head.appendChild(s)
    }, [])
}

interface Props {
    navUrl: string
    nameWeight: number
    desktopFrom: number
    previewPath: string
    intro?: boolean
    look?: Look
    style?: CSSProperties
}

/**
 * NavPill
 *
 * @framerIntrinsicWidth 390
 * @framerIntrinsicHeight 53
 *
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight fixed
 */

// Defined once, outside the menu, so redraws (like the hover swap) never rebuild every link.
const Link = (p: { href?: string; children: React.ReactNode; style: CSSProperties; className?: string; label?: string; onClick?: () => void }) =>
    p.href ? (
        <A href={p.href} aria-label={p.label} className={p.className} style={p.style} onClick={p.onClick} target={isInternal(p.href) || p.href.startsWith("mailto:") ? undefined : "_blank"} rel={isInternal(p.href) ? undefined : "noopener"}>
            {p.children}
        </A>
    ) : (
        <button type="button" aria-label={p.label} className={p.className} style={p.style} onClick={p.onClick}>
            {p.children}
        </button>
    )

export default function NavPill(props: Props) {
    const { navUrl, nameWeight = 200, desktopFrom = 900, previewPath = "", style } = props
    // Per-letter spacing for "Kunal" / "Dutt". Until it loads (or if it fails) the name uses plain tracking.
    const [optName, setOptName] = useState<{ Kunal: Spaced; Dutt: Spaced } | null>(null)
    useEffect(() => {
        let gone = false
        import(/* @vite-ignore */ OPTICAL_URL)
            .then((m) => m.space("Kunal\nDutt", { weight: nameWeight, track: NAME_TRACK }))
            .then(([a, b]: Spaced[]) => { if (!gone) setOptName({ Kunal: a, Dutt: b }) })
            .catch(() => {})
        return () => { gone = true }
    }, [nameWeight])
    const nameWord = (w: "Kunal" | "Dutt") => optName ? optName[w].map((x, i) => <span key={i} style={{ letterSpacing: `${x.em.toFixed(4)}em` }}>{x.c}</span>) : w
    const nameType: CSSProperties = { letterSpacing: `${NAME_TRACK}em`, fontKerning: optName ? "none" : undefined }
    // Optical spacing for every word in the nav too: page names, project names, the pill word.
    // Plain text until the spacing loads; then each letter gets its measured gap (kerning off, the engine replaces it).
    const [spaced, setSpaced] = useState<Record<string, Spaced>>({})
    // The pill word waits for its spacing (at most 1s) so it never changes width after it appears.
    const [spWait, setSpWait] = useState(true)
    useEffect(() => { const t = setTimeout(() => setSpWait(false), 1000); return () => clearTimeout(t) }, [])
    const spKey = (text: string, weight: number, track: number) => `${weight}|${track}|${text}`
    const sp = (text: string, weight: number, track = 0, hold = false) => {
        const v = spaced[spKey(text, weight, track)]
        if (!v && hold && spWait) return <span style={{ visibility: "hidden" }}>{text}</span>
        return v ? <span style={{ fontKerning: "none", fontVariantLigatures: "none" }}>{v.map((x, i) => <span key={i} style={{ letterSpacing: `${x.em.toFixed(4)}em` }}>{x.c}</span>)}</span> : text
    }
    const isCanvas = RenderTarget.current() === RenderTarget.canvas
    useFont()
    // Which look: the Look setting, unless this visit asked to try one (add ?nav=blend or ?nav=solid to any address).
    const [look, setLook] = useState<Look>(props.look || "blend")
    useEffect(() => {
        let tried: string | null = null
        try {
            tried = new URLSearchParams(window.location.search).get("nav") || sessionStorage.getItem("np-look")
            if (tried === "blend" || tried === "solid") sessionStorage.setItem("np-look", tried)
        } catch (e) {}
        setLook(tried === "blend" || tried === "solid" ? tried : props.look || "blend")
    }, [props.look])
    const blend = look === "blend"

    const [mounted, setMounted] = useState(false)
    // Some pages place the shared nav more than once (one per layout). Only one pill may show:
    // the first instance claims the page; if it goes away, the next one takes over.
    const [owner, setOwner] = useState(false)
    useEffect(() => {
        const w = window as any
        const me = {}
        const claim = () => {
            if (!w.__navPillOwner) {
                w.__navPillOwner = me
                setOwner(true)
            }
        }
        claim()
        window.addEventListener("navpill-free", claim)
        return () => {
            window.removeEventListener("navpill-free", claim)
            if (w.__navPillOwner === me) {
                w.__navPillOwner = null
                setTimeout(() => window.dispatchEvent(new Event("navpill-free")), 0)
            }
        }
    }, [])
    const [nav, setNav] = useState<Nav>(FALLBACK)
    const [path, setPath] = useState("/")
    const [open, setOpen] = useState(false)
    const [searching, setSearching] = useState(false)
    const [query, setQuery] = useState("")
    const [expanded, setExpanded] = useState<string | null>(null)
    const [theme, setTheme] = useState<"light" | "dark">("light")
    const [wide, setWide] = useState(false)
    const [nameSize, setNameSize] = useState(72)
    const [nameShift, setNameShift] = useState<number[]>([0, 0])
    const [peek, setPeek] = useState<string | null>(null)
    useEffect(() => { if (!open) setPeek(null) }, [open]) // the menu always reopens on Work
    // Leaving Thoughts for another page swaps back to Work only after a beat, so moving the mouse
    // diagonally across work/about on the way to the essays doesn't snatch them away.
    const peekTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
    const holdPeek = () => { if (peekTimer.current) clearTimeout(peekTimer.current); peekTimer.current = null }
    const peekTo = (label: string | null) => {
        holdPeek()
        // A short pause before swapping either way, so passing over a word on the way somewhere doesn't flip the panel.
        peekTimer.current = setTimeout(() => setPeek(label), label ? 140 : 350)
    }
    const [tools, setTools] = useState<PageViews | null>(null)
    const [find, setFind] = useState<PageSearch | null>(null)
    const [words, setWords] = useState("") // typed in the page's own search
    const [typing, setTyping] = useState(false)
    const [zoom, setZoom] = useState(1)
    const [narrow, setNarrow] = useState(false) // under 360 px
    const [away, setAway] = useState(false) // the view button leaves while scrolling down and comes back on scroll up
    useEffect(() => {
        if (isVision()) setZoom(VISION_SIZE)
        const onViews = (e: Event) => { const d = (e as CustomEvent).detail; setTools(d && d.views && d.views.length ? d : null) }
        const onFind = (e: Event) => { const d = (e as CustomEvent).detail; setFind(d || null); if (!d) { setWords(""); setTyping(false) } }
        window.addEventListener("kd-page-views", onViews)
        window.addEventListener("kd-page-search", onFind)
        window.dispatchEvent(new Event("kd-page-ask")) // the page may have been ready first
        return () => {
            window.removeEventListener("kd-page-views", onViews)
            window.removeEventListener("kd-page-search", onFind)
        }
    }, [])
    useEffect(() => {
        if (!tools) return
        let last = window.scrollY
        const onScroll = () => {
            const y = window.scrollY
            if (y > last + 6 && y > 120) setAway(true)
            else if (y < last - 6 || y < 120) setAway(false)
            last = y
        }
        const onSize = () => setNarrow(window.innerWidth < 360)
        onSize()
        window.addEventListener("scroll", onScroll, { passive: true })
        window.addEventListener("resize", onSize)
        return () => {
            window.removeEventListener("scroll", onScroll)
            window.removeEventListener("resize", onSize)
        }
    }, [!!tools])
    const finding = !!find && (find.on || !!words || typing)
    const findFor = (text: string) => { setWords(text); window.dispatchEvent(new CustomEvent("kd-page-query", { detail: text })) }
    const [hidden, setHidden] = useState(false) // project pill hides while scrolling down
    // Tell the page, so things on the pill's line (Thoughts' back-to-top) can slide away with it.
    useEffect(() => {
        document.body.toggleAttribute("data-np-hidden", hidden)
        return () => document.body.removeAttribute("data-np-hidden")
    }, [hidden])
    // Intro (optional, once per visit): just the home circle, then the pill grows to bring in the menu
    // button, then the page label fades into the middle. 0 = home only, 1 = + menu, 2 = all there.
    const [stage, setStage] = useState(props.intro ? 0 : 2)
    const introJump = useRef(false)
    const [kb, setKb] = useState(0) // height of the on-screen keyboard
    const [kbGap, setKbGap] = useState(0) // distance from the visible bottom to the page's bottom while it's up
    const [vvBox, setVvBox] = useState<[number, number] | null>(null) // visible area [top, height] while the keyboard is up
    const field = useRef<HTMLInputElement | null>(null)
    const nameEl = useRef<HTMLSpanElement | null>(null)
    const nameEl2 = useRef<HTMLSpanElement | null>(null)
    const sheetEl = useRef<HTMLElement | null>(null)
    const listEl = useRef<HTMLDivElement | null>(null)
    const scrollEl = useRef<HTMLDivElement | null>(null)
    // Opening a row (contact) adds its links under it. On phones the list sits at the bottom of the
    // sheet, so those links landed below the fold (behind the pill on iPhone). Bring them into view.
    useEffect(() => {
        const box = scrollEl.current
        if (!expanded || !box) return
        const id = requestAnimationFrame(() => {
            const li = box.querySelector("[data-np-open]")
            if (!li) return
            // The sheet can run under the pill (iPhone), so the visible edge is whichever is higher.
            const pillTop = pillEl.current ? pillEl.current.getBoundingClientRect().top - 12 : Infinity
            const edge = Math.min(box.getBoundingClientRect().bottom, pillTop)
            const over = li.getBoundingClientRect().bottom - edge
            if (over > 0) box.scrollBy({ top: over + 12, behavior: "smooth" })
        })
        return () => cancelAnimationFrame(id)
    }, [expanded])

    // ---- where are we? ----
    const workHref = nav.workHref || "/work"
    const isHome = path === "/"
    const project = nav.projects.find((p) => isAt(p, path))
    const section = nav.sections.find((s) => s.href && clean(s.href) === path)
    // Pages that live inside a section (e.g. CV under Contact) show their own label.
    const child = section ? undefined : nav.sections.flatMap((s) => s.children || []).find((c) => isAt(c, path))
    const clear = blend && !!project && project.tone === "clear"
    useEffect(() => {
        if (!blend || !owner || isCanvas) return
        document.body.setAttribute("data-np-look", "blend")
        if (clear) document.body.setAttribute("data-np-tone", "clear")
        return () => { document.body.removeAttribute("data-np-look"); document.body.removeAttribute("data-np-tone") }
    }, [blend, clear, owner])
    const pageLabel = section ? section.label : child ? child.label : path.replace(/^\//, "").replace(/[-_]/g, " ")
    useEffect(() => {
        let gone = false
        const want: [string, number, number][] = [["work", 400, 0], [pageLabel.toLowerCase(), 400, 0]]
        for (const i of nav.sections) want.push([i.label.toLowerCase(), 500, -0.02]) // big page names (lowercase on screen)
        for (const i of nav.projects) want.push([i.label, 400, 0], [i.label, 500, -0.02]) // project list, and search results
        for (const i of nav.sections) for (const c of i.children || []) want.push([c.label, 400, 0])
        const todo = want.filter(([t, w, k]) => t && !spaced[spKey(t, w, k)])
        if (!todo.length) return
        import(/* @vite-ignore */ OPTICAL_URL)
            .then((m) => Promise.all(todo.map(([t, w, k]) => m.space(t, { weight: w, track: k }).then((lines: Spaced[]) => [spKey(t, w, k), lines[0]] as const))))
            .then((pairs) => { if (!gone) setSpaced((o) => ({ ...o, ...Object.fromEntries(pairs) })) })
            .catch(() => {})
        return () => { gone = true }
    }, [nav, pageLabel])

    useEffect(() => {
        setMounted(true)
        setPath(clean(previewPath || window.location.pathname))
        const start = readTheme()
        setTheme(start)
        if (document.body.getAttribute(THEME_ATTR) !== start && /framestack-theme=(light|dark)/.test(document.cookie)) applyTheme(start)
        const onTheme = () => setTheme(readTheme())
        const onResize = () => setWide(window.innerWidth >= desktopFrom)
        onResize()
        window.addEventListener(SIGNAL, onTheme)
        window.addEventListener("resize", onResize)
        return () => {
            window.removeEventListener(SIGNAL, onTheme)
            window.removeEventListener("resize", onResize)
        }
    }, [desktopFrom, previewPath])

    // Older project pages, built in Framer without case.js, get the colour engine too: the project colour from
    // data/work.json, and the page's background, so a page painted in its project colour gets a deeper pill.
    // Weak, so a page that names its own colours (case.js, bubbles.js) wins. DESIGN.md rule 13.
    // The pill stays mounted when Framer swaps pages, so watch the address itself.
    const [livePath, setLivePath] = useState("")
    useEffect(() => {
        if (RenderTarget.current() === RenderTarget.canvas) return
        const tick = () => setLivePath(clean(window.location.pathname))
        tick()
        const iv = setInterval(tick, 300)
        window.addEventListener("popstate", tick)
        return () => { clearInterval(iv); window.removeEventListener("popstate", tick) }
    }, [])
    useEffect(() => {
        const path = livePath
        if (!path) return
        let gone = false, handle: { remove: () => void } | null = null
        const t = setTimeout(() => {
            Promise.all([import(/* @vite-ignore */ PALETTE_URL), fetch(WORK_URL).then((r) => r.json())])
                .then(([m, w]) => {
                    if (gone) return
                    const p = (w.projects || []).find((x: { link?: string; aliases?: string[] }) => x.link === path || (x.aliases || []).includes(path))
                    if (p) handle = m.applyPill(null, { color: p.color, colorDark: p.colorDark, surface: pageSurface(), weak: true })
                })
                .catch(() => {})
        }, 700)
        return () => { gone = true; clearTimeout(t); handle?.remove() }
    }, [livePath])

    useEffect(() => {
        if (!navUrl) return
        let alive = true
        fetch(navUrl, { cache: "no-cache" })
            .then((r) => (r.ok ? r.json() : Promise.reject()))
            .then((d) => alive && d && Array.isArray(d.sections) && setNav({ workHref: d.workHref, sections: d.sections, projects: d.projects || [] }))
            .catch(() => {})
        return () => {
            alive = false
        }
    }, [navUrl])

    // Escape closes; body scroll locks while the phone menu covers the screen.
    useEffect(() => {
        if (!open) return
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") close()
        }
        document.addEventListener("keydown", onKey)
        if (wide) return () => document.removeEventListener("keydown", onKey)
        // iOS ignores overflow:hidden on body, so the page kept scrolling under the menu
        // (worst with the keyboard up). Pin the page in place, and only let the list take drags.
        const b = document.body.style
        const y = window.scrollY
        const lockedOn = window.location.pathname
        const prev = [b.overflow, b.position, b.top, b.left, b.right, b.width]
        b.overflow = "hidden"
        b.position = "fixed"
        b.top = `-${y}px`
        b.left = "0"
        b.right = "0"
        b.width = "100%"
        const onMove = (e: TouchEvent) => {
            const box = scrollEl.current
            const t = e.target as Node | null
            if (box && t && box.contains(t) && box.scrollHeight > box.clientHeight + 1) return
            if (e.cancelable) e.preventDefault()
        }
        document.addEventListener("touchmove", onMove, { passive: false })
        return () => {
            document.removeEventListener("keydown", onKey)
            document.removeEventListener("touchmove", onMove)
            ;[b.overflow, b.position, b.top, b.left, b.right, b.width] = prev
            // Only put the scroll back if we're still on the same page (a link may have changed it).
            if (window.location.pathname === lockedOn) window.scrollTo(0, y)
        }
    }, [open, wide])

    useEffect(() => {
        if (searching && wide && field.current) field.current.focus()
    }, [searching])

    // Fit the stacked "Kunal / Dutt" so the ink of the wider line spans the column exactly.
    // Text boxes include side bearings (the gap built into each letter), which made the
    // single line look shifted right. Measure the first and last letters' ink and trim it.
    useEffect(() => {
        if (!open || wide) return
        const lines = [nameEl.current, nameEl2.current]
        if (!lines[0] || !lines[1]) return
        const fit = () => {
            const box = lines[0]!.parentElement ? lines[0]!.parentElement!.clientWidth : 0
            if (!box) return
            // Find each letter's real ink edges by drawing it and scanning the pixels.
            // (measureText's bounding box comes back wrong in iPhone Safari, which left the name off by ~14px.)
            const cv = document.createElement("canvas")
            cv.width = 300
            cv.height = 260
            const ctx = cv.getContext("2d", { willReadFrequently: true } as any) as CanvasRenderingContext2D | null
            const O = 50 // drawing origin, leaves room for ink that pokes left of it
            const edges = (ch: string) => {
                if (!ctx) return { left: 0, right: 0, adv: 0 }
                ctx.clearRect(0, 0, cv.width, cv.height)
                ctx.font = `${nameWeight} 200px "Jost KD"`
                ctx.fillStyle = "#000"
                ctx.textBaseline = "alphabetic"
                ctx.fillText(ch, O, 200)
                const d = ctx.getImageData(0, 0, cv.width, cv.height).data
                let lo = -1
                let hi = -1
                for (let x = 0; x < cv.width; x++) {
                    for (let y = 0; y < cv.height; y++) {
                        if (d[(y * cv.width + x) * 4 + 3] > 40) {
                            if (lo < 0) lo = x
                            hi = x
                            break
                        }
                    }
                }
                const adv = ctx.measureText(ch).width
                return lo < 0 ? { left: 0, right: adv / 2, adv: adv / 2 } : { left: (lo - O) / 2, right: (hi + 1 - O) / 2, adv: adv / 2 } // back to 100px units
            }
            const cur = parseFloat(lines[0]!.style.fontSize) || 72
            const inks = lines.map((el) => {
                const text = el!.textContent || ""
                const adv = (el!.getBoundingClientRect().width / cur) * 100 // at 100px, includes tracking
                const first = edges(text[0])
                const last = edges(text[text.length - 1])
                const lsb = first.left
                const rsb = last.adv - last.right
                return { ink: adv + NAME_TRACK * -100 - lsb - rsb, lsb } // undoes the trailing tracking
            })
            const widest = Math.max(inks[0].ink, inks[1].ink)
            // The links always win: the name gets only the height they leave (two lines at 0.86).
            let room = Infinity
            const sheet = sheetEl.current
            const listH = listEl.current ? listEl.current.scrollHeight : 0
            if (sheet && listH) {
                const cs = getComputedStyle(sheet)
                room = (sheet.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) - 20 - listH) / 1.72
            }
            let size = Math.min((box * 100) / widest, window.innerHeight * 0.26, room)
            if (size < 44) size = 0 // too little room (phone on its side): drop the name, keep the links
            setNameSize(Math.floor(size * 10) / 10)
            setNameShift(inks.map((i) => -(i.lsb * size) / 100))
        }
        // Measure only once Jost is really loaded, or the trim uses the fallback font's letters.
        const fonts = (document as any).fonts
        const run = () => (fonts && fonts.load ? fonts.load(`${nameWeight} 100px "Jost KD"`).then(fit, fit) : fit())
        run()
        // Turning the phone changes both width and height: fit again once it settles.
        let t = 0
        const onTurn = () => { clearTimeout(t); t = window.setTimeout(fit, 150) }
        window.addEventListener("resize", onTurn)
        window.addEventListener("orientationchange", onTurn)
        return () => {
            clearTimeout(t)
            window.removeEventListener("resize", onTurn)
            window.removeEventListener("orientationchange", onTurn)
        }
    }, [open, wide, nameWeight, optName])

    useEffect(() => {
        if (!props.intro) return
        const KEY = "np-intro-played"
        let seen = false
        try { seen = sessionStorage.getItem(KEY) === "1" } catch (e) {}
        const still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches
        if (seen || still || RenderTarget.current() === RenderTarget.canvas) {
            introJump.current = true // straight to the full pill, no glide
            setStage(2)
            return
        }
        try { sessionStorage.setItem(KEY, "1") } catch (e) {}
        const t1 = setTimeout(() => setStage(1), 350)
        const t2 = setTimeout(() => setStage(2), 750)
        return () => { clearTimeout(t1); clearTimeout(t2) }
    }, [props.intro])

    // A touch of motion: when the pill changes shape (menu opens, search stretches it),
    // glide from the old width to the new one instead of jumping. Skipped for reduced motion.
    const pillEl = useRef<HTMLDivElement>(null)
    const pillW = useRef(0)
    useLayoutEffect(() => {
        const el = pillEl.current
        if (!el) return
        const to = el.getBoundingClientRect().width
        const from = pillW.current
        pillW.current = to
        const still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches
        if (introJump.current) { introJump.current = false; return }
        if (!from || Math.abs(from - to) < 2 || still || !el.animate || zoom !== 1) return
        el.style.overflow = "hidden"
        // The bar keeps the pill centred while its width animates, so it widens from the middle out.
        const a = el.animate([{ width: `${from}px` }, { width: `${to}px` }], { duration: 320, easing: "cubic-bezier(.2,.8,.2,1)" })
        a.onfinish = a.oncancel = () => { el.style.overflow = "" }
        for (const c of Array.from(el.children) as HTMLElement[]) {
            if (c.animate) c.animate([{ opacity: 0.4 }, { opacity: 1 }], { duration: 240, easing: "ease-out" })
        }
    }, [open, searching, wide, stage, finding, typing])

    // Project pages: the pill slides away while reading down and comes back on scroll up.
    useEffect(() => {
        if (!mounted || !project || open) {
            setHidden(false)
            return
        }
        let last = window.scrollY
        const onScroll = () => {
            const y = window.scrollY
            if (y > last + 6 && y > 120) setHidden(true)
            else if (y < last - 6 || y < 120) setHidden(false)
            last = y
        }
        window.addEventListener("scroll", onScroll, { passive: true })
        return () => window.removeEventListener("scroll", onScroll)
    }, [mounted, !!project, open])

    // Keep the pill and search field just above the keyboard instead of behind it.
    useEffect(() => {
        const vv = (window as any).visualViewport
        if (!(open || typing) || wide || !vv) {
            setKb(0)
            setKbGap(0)
            setVvBox(null)
            return
        }
        // iOS pans the visible area when the keyboard opens (and when you drag). Measure the keyboard
        // from the visible height alone, so a pan can't make it look like the keyboard went away,
        // and pin the sheet and pill to whatever part of the page is actually on screen.
        const onVV = () => {
            const shrink = Math.round(window.innerHeight - vv.height)
            const up = shrink > 80
            setKb(up ? shrink : 0)
            setKbGap(up ? Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop)) : 0)
            setVvBox(up ? [Math.round(vv.offsetTop), Math.round(vv.height)] : null)
        }
        vv.addEventListener("resize", onVV)
        vv.addEventListener("scroll", onVV)
        onVV()
        return () => {
            vv.removeEventListener("resize", onVV)
            vv.removeEventListener("scroll", onVV)
        }
    }, [open, wide, typing])


    // While the menu is open it behaves like a popup: the page behind can't be reached by Tab
    // or a screen reader, and Tab cycles through the pill and the menu links only.
    const rootEl = useRef<HTMLDivElement | null>(null)
    useEffect(() => {
        const root = rootEl.current
        if (!open || !root) return
        const others = Array.from(document.body.children).filter((el) => el !== root && !(el as HTMLElement).inert) as HTMLElement[]
        others.forEach((el) => { el.inert = true; el.setAttribute("aria-hidden", "true") })
        const onTab = (e: KeyboardEvent) => {
            if (e.key !== "Tab") return
            const items = Array.from(root.querySelectorAll<HTMLElement>("a[href], button, input")).filter((el) => el.tabIndex >= 0 && el.offsetParent !== null)
            if (!items.length) return
            const first = items[0]
            const last = items[items.length - 1]
            const at = document.activeElement as HTMLElement | null
            if (!at || !root.contains(at)) { e.preventDefault(); first.focus() }
            else if (e.shiftKey && at === first) { e.preventDefault(); last.focus() }
            else if (!e.shiftKey && at === last) { e.preventDefault(); first.focus() }
        }
        document.addEventListener("keydown", onTab)
        // Opening from the page-name chip removes that chip; keep focus on the menu button instead of losing it.
        const menuBtn = () => root.querySelector<HTMLElement>("button[aria-expanded]")
        if (!root.contains(document.activeElement)) menuBtn()?.focus({ preventScroll: true })
        return () => {
            document.removeEventListener("keydown", onTab)
            others.forEach((el) => { el.inert = false; el.removeAttribute("aria-hidden") })
            // Closing removes the menu links; hand focus back to the menu button if it was inside.
            requestAnimationFrame(() => {
                const at = document.activeElement
                if (!at || at === document.body) menuBtn()?.focus({ preventScroll: true })
            })
        }
    }, [open])

    // Safari keeps the page frozen in memory; Back would show the menu exactly as it was left.
    useEffect(() => {
        const onShow = (e: PageTransitionEvent) => {
            if (!e.persisted) return
            field.current && field.current.blur()
            close()
        }
        window.addEventListener("pageshow", onShow)
        return () => window.removeEventListener("pageshow", onShow)
    }, [])

    const close = () => {
        setOpen(false)
        setSearching(false)
        setQuery("")
        setExpanded(null)
    }
    const toggleTheme = () => {
        const next = theme === "dark" ? "light" : "dark"
        setTheme(next)
        applyTheme(next)
    }

    const dark = theme === "dark"
    const ink = blend ? "var(--np-text)" : dark ? "#F2F1ED" : "color(display-p3 .27451 .435294 .615686)" // Dark Blue #466F9D in P3 ("dark blue v3", the "I'm a Designer" tile), not black
    // The site's own page background tokens (Framer: 3f01bec1), not a separate cream.
    const sheetBg = dark ? "#121212" : "#F5F5F5"
    // 5% see-through with a light blur, so the page shows faintly behind the menu instead of being smeared flat.
    const panelBg = dark ? "rgba(30,35,42,.95)" : "rgba(255,255,255,.95)"
    const fieldBg = blend ? "var(--np-field)" : dark ? "#262B33" : "#FFFFFF"
    const nameInk = blend ? "var(--np-name)" : NAME_BLUE
    const dotInk = blend ? "currentColor" : dark ? "#91C2EE" : BLUE

    // While the phone menu is open, paint the page and Safari's bars the sheet colour,
    // so the project's own colour doesn't show above and below the menu.
    useEffect(() => {
        if (!open || wide) return
        const html = document.documentElement
        const body = document.body
        // On glass, Safari's bars take the solid version of the menu's own tint.
        let paint = sheetBg
        if (blend && rootEl.current) {
            const probe = document.createElement("i")
            probe.style.color = "var(--np-solid)"
            rootEl.current.appendChild(probe)
            paint = getComputedStyle(probe).color
            probe.remove()
        }
        const prev = [html.style.backgroundColor, body.style.backgroundColor]
        html.style.backgroundColor = paint
        if (!blend) body.style.backgroundColor = paint
        let meta = document.querySelector('meta[name="theme-color"]') as HTMLMetaElement | null
        const created = !meta
        if (!meta) {
            meta = document.createElement("meta")
            meta.name = "theme-color"
            document.head.appendChild(meta)
        }
        const prevMeta = meta.content
        meta.content = paint
        return () => {
            html.style.backgroundColor = prev[0]
            body.style.backgroundColor = prev[1]
            if (created) meta!.remove()
            else meta!.content = prevMeta
        }
    }, [open, wide, sheetBg, blend, clear, dark])

    const srOnly: CSSProperties = { position: "absolute", width: 1, height: 1, padding: 0, margin: -1, overflow: "hidden", clip: "rect(0 0 0 0)", whiteSpace: "nowrap", border: 0 }
    const q = query.trim().toLowerCase()
    const all: Item[] = [...nav.sections, ...nav.projects].filter((i) => i.searchable !== false)
    // Page names are always lowercase (home, work, play, about, contact); project names keep their capitals.
    const isPage = (i: Item) => nav.sections.some((sct) => sct.label === i.label && sct.href === i.href)
    const matches = (i: Item) => (i.label + " " + (i.keywords || "")).toLowerCase().includes(q)
    const list: Item[] = q
        ? all.flatMap((i) => (matches(i) ? [i] : (i.children || []).filter((c) => c.searchable !== false && matches(c))))
        : nav.sections

    const font: CSSProperties = { fontFamily: '"Jost KD", Futura, Jost, sans-serif', fontFeatureSettings: '"ss01"' }
    const btnBase: CSSProperties = { ...font, border: 0, padding: 0, margin: 0, cursor: "pointer", font: "inherit", color: "inherit", background: "none" }
    // Blend: no chips. Icons and words sit straight on the glass.
    const bare: CSSProperties | null = blend ? { background: "transparent", color: "var(--np-ink)", boxShadow: "none" } : null
    const chip: CSSProperties = { ...btnBase, width: B, height: B, borderRadius: R_BTN, boxShadow: RING, display: "flex", alignItems: "center", justifyContent: "center", flex: "none", ...offRound, ...bare }
    const word: CSSProperties = { ...btnBase, height: B, padding: "0 12px", borderRadius: R_BTN, boxShadow: RING, fontSize: 35, fontWeight: 400, lineHeight: 1, whiteSpace: "nowrap", display: "flex", alignItems: "center", gap: 8, textDecoration: "none", flex: "none", ...offWord, ...bare, ...(blend ? { padding: "0 8px" } : null) }


    // Matches the live switch: Card/Background track, white knob, filled sun or moon.
    const KNOB = B - PAD * 2
    const TRACK = 81
    const themeSwitch = (
        <button type="button" className="np-chip np-btn" onClick={toggleTheme} aria-label="Dark mode" aria-pressed={dark} style={{ ...btnBase, position: "relative", width: TRACK, height: B, borderRadius: R_BTN, background: blend ? "var(--np-field)" : CHIP, boxShadow: blend ? "none" : "0 2px 8px rgba(0,0,0,.1)", marginRight: blend ? 4 : 0, flex: "none" }}>
            <span style={{ position: "absolute", top: PAD, left: dark ? TRACK - PAD - KNOB : PAD, width: KNOB, height: KNOB, borderRadius: KNOB / 2, background: "#fff", filter: blend ? "var(--np-knob)" : undefined, boxShadow: "var(--shadow,2px 4px 12px rgba(0,0,0,.08))", display: "flex", alignItems: "center", justifyContent: "center", transition: "left .2s cubic-bezier(.4,1.2,.6,1)" }}>
                {dark ? <Icon d={P.moon} size={22} color="#466F9D" /> : <Icon d={P.sun} size={25} color="#E3BA59" />}
            </span>
        </button>
    )

    const go = (href: string) => {
        // Internal: click the rendered result link so Framer changes the page in place.
        const a = isInternal(href) && scrollEl.current ? (scrollEl.current.querySelector(`a[href="${CSS.escape(href)}"]`) as HTMLAnchorElement | null) : null
        if (a) return a.click()
        if (isInternal(href) || href.startsWith("mailto:")) window.location.href = href
        else window.open(href, "_blank", "noopener")
    }
    const onFieldKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Escape") { e.stopPropagation(); endSearch() }
        if (e.key === "Enter") {
            e.preventDefault()
            const top = list.flatMap((i) => (i.href ? [i] : i.children || [])).find((i) => i.href)
            if (q && top && top.href) go(top.href)
        }
    }
    const endSearch = () => { field.current && field.current.blur(); setSearching(false); setQuery("") }
    const stretch = open && searching
    const roomy = wide || zoom !== 1
    const tiny = narrow && !typing
    // The view button sits this far from the edge, and the search leaves it room on both sides so the pill stays centred.
    const sideGap = narrow ? "8px" : "max(16px, 3vw)"
    const findWidth = `min(230px, ${100 / zoom}vw - ${typing && !wide ? "138px" : tools ? `2 * (${sideGap} / ${zoom} + ${B + PAD * 2 + 6}px) - ${(B + PAD * 2) * 2}px` : "150px"})`
    const pageFind = (
        <label className="np-find" style={{ ...btnBase, display: "flex", alignItems: "center", gap: roomy ? 8 : 5, height: B, boxSizing: "border-box", padding: roomy ? "0 12px" : "0 8px", borderRadius: R_BTN, cursor: "text", flex: "none", width: findWidth, background: fieldBg, color: blend ? "var(--np-ink)" : ink }}>
            {tiny ? null : <span style={{ display: "flex", flex: "none" }}><Icon d={P.search} size={roomy ? 18 : 16} /></span>}
            <input type="search" className="np-field" aria-label={find ? find.label : "Search"} value={words} placeholder={roomy && find ? find.label : "Search"} onChange={(e) => findFor(e.target.value)} onFocus={() => setTyping(true)} onBlur={() => setTyping(false)} onKeyDown={(e) => { if (e.key === "Escape") { findFor(""); e.currentTarget.blur() } }} enterKeyHint="search" autoComplete="off" autoCorrect="off" autoCapitalize="none" spellCheck={false} style={{ flex: 1, width: "100%", minWidth: 0, padding: 0, border: 0, background: "none", outline: "none", font: "inherit", fontSize: 17, color: "inherit" }} />
        </label>
    )
    // The page's other view, as a round button on the pill's line, like the essays' up arrow (asked for by Kunal, 2027-01-01).
    const next = tools && !isHome && !project && !open && !(typing && !wide) ? tools.views.find((v) => v.id !== tools.now) : undefined
    const sideButton = next ? (
        <div style={{ position: "fixed", right: sideGap, bottom: BOTTOM, zIndex: 2147483001, transform: away ? `translateY(${BOTTOM + (B + PAD * 2) * zoom + 32}px)` : "none", transition: "transform .35s cubic-bezier(.2,.8,.2,1)" }}>
            <button type="button" className={`np-btn${blend ? " np-glass" : ""}`} aria-label={`Show as ${next.label.toLowerCase()}`} title={next.label} onFocus={(e) => e.currentTarget.matches(":focus-visible") && setAway(false)} onClick={() => window.dispatchEvent(new CustomEvent("kd-page-view", { detail: next.id }))} style={{ ...btnBase, zoom: zoom === 1 ? undefined : zoom, display: "block", boxSizing: "border-box", width: B + PAD * 2, height: B + PAD * 2, padding: PAD, borderRadius: R_PILL, background: PILL_FILL, boxShadow: "var(--shadow,2px 4px 12px rgba(0,0,0,.08))", ...(blend ? { background: "var(--np-fill)", boxShadow: "var(--np-rim)", WebkitBackdropFilter: "var(--np-bar)", backdropFilter: "var(--np-bar)" } : null) }}>
                <span aria-hidden="true" style={chip}><span key={next.id} className="np-in" style={{ display: "block", width: 26, height: 26 }} dangerouslySetInnerHTML={{ __html: next.art }} /></span>
            </button>
        </div>
    ) : null
    const pill = (
        <div ref={pillEl} className={blend ? "np-glass" : undefined} style={{ pointerEvents: "auto", zoom: zoom === 1 ? undefined : zoom, transform: hidden && zoom !== 1 ? "translateY(100%)" : undefined, boxSizing: "border-box", width: stretch ? (wide ? 600 : "calc(100% - 32px)") : undefined, maxWidth: wide ? "calc(100% - 48px)" : 520, display: "flex", alignItems: "center", gap: PAD, padding: PAD, borderRadius: R_PILL, background: PILL_FILL, transition: "background-color .25s", boxShadow: "var(--shadow,2px 4px 12px rgba(0,0,0,.08))", ...(blend ? { background: "var(--np-fill)", boxShadow: "var(--np-rim)", WebkitBackdropFilter: "var(--np-bar)", backdropFilter: "var(--np-bar)" } : null), ...font }}>
            {open ? (
                <>
                    {!searching ? themeSwitch : null}
                    {/* One dynamic pill: the "search" button stretches into the field itself.
                        The input is always mounted so the tap can focus it at once (on phones the keyboard rises). */}
                    <div style={{ ...word, position: "relative", cursor: "text", padding: searching ? "0 4px 0 14px" : "0 14px 0 12px", flex: searching ? "1 1 auto" : "none", minWidth: 0, gap: searching ? 10 : 8, ...(searching ? { background: fieldBg, color: blend ? "var(--np-ink)" : ink } : blend ? null : offWord), ...(blend && searching ? { boxShadow: "inset 0 0 0 1px currentColor" } : null) }}>
                            {!searching ? <button type="button" className="np-btn" aria-label="Search" onClick={() => { field.current && field.current.focus({ preventScroll: true }); setSearching(true); setQuery("") }} style={{ ...btnBase, position: "absolute", inset: 0, borderRadius: R_BTN, zIndex: 1 }} /> : null}
                            <span style={{ display: "flex", opacity: searching ? 0.6 : 1 }}><Icon d={P.search} size={searching ? 20 : 26} /></span>
                            {!searching ? <span aria-hidden="true">search</span> : null}
                            <input ref={field} type="search" className="np-field" aria-label="Search the site" tabIndex={searching ? 0 : -1} value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={onFieldKey} enterKeyHint="go" autoComplete="off" autoCorrect="off" autoCapitalize="none" spellCheck={false} placeholder="Search projects and pages" style={{ flex: searching ? 1 : "none", width: searching ? "auto" : 0, minWidth: 0, opacity: searching ? 1 : 0, padding: 0, border: 0, background: "none", outline: "none", font: "inherit", fontSize: 17, color: "inherit" }} />
                            {searching && query ? (
                                <button type="button" className="np-chip np-btn" onClick={() => { setQuery(""); field.current && field.current.focus() }} aria-label="Clear search" style={{ ...btnBase, width: B - PAD * 2, height: B - PAD * 2, borderRadius: (B - PAD * 2) / 2, flex: "none", display: "flex", alignItems: "center", justifyContent: "center", background: dark ? "rgba(255,255,255,.1)" : "rgba(31,41,55,.07)" }}>
                                    <Icon d={P.x} size={16} />
                                </button>
                            ) : null}
                        </div>
                </>
            ) : project ? (
                <A href={project.back || workHref} className="np-chip np-btn" aria-label={`Close, back to ${project.backLabel || "Work"}`} style={chip}>
                    <Icon d={P.x} size={26} />
                </A>
            ) : (
                <>
                    <A href="/" className="np-chip np-btn" aria-label="Home" aria-current={isHome ? "page" : undefined} style={{ ...chip, ...(isHome ? on : offRound), ...bare }}>
                        <Icon d={P.house} size={32} />
                    </A>
                    {stage < 2 ? null : isHome ? (
                        <A href={workHref} className={`np-chip np-btn${props.intro ? " np-in" : ""}`} style={word}>{sp("work", 400, 0, true)}</A>
                    ) : finding ? pageFind : (
                        <button type="button" className={`np-chip np-btn${props.intro ? " np-in" : ""}`} onClick={() => setOpen(true)} aria-label={`You are on ${pageLabel}. Open menu`} style={{ ...word, ...on, ...bare }}>
                            {sp(pageLabel.toLowerCase(), 400, 0, true)}
                        </button>
                    )}
                </>
            )}
            {stage < 1 && !open && !project ? null : <button type="button" className="np-chip np-btn" onClick={() => (open && searching ? endSearch() : open ? close() : setOpen(true))} aria-label={open && searching ? "Close search" : open ? "Close menu" : "Open menu"} aria-expanded={open} style={{ ...chip, ...(open ? on : offRound), ...bare }}>
                <Icon d={open ? P.x : P.list} size={26} />
            </button>}
        </div>
    )

    const links = (size: number, columns: number) => (
        <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`, columnGap: 24, rowGap: 2, alignContent: "end" }}>
            {list.map((i) => {
                const current = isAt(i, path)
                const isOpen = expanded === i.label
                return (
                    <li key={i.label} data-np-open={isOpen || undefined} style={{ gridColumn: isOpen ? "1 / -1" : undefined }}>
                        <Link
                            href={i.children ? undefined : i.href}
                            className="np-link"
                            onClick={i.children ? () => setExpanded(isOpen ? null : i.label) : undefined}
                            style={{ ...btnBase, display: "flex", alignItems: "center", gap: 12, minHeight: 48, fontSize: size, lineHeight: 1.15, fontWeight: 500, letterSpacing: "-0.02em", textAlign: "left", color: ink, textDecoration: "none", textTransform: isPage(i) ? "lowercase" : undefined }}
                        >
                            {sp(isPage(i) ? i.label.toLowerCase() : i.label, 500, -0.02)}
                            {current ? <span style={{ flex: "none", width: 8, height: 8, borderRadius: 4, background: dotInk }} /> : null}
                        </Link>
                        {isOpen && i.children ? (
                            <ul style={{ listStyle: "none", margin: "4px 0 8px", padding: 0, display: "flex", flexWrap: "wrap", gap: "4px 20px" }}>
                                {i.children.map((c) => (
                                    <li key={c.label}>
                                        <Link href={c.href} className="np-link" style={{ display: "inline-flex", alignItems: "center", minHeight: 44, fontSize: 19, color: ink, textDecoration: "none" }}>
                                            {c.label}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        ) : null}
                    </li>
                )
            })}
            {q && list.length === 0 ? <li style={{ fontSize: 17, opacity: 0.7, gridColumn: "1 / -1" }}>Nothing matches “{query}”.</li> : null}
        </ul>
    )

    const name = wide ? (
        <p style={{ margin: 0, lineHeight: 1, color: nameInk, fontSize: 30, fontWeight: 600, letterSpacing: "-0.01em" }}>Kunal Dutt</p>
    ) : (
        <p style={{ margin: 0, color: nameInk, fontSize: nameSize, lineHeight: 0.86, fontWeight: nameWeight, ...nameType }}>
            <span style={srOnly}>Kunal Dutt</span>
            <span ref={nameEl} aria-hidden="true" style={{ display: "table", whiteSpace: "nowrap", fontSize: nameSize, marginLeft: nameShift[0] }}>{nameWord("Kunal")}</span>
            <span ref={nameEl2} aria-hidden="true" style={{ display: "table", whiteSpace: "nowrap", fontSize: nameSize, marginLeft: nameShift[1] }}>{nameWord("Dutt")}</span>
        </p>
    )

    const pillBar = (
        <div style={{ position: "fixed", left: 0, right: 0, bottom: kb ? kbGap + 10 : BOTTOM, display: "flex", justifyContent: "center", pointerEvents: "none", zIndex: 2147483001, transform: hidden ? `translateY(${BOTTOM + B + 40}px)` : "none", transition: "transform .35s cubic-bezier(.2,.8,.2,1), bottom .25s cubic-bezier(.2,.8,.2,1)" }}>{pill}</div>
    )

    // Desktop: a wide panel above the pill. Name | pages (contact opens in place, like on phones) | every project.
    // Radii stay concentric: panel 34.5 = search field 26.5 + 8 inset.
    const muted: CSSProperties = { fontSize: 14, fontWeight: 500, letterSpacing: 0, textTransform: "lowercase", opacity: blend ? 1 : 0.55, margin: "0 0 12px" }
    const dot = <span style={{ flex: "none", width: 7, height: 7, borderRadius: 4, background: dotInk }} />
    const row = (i: Item, size: number, weight: number, minH: number, lower = false) => (
        <li key={i.label + (i.href || "")}>
            <Link href={i.href} className="np-link" style={{ display: "flex", alignItems: "center", gap: 10, minHeight: minH, fontSize: size, fontWeight: weight, lineHeight: 1.15, letterSpacing: size > 24 ? "-0.02em" : 0, color: ink, textDecoration: "none", textTransform: lower || isPage(i) ? "lowercase" : undefined }}>
                {sp(lower || isPage(i) ? i.label.toLowerCase() : i.label, weight, size > 24 ? -0.02 : 0)}
                {isAt(i, path) ? dot : null}
            </Link>
        </li>
    )
    const results = list.filter((i) => i.href)
    // Search-only pages that belong under a page (essays under Thoughts) are listed by where they close back to.
    const peekItem = peek ? nav.sections.find((sct) => sct.label === peek) : undefined
    const kids = (i: Item) => (i.href && i.pieces ? nav.projects.filter((p) => p.hidden && p.back && clean(p.back) === clean(i.href!)) : [])
    const deskPanel = (
        <div style={{ display: "grid", gridTemplateColumns: "minmax(220px, 1.05fr) minmax(160px, .8fr) minmax(280px, 1.5fr)", columnGap: 48, padding: "28px 28px 20px" }}>
            <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 28 }}>
                <p style={{ margin: 0, color: nameInk, fontSize: 68, lineHeight: 0.86, fontWeight: nameWeight, ...nameType }}>
                    <span style={srOnly}>Kunal Dutt</span>
                    <span aria-hidden="true" style={{ display: "block" }}>{nameWord("Kunal")}</span>
                    <span aria-hidden="true" style={{ display: "block" }}>{nameWord("Dutt")}</span>
                </p>
            </div>
            {q ? (
                <div style={{ gridColumn: "2 / -1" }}>
                    <p style={{ ...muted, textTransform: "none" }}>{results.length ? `results for “${query}”` : `nothing matches “${query}”`}</p>
                    <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", columnGap: 32 }}>{results.map((i) => row(i, 26, 500, 44))}</ul>
                </div>
            ) : (
                <>
                    <div>
                        <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
                            {/* Same as the phone menu: contact is a page row that opens its links in place. */}
                            {nav.sections.map((i) =>
                                i.children && i.children.length ? (
                                    <li key={i.label} onMouseEnter={() => peekTo(null)} onFocus={() => { holdPeek(); setPeek(null) }}>
                                        <button type="button" className="np-link" aria-expanded={expanded === i.label} onClick={() => setExpanded(expanded === i.label ? null : i.label)} style={{ ...btnBase, display: "flex", alignItems: "center", minHeight: 48, fontSize: 34, fontWeight: 500, lineHeight: 1.15, letterSpacing: "-0.02em", color: ink, textTransform: "lowercase" }}>
                                            {sp(i.label.toLowerCase(), 500, -0.02)}
                                        </button>
                                        {expanded === i.label ? <ul style={{ listStyle: "none", margin: "2px 0 8px", padding: 0 }}>{i.children.map((c) => row(c, 19, 400, 40))}</ul> : null}
                                    </li>
                                ) : kids(i).length ? (
                                    // A page with its own pieces (Thoughts): hovering or tabbing in shows them underneath.
                                    // Hovering or tabbing to it swaps the right column from Work to its pieces; nothing else moves.
                                    <li key={i.label} style={{ width: "fit-content" }} onMouseEnter={() => peekTo(i.label)} onMouseLeave={() => peek !== i.label && holdPeek()} onFocus={() => { holdPeek(); setPeek(i.label) }}>
                                        <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>{row(i, 34, 500, 48, true)}</ul>
                                    </li>
                                ) : (
                                    <li key={i.label} style={{ width: "fit-content" }} onMouseEnter={() => peekTo(null)} onFocus={() => { holdPeek(); setPeek(null) }}>
                                        <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>{row(i, 34, 500, 48, true)}</ul>
                                    </li>
                                )
                            )}
                        </ul>
                    </div>
                    {/* Work and each page's pieces share one spot, so swapping never changes the panel's height
                        (it grows from the bottom; a height change would slide every word under the pointer). */}
                    <div onMouseEnter={holdPeek} style={{ display: "grid" }}>
                        {[undefined, ...nav.sections.filter((sct) => kids(sct).length)].map((sec) => {
                            const on = (sec ? sec.label : null) === (peekItem ? peekItem.label : null)
                            const items = sec ? kids(sec) : nav.projects.filter((i) => !i.hidden)
                            return (
                                <div key={sec ? sec.label : "work"} aria-hidden={!on} inert={!on ? ("" as any) : undefined} style={{ gridArea: "1 / 1", visibility: on ? "visible" : "hidden", opacity: on ? 1 : 0, transition: "opacity .18s ease" }}>
                                    <p style={muted}>{sec ? sec.label : "Work"}</p>
                                    <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gridTemplateColumns: sec ? "minmax(0, 1fr)" : "repeat(2, max-content)", columnGap: 40 }}>{items.map((i) => row(i, 17, 400, 36))}</ul>
                                </div>
                            )
                        })}
                    </div>
                </>
            )}
        </div>
    )

    const overlay = !open ? null : wide ? (
        <>
            <div onClick={close} aria-hidden="true" className="np-sheet" style={{ position: "fixed", inset: 0, background: blend ? "var(--np-scrim)" : dark ? "rgba(0,0,0,.35)" : "rgba(31,41,55,.18)", zIndex: 2147483000 }} />
            <nav aria-label="Site menu" className="np-pop np-pane" style={{ position: "fixed", left: 0, right: 0, bottom: BOTTOM + (B + PAD * 2) * zoom + 12, margin: "0 auto", width: 1120, maxWidth: "calc(100% - 48px)", maxHeight: `calc(100vh - ${BOTTOM + (B + PAD * 2) * zoom + 36}px)`, overflowY: "auto", boxSizing: "border-box", padding: 8, borderRadius: R_PILL + 8, background: blend ? "var(--np-panel)" : panelBg, color: ink, backdropFilter: blend ? "var(--np-soft)" : "blur(6px)", WebkitBackdropFilter: blend ? "var(--np-soft)" : "blur(6px)", boxShadow: blend ? "var(--np-rim)" : "var(--shadow,2px 4px 12px rgba(0,0,0,.08))", display: "flex", flexDirection: "column", gap: 8, zIndex: 2147483000, ...font }}>
                {deskPanel}
            </nav>
        </>
    ) : (
        <>
            {/* Backdrop larger than the screen so a panned page never peeks out above the keyboard */}
            <div aria-hidden="true" style={{ position: "fixed", left: 0, right: 0, top: "-100vh", bottom: "-100vh", background: blend ? (kb ? "var(--np-solid)" : "transparent") : sheetBg, zIndex: 2147482999 }} />
            <nav ref={sheetEl} aria-label="Site menu" className="np-sheet np-pane" style={{ position: "fixed", left: 0, right: 0, top: vvBox ? vvBox[0] : 0, height: vvBox ? vvBox[1] : undefined, bottom: vvBox ? undefined : 0, background: blend ? (kb ? "var(--np-solid)" : "var(--np-sheet)") : sheetBg, ...(blend && !kb ? { WebkitBackdropFilter: "var(--np-soft)", backdropFilter: "var(--np-soft)" } : null), color: ink, padding: `${kb ? 24 : 60}px 24px ${(vvBox ? 10 : BOTTOM) + ((B + PAD * 2) * zoom + 24)}px`, boxSizing: "border-box", display: "flex", flexDirection: "column", gap: 20, zIndex: 2147483000, ...font }}>
                {/* With the keyboard up there is no room for the big name: fold it away so the results show */}
                <div style={{ flexShrink: 0, overflow: "hidden", maxHeight: kb || !nameSize ? 0 : nameSize * 2, opacity: kb || !nameSize ? 0 : 1, marginBottom: kb || !nameSize ? -20 : 0, transition: "max-height .3s cubic-bezier(.2,.8,.2,1), opacity .2s ease, margin .3s ease" }}>{name}</div>
                <div ref={scrollEl} className="np-scroll" style={{ flex: 1, minHeight: 0, overflowY: "auto", overflowX: "hidden", touchAction: "pan-y", overscrollBehavior: "contain", WebkitOverflowScrolling: "touch", scrollbarWidth: "none", display: "flex", flexDirection: "column" }}><div ref={listEl} style={{ marginTop: "auto" }}>{links(38, 1)}</div></div>
            </nav>
        </>
    )

    const blendClass = blend ? `np-b${clear ? " np-clear" : ""}` : undefined
    const blendStyle = blend ? <style dangerouslySetInnerHTML={{ __html: BLEND_CSS }} /> : null
    // In the Framer canvas, draw the pill in place so it can be positioned.
    if (!isCanvas && mounted && !owner) return <div style={{ ...style, pointerEvents: "none" }} />
    if (isCanvas || !mounted) {
        return (
            <div className={blendClass} style={{ ...style, display: "flex", justifyContent: "center", alignItems: "center", pointerEvents: "none", opacity: props.intro && !isCanvas ? 0 : undefined }}>
                {blendStyle}
                {pill}
            </div>
        )
    }
    return (
        <div style={{ ...style, pointerEvents: "none" }}>
            {createPortal(
                <div ref={rootEl} className={blendClass} role={open ? "dialog" : undefined} aria-modal={open ? true : undefined} aria-label={open ? "Site menu" : undefined}>
                    {blendStyle}
                    {pillBar}
                    {sideButton}
                    {overlay}
                    <div role="status" aria-live="polite" style={srOnly}>{open && searching && q ? (list.length ? `${list.length} result${list.length === 1 ? "" : "s"}` : "No results") : ""}</div>
                </div>,
                document.body
            )}
        </div>
    )
}

addPropertyControls(NavPill, {
    navUrl: { type: ControlType.String, title: "Menu data", defaultValue: "https://kunalflower.github.io/kunaldutt.co/data/nav.json" },
    nameWeight: { type: ControlType.Number, title: "Name weight", defaultValue: 200, min: 100, max: 400, step: 10 },
    desktopFrom: { type: ControlType.Number, title: "Desktop from", defaultValue: 900, min: 600, max: 1400, step: 10, unit: "px" },
    previewPath: { type: ControlType.String, title: "Preview as", defaultValue: "", placeholder: "e.g. /presidio (test pages only)" },
    look: { type: ControlType.Enum, title: "Look", options: ["solid", "blend"], optionTitles: ["Solid", "Blend"], defaultValue: "blend", displaySegmentedControl: true },
    intro: { type: ControlType.Boolean, title: "Intro", defaultValue: false, enabledTitle: "Once per visit", disabledTitle: "Off" },
})
