import { useEffect, useMemo, useRef, type CSSProperties } from "react"
import { addPropertyControls, ControlType } from "framer"
import { pageText } from "./PageText.tsx"

// Case study for Framer. The words and photos live on GitHub in cases/<slug>/ (index.md + images);
// this only loads the renderer and mounts it. Edit the Markdown, push, done.
const SRC = "https://kunalflower.github.io/kunaldutt.co/assets/case.js"

interface Props { slug: string; src: string; style?: CSSProperties }

/**
 * @framerSupportedLayoutWidth any
 * @framerSupportedLayoutHeight auto
 */
export default function KunalCase({ slug = "ability-first", src = SRC, style }: Props) {
    const el = useRef<HTMLDivElement>(null)
    // The page's opening words, in the HTML for readers that don't run JavaScript. The renderer replaces them.
    // useMemo keeps the same object, so React never writes them back over the real page.
    const text = useMemo(() => pageText(slug), [slug])
    useEffect(() => {
        let gone = false
        import(/* @vite-ignore */ src)
            .then((m) => !gone && el.current && m.mountCase(el.current, slug))
            .catch((e) => { if (el.current) el.current.innerHTML = '<p style="padding:24px;font-family:Jost,sans-serif">Could not load this case study.</p>'; console.error(e) })
        return () => { gone = true }
    }, [src, slug])
    return <div ref={el} dangerouslySetInnerHTML={text} style={{ width: "100%", minHeight: 400, ...style }} />
}

addPropertyControls(KunalCase, {
    slug: { type: ControlType.String, title: "Case", defaultValue: "ability-first" },
    src: { type: ControlType.String, title: "Renderer", defaultValue: SRC },
})
