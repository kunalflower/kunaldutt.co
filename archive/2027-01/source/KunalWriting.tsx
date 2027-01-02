import { useEffect, useRef, type CSSProperties } from "react"
import { addPropertyControls, ControlType } from "framer"

// Writing for Framer: the /thoughts hub and its essays.
// The words are this component's Text property, so they live in the Framer project, not in
// the public GitHub repo. The renderer (assets/thoughts.js) lives on GitHub like the others.
const SRC = "https://kunalflower.github.io/kunaldutt.co/assets/thoughts.js"

interface Props { kind: "hub" | "essay"; text: string; src: string; style?: CSSProperties }

/**
 * @framerSupportedLayoutWidth any
 * @framerSupportedLayoutHeight auto
 */
export default function KunalWriting({ kind = "essay", text = "", src = SRC, style }: Props) {
    const el = useRef<HTMLDivElement>(null)
    useEffect(() => {
        let gone = false
        // A fresh copy each minute: GitHub Pages lets browsers keep files 10 minutes, so edits showed up late.
        import(/* @vite-ignore */ src + (src.includes("?") ? "&" : "?") + "v=" + Math.floor(Date.now() / 60000))
            .then((m) => !gone && el.current && (kind === "hub" ? m.mountHub(el.current, text) : m.mountEssay(el.current, text)))
            .catch((e) => { if (el.current) el.current.innerHTML = '<p style="padding:24px;font-family:Jost,sans-serif">Could not load this page.</p>'; console.error(e) })
        return () => { gone = true }
    }, [src, kind, text])
    return <div ref={el} style={{ width: "100%", minHeight: 400, ...style }} />
}

addPropertyControls(KunalWriting, {
    kind: { type: ControlType.Enum, title: "Kind", options: ["hub", "essay"], optionTitles: ["Hub", "Essay"], defaultValue: "essay" },
    text: { type: ControlType.String, title: "Text", displayTextArea: true, defaultValue: "" },
    src: { type: ControlType.String, title: "Renderer", defaultValue: SRC },
})
