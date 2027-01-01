import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react"
import { addPropertyControls, ControlType, useIsStaticRenderer } from "framer"
import { spacing, stretch } from "./JostStretch.tsx"

// Two cards at the top of Home that work together.
//   IntroCard   "I'm a ... at Parsons". The middle line rolls between ROLES, the last one between PLACES.
//   SkillsCard  the skills that answer the role, in stretchy type that always fills the card.
// Both live in this one file so they share one clock (the `duo` object below).
//
// To change the words, edit SKILLS, ROLES and PLACES. That is all most edits need.

const SRC = "https://kunalflower.github.io/kunaldutt.co/assets/optical.js"
const FONT_URL = "https://kunalflower.github.io/kunaldutt.co/fonts/Jost-VF.woff2"

// How a kind of skill feels. The type fits what the words mean:
//   make   working with your hands: bold
//   think  in between
//   care   working with people: light
type Kind = "make" | "think" | "care"
const BOLD: Record<Kind, number> = { make: 1.12, think: 0.8, care: 0.6 }

// One entry per line of type, from top to bottom. A long skill is split over two lines.
// Letters, digits, "&" and "-" only. Up to about 15 letters stays easy to read.
const SKILLS: { t: string; kind: Kind }[] = [
    { t: "DESIGN &", kind: "think" },
    { t: "TECHNOLOGY", kind: "think" },
    { t: "DEVELOPMENTAL", kind: "care" },
    { t: "PSYCHOLOGY", kind: "care" },
    { t: "PLAYFUL", kind: "care" },
    { t: "LEARNING", kind: "care" },
    { t: "3D PRINTING", kind: "make" },
    { t: "ARDUINO", kind: "make" },
    { t: "LIGHTING", kind: "think" },
    { t: "DESIGN RESEARCH", kind: "think" },
    { t: "CO-DESIGN", kind: "care" },
    { t: "PROTOTYPING", kind: "make" },
]
// What a screen reader says, since it can't see the stretchy type.
const SAID = "Design & technology, developmental psychology, playful learning, 3D printing, Arduino, lighting design, design research, co-design, prototyping"

// Each role, and how much it uses a skill (spelled the same as above) from 0 to 1. More is taller.
// Skills a role leaves out fold away. Four to six lines fill the card best.
// `em` is how wide the words are, so a long role shrinks to fit its line.
const ROLES: { t: string; em: number; uses: Record<string, number> }[] = [
    { t: "Designer & Maker", em: 7.7, uses: { "DESIGN &": 0.4, "TECHNOLOGY": 0.45, "DEVELOPMENTAL": 0.4, "PSYCHOLOGY": 0.45, "3D PRINTING": 1, "ARDUINO": 0.6 } },
    { t: "Creative technologist", em: 9.1, uses: { "DESIGN &": 0.6, "TECHNOLOGY": 1, "ARDUINO": 0.8, "LIGHTING": 0.4, "PROTOTYPING": 0.4 } },
    { t: "Design researcher", em: 7.7, uses: { "DEVELOPMENTAL": 0.75, "PSYCHOLOGY": 1, "DESIGN RESEARCH": 0.5, "CO-DESIGN": 0.6 } },
    { t: "Designer for kids", em: 7.4, uses: { "DEVELOPMENTAL": 0.35, "PSYCHOLOGY": 0.4, "PLAYFUL": 1, "LEARNING": 0.8, "CO-DESIGN": 0.5 } },
]

