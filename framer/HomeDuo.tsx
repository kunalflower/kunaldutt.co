import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react"
import { addPropertyControls, ControlType, useIsStaticRenderer } from "framer"

// Two cards at the top of Home that work together.
//   IntroCard   "I'm a ... at Parsons". The middle line rolls between ROLES, the last one between PLACES.
//   SkillsCard  a list of SKILLS that rolls upward and follows the role.
// Both live in this one file so they share one clock (the `duo` object below).
//
// To change the words, edit ROLES, PLACES and SKILLS. That is all most edits need.

const SRC = "https://kunalflower.github.io/kunaldutt.co/assets/optical.js"
const FONT_URL = "https://kunalflower.github.io/kunaldutt.co/fonts/Jost-VF.woff2"

// How a kind of skill feels. The type fits what the words mean:
//   make   working with your hands: heavy and upright, with a quick roll
//   think  in between
//   care   working with people: light, loosely spaced, slightly slanted, with a gentle roll
type Kind = "make" | "think" | "care"
const FEEL: Record<Kind, { track: number; slant: number; roll: string }> = {
    make: { track: -0.01, slant: 0, roll: "600ms cubic-bezier(.2,.8,.2,1)" },
    think: { track: 0, slant: 0, roll: "800ms cubic-bezier(.3,.7,.2,1)" },
    care: { track: 0.02, slant: 8, roll: "1150ms cubic-bezier(.45,.05,.25,1)" },
}

// words, kind, weight (100 to 900), size (1 biggest, 3 smallest), and `glow` for a soft light behind the words
const SKILLS: { t: string; kind: Kind; w: number; size: 1 | 2 | 3; glow?: boolean }[] = [
    { t: "Design & technology", kind: "think", w: 600, size: 1 },
    { t: "Co-design", kind: "care", w: 400, size: 2 },
    { t: "Prototyping", kind: "make", w: 800, size: 2 },
    { t: "Physical computing", kind: "make", w: 700, size: 1 },
    { t: "3D printing", kind: "make", w: 700, size: 1 },
    { t: "Design research", kind: "think", w: 500, size: 3 },
    { t: "Lighting design", kind: "think", w: 300, size: 2, glow: true },
    { t: "Laser cutting", kind: "make", w: 900, size: 1 },
    { t: "Developmental psychology", kind: "care", w: 400, size: 1 },
    { t: "Interaction design", kind: "think", w: 500, size: 2 },
    { t: "Parametric design", kind: "think", w: 500, size: 1 },
    { t: "Playful learning", kind: "care", w: 400, size: 2 },
    { t: "Bio-based materials", kind: "think", w: 400, size: 2 },
    { t: "Arduino", kind: "make", w: 700, size: 1 },
    { t: "Brand systems", kind: "think", w: 600, size: 3 },
    { t: "Child-centered design", kind: "care", w: 400, size: 2 },
]

// Each role and the skills that fit it (spelled the same as above). Give a role six or more.
// `em` is how wide the words are, so a long role shrinks to fit its line.
const ROLES = [
    { t: "Designer & Maker", em: 7.7, fits: ["Design & technology", "Physical computing", "Developmental psychology", "Laser cutting", "3D printing", "Arduino", "Prototyping", "Co-design", "Interaction design", "Child-centered design"] },
    { t: "Creative technologist", em: 9.1, fits: ["Design & technology", "Physical computing", "Arduino", "Interaction design", "Lighting design", "Parametric design", "Prototyping", "3D printing"] },
    { t: "Design researcher", em: 7.7, fits: ["Design & technology", "Developmental psychology", "Design research", "Co-design", "Child-centered design", "Bio-based materials", "Playful learning"] },
    { t: "Designer for kids", em: 7.4, fits: ["Child-centered design", "Playful learning", "Developmental psychology", "Co-design", "Interaction design", "Physical computing"] },
]
const STEPS = 4 // skills that roll by before the role changes

