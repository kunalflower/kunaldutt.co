import { useEffect, useRef, type CSSProperties } from "react"
import { addPropertyControls, ControlType } from "framer"

// Work page for Framer. The page itself lives on GitHub (assets/work.js + data/work-page.json),
// so this component only loads that renderer and mounts it. Edit the JSON, push, done.
const SRC = "https://kunalflower.github.io/kunaldutt.co/assets/work.js"

// The projects as plain words, for search engines and AI tools that don't run JavaScript, taken from data/work-page.json.
// The page replaces them as it loads. People see them only if it hasn't arrived after four seconds.
const CSS = "@keyframes kd-late{to{visibility:visible}}.kd-text{visibility:hidden;animation:kd-late 0s 4s forwards;max-width:42rem;margin:0 auto;padding:clamp(40px,8vw,112px) 24px;font:400 1.1rem/1.5 Jost,sans-serif;color:var(--token-c0c6063f-99de-4982-a866-e8d552315ca4,#27272a)}.kd-text a{color:inherit}"
const WORDS = { __html: "<style>" + CSS + '</style><div class="kd-text"><h1>Design &amp; Art Projects</h1><ul><li><a href="/rainbowbubbles">Rainbow Bubbles</a>, Major Studio 1 Final Project, Parsons School of Design, 2026</li><li><a href="/babybubbles">Little Bubbles</a>, Major Studio 1 Prototype, Parsons School of Design, 2026</li><li><a href="/presidi">Presidio</a>, Acrylic painting of the Presidio on Canvas, Pitzer College, 2024</li><li><a href="/sensorygarden">AbilityFirst Sensory Garden</a>, Biomimicry Final Project, Pitzer College, 2026</li><li><a href="/pleaselookinside">Please Look Inside</a>, Design &amp; Equity Final Project, Pitzer College, 2025</li><li><a href="/bayschool">The Bay Yearbook</a>, a reconnection to the mindful roots of Bay, The Bay School of SF, 2022</li><li><a href="/snoopy">Snoopy</a>, Watercolor, Pitzer College, 2025</li><li><a href="/translucenthorizons">Translucent Horizons</a>, Painting of Sonoma County on layers of acrylic glass, Pitzer College, 2025</li><li><a href="/strive2thrive">Strive2Thrive</a>, Redesigning wellness at Pitzer College, Pitzer College, 2026</li><li>Pitzer Garden Logo, Drawing from a garden icon, Pitzer College, 2024</li><li><a href="/paintingsystem">The Painting System</a>, a modular workspace, never finished, Pitzer College, 2025</li><li><a href="/butterfly-manifesto">Butterfly Manifesto</a>, Milkweed paper, two servos, a manifesto, Parsons School of Design, 2026</li><li><a href="https://kunalflower.github.io/kunaldutt.co/cases/rainbow-bike/">Rainbow Bike</a>, digital self portrait, Pitzer College, 2024</li><li><a href="https://kunalflower.github.io/kunaldutt.co/cases/2d-design/">2D Design</a>, Posters, type and color studies, Pomona College, 2025</li><li><a href="/ceramics">Ceramics</a>, Twenty pieces from a summer of clay, College of Marin, 2025</li></ul></div>' }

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
            .catch((e) => { if (el.current) el.current.innerHTML = '<p style="padding:24px;font-family:Jost,sans-serif">Could not load the Work page.</p>'; console.error(e) })
        // Leaving for another page takes the view switch and the search back out of the menu (framer/NavPill.tsx).
        return () => {
            gone = true
            window.dispatchEvent(new CustomEvent("kd-page-views"))
            window.dispatchEvent(new CustomEvent("kd-page-search"))
        }
    }, [src])
    return <div ref={el} dangerouslySetInnerHTML={WORDS} style={{ width: "100%", minHeight: 400, ...style }} />
}

addPropertyControls(KunalWork, {
    src: { type: ControlType.String, title: "Renderer", defaultValue: SRC },
})
