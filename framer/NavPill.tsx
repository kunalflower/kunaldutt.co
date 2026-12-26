import * as React from "react"
import { useEffect, useRef, useState, type CSSProperties } from "react"
import { createPortal } from "react-dom"
import { addPropertyControls, ControlType, RenderTarget } from "framer"

// Kunal's site nav: the bottom pill, a menu, and search.
// The menu list comes from data/nav.json on GitHub, so both sites share it.
// Light/dark uses the same mechanism as the Framestack Theme Toggle already on the site
// (the framestack-theme attribute, cookie and signal), so the two never disagree.
// Icons: Phosphor (MIT, phosphoricons.com), the set the site already uses: fill for house, sun and moon, regular for the rest. Concentric radii: outer radius = inner radius + gap.

const FONT_URL = "https://kunalflower.github.io/kunaldutt.co/fonts/Jost-VF.woff2"
const THEME_ATTR = "framestack-theme"
const SIGNAL = "framestack-theme-changed"
const STYLE_ID = "framestack-theme-toggle"
const PILL_FILL = "var(--token-8a69b34a-8370-4c21-beba-f81e23211748, #91C2EE)"
// Same tokens the live nav uses: Card/Background chips, Text labels, dark blue v3 for the current page.
const CHIP = "var(--token-3f01bec1-aa6c-4fd5-8cfb-202f22af0cb3, #F5F5F5)"
const ICON = "var(--token-c0c6063f-99de-4982-a866-e8d552315ca4, #27272A)"
const BLUE = "var(--token-7ec26e75-92c2-4011-a270-542a66eb0ccb, #466F9D)"
// The live nav's two button states. Unselected: a solid chip with pill-blue content.
// Selected: the chip drops away to the pill colour, leaving only a faint ring, with content in the Background token.
const BG = "var(--token-9fdb3344-18e9-42cb-9795-df4d7b19463f, #FFFFFF)"
const RING = "inset 0 0 0 1px rgba(0,0,0,.06), 0 2px 4px rgba(0,0,0,.04)"
const on = { background: "transparent", color: BG }
const offRound = { background: BG, color: PILL_FILL }
const offWord = { background: CHIP, color: PILL_FILL }

// Geometry (matches the live pill): buttons 45, padding 4, so the pill is 53 with radius 26.5.
const B = 45
const PAD = 4
const R_BTN = B / 2
const R_PILL = R_BTN + PAD
const BOTTOM = 32

type Item = { label: string; href?: string; keywords?: string; children?: Item[] }
type Nav = { workHref?: string; sections: Item[]; projects: Item[] }

