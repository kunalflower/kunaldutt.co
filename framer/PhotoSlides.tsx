import { useEffect, useRef, useState, type CSSProperties } from "react"
import { addPropertyControls, ControlType, RenderTarget } from "framer"

// Home "Hello, I'm Kunal" photos. A plain slideshow: slides left on a timer, no arrows or dots.
// Pauses while the tab is hidden; under reduced motion it crossfades instead of sliding.
// Each photo is "url" or "url | object-position" (to keep a subject in frame on narrow screens).

// The wide Home card (711 by 520, from 1440px up) uses wide crops instead, set in Framer on its variants:
// NlTJIigKKjXX11j4t6AX5XPG8.jpg (home/maker-wide.jpg),
// eormuRCFsvkuJjEfCp8AwBD7krY.jpg (home/oski-sheep-wide.jpg), dwTezYL79DPxrogPtVojXtPGY.jpg (home/toolbox-wide.jpg),
// Sa8zsqpIGESER09JJ9jycMTag.jpg (home/solution-wide.jpg), p7wU8SrpeqworfK8Jj0pI1TWQ.jpg (home/base-plate-wide.jpg)
// and vbxYfjHi8RvSVNkB7uuwDvmA.jpg (home/garden-bench-wide.jpg).
const PHOTOS = [
    "https://framerusercontent.com/images/AEGjKSCOEWLdftkX5TvMGIzXk.jpg | 42% 50%", // home/maker.jpg
    "https://framerusercontent.com/images/14H8rxixeWeRrl6UJcfsqHx4pc.jpg | 50% 90%", // home/oski-sheep.jpg
    "https://framerusercontent.com/images/P5yfAthwmoNN0C7O3bYx3ozWNY.jpg | 50% 6%", // home/toolbox.jpg
    "https://framerusercontent.com/images/hYpnZZvVtLHE0kt2ol9EfXVnAtM.jpg | 50% 0%", // home/solution.jpg
    "https://framerusercontent.com/images/3af50oGuFsXl9nb3umFvynl0jOA.jpg | 50% 0%", // home/base-plate.jpg
    "https://framerusercontent.com/images/TdV9YppM8fZQhLnAFpmYrVDfp8.jpg | 50% 0%", // home/garden-bench.jpg
    "https://framerusercontent.com/images/eDcqoGP7EuoiZ4shmKXQ6mxNG8Y.png",
    "https://framerusercontent.com/images/eyez54jpohvC6QWOkZTRD1mycyw.png",
    "https://framerusercontent.com/images/cNIB9kn9NeMUAtI8yhEKmZVw8w.png",
    "https://framerusercontent.com/images/d6a1tdXTO0dEtGUSGGxQ9gFRI.png",
]

interface Props {
    photos: string[]
    seconds: number
    style?: CSSProperties
}

/**
 * @framerIntrinsicWidth 400
 * @framerIntrinsicHeight 500
 * @framerSupportedLayoutWidth any
 * @framerSupportedLayoutHeight any
 */
export default function PhotoSlides({ photos, seconds, style }: Props) {
    const list = (photos && photos.length ? photos : PHOTOS).map((p) => {
        const [src, pos] = p.split("|").map((s) => s.trim())
        return { src, pos: pos || "50% 50%" }
    })
    const n = list.length
    const [i, setI] = useState(0) // 0..n; n is a copy of the first photo so the loop wraps forward
    const [glide, setGlide] = useState(true)
    const still = useRef(false)

    useEffect(() => {
        still.current = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches)
        if (RenderTarget.current() === RenderTarget.canvas || n < 2) return
        const t = setInterval(() => {
            if (document.hidden) return
            setGlide(true)
            setI((v) => (v >= n ? 1 : v + 1))
        }, Math.max(1, seconds) * 1000)
        return () => clearInterval(t)
    }, [n, seconds])

    // After gliding onto the copy of the first photo, jump back to the real first one without motion.
    const onEnd = () => {
        if (i === n) {
            setGlide(false)
            setI(0)
        }
    }

    const img = (p: { src: string; pos: string }, k: number, extra?: CSSProperties) => (
        <img key={k} src={p.src} alt="" draggable={false} style={{ display: "block", flex: "none", width: "100%", height: "100%", objectFit: "cover", objectPosition: p.pos, userSelect: "none", ...extra }} />
    )

    if (still.current) {
        const at = i % n
        return (
            <div style={{ ...style, position: "relative", overflow: "hidden" }} aria-hidden="true">
                {list.map((p, k) => img(p, k, { position: "absolute", inset: 0, opacity: k === at ? 1 : 0, transition: "opacity .6s" }))}
            </div>
        )
    }
    return (
        <div style={{ ...style, overflow: "hidden" }} aria-hidden="true">
            <div onTransitionEnd={onEnd} style={{ display: "flex", width: "100%", height: "100%", transform: `translateX(${-i * 100}%)`, transition: glide ? "transform .7s cubic-bezier(.4,0,.2,1)" : "none" }}>
                {[...list, list[0]].map((p, k) => img(p, k))}
            </div>
        </div>
    )
}

addPropertyControls(PhotoSlides, {
    photos: { type: ControlType.Array, title: "Photos", control: { type: ControlType.String }, defaultValue: PHOTOS },
    seconds: { type: ControlType.Number, title: "Seconds each", defaultValue: 2.5, min: 1, max: 10, step: 0.5 },
})