// The last line. `em` works the same way and includes the icon. Icons are drawn on a 24 by 24 grid.
const PLACES = [
    { t: "at Parsons", em: 6.2, icon: <path d="M17.6 1.9a2.2 2.2 0 0 1 3.1 0l1.4 1.4a2.2 2.2 0 0 1 0 3.1l-1.9 1.9-4.5-4.5zM14.4 5.1l4.5 4.5L7.4 21.1 1.6 22.4l1.3-5.8z" /> },
    { t: "in New York City", em: 8.9, icon: <path d="M11.3.6h1.4v3.6l2.3 2V23H9V6.2l2.3-2zM1.8 11h5.4v12H1.8zM16.8 13.5l5.4-3V23h-5.4z" /> },
    { t: "in California", em: 7.1, icon: <><path d="M5.6 14a6.4 6.4 0 0 1 12.8 0z" /><path d="M12 1.6v3M3.2 5.2l2.1 2.1M20.8 5.2l-2.1 2.1M1.6 17.9c1.7-1.5 3.5-1.5 5.2 0s3.5 1.5 5.2 0 3.5-1.5 5.2 0 3.5 1.5 5.2 0M5 22c1.2-1 2.3-1 3.5 0s2.3 1 3.5 0 2.3-1 3.5 0 2.3 1 3.5 0" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" /></> },
]

// ---- The shared clock ----
const duo = { step: 0, role: 0, place: 0, from: 0, lap: 0, seconds: 1.8, paused: false, hover: false, still: false }
let shot = 0
let timer: any
const ears = new Set<() => void>()
const tell = () => { shot++; ears.forEach((f) => f()) }
function nextRole() {
    duo.role = (duo.role + 1) % ROLES.length
    // Next time around, each role carries on further down its list, so every skill gets seen.
    if (duo.role === 0) duo.lap++
    duo.from = duo.step
    tell()
}
const nextPlace = () => { duo.place = (duo.place + 1) % PLACES.length }
function run() {
    clearInterval(timer)
    if (!ears.size || duo.paused || duo.hover || duo.still) return
    timer = setInterval(() => {
        if (document.hidden) return
        duo.step++
        if (duo.step - duo.from >= STEPS) nextRole()
        // The place changes halfway between roles, so only one line moves at a time and every mix comes up.
        else if (duo.step - duo.from === STEPS / 2) { nextPlace(); tell() }
        else tell()
    }, duo.seconds * 1000)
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

// The glow breathes slowly. With Reduce Motion it just stays lit.
const GLOW = `.duo-glow{text-shadow:0 0 .22em rgba(255,255,255,.95),0 0 .6em rgba(255,244,205,.95);animation:duoGlow 3.2s ease-in-out infinite}
@keyframes duoGlow{50%{text-shadow:0 0 .3em #fff,0 0 .9em rgba(255,240,180,1),0 0 1.3em rgba(255,240,180,.8)}}
@media(prefers-reduced-motion:reduce){.duo-glow{animation:none}}`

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
function Roll({ list, now, still }: { list: { t: string; em: number; icon?: any }[]; now: number; still: boolean }) {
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
                            {r.icon && <svg viewBox="0 0 24 24" fill="currentColor" style={{ display: "inline-block", width: "0.8em", height: "0.8em", marginLeft: "0.28em", verticalAlign: "-0.06em" }}>{r.icon}</svg>}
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
            <button type="button" aria-label="Show the next role and place" style={cover} onClick={() => { nextPlace(); nextRole(); run() }} />
        </div>
    )
}

// Long names may break into two lines, at the space that keeps both lines short.
function halves(t: string) {
    const w = t.split(" ")
    let best = [t]
    for (let k = 1; k < w.length; k++) {
        const p = [w.slice(0, k).join(" "), w.slice(k).join(" ")]
        if (best.length < 2 || Math.max(p[0].length, p[1].length) < Math.max(best[0].length, best[1].length)) best = p
    }
    return best
}

const SLOT = { 1: 1.6, 2: 1, 3: 0.75 } // row height for each size, in units
const EDGE = 10 // the list fades out inside the card's padding, so it never dims a resting line
const SIDE = 14 // and it reaches into the side padding, so the glow isn't cut off

/**
 * @framerSupportedLayoutWidth any
 * @framerSupportedLayoutHeight any
 */
export function SkillsCard(props: { color: string; show: "fits" | "all"; seconds: number; style?: CSSProperties }) {
    const { color = "#84396C", show = "fits", seconds = 1.8, style } = props
    const box = useRef<HTMLDivElement>(null)
    const rows = useRef<any[] | null>(null)
    const [ready, setReady] = useState(false)
    const [, setPaused] = useState(false)
    useJostKD()
    const beat = useDuo()
    const still = useStill()

    useEffect(() => { duo.seconds = Math.max(1, seconds); run() }, [seconds])

    // Build the rows once: space the letters, then measure how wide each name is at 1px.
    useEffect(() => {
        const el = box.current
        if (!el) return
        let gone = false
        const build = async () => {
            const fonts = (document as any).fonts
            if (fonts && fonts.load) await Promise.all([300, 500, 900].map((w) => fonts.load(`${w} 100px "Jost KD"`))).catch(() => {})
            const make = async (t: string, s: any) => {
                const f = FEEL[s.kind as Kind]
                const l = await letters(t, s.w, f.track)
                const e = document.createElement("span")
                e.style.cssText = `display:block;width:max-content;transform-origin:0 80%;${f.slant ? `transform:skewX(-${f.slant}deg);` : ""}${l ? "font-kerning:none;font-variant-ligatures:none" : `letter-spacing:${f.track}em`}`
                if (l) l.forEach((x) => { const c = document.createElement("span"); c.textContent = x.c; c.style.letterSpacing = `${x.em.toFixed(4)}em`; e.append(c) })
                else e.textContent = t
                return e
            }
            const list = await Promise.all(SKILLS.map(async (s) => ({ ...s, one: [await make(s.t, s)], two: await Promise.all(halves(s.t).map((t) => make(t, s))), y: null })))
            if (gone) return
            el.replaceChildren()
            for (const s of list as any[]) {
                const row = document.createElement("div")
                row.style.cssText = `position:absolute;left:${SIDE}px;top:${EDGE}px;width:calc(100% - ${SIDE * 2}px);display:flex;flex-direction:column;justify-content:center;white-space:nowrap;line-height:1.08;opacity:0;font-weight:${s.w};font-size:100px`
                if (s.glow) row.className = "duo-glow"
                el.append(row)
                s.row = row
                const lean = FEEL[s.kind as Kind].slant ? 0.1 : 0
                const wide = (parts: HTMLElement[]) => { row.replaceChildren(...parts); return Math.max(...parts.map((p) => p.offsetWidth)) / 100 + lean }
                s.wOne = wide(s.one)
                s.wTwo = s.two.length > 1 ? wide(s.two) : 0
            }
            rows.current = list
            setReady(true)
        }
        build()
        return () => { gone = true }
    }, [])

    // Size the rows for this card, then put each one in its place.
    useEffect(() => {
        const el = box.current
        const all = rows.current
        if (!el || !all) return
        const fits = ROLES[duo.role].fits
        const set = show === "fits" ? all.filter((s) => fits.includes(s.t)) : all
        const place = (move: boolean) => {
            const W = el.clientWidth - SIDE * 2
            const H = el.clientHeight - EDGE * 2
            const big = W > 190
            const cap: any = big ? { 1: 42, 2: 30, 3: 24 } : { 1: 30, 2: 22, 3: 18 }
            const unit = big ? 52 : 41
            // A short list spreads out so the card is always full.
            const slots = set.map((s) => SLOT[s.size as 1 | 2 | 3])
            const spread = Math.max(unit, H / (slots.reduce((a, b) => a + b, 0) - Math.max(...slots)))
            for (const s of all) {
                const h = unit * SLOT[s.size as 1 | 2 | 3]
                const one = Math.min(cap[s.size], h / 1.12, W / s.wOne)
                const two = s.wTwo ? Math.min(cap[s.size], h / 2.2, W / s.wTwo) : 0
                // Two lines only when one line would be a lot smaller.
                const split = two > one * 1.3 || (one < 16 && two > one)
                s.row.replaceChildren(...(split ? s.two : s.one))
                s.row.style.fontSize = `${(split ? two : one).toFixed(1)}px`
                s.h = spread * SLOT[s.size as 1 | 2 | 3]
                s.row.style.height = `${s.h}px`
            }
            const n = set.length
            const top = (((show === "fits" ? duo.step - duo.from + duo.lap * STEPS : duo.step) % n) + n) % n
            const plan: any[] = []
            let y = 0
            for (let k = 0; k < n; k++) {
                const s = set[(top + k) % n]
                const seen = y < H - s.h * 0.35
                // The row that just left the top slides out before it lines up at the bottom again.
                const leaving = move && k === n - 1 && !seen && s.y !== null && s.y >= 0 && s.y < H
                plan.push({ s, y: leaving ? -s.h - EDGE : seen ? y : H + EDGE, o: !seen ? 0 : fits.includes(s.t) ? 1 : 0.42, enter: seen && (s.y === null || s.y < 0 || s.y >= H) })
                y += s.h
            }
            // The roll takes on the feel of the skill that is arriving.
            const arriving = plan.filter((p) => p.enter).pop()
            const roll = FEEL[(arriving ? arriving.s.kind : "think") as Kind].roll
            for (const s of all) if (!set.includes(s)) {
                s.row.style.transition = move ? "opacity 400ms ease" : "none"
                s.row.style.opacity = "0"
                s.y = null
            }
            for (const p of plan) {
                const st = p.s.row.style
                if (p.enter || !move) {
                    st.transition = "none"
                    st.transform = `translateY(${p.enter && move ? H + EDGE : p.y}px)`
                    if (p.enter) st.opacity = "0"
                    void p.s.row.offsetWidth
                }
                if (move) st.transition = `transform ${roll}, opacity 500ms ease`
                st.transform = `translateY(${p.y}px)`
                st.opacity = String(p.o)
                p.s.y = p.y
            }
        }
        place(!still && el.dataset.on === "1")
        el.dataset.on = "1"
        let w = el.clientWidth, h = el.clientHeight
        const ro = new ResizeObserver(() => { if (el.clientWidth !== w || el.clientHeight !== h) { w = el.clientWidth; h = el.clientHeight; place(false) } })
        ro.observe(el)
        return () => ro.disconnect()
    }, [beat, ready, show, still])

    const hover = (v: boolean) => (e: any) => { if (e.pointerType === "mouse") { duo.hover = v; run() } }
    const edge = `linear-gradient(transparent, #000 ${EDGE}px, #000 calc(100% - ${EDGE * 2}px), transparent)`
    return (
        <div style={{ ...style, position: "relative", width: "100%", height: "100%", minHeight: 40, color, fontFamily: FONT, fontFeatureSettings: '"ss01"' }}>
            <style>{GLOW}</style>
            <span style={hidden}>Skills: {SKILLS.map((s) => s.t).join(", ")}</span>
            <div ref={box} aria-hidden="true" style={{ position: "absolute", inset: `-${EDGE}px -${SIDE}px`, overflow: "hidden", opacity: ready ? 1 : 0, transition: "opacity 400ms ease", WebkitMaskImage: edge, maskImage: edge }} />
            <button
                type="button"
                aria-label="Pause the skills"
                aria-pressed={duo.paused}
                style={cover}
                onClick={() => { duo.paused = !duo.paused; setPaused(duo.paused); run() }}
                onPointerEnter={hover(true)}
                onPointerLeave={hover(false)}
            />
        </div>
    )
}

addPropertyControls(IntroCard, {
    color: { type: ControlType.Color, title: "Words", defaultValue: "#044D7E" },
})
addPropertyControls(SkillsCard, {
    color: { type: ControlType.Color, title: "Words", defaultValue: "#84396C" },
    show: { type: ControlType.Enum, title: "Show", options: ["fits", "all"], optionTitles: ["Only what fits", "Fade the others"], defaultValue: "fits" },
    seconds: { type: ControlType.Number, title: "Every", defaultValue: 1.8, min: 1, max: 6, step: 0.1, unit: "s" },
})
