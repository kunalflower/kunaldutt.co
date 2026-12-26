import { useEffect, useRef, type CSSProperties } from "react"
import { addPropertyControls, ControlType } from "framer"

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
    useEffect(() => {
        let gone = false
        import(/* @vite-ignore */ src)
            .then((m) => !gone && el.current && m.mountAbout(el.current))
            .catch((e) => { if (el.current) el.current.innerHTML = '<p style="padding:24px;font-family:Jost,sans-serif">Could not load the About page. <a href="/resume">Read the CV</a>.</p>'; console.error(e) })
        return () => { gone = true }
    }, [src])
    return <div ref={el} style={{ width: "100%", minHeight: 400, ...style }} />
}

addPropertyControls(KunalAbout, {
    src: { type: ControlType.String, title: "Renderer", defaultValue: SRC },
})
