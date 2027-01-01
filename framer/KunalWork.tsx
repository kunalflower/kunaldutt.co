import { useEffect, useRef, type CSSProperties } from "react"
import { addPropertyControls, ControlType } from "framer"

// Work page for Framer. The page itself lives on GitHub (assets/work.js + data/work-page.json),
// so this component only loads that renderer and mounts it. Edit the JSON, push, done.
const SRC = "https://kunalflower.github.io/kunaldutt.co/assets/work.js"

interface Props { src: string; style?: CSSProperties }

/**
 * @framerSupportedLayoutWidth any
 * @framerSupportedLayoutHeight auto
 */
export default function KunalWork({ src = SRC, style }: Props) {
    const el = useRef<HTMLDivElement>(null)
    useEffect(() => {
        let gone = false
        // A fresh copy each minute: GitHub Pages lets browsers keep files 10 minutes, so edits showed up late.
        import(/* @vite-ignore */ src + (src.includes("?") ? "&" : "?") + "v=" + Math.floor(Date.now() / 60000))
            .then((m) => !gone && el.current && m.mountWork(el.current))
            .catch((e) => { if (el.current) el.current.innerHTML = '<p style="padding:24px;font-family:Jost,sans-serif">Could not load the Work page. <a href="/projects">See the projects list</a>.</p>'; console.error(e) })
        // Leaving for another page takes the view switch and the search back out of the menu (framer/NavPill.tsx).
        return () => {
            gone = true
            window.dispatchEvent(new CustomEvent("kd-page-views"))
            window.dispatchEvent(new CustomEvent("kd-page-search"))
        }
    }, [src])
    return <div ref={el} style={{ width: "100%", minHeight: 400, ...style }} />
}

addPropertyControls(KunalWork, {
    src: { type: ControlType.String, title: "Renderer", defaultValue: SRC },
})
