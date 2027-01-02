import { Children, Fragment, cloneElement, createElement, forwardRef, isValidElement, useEffect, useRef, useState } from "react"
import type { ComponentType, ReactNode } from "react"

// Optical spacing for text that stays a normal Framer text layer (Home's cards).
// Pick the text, then Code Overrides > OpticalOverride > withOptical. Words, colour, size and
// weight are still edited on the canvas; this only spaces the letters.
//
// The engine and Jost's letter shapes live on GitHub (assets/optical.js), the same as
// OpticalText. The page first shows plain text (also what search engines get). If the engine
// doesn't load, the plain text stays.
const SRC = "https://kunalflower.github.io/kunaldutt.co/assets/optical.js"

type Letter = { c: string; em: number }

// One run of text. It reads the weight and tracking Framer gave it, then spaces each pair.
function Run({ text }: { text: string }) {
    const el = useRef<HTMLSpanElement>(null)
    const [done, setDone] = useState<{ text: string; letters: Letter[] } | null>(null)
    useEffect(() => {
        let gone = false
        const go = async () => {
            if (!el.current) return
            const cs = getComputedStyle(el.current)
            // Framer sets this Jost's weight as a variation axis, so font-weight can say 400 for 500.
            const axis = /["']wght["']\s+([\d.]+)/.exec(cs.fontVariationSettings)
            const weight = axis ? parseFloat(axis[1]) : parseFloat(cs.fontWeight) || 400
            const track = (parseFloat(cs.letterSpacing) || 0) / (parseFloat(cs.fontSize) || 16)
            const m = await import(/* @vite-ignore */ SRC)
            const [letters] = await m.space(text, { weight, track })
            if (!gone) setDone({ text, letters })
        }
        go().catch((e) => console.error("optical spacing:", e))
        return () => { gone = true }
    }, [text])
    const ready = done && done.text === text
    return (
        <span ref={el} aria-hidden={ready ? true : undefined} style={ready ? { fontKerning: "none", fontVariantLigatures: "none" } : undefined}>
            {ready ? done.letters.map((l, i) => <span key={i} style={{ letterSpacing: `${l.em.toFixed(4)}em` }}>{l.c}</span>) : text}
        </span>
    )
}

// The plain words inside a piece of text; line breaks count as spaces.
const words = (n: ReactNode): string =>
    Children.toArray(n).map((c: any) => (!isValidElement(c) ? String(c) : (c.props as any).children == null ? " " : words((c.props as any).children))).join("")

// Swap every piece of text for a Run. Each heading keeps its whole sentence as its label,
// so screen readers read words, not letters.
function swap(c: any, top: boolean): any {
    if (typeof c === "string") return c.trim() ? <Run text={c} /> : c
    if (!isValidElement(c) || (c.props as any).children == null) return c
    const kids = (c.props as any).children
    const group = c.type === Fragment
    const label = top && !group ? { "aria-label": words(kids).replace(/\s+/g, " ").trim() } : {}
    return cloneElement(c as any, label, space(kids, top && group))
}

// Framer's text layer expects one element back when it handed over one element.
function space(n: ReactNode, top = true): ReactNode {
    return Array.isArray(n) ? Children.map(n, (c) => swap(c, top)) : swap(n, top)
}

export function withOptical(Component): ComponentType {
    return forwardRef<HTMLElement, any>((props, ref) =>
        createElement(Component, { ...props, ref, children: space(props.children) })
    ) as any
}