// The last line. `em` works the same way and includes the icon, if there is one.
// The icons were drawn for this card, on a 24 by 24 grid: the Statue of Liberty and a California poppy.
const PLACES: { t: string; em: number; icon?: string }[] = [
    { t: "at Parsons", em: 5.2 },
    { t: "in New York City", em: 9.1, icon: "M3.06 2.32L2.93 2.56L2.80 2.95L2.76 3.22L2.78 3.67L2.89 4.06L3.02 4.30L3.26 4.62L3.61 4.91L4.02 5.11L4.29 5.17L4.69 5.20L4.96 5.16L5.39 5.02L5.74 4.81L5.94 4.62L6.18 4.30L6.31 4.06L6.43 3.62L6.44 3.17L6.36 2.77L6.16 2.36L5.88 2.01L5.04 0.36L4.90 0.23L4.76 0.18L4.64 0.18L4.53 0.22L4.40 0.31L4.01 0.86L3.33 2.01ZM9.22 2.85L9.15 2.82L9.07 2.85L9.03 2.91L9.03 2.98L10.89 7.23L10.64 7.58L6.62 7.18L7.44 5.81L7.43 5.68L7.33 5.60L1.90 5.60L1.80 5.64L1.75 5.73L1.77 5.83L2.88 7.69L2.97 7.75L3.31 7.75L3.35 8.68L3.41 9.31L3.50 9.98L3.61 10.58L3.90 11.65L4.09 12.19L4.34 12.78L4.59 13.28L4.86 13.76L5.17 14.22L5.45 14.60L5.80 15.01L6.18 15.40L6.59 15.77L7.02 16.12L7.39 16.37L7.01 16.76L6.90 16.95L6.83 17.16L6.01 24.00L21.21 24.00L20.94 21.33L20.70 22.28L20.58 22.54L20.41 22.72L20.25 22.83L20.02 22.91L19.83 22.93L19.62 22.91L15.39 21.85L15.17 21.75L15.02 21.62L14.91 21.49L14.80 21.27L14.76 21.00L14.79 20.78L16.19 15.15L16.28 14.93L16.42 14.74L16.57 14.61L16.79 14.51L16.99 14.47L17.25 14.49L18.57 14.81L17.64 14.00L17.33 13.85L17.00 13.80L15.35 13.80L15.35 12.34L15.70 12.14L15.91 11.99L16.29 11.61L16.44 11.40L16.69 10.93L16.78 10.68L16.89 10.16L16.89 9.64L16.85 9.37L16.69 8.87L16.44 8.40L16.11 7.99L15.70 7.66L15.23 7.41L14.73 7.25L14.20 7.20L13.67 7.25L13.17 7.41L12.70 7.66L12.29 7.99L11.96 8.40L11.71 8.87L11.55 9.37L11.51 9.64L11.51 10.16L11.62 10.68L11.71 10.93L11.96 11.40L12.11 11.61L12.49 11.99L12.70 12.14L13.05 12.34L13.05 13.80L10.60 13.80L10.40 13.82L10.10 13.92L9.93 14.03L9.37 14.54L8.92 14.27L8.59 14.05L8.01 13.55L7.50 13.00L7.27 12.70L6.86 12.03L6.53 11.29L6.38 10.88L6.15 10.00L5.99 9.03L5.94 8.51L5.91 7.75L6.24 7.74L6.31 7.70L6.38 7.59L9.96 9.69L9.97 10.30L10.98 10.30L10.95 9.90L10.97 9.58L11.01 9.27L11.09 8.96L11.20 8.66L11.33 8.37L11.50 8.09L11.69 7.84L11.90 7.60L12.14 7.39L12.39 7.20L12.67 7.03L12.96 6.90L13.26 6.79L13.57 6.71L13.88 6.67L14.20 6.65L14.52 6.67L14.83 6.71L15.14 6.79L15.44 6.90L15.73 7.03L16.01 7.20L16.26 7.39L16.50 7.60L16.71 7.84L16.90 8.09L17.07 8.37L17.20 8.66L17.31 8.96L17.39 9.27L17.43 9.58L17.45 9.90L17.42 10.30L18.43 10.30L18.44 9.69L22.44 7.35L22.49 7.27L22.48 7.18L22.43 7.14L22.37 7.12L17.76 7.58L17.51 7.23L19.36 2.99L19.37 2.90L19.29 2.83L19.23 2.83L19.18 2.85L15.71 5.93L15.31 5.80L14.32 1.27L14.26 1.19L14.14 1.19L14.08 1.27L13.09 5.80L12.69 5.93ZM17.06 15.17L16.95 15.21L16.87 15.32L15.47 20.95L15.47 21.06L15.53 21.14L15.61 21.19L19.79 22.23L19.90 22.22L19.98 22.17L20.03 22.08L21.43 16.45L21.43 16.34L21.37 16.26L21.29 16.21Z" },
    { t: "in California", em: 7.3, icon: "M5.24 3.24L5.26 3.45L5.37 3.63L6.84 5.26L7.98 6.57L8.92 7.71L9.68 8.71L10.36 9.70L10.89 10.56L11.34 11.44L11.70 12.33L11.82 12.45L11.98 12.50L12.15 12.46L12.30 12.33L12.67 11.43L13.12 10.56L13.73 9.56L14.42 8.57L15.19 7.57L16.02 6.57L17.16 5.26L18.63 3.63L18.72 3.49L18.77 3.30L18.72 3.13L18.60 2.98L18.47 2.85L18.18 2.68L17.82 2.57L17.41 2.52L16.18 2.47L15.56 2.41L14.95 2.31L13.24 1.94L12.58 1.85L12.11 1.82L11.65 1.83L10.97 1.90L10.32 2.03L9.06 2.31L8.44 2.41L7.82 2.47L6.59 2.52L6.18 2.57L5.82 2.68L5.53 2.85L5.38 3.00ZM13.22 12.58L13.21 12.74L13.28 12.89L13.41 12.99L13.58 13.00L16.09 12.06L18.24 11.22L20.07 10.43L22.05 9.48L23.15 8.90L23.30 8.78L23.41 8.67L23.52 8.49L23.67 8.10L23.78 7.65L23.80 7.30L23.79 7.10L23.68 6.67L23.35 5.92L23.21 5.51L22.96 4.43L22.83 3.98L22.65 3.60L22.48 3.39L22.26 3.23L21.90 3.08L21.61 3.02L20.71 2.93L20.29 2.85L19.88 2.73L19.45 2.54L19.62 2.85L19.69 3.11L19.70 3.27L19.69 3.48L19.64 3.70L19.47 4.08L19.32 4.27L16.85 7.04L16.15 7.88L15.45 8.76L14.91 9.91L14.39 10.85L13.92 11.60L13.27 12.48ZM0.78 8.86L2.28 9.65L3.77 10.36L5.26 11.01L6.75 11.62L10.39 12.99L10.49 13.00L10.62 12.97L10.70 12.92L10.77 12.81L10.80 12.68L10.75 12.51L10.17 11.74L9.61 10.85L9.09 9.91L8.55 8.76L7.85 7.88L7.14 7.03L4.68 4.27L4.50 4.03L4.34 3.63L4.30 3.24L4.33 3.00L4.38 2.85L4.55 2.54L4.12 2.73L3.71 2.85L3.29 2.93L2.39 3.02L1.98 3.11L1.74 3.23L1.62 3.31L1.44 3.48L1.29 3.71L1.17 3.97L1.08 4.27L0.87 5.22L0.75 5.64L0.28 6.80L0.20 7.27L0.21 7.49L0.26 7.86L0.46 8.45L0.66 8.75ZM13.50 14.02L13.41 13.84L13.27 13.68L12.97 13.47L12.72 13.37L12.44 13.29L12.00 13.25L11.56 13.29L11.28 13.37L11.03 13.47L10.82 13.60L10.65 13.76L10.50 14.02L10.47 14.20L10.53 14.48L10.65 14.65L10.82 14.81L11.03 14.94L11.21 15.01L11.24 15.39L11.27 16.08L11.28 17.06L11.25 17.68L11.16 18.55L11.08 19.09L10.91 19.85L10.69 20.54L10.48 21.06L10.44 21.31L10.48 21.56L10.59 21.79L10.69 21.92L10.82 22.03L11.05 22.14L11.22 22.17L11.47 22.16L11.63 22.12L11.85 21.99L11.97 21.87L12.07 21.73L12.35 21.04L13.06 20.88L13.88 20.59L14.66 20.21L15.39 19.74L16.04 19.20L16.66 18.55L17.23 17.82L17.45 17.50L17.50 17.37L17.53 17.17L17.50 16.97L17.42 16.79L17.28 16.63L17.11 16.53L16.91 16.48L16.71 16.49L16.58 16.53L16.46 16.59L16.31 16.72L15.95 17.23L15.46 17.83L15.11 18.18L14.74 18.49L14.36 18.77L13.76 19.12L13.34 19.32L12.76 19.52L12.92 18.46L12.99 17.44L13.01 16.38L12.94 14.95L13.18 14.81L13.41 14.57L13.52 14.30Z" },
]

