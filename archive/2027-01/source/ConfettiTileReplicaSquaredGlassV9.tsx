// ConfettiTileReplicaSquaredGlassV9.tsx — "Confetti Tile — Replica (Squared,
// Glass Capped) v9". The clean, consolidated build.
//
// ── LINEAGE ──────────────────────────────────────────────────────────────────
//   Capped    → glass card capped at 260px height
//   Squared   → outer corners squared (radius 0)
//   v4        → glass card max-width 1168 (1200 − 32), centered
//   v5        → + glassRadius prop                                   ← base
//   v6        → − isolation        (tint fix attempt #1 — didn't work)
//   v7        → − overflow         (tint fix attempt #2 — didn't work)
//   v8        → v5 − overflow      (tint fix attempt #3 — didn't work)
//
// ── AUDIT FINDINGS ───────────────────────────────────────────────────────────
//   1. The hex bed engine is byte-identical in EVERY version above. Circle
//      placement code never changed — it only LOOKS different between loads
//      because the seed (salt) is re-rolled with Math.random() at mount.
//   2. v6/v7/v8 all removed compositing triggers from the OUTER container,
//      but the actual tint source is `backdrop-filter` on the glass card:
//      WebKit always promotes a compositing stack for backdrop-filter, and
//      compositing the transparent tile over the page introduces the grey
//      veil on light pages / OLED. That's why none of the attempts worked.
//
// ── THE ONE REAL CHANGE IN v9 ────────────────────────────────────────────────
//   No backdrop-filter anywhere. The glass card instead contains a clipped,
//   blurred MIRROR of the same hex bed — same grid, same salt, same bleed
//   animation, recolored in sync with the real bed — aligned 1:1 behind the
//   text, with the glass tint painted on top. Frosted look is preserved, but
//   the component now has ZERO compositing triggers (no isolation, no outer
//   overflow, no backdrop-filter), so the gaps between dots are TRULY
//   transparent. Bed engine, margins, prop surface: identical to v5.

import * as React from "react"
import { addPropertyControls, ControlType } from "framer"

// ─── Palette — identical to Confetti Tile ───────────────────────────────────
const PALETTE = [
    "#91C2EE", // Kunal Blue
    "#466F9D", // Dark Blue
    "#A7BDB1", // Sage
    "#AAC2DC", // Soft Blue
    "#E4C3D7", // Pink
    "#E6C1F7", // Lavender
    "#E3BA59", // Meyer Lemon
    "#E94A4E", // Coral Red
]
const WEIGHTS = [6, 3, 4, 3, 3, 2, 2, 1]
const BAG: string[] = []
PALETTE.forEach((c, i) => {
    for (let k = 0; k < WEIGHTS[i]; k++) BAG.push(c)
})

function mulberry(a: number) {
    return function () {
        a = (a + 0x6d2b79f5) | 0
        let t = a
        t = Math.imul(t ^ (t >>> 15), t | 1)
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296
    }
}

function responsiveCell(containerW: number, base: number, baseGap: number) {
    if (containerW <= 700) return { cell: Math.round(base * 0.65), gap: Math.round(baseGap * 0.78) }
    if (containerW <= 1080) return { cell: Math.round(base * 0.84), gap: Math.round(baseGap * 0.9) }
    return { cell: base, gap: baseGap }
}

const JOST_STACK = '"Jost", "Jost Variable", "Jost Variable Placeholder", sans-serif'
const SS01: React.CSSProperties = {
    fontFamily: JOST_STACK,
    fontFeatureSettings: '"ss01" on',
}

type Grid = {
    cols: number
    rows: number
    map: string[]
    pitch: number
    rowH: number
    cell: number
    gap: number
    offsetX: number
    offsetY: number
}

/**
 * @framerSupportedLayoutWidth any
 * @framerSupportedLayoutHeight any
 * @framerIntrinsicWidth 800
 * @framerIntrinsicHeight 480
 */