const FALLBACK: Nav = {
    workHref: "/work",
    sections: [
        { label: "Home", href: "/" },
        { label: "Work", href: "/work" },
        { label: "Play", href: "/play" },
        { label: "About", href: "/about" },
    ],
    projects: [],
}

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
const isInternal = (href?: string) => !!href && href.startsWith("/")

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
.np-chip:hover{filter:brightness(.96)}.np-chip:active{transform:scale(.93)}
.np-link{transition:opacity .15s,transform .15s}.np-link:hover{opacity:.7}.np-link:active{transform:translateX(4px);opacity:.55}
.np-scroll::-webkit-scrollbar{display:none}.np-field::-webkit-search-cancel-button{-webkit-appearance:none;display:none}\n.np-btn:focus-visible,.np-link:focus-visible{outline:2px solid currentColor;outline-offset:2px}
@keyframes npFade{from{opacity:0}}@keyframes npUp{from{opacity:0;transform:translateY(10px) scale(.97)}}
.np-sheet{animation:npFade .3s cubic-bezier(.2,.8,.2,1)}.np-pop{animation:npUp .26s cubic-bezier(.2,.9,.3,1.15)}
@media (prefers-reduced-motion:reduce){.np-sheet,.np-pop{animation:none}.np-chip,.np-link{transition:none}}`
        document.head.appendChild(s)
    }, [])
}

interface Props {
    navUrl: string
    nameWeight: number
    desktopFrom: number
    previewPath: string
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
export default function NavPill(props: Props) {
    const { navUrl, nameWeight = 200, desktopFrom = 900, previewPath = "", style } = props
    const isCanvas = RenderTarget.current() === RenderTarget.canvas
    useFont()

    const [mounted, setMounted] = useState(false)
    const [nav, setNav] = useState<Nav>(FALLBACK)
    const [path, setPath] = useState("/")
    const [open, setOpen] = useState(false)
    const [searching, setSearching] = useState(false)
    const [query, setQuery] = useState("")
    const [expanded, setExpanded] = useState<string | null>(null)
    const [theme, setTheme] = useState<"light" | "dark">("light")
    const [wide, setWide] = useState(false)
    const [nameSize, setNameSize] = useState(72)
    const field = useRef<HTMLInputElement | null>(null)
    const nameEl = useRef<HTMLSpanElement | null>(null)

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
        const prev = document.body.style.overflow
        if (!wide) document.body.style.overflow = "hidden"
        return () => {
            document.removeEventListener("keydown", onKey)
            document.body.style.overflow = prev
        }
    }, [open, wide])

    useEffect(() => {
        if (searching && field.current) field.current.focus()
    }, [searching])

    // Fit "Kunal Dutt" to the full width of the phone menu.
    useEffect(() => {
        if (!open || wide) return
        const el = nameEl.current
        if (!el) return
        const fit = () => {
            const box = el.parentElement ? el.parentElement.clientWidth : 0
            const w = el.scrollWidth
            const cur = parseFloat(el.style.fontSize) || 72
            if (box && w) setNameSize(Math.floor(((cur * box) / w) * 10) / 10)
        }
        const ready = (document as any).fonts && (document as any).fonts.ready
        ready ? ready.then(fit) : fit()
    }, [open, wide, nameWeight])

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

    // ---- where are we? ----
    const workHref = nav.workHref || "/work"
    const isHome = path === "/"
    const project = nav.projects.find((p) => p.href && clean(p.href) === path)
    const section = nav.sections.find((s) => s.href && clean(s.href) === path)
    const pageLabel = section ? section.label : path.replace(/^\//, "").replace(/[-_]/g, " ")

    const dark = theme === "dark"
    const ink = dark ? "#F2F1ED" : "#1F2937"
    const sheetBg = dark ? "rgba(21,25,31,.94)" : "rgba(242,241,237,.94)"
    const panelBg = dark ? "rgba(30,35,42,.94)" : "rgba(255,255,255,.9)"
    const fieldBg = wide ? (dark ? "rgba(255,255,255,.08)" : "rgba(31,41,55,.06)") : dark ? "#262B33" : "#FFFFFF"

    const q = query.trim().toLowerCase()
    const all: Item[] = [...nav.sections, ...nav.projects]
    const matches = (i: Item) => (i.label + " " + (i.keywords || "")).toLowerCase().includes(q)
    const list: Item[] = q
        ? all.flatMap((i) => (matches(i) ? [i] : (i.children || []).filter(matches)))
        : nav.sections

    const font: CSSProperties = { fontFamily: '"Jost KD", Futura, Jost, sans-serif', fontFeatureSettings: '"ss01"' }
    const btnBase: CSSProperties = { ...font, border: 0, padding: 0, margin: 0, cursor: "pointer", font: "inherit", color: "inherit", background: "none" }
    const chip: CSSProperties = { ...btnBase, width: B, height: B, borderRadius: R_BTN, boxShadow: RING, display: "flex", alignItems: "center", justifyContent: "center", flex: "none", ...offRound }
    const word: CSSProperties = { ...btnBase, height: B, padding: "0 12px", borderRadius: R_BTN, boxShadow: RING, fontSize: 32, fontWeight: 400, lineHeight: 1, whiteSpace: "nowrap", display: "flex", alignItems: "center", gap: 8, textDecoration: "none", flex: "none", ...offWord }

    const Link = (p: { href?: string; children: React.ReactNode; style: CSSProperties; className?: string; label?: string; onClick?: () => void }) =>
        p.href ? (
            <a href={p.href} aria-label={p.label} className={p.className} style={p.style} onClick={p.onClick} target={isInternal(p.href) || p.href.startsWith("mailto:") ? undefined : "_blank"} rel={isInternal(p.href) ? undefined : "noopener"}>
                {p.children}
            </a>
        ) : (
            <button type="button" aria-label={p.label} className={p.className} style={p.style} onClick={p.onClick}>
                {p.children}
            </button>
        )

    // Matches the live switch: Card/Background track, white knob, filled sun or moon.
    const KNOB = B - PAD * 2
    const TRACK = 81
    const themeSwitch = (
        <button type="button" className="np-chip np-btn" onClick={toggleTheme} aria-label="Dark mode" aria-pressed={dark} style={{ ...btnBase, position: "relative", width: TRACK, height: B, borderRadius: R_BTN, background: CHIP, boxShadow: "0 2px 8px rgba(0,0,0,.1)", flex: "none" }}>
            <span style={{ position: "absolute", top: PAD, left: dark ? TRACK - PAD - KNOB : PAD, width: KNOB, height: KNOB, borderRadius: KNOB / 2, background: "#fff", boxShadow: "0 1px 4px rgba(0,0,0,.1)", display: "flex", alignItems: "center", justifyContent: "center", transition: "left .2s cubic-bezier(.4,1.2,.6,1)" }}>
                {dark ? <Icon d={P.moon} size={20} color="#466F9D" /> : <Icon d={P.sun} size={22} color="#E3BA59" />}
            </span>
        </button>
    )

    const pill = (
        <div style={{ pointerEvents: "auto", display: "flex", alignItems: "center", gap: 6, padding: PAD, borderRadius: R_PILL, background: PILL_FILL, boxShadow: "0 4px 8px rgba(20,30,50,.06), 0 24px 60px rgba(20,30,50,.12)", ...font }}>
            {open ? (
                <>
                    {themeSwitch}
                    <button type="button" className="np-chip np-btn" onClick={() => { setSearching(!searching); setQuery("") }} aria-label="Search" aria-pressed={searching} style={{ ...word, padding: "0 14px 0 12px", ...(searching ? on : offWord) }}>
                        <Icon d={P.search} size={24} />
                        search
                    </button>
                </>
            ) : project ? (
                <a href={workHref} className="np-chip np-btn" aria-label="Close project, back to Work" style={chip}>
                    <Icon d={P.x} size={22} />
                </a>
            ) : (
                <>
                    <a href="/" className="np-chip np-btn" aria-label="Home" aria-current={isHome ? "page" : undefined} style={{ ...chip, ...(isHome ? on : offRound) }}>
                        <Icon d={P.house} size={22} />
                    </a>
                    {isHome ? (
                        <a href={workHref} className="np-chip np-btn" style={word}>work</a>
                    ) : (
                        <button type="button" className="np-chip np-btn" onClick={() => setOpen(true)} aria-label={`You are on ${pageLabel}. Open menu`} style={{ ...word, ...on }}>
                            {pageLabel.toLowerCase()}
                        </button>
                    )}
                </>
            )}
            <button type="button" className="np-chip np-btn" onClick={() => (open ? close() : setOpen(true))} aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} style={{ ...chip, ...(open ? on : offRound) }}>
                <Icon d={open ? P.x : P.list} size={22} />
            </button>
        </div>
    )

    const searchField = (
        <label className="np-pop" style={{ position: "relative", height: B + PAD * 2, boxSizing: "border-box", padding: `${PAD}px ${PAD}px ${PAD}px 16px`, borderRadius: R_PILL, background: fieldBg, color: ink, display: "flex", alignItems: "center", gap: 10, boxShadow: wide ? "none" : "0 4px 8px rgba(20,30,50,.06), 0 16px 40px rgba(20,30,50,.12)", ...font }}>
            <span style={{ opacity: 0.6, display: "flex" }}><Icon d={P.search} size={20} /></span>
            <span style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }}>Search the site</span>
            <input ref={field} type="search" className="np-field" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search projects and pages" style={{ flex: 1, minWidth: 0, border: 0, background: "none", outline: "none", font: "inherit", fontSize: 17, color: "inherit" }} />
            {query ? (
                <button type="button" className="np-chip np-btn" onClick={() => { setQuery(""); field.current && field.current.focus() }} aria-label="Clear search" style={{ ...chip, background: dark ? "rgba(255,255,255,.1)" : "rgba(31,41,55,.07)", color: ink }}>
                    <Icon d={P.x} size={18} />
                </button>
            ) : null}
        </label>
    )

    const links = (size: number, columns: number) => (
        <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`, columnGap: 24, rowGap: 2, alignContent: "end" }}>
            {list.map((i) => {
                const current = !!i.href && clean(i.href) === path
                const isOpen = expanded === i.label
                return (
                    <li key={i.label} style={{ gridColumn: isOpen ? "1 / -1" : undefined }}>
                        <Link
                            href={i.children ? undefined : i.href}
                            className="np-link"
                            onClick={i.children ? () => setExpanded(isOpen ? null : i.label) : undefined}
                            style={{ ...btnBase, display: "flex", alignItems: "center", gap: 12, minHeight: 48, fontSize: size, lineHeight: 1.15, fontWeight: 500, letterSpacing: "-0.02em", textAlign: "left", color: ink, textDecoration: "none" }}
                        >
                            {i.label}
                            {current ? <span style={{ flex: "none", width: 8, height: 8, borderRadius: 4, background: dark ? "#91C2EE" : BLUE }} /> : null}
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

    const name = (
        <p style={{ margin: 0, lineHeight: 1 }}>
            <span ref={nameEl} style={{ display: "inline-block", whiteSpace: "nowrap", fontSize: wide ? 30 : nameSize, lineHeight: 0.9, fontWeight: wide ? 600 : nameWeight, letterSpacing: wide ? "-0.01em" : "-0.03em" }}>
                Kunal Dutt
            </span>
        </p>
    )

    const pillBar = (
        <div style={{ position: "fixed", left: 0, right: 0, bottom: BOTTOM, display: "flex", justifyContent: "center", pointerEvents: "none", zIndex: 2147483001 }}>{pill}</div>
    )

    const overlay = !open ? null : wide ? (
        <>
            <div onClick={close} aria-hidden="true" className="np-sheet" style={{ position: "fixed", inset: 0, background: dark ? "rgba(0,0,0,.35)" : "rgba(31,41,55,.18)", zIndex: 2147483000 }} />
            <nav aria-label="Site menu" className="np-pop" style={{ position: "fixed", left: 0, right: 0, bottom: BOTTOM + B + PAD * 2 + 12, margin: "0 auto", width: 560, maxWidth: "calc(100% - 48px)", boxSizing: "border-box", padding: 8, borderRadius: R_PILL + 8, background: panelBg, color: ink, backdropFilter: "blur(24px)", WebkitBackdropFilter: "blur(24px)", boxShadow: "0 4px 8px rgba(20,30,50,.06), 0 24px 60px rgba(20,30,50,.16)", display: "flex", flexDirection: "column", gap: 8, zIndex: 2147483000, ...font }}>
                <div style={{ padding: "16px 16px 8px", display: "flex", flexDirection: "column", gap: 16 }}>
                    {name}
                    {links(30, 2)}
                </div>
                {searching ? searchField : null}
            </nav>
        </>
    ) : (
        <>
            <nav aria-label="Site menu" className="np-sheet" style={{ position: "fixed", inset: 0, background: sheetBg, color: ink, backdropFilter: "blur(24px)", WebkitBackdropFilter: "blur(24px)", padding: `60px 24px ${searching ? BOTTOM + (B + PAD * 2) * 2 + 34 : BOTTOM + B + PAD * 2 + 24}px`, boxSizing: "border-box", display: "flex", flexDirection: "column", gap: 20, zIndex: 2147483000, ...font }}>
                {name}
                <div className="np-scroll" style={{ flex: 1, minHeight: 0, overflowY: "auto", scrollbarWidth: "none", display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>{links(38, 1)}</div>
            </nav>
            {searching ? <div style={{ position: "fixed", left: 24, right: 24, bottom: BOTTOM + B + PAD * 2 + 10, zIndex: 2147483001 }}>{searchField}</div> : null}
        </>
    )

    // In the Framer canvas, draw the pill in place so it can be positioned.
    if (isCanvas || !mounted) {
        return (
            <div style={{ ...style, display: "flex", justifyContent: "center", alignItems: "center", pointerEvents: "none" }}>
                {pill}
            </div>
        )
    }
    return (
        <div style={{ ...style, pointerEvents: "none" }}>
            {createPortal(
                <>
                    {overlay}
                    {pillBar}
                </>,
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
})