// ---- The shared clock ----
const EVERY = 2600 // milliseconds between changes. The role and the place take turns.
const duo = { beat: 0, role: 0, place: 0, paused: false, hover: false, still: false }
let shot = 0
let timer: any
const ears = new Set<() => void>()
const tell = () => { shot++; ears.forEach((f) => f()) }
const nextRole = () => { duo.role = (duo.role + 1) % ROLES.length }
const nextPlace = () => { duo.place = (duo.place + 1) % PLACES.length }
function run() {
    clearInterval(timer)
    if (!ears.size || duo.paused || duo.hover || duo.still) return
    timer = setInterval(() => {
        if (document.hidden) return
        // Only one line moves at a time, and every mix of role and place comes up.
        if (++duo.beat % 2) nextPlace()
        else nextRole()
        tell()
    }, EVERY)
}
function listen(f: () => void) {
    ears.add(f)
    run()
    return () => { ears.delete(f); run() }
}
const useDuo = () => useSyncExternalStore(listen, () => shot, () => 0)

// Reduce Motion stops the clock. Tapping the blue card still changes the role.
function useStill() {
    const canvas = useIsStaticRenderer()
    const [still, setStill] = useState(false)
    useEffect(() => {
        const q = matchMedia("(prefers-reduced-motion: reduce)")
        const go = () => { duo.still = canvas || q.matches; setStill(duo.still); run() }
        go()
        q.addEventListener("change", go)
        return () => q.removeEventListener("change", go)
    }, [canvas])
    return still
}