export default function ConfettiTileReplicaSquaredGlassV9(props: {
    headline?: string
    designer?: string
    location?: string
    copyright?: string
    mode?: "dark" | "light"
    cellSize?: number
    cellGap?: number
    ambientSpeed?: number
    radius?: number
    cardHeight?: number
    cardMaxWidth?: number
    glassRadius?: number
    style?: React.CSSProperties
}) {
    const {
        headline = "In a world where you can be anything, \nbe kind",
        designer = "Kunal Dutt,",
        location = "in California",
        copyright = "© 2026 Kunal Dutt",
        mode = "dark",
        cellSize = 86,
        cellGap = 16,
        ambientSpeed = 1000,
        radius = 0,
        cardHeight = 260,
        cardMaxWidth = 1168,
        glassRadius = 20,
    } = props

    const lines = headline.split("\n")

    const containerRef = React.useRef<HTMLDivElement>(null)
    const cardRef = React.useRef<HTMLDivElement>(null)
    const [salt, setSalt] = React.useState(() => (Math.random() * 1e9) | 0)
    const [size, setSize] = React.useState({ w: 0, h: 0 })
    const [cardOff, setCardOff] = React.useState({ x: 0, y: 0 })

    React.useEffect(() => {
        const el = containerRef.current
        if (!el) return
        const ro = new ResizeObserver((entries) => {
            for (const entry of entries) {
                const { width, height } = entry.contentRect
                setSize({ w: width, h: height })
            }
        })
        ro.observe(el)
        return () => ro.disconnect()
    }, [])

    const isCompact = size.w > 0 && size.w <= 780
    const { cell, gap } = responsiveCell(size.w || 1400, cellSize, cellGap)

    const grid = React.useMemo<Grid | null>(() => {
        if (size.w === 0 || size.h === 0) return null
        const pitch = cell + gap
        const rowH = pitch * 0.8660254
        const cols = Math.ceil(size.w / pitch) + 3
        const rows = Math.ceil(size.h / rowH) + 3
        const total = rows * cols

        const rand = mulberry(salt)
        const indices: number[] = Array.from({ length: total }, (_, i) => i)
        for (let i = indices.length - 1; i > 0; i--) {
            const j = Math.floor(rand() * (i + 1))
            ;[indices[i], indices[j]] = [indices[j], indices[i]]
        }
        const map: string[] = new Array(total)
        for (let i = 0; i < PALETTE.length; i++) map[indices[i]] = PALETTE[i]
        for (let i = PALETTE.length; i < total; i++) {
            map[indices[i]] = BAG[Math.floor(rand() * BAG.length)]
        }

        const offsetX = (size.w - (cols * pitch - gap)) / 2
        const offsetY = (size.h - rows * rowH) / 2
        return { cols, rows, map, pitch, rowH, cell, gap, offsetX, offsetY }
    }, [size.w, size.h, cell, gap, salt])

    // Measure where the glass card sits inside the tile so the mirrored bed
    // inside the card aligns 1:1 with the real bed behind it.
    React.useLayoutEffect(() => {
        const root = containerRef.current
        const card = cardRef.current
        if (!root || !card) return
        const a = root.getBoundingClientRect()
        const b = card.getBoundingClientRect()
        const x = b.left - a.left
        const y = b.top - a.top
        setCardOff((p) =>
            Math.abs(p.x - x) < 0.5 && Math.abs(p.y - y) < 0.5 ? p : { x, y }
        )
    }, [size.w, size.h, cardHeight, cardMaxWidth, isCompact])

    // Ambient dance — recolors bed AND mirror cells together (same data-idx)
    // so the frosted view through the glass always matches the real bed.
    React.useEffect(() => {
        if (!grid) return
        const total = grid.rows * grid.cols
        let timer: ReturnType<typeof setTimeout>
        let mounted = true
        function tick() {
            if (!mounted) return
            const root = containerRef.current
            if (!root) return
            const burst = Math.random() < 0.18 ? 3 : Math.random() < 0.35 ? 2 : 1
            for (let i = 0; i < burst; i++) {
                const idx = Math.floor(Math.random() * total)
                const color = BAG[Math.floor(Math.random() * BAG.length)]
                root.querySelectorAll<HTMLDivElement>(`[data-idx="${idx}"]`).forEach(
                    (el) => {
                        el.style.background = color
                    }
                )
            }
            timer = setTimeout(tick, ambientSpeed * 0.7 + Math.random() * ambientSpeed * 0.8)
        }
        tick()
        return () => { mounted = false; clearTimeout(timer) }
    }, [grid, ambientSpeed])

    const isLight = mode === "light"
    const glassBg = isLight ? "rgba(255,255,255,0.60)" : "rgba(255,255,255,0.26)"
    const glassBorder = isLight ? "rgba(255,255,255,0.9)" : "rgba(255,255,255,0.4)"
    const textColor = "#14202B"

    const cardMarginV = isCompact ? "clamp(16px, 4vw, 28px)" : "clamp(24px, 4.5%, 56px)"
    const cardMarginH = "16px"

    // Renders the hex bed — used twice: once full-bleed behind everything,
    // once inside the glass card (blurred) as the frosted backdrop.
    // Identical engine to v5: same bleed rows, same seeds, same transitions.
    const bedRows = (g: Grid) => (
        <div style={{ position: "absolute", inset: 0, paddingLeft: g.offsetX, paddingTop: g.offsetY }}>
            {Array.from({ length: g.rows }).map((_, r) => (
                <div
                    key={r}
                    style={{
                        display: "flex",
                        gap: g.gap,
                        transform: r % 2 ? `translateX(${-(g.cell + g.gap) / 2}px)` : "none",
                        marginTop: r === 0 ? 0 : (g.cell + g.gap) * 0.8660254 - g.cell,
                    }}
                >
                    {Array.from({ length: g.cols }).map((_, c) => {
                        const color = g.map[r * g.cols + c]
                        let cellStyle: React.CSSProperties = {
                            width: g.cell,
                            height: g.cell,
                            borderRadius: "50%",
                            flexShrink: 0,
                            background: color,
                            transition: "background 620ms cubic-bezier(.2,.7,.2,1), opacity 620ms ease, width 280ms ease, height 280ms ease",
                        }
                        if (r === 0 || r === 1) {
                            const seed = (r * 374761393 + c * 668265263 + salt) >>> 0
                            const roll = (seed % 1000) / 1000
                            if (roll < (r === 0 ? 0.55 : 0.2)) {
                                cellStyle.opacity = 0
                            } else if (roll < (r === 0 ? 0.95 : 0.7)) {
                                const dur = 4 + ((seed >> 4) % 500) / 100
                                const delay = -((seed >> 8) % 800) / 100
                                cellStyle.animation = `kd-bleed ${dur}s ease-in-out ${delay}s infinite`
                                cellStyle.opacity = 0
                            }
                        }
                        return <div key={c} className="kd-hc" data-idx={r * g.cols + c} style={cellStyle} />
                    })}
                </div>
            ))}
        </div>
    )

    return (
        <div
            ref={containerRef}
            onClick={() => setSalt((s) => (s * 1664525 + 1013904223 + Date.now()) >>> 0)}
            style={{
                position: "relative",
                width: "100%",
                height: "100%",
                // No background, no isolation, no overflow — nothing here can
                // force a compositing layer. Gaps between dots are truly the
                // page behind the tile.
                borderRadius: radius,
                cursor: "pointer",
                WebkitFontSmoothing: "antialiased",
                ...props.style,
            }}
        >
            {/* Hex bed — full-bleed, identical engine to v5, clips itself */}
            <div
                aria-hidden
                style={{ position: "absolute", inset: 0, zIndex: 0, overflow: "hidden", pointerEvents: "none" }}
            >
                {grid && bedRows(grid)}
            </div>

            {/* Glass card — frosted look WITHOUT backdrop-filter: a blurred,
                clipped mirror of the bed sits behind the text, tinted with
                the same glass color. */}
            <div
                ref={cardRef}
                style={{
                    position: "relative",
                    zIndex: 2,
                    margin: `${cardMarginV} ${cardMarginH}`,
                    maxWidth: `${cardMaxWidth}px`,
                    marginLeft: "auto",
                    marginRight: "auto",
                    height: `${cardHeight}px`,
                    maxHeight: `${cardHeight}px`,
                    borderRadius: glassRadius,
                    boxShadow: `inset 0 0 0 1px ${glassBorder}, 0 12px 48px rgba(0,0,0,0.15)`,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "flex-start",
                    justifyContent: "space-between",
                    gap: 24,
                    padding: "16px",
                    boxSizing: "border-box",
                    overflow: "hidden",
                    pointerEvents: "none",
                    ...SS01,
                }}
            >
                {/* Frosted backdrop: blurred mirror of the bed + glass tint */}
                <div aria-hidden style={{ position: "absolute", inset: 0, zIndex: 0, pointerEvents: "none" }}>
                    <div
                        style={{
                            position: "absolute",
                            left: -cardOff.x,
                            top: -cardOff.y,
                            width: size.w,
                            height: size.h,
                            filter: "blur(18px) saturate(140%)",
                        }}
                    >
                        {grid && bedRows(grid)}
                    </div>
                    <div style={{ position: "absolute", inset: 0, background: glassBg }} />
                </div>

                <h2
                    style={{
                        position: "relative",
                        zIndex: 1,
                        margin: 0,
                        textAlign: "left",
                        fontWeight: 500,
                        fontSize: "1.5rem",
                        lineHeight: "1.5em",
                        letterSpacing: "-0.5px",
                        color: textColor,
                        maxWidth: "44ch",
                        ...SS01,
                    }}
                >
                    {lines.map((line, i) => (
                        <React.Fragment key={i}>
                            {line}
                            {i < lines.length - 1 && <br />}
                        </React.Fragment>
                    ))}
                </h2>

                <div style={{ position: "relative", zIndex: 1, display: "flex", flexDirection: "column", alignItems: "flex-start", textAlign: "left" }}>
                    <h3
                        style={{
                            margin: 0,
                            textAlign: "left",
                            fontWeight: 400,
                            fontSize: "1.13rem",
                            lineHeight: "2em",
                            letterSpacing: "0em",
                            color: textColor,
                            ...SS01,
                        }}
                    >
                        Designed by{" "}
                        <span style={{ fontWeight: 500, ...SS01 }}>{designer}</span>
                        <br />
                        {location}
                    </h3>
                    <p
                        style={{
                            margin: 0,
                            textAlign: "left",
                            fontWeight: 350,
                            fontSize: "1rem",
                            lineHeight: "1.5em",
                            letterSpacing: "0em",
                            color: textColor,
                            opacity: 0.65,
                            ...SS01,
                        }}
                    >
                        {copyright}
                    </p>
                </div>
            </div>

            <style>{`@keyframes kd-bleed { 0%,100% { opacity: 0 } 45%,55% { opacity: 1 } }`}</style>
        </div>
    )
}

