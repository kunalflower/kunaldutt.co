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

// The last line. `em` works the same way and includes the icon. `box` is the part of the drawing to show.
// Pencil and taxi: Phosphor Icons (MIT). Palm: Temaki (CC0).
const PLACES = [
    { t: "at Parsons", em: 6.3, box: "32 32 192 192", icon: <path d="M224,48V208a16,16,0,0,1-16,16H160a16,16,0,0,1-16-16V180a4,4,0,0,1,4-4h36a8,8,0,0,0,8-8.53,8.18,8.18,0,0,0-8.25-7.47H148a4,4,0,0,1-4-4V140a4,4,0,0,1,4-4h36a8,8,0,0,0,8-8.53,8.18,8.18,0,0,0-8.25-7.47H148a4,4,0,0,1-4-4V100a4,4,0,0,1,4-4h36a8,8,0,0,0,8-8.53A8.18,8.18,0,0,0,183.73,80H148a4,4,0,0,1-4-4V48a16,16,0,0,1,16-16h48A16,16,0,0,1,224,48ZM109.66,58.34A8,8,0,0,1,112,64V208a16,16,0,0,1-16,16H48a16,16,0,0,1-16-16V64a8,8,0,0,1,2.34-5.66l32-32a8,8,0,0,1,11.32,0ZM48,80V184H64V80Zm32,0V184H96V80ZM51.31,64H92.69L72,43.31Z" /> },
    { t: "in New York City", em: 9.1, box: "8 8 240 208", icon: <path d="M240,104H228.64L201.25,56.06A16,16,0,0,0,187.36,48H165.42l-12-29.94A15.93,15.93,0,0,0,138.58,8H117.42a15.93,15.93,0,0,0-14.86,10.06L90.58,48H68.64a16,16,0,0,0-13.89,8.06L27.36,104H16a8,8,0,0,0,0,16h8v80a16,16,0,0,0,16,16H64a16,16,0,0,0,16-16v-8h96v8a16,16,0,0,0,16,16h24a16,16,0,0,0,16-16V120h8a8,8,0,0,0,0-16ZM80,152H56a8,8,0,0,1,0-16H80a8,8,0,0,1,0,16Zm120,0H176a8,8,0,0,1,0-16h24a8,8,0,0,1,0,16ZM45.79,104,68.64,64H187.36l22.85,40Z" /> },
    { t: "in California", em: 7.1, box: "0.8 0.5 13.4 14", icon: <path d="M7 6.5s-1 1-1.5 3c-1.5-1.5.25-4 .25-4S4.5 6 2 8.5c-.5-2.5 3-4 3-4s-2 0-4 .5c0-2.5 4.5-2 4.5-2S4.5 2 2 1.5c3-2 5.5 1 5.5 1s.5-2 5-1.5c-2 1-3 2-3 2s4 0 4.5 3c-2-1-4.5-1.5-4.5-1.5s3 1.5 3 4.5C11 7.5 9 6 9 6s.5 2 .5 3.5s-.5 3-1 4.5c0 .5-2.5.5-2.5 0c.5-1.5 1.5-2.5 1.5-4.5s-.5-3-.5-3" /> },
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
function Roll({ list, now, still }: { list: { t: string; em: number; box?: string; icon?: any }[]; now: number; still: boolean }) {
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
                            {r.icon && <svg viewBox={r.box} fill="currentColor" style={{ display: "inline-block", width: "0.84em", height: "0.8em", marginLeft: "0.28em", verticalAlign: "-0.06em" }}>{r.icon}</svg>}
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