// ---- Type ----
const FONT = '"Jost KD", Jost, Futura, sans-serif'
function useJostKD() {
    useEffect(() => {
        if (document.getElementById("jost-kd-face")) return
        const s = document.createElement("style")
        s.id = "jost-kd-face"
        s.textContent = `@font-face{font-family:"Jost KD";src:url("${FONT_URL}") format("woff2");font-weight:100 900;font-display:swap}`
        document.head.appendChild(s)
    }, [])
}

// Optical spacing for one line of words. If the engine doesn't load, the words stay plain.
async function letters(text: string, weight: number, track: number): Promise<{ c: string; em: number }[] | null> {
    try {
        const m = await import(/* @vite-ignore */ SRC)
        return (await m.space(text, { weight, track }))[0]
    } catch (e) {
        return null
    }
}
function Line({ text, weight, track }: { text: string; weight: number; track: number }) {
    const [done, setDone] = useState<any>(null)
    useEffect(() => {
        let gone = false
        letters(text, weight, track).then((l) => { if (!gone) setDone(l) })
        return () => { gone = true }
    }, [text, weight, track])
    if (!done) return <>{text}</>
    return <span style={{ fontKerning: "none", fontVariantLigatures: "none" }}>{done.map((l: any, i: number) => <span key={i} style={{ letterSpacing: `${l.em.toFixed(4)}em` }}>{l.c}</span>)}</span>
}

const hidden: CSSProperties = { position: "absolute", width: 1, height: 1, overflow: "hidden", clipPath: "inset(50%)", whiteSpace: "nowrap" }
// A see-through button over the whole card, reaching past its 16px of padding.
const cover: CSSProperties = { position: "absolute", inset: -16, zIndex: 2, border: 0, padding: 0, background: "none", cursor: "pointer", color: "inherit", outlineOffset: -8, borderRadius: 30, WebkitTapHighlightColor: "transparent" }

// 45px on a Mac, smaller with the card on a phone
const size = (em: number) => `min(45px, 10.93cqw, ${(100 / em).toFixed(2)}cqw)`

// One line that rolls between a few phrases.
function Roll({ list, now, still }: { list: { t: string; em: number; icon?: string }[]; now: number; still: boolean }) {
    return (
        <span style={{ display: "block", position: "relative", height: "1.2em", overflow: "hidden" }}>
            {list.map((r, i) => {
                const on = i === now
                const past = i === (now + list.length - 1) % list.length
                return (
                    <span
                        key={r.t}
                        data-now={on || undefined}
                        style={{
                            position: "absolute", left: 0, top: 0, height: "100%", display: "flex", alignItems: "center", whiteSpace: "nowrap", opacity: on ? 1 : 0,
                            transform: `translateY(${on || still ? 0 : past ? -105 : 105}%)`,
                            transition: !still && (on || past) ? "transform 800ms cubic-bezier(.3,.7,.2,1), opacity 500ms ease" : "none",
                        }}
                    >
                        <span style={{ fontSize: size(r.em) }}>
                            <Line text={r.t} weight={500} track={-0.011} />
                            {r.icon && <svg viewBox="0 0 24 24" fill="currentColor" style={{ display: "inline-block", width: "0.95em", height: "0.95em", marginLeft: "0.26em", verticalAlign: "-0.12em" }}><path fillRule="evenodd" d={r.icon} /></svg>}
                        </span>
                    </span>
                )
            })}
        </span>
    )
}

