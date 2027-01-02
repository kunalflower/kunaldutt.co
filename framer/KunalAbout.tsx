import { useEffect, useMemo, useRef, type CSSProperties } from "react"
import { addPropertyControls, ControlType } from "framer"
import { pageText } from "./PageText.tsx"

// About page for Framer. The page itself lives on GitHub (assets/about.js + data/about.json),
// so this component only loads that renderer and mounts it. Edit the JSON, push, done.
const SRC = "https://kunalflower.github.io/kunaldutt.co/assets/about.js"

interface Props { src: string; style?: CSSProperties }

/**
 * @framerSupportedLayoutWidth any
 * @framerSupportedLayoutHeight auto
 */
export default function KunalAbout({ src = SRC, style }: Props) {
    const el = useRef<HTMLDivElement>(null)
    // The page's opening words, in the HTML for readers that don't run JavaScript. The renderer replaces them.
    // useMemo keeps the same object, so React never writes them back over the real page.
    const text = useMemo(() => pageText("about"), [])
    useEffect(() => {
        let gone = false
        // A fresh copy each minute: GitHub Pages lets browsers keep files 10 minutes, so edits showed up late.
        import(/* @vite-ignore */ src + (src.includes("?") ? "&" : "?") + "v=" + Math.floor(Date.now() / 60000))
            .then((m) => !gone && el.current && m.mountAbout(el.current))
            .catch((e) => { if (el.current) el.current.innerHTML = '<p style="padding:24px;font-family:Jost,sans-serif">Could not load the About page. <a href="/resume">Read the CV</a>.</p>'; console.error(e) })
        return () => { gone = true }
    }, [src])
    return <div ref={el} dangerouslySetInnerHTML={text} style={{ width: "100%", minHeight: 400, ...style }} />
}

addPropertyControls(KunalAbout, {
    src: { type: ControlType.String, title: "Renderer", defaultValue: SRC },
})