ConfettiTileReplicaSquaredGlassV9.displayName =
    "Confetti Tile — Replica (Squared, Glass Capped) v9"

addPropertyControls(ConfettiTileReplicaSquaredGlassV9, {
    headline: {
        type: ControlType.String,
        title: "Headline",
        defaultValue: "In a world where you can be anything, \nbe kind",
        displayTextArea: true,
    },
    designer: { type: ControlType.String, title: "Designer", defaultValue: "Kunal Dutt," },
    location: { type: ControlType.String, title: "Location", defaultValue: "in California" },
    copyright: { type: ControlType.String, title: "Copyright", defaultValue: "© 2026 Kunal Dutt" },
    mode: {
        type: ControlType.Enum,
        title: "Glass tint",
        options: ["dark", "light"],
        optionTitles: ["For dark bg", "For light bg"],
        defaultValue: "dark",
    },
    glassRadius: { type: ControlType.Number, title: "Glass card radius", defaultValue: 20, min: 0, max: 80, step: 1 },
    cardHeight: { type: ControlType.Number, title: "Card height (capped)", defaultValue: 260, min: 120, max: 480, step: 4 },
    cardMaxWidth: { type: ControlType.Number, title: "Glass card max-width", defaultValue: 1168, min: 320, max: 1600, step: 4 },
    cellSize: { type: ControlType.Number, title: "Cell size (desktop)", defaultValue: 86, min: 32, max: 160, step: 2 },
    cellGap: { type: ControlType.Number, title: "Cell gap (desktop)", defaultValue: 16, min: 4, max: 40, step: 1 },
    ambientSpeed: { type: ControlType.Number, title: "Shuffle pace", defaultValue: 1000, min: 200, max: 5000, step: 100 },
    radius: { type: ControlType.Number, title: "Outer corner radius", defaultValue: 0, min: 0, max: 80, step: 1 },
})