/**
 * @framerSupportedLayoutWidth any
 * @framerSupportedLayoutHeight any
 */
export function IntroCard(props: { color: string; style?: CSSProperties }) {
    const { color = "#044D7E", style } = props
    useJostKD()
    useDuo()
    const still = useStill()
    return (
        <div style={{ ...style, position: "relative", width: "100%", containerType: "inline-size", color, fontFamily: FONT, fontFeatureSettings: '"ss01"', fontWeight: 500, lineHeight: 1.2 } as CSSProperties}>
            <h1 style={{ margin: 0, font: "inherit", fontSize: size(1), letterSpacing: "-0.011em" }}>
                <span style={hidden}>I'm a {ROLES[0].t} {PLACES.map((p) => p.t).join(", ")}</span>
                <span aria-hidden="true">
                    <span style={{ display: "block" }}><Line text="I'm a" weight={500} track={-0.011} /></span>
                    <Roll list={ROLES} now={duo.role} still={still} />
                    <Roll list={PLACES} now={duo.place} still={still} />
                </span>
            </h1>
            <button type="button" aria-label="Show the next role and place" style={cover} onClick={() => { nextPlace(); nextRole(); tell(); run() }} />
        </div>
    )
}

const GAP = 8 // space between lines
const MOVE = 1150 // milliseconds for the lines to trade places
const smooth = (v: number) => (v < 0.5 ? 4 * v ** 3 : 1 - (2 - 2 * v) ** 3 / 2)

// The moving type. It draws on a canvas, only while the card is on screen, and goes quiet when nothing moves.
function engine(box: HTMLElement, canvas: HTMLCanvasElement, air: number[][]) {
    const x = canvas.getContext("2d")!
    const want = () => SKILLS.map((s) => ROLES[duo.role].uses[s.t] || 0)
    const finger = { on: false, y: 0 }
    let W = 0, H = 0, role = duo.role, from = want(), now = from.slice(), started = -1e9
    let breath = 0, press = 0, held = -1, last = 0, frame = 0, seen = true
    const draw = () => {
        x.clearRect(0, 0, W, H)
        x.strokeStyle = x.fillStyle = getComputedStyle(box).color
        // Each line breathes a little in its own time. The line under a finger or mouse takes over.
        const amount = now.map((v, i) => v * (1 + 0.13 * Math.sin(breath * 0.9 + i * 2.1)) * (1 + press * (i === held ? 1.6 : -0.35)))
        const lines = amount.map((_, i) => i).filter((i) => amount[i] > 0.012)
        const gaps = lines.map((i, j) => (j ? GAP * Math.min(1, amount[i] / 0.2, amount[lines[j - 1]] / 0.2) : 0))
        const room = H - gaps.reduce((a, b) => a + b, 0), sum = lines.reduce((a, i) => a + amount[i], 0)
        let y = 0, under = -1
        lines.forEach((i, j) => {
            const { t, kind } = SKILLS[i], h = (room * amount[i]) / sum
            y += gaps[j]
            if (under < 0 || finger.y >= y - GAP / 2) under = i
            stretch(x, t, air[i], 0, y, W, h, Math.min(Math.min((W / t.length) * 0.27, (H + 32) / 22) * BOLD[kind], h * 0.2))
            y += h
        })
        if (finger.on) held = under
    }
    const step = (t: number) => {
        frame = 0
        const dt = Math.min(0.05, (t - last) / 1000)
        last = t
        const quiet = duo.still || duo.paused
        if (!quiet) breath += dt
        const p = duo.still ? 1 : Math.min(1, (t - started) / MOVE), to = want()
        now = to.map((v, i) => from[i] + (v - from[i]) * smooth(Math.max(0, p)))
        const goal = finger.on ? 1 : 0
        press = duo.still ? goal : press + (goal - press) * (1 - Math.exp(-dt * 9))
        if (Math.abs(goal - press) < 0.002) press = goal
        draw()
        if (seen && (!quiet || p < 1 || press !== goal)) wake()
    }
    const wake = () => { if (!frame) frame = requestAnimationFrame((t) => { if (t - last > 100) last = t - 16; step(t) }) }
    const size = () => {
        const w = box.clientWidth, h = box.clientHeight
        if (!w || !h || (w === W && h === H)) return
        const d = Math.min(3, devicePixelRatio || 1)
        W = w; H = h
        canvas.width = Math.round(w * d); canvas.height = Math.round(h * d)
        x.setTransform(d, 0, 0, d, 0, 0)
        draw()
    }
    const ro = new ResizeObserver(size), io = new IntersectionObserver((e) => { seen = e[e.length - 1].isIntersecting; if (seen) wake() })
    const dark = matchMedia("(prefers-color-scheme: dark)")
    size(); ro.observe(box); io.observe(box); dark.addEventListener("change", wake); wake()
    return {
        // The role, the pause or Reduce Motion changed.
        change() { if (role !== duo.role) { role = duo.role; from = now.slice(); started = performance.now() } wake() },
        touch(on: boolean, y?: number) { finger.on = on; if (y !== undefined) finger.y = y; wake() },
        stop() { ro.disconnect(); io.disconnect(); dark.removeEventListener("change", wake); cancelAnimationFrame(frame); frame = -1 },
    }
}

