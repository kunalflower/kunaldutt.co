import { useEffect, useRef, type CSSProperties } from "react"
import { addPropertyControls, ControlType } from "framer"

// Big type with optical spacing, for Framer. The spacing engine and Jost's letter-shape data
// live on GitHub (assets/optical.js, assets/optical/jost.json); this only loads them.
// The page first shows the words with plain tracking (also what search engines, Reader view
// and screen readers get), then the measured per-letter spacing replaces it.
// A line break in the text (Shift+Enter in the Text box) always starts a new line, at every size.
const SRC = "https://kunalflower.github.io/kunaldutt.co/assets/optical.js"
const FONT_URL = "https://kunalflower.github.io/kunaldutt.co/fonts/Jost-VF.woff2"

interface Props {
    text: string
    tag: "h1" | "h2" | "h3" | "p"
    size: number
    weight: number
    tracking: number
    lineHeight: number
    color: string
    strength: number
    depth: number
    rhythm: number
    minGap: number
    src: string
    style?: CSSProperties
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")

function useJostKD() {
    useEffect(() => {
        if (document.getElementById("jost-kd-face")) return
        const s = document.createElement("style")
        s.id = "jost-kd-face"
        s.textContent = `@font-face{font-family:"Jost KD";src:url("${FONT_URL}") format("woff2");font-weight:100 900;font-display:swap}`
        document.head.appendChild(s)
    }, [])
}

/**
 * @framerSupportedLayoutWidth any
 * @framerSupportedLayoutHeight auto
 */
export default function OpticalText(props: Props) {
    const { text = "Design & Art Projects", tag = "h1", size = 120, weight = 400, tracking = -0.04, lineHeight = 1, color = "#91C2EE", strength = 1, depth = 0.2, rhythm = 0, minGap = 0.03, src = SRC, style } = props
    const el = useRef<HTMLElement>(null)
    useJostKD()
    useEffect(() => {
        let gone = false
        const go = () =>
            import(/* @vite-ignore */ src)
                .then((m) => { if (!gone && el.current) return m.render(el.current, text, { weight, track: tracking, strength, depth, rhythm, min: minGap }) })
                .catch((e) => console.error("optical spacing:", e))
        const fonts = (document as any).fonts
        if (fonts && fonts.load) fonts.load(`${weight} 100px "Jost KD"`).then(go, go)
        else go()
        return () => { gone = true }
    }, [text, weight, tracking, strength, depth, rhythm, minGap, src])
    const Tag = tag as any
    return (
        <Tag
            ref={el}
            style={{ margin: 0, width: "100%", fontFamily: '"Jost KD", Jost, Futura, sans-serif', fontFeatureSettings: '"ss01"', fontSize: size, fontWeight: weight, letterSpacing: `${tracking}em`, lineHeight, color, whiteSpace: "pre-line", ...style }}
            dangerouslySetInnerHTML={{ __html: esc(text) }}
        />
    )
}

addPropertyControls(OpticalText, {
    text: { type: ControlType.String, title: "Text", defaultValue: "Design & Art Projects", displayTextArea: true },
    tag: { type: ControlType.Enum, title: "Tag", options: ["h1", "h2", "h3", "p"], defaultValue: "h1" },
    size: { type: ControlType.Number, title: "Size", defaultValue: 120, min: 8, max: 400, unit: "px" },
    weight: { type: ControlType.Number, title: "Weight", defaultValue: 400, min: 100, max: 900, step: 10 },
    tracking: { type: ControlType.Number, title: "Tracking", defaultValue: -0.04, min: -0.15, max: 0.1, step: 0.005, unit: "em" },
    lineHeight: { type: ControlType.Number, title: "Line height", defaultValue: 1, min: 0.6, max: 2, step: 0.01 },
    color: { type: ControlType.Color, title: "Color", defaultValue: "#91C2EE" },
    strength: { type: ControlType.Number, title: "Strength", defaultValue: 1, min: 0, max: 1.5, step: 0.05 },
    depth: { type: ControlType.Number, title: "Depth", defaultValue: 0.2, min: 0, max: 0.6, step: 0.01 },
    rhythm: { type: ControlType.Number, title: "Rhythm", defaultValue: 0, min: 0, max: 1, step: 0.05 },
    minGap: { type: ControlType.Number, title: "Min gap", defaultValue: 0.03, min: 0, max: 0.1, step: 0.005, unit: "em" },
    src: { type: ControlType.String, title: "Engine", defaultValue: SRC },
})