/**
 * @framerSupportedLayoutWidth any
 * @framerSupportedLayoutHeight any
 */
export function SkillsCard(props: { color: string; style?: CSSProperties }) {
    const { color = "#84396C", style } = props
    const box = useRef<HTMLDivElement>(null)
    const canvas = useRef<HTMLCanvasElement>(null)
    const type = useRef<any>(null)
    const down = useRef(0)
    const [ready, setReady] = useState(false)
    const beat = useDuo()
    const still = useStill()

    useEffect(() => {
        let gone = false
        Promise.all(SKILLS.map((s) => spacing(s.t))).then((air) => {
            if (gone || !box.current || !canvas.current) return
            type.current = engine(box.current, canvas.current, air)
            setReady(true)
        })
        return () => { gone = true; type.current?.stop(); type.current = null }
    }, [])
    useEffect(() => { type.current?.change() }, [beat, still, color])

    // A mouse over the card, or a finger held on it, picks a line and holds the clock.
    const hold = (on: boolean) => (e: any) => {
        type.current?.touch(on, e.clientY - (box.current?.getBoundingClientRect().top || 0))
        if (duo.hover !== on) { duo.hover = on; run() }
    }
    const lift = (e: any) => { if (e.pointerType !== "mouse") hold(false)(e) }
    return (
        <div ref={box} style={{ ...style, position: "relative", width: "100%", height: "100%", minHeight: 40, color }}>
            <span style={hidden}>Skills: {SAID}</span>
            <canvas ref={canvas} aria-hidden="true" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: ready ? 1 : 0, transition: "opacity 400ms ease" }} />
            <button
                type="button"
                aria-label="Pause the skills"
                aria-pressed={duo.paused}
                style={{ ...cover, touchAction: "pan-y", WebkitTouchCallout: "none", WebkitUserSelect: "none", userSelect: "none" } as CSSProperties}
                // A quick tap pauses. A long press only picks a line.
                onClick={(e) => { if (e.detail && performance.now() - down.current > 350) return; duo.paused = !duo.paused; tell(); run() }}
                onContextMenu={(e) => { if (duo.hover) e.preventDefault() }}
                onPointerDown={(e) => { down.current = performance.now(); hold(true)(e) }}
                onPointerMove={(e) => { if (e.pointerType === "mouse" || duo.hover) hold(true)(e) }}
                onPointerUp={lift}
                onPointerCancel={lift}
                onPointerLeave={hold(false)}
            />
        </div>
    )
}

addPropertyControls(IntroCard, {
    color: { type: ControlType.Color, title: "Words", defaultValue: "#044D7E" },
})
addPropertyControls(SkillsCard, {
    color: { type: ControlType.Color, title: "Words", defaultValue: "#84396C" },
})
