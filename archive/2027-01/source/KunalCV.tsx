import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react"
import { addPropertyControls, ControlType } from "framer"

// Paged CV viewer: white Letter/A4/Legal sheets with zoom and print.
// Entries that would cross a page edge move to the next sheet; the first
// entry of a section takes its heading along.

type Entry = { date: string; title?: string; org?: string; description?: string }
type Section = { title: string; note?: string; items: Entry[] }
type CV = { name: string; role?: string; website?: string; email?: string; location?: string; summary?: string; sections: Section[] }

interface Props {
    dataUrl: string
    style?: CSSProperties
}

const DATA_URL = "https://kunalflower.github.io/kunaldutt.co/data/cv.json"
// Original Jost with ss01 (single-story a); Google Fonts' copy drops it.
// A real PDF, made from the same data by scripts/cv-pdf.sh (not a browser printout).
const PDF_URL = "https://kunalflower.github.io/kunaldutt.co/cv/Kunal-Dutt-CV.pdf"
const FONT_URL = "https://kunalflower.github.io/kunaldutt.co/fonts/Jost-VF.woff2"

const SIZES = [
    { name: "Letter", w: "8.5in", h: "11in" },
    { name: "A4", w: "210mm", h: "297mm" },
    { name: "Legal", w: "8.5in", h: "14in" },
]
const ZOOMS = [50, 67, 75, 90, 100, 125, 150, 200]
const GAP = 24
const PAD = "0.6in"

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect

/**
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight fixed
 */
export default function KunalCV(props: Props) {
    const { dataUrl = DATA_URL, style } = props
    const [cv, setCv] = useState<CV | null>(null)
    const [failed, setFailed] = useState(false)

    // CV content lives on GitHub (kunalflower/kunaldutt.co, data/cv.json).
    useEffect(() => {
        let alive = true
        setFailed(false)
        fetch(dataUrl, { cache: "no-cache" })
            .then(r => { if (!r.ok) throw new Error(String(r.status)); return r.json() })
            // "web": false marks lines that only go in the PDF.
            .then((d: CV) => { if (alive) setCv({ ...d, sections: (d.sections || []).filter((s: any) => s.web !== false).map((s: any) => ({ ...s, items: (s.items || []).filter((i: any) => i.web !== false) })) }) })
            .catch(() => { if (alive) setFailed(true) })
        return () => { alive = false }
    }, [dataUrl])

    const viewRef = useRef<HTMLDivElement>(null)
    const frameRef = useRef<HTMLDivElement>(null)
    const paperRef = useRef<HTMLDivElement>(null)
    const probeRef = useRef<HTMLDivElement>(null)
    const scaleRef = useRef(1)
    const metrics = useRef({ sheetW: 816, pageH: 1056, totalH: 1056 })

    const [size, setSize] = useState(0)
    const [zoom, setZoom] = useState("auto")
    const [pct, setPct] = useState(100)

    const sheet = SIZES[size]

    function paginate() {
        const paper = paperRef.current, probe = probeRef.current
        if (!paper || !probe) return
        paper.style.setProperty("--z", "1")
        paper.querySelectorAll<HTMLElement>(".kcv-push").forEach(el => {
            el.classList.remove("kcv-push")
            el.style.marginTop = ""
        })
        const pageH = probe.offsetHeight
        const pad = probe.offsetWidth
        const sheetW = paper.offsetWidth
        paper.style.setProperty("--page-px", pageH + "px")

        const top0 = paper.getBoundingClientRect().top
        let pageTop = 0, shift = 0
        const moves: [HTMLElement, number][] = []
        paper.querySelectorAll<HTMLElement>(".kcv-entry").forEach(el => {
            const bottom = el.getBoundingClientRect().bottom - top0 + shift
            if (bottom <= pageTop + pageH - pad) return
            const first = !el.previousElementSibling?.classList.contains("kcv-entry")
            const target = (first ? el.closest("section") : el) as HTMLElement
            const top = target.getBoundingClientRect().top - top0 + shift
            pageTop += pageH + GAP
            const skip = pageTop + pad - top
            const base = parseFloat(getComputedStyle(target).marginTop) || 0
            moves.push([target, base + skip])
            shift += skip
        })
        moves.forEach(([el, m]) => { el.classList.add("kcv-push"); el.style.marginTop = m + "px" })
        const totalH = pageTop + pageH
        paper.style.minHeight = totalH + "px"
        metrics.current = { sheetW, pageH, totalH }
    }

    function rezoom(value = zoom) {
        const view = viewRef.current, frame = frameRef.current, paper = paperRef.current
        if (!view || !frame || !paper) return
        const { sheetW, pageH, totalH } = metrics.current
        const p = parseFloat(getComputedStyle(view).paddingLeft) || 0
        const fitW = (view.clientWidth - p * 2) / sheetW
        const fitP = Math.min(fitW, (view.clientHeight - p * 2) / pageH)
        const next = value === "auto" ? Math.min(fitW, 1.5)
            : value === "width" ? fitW
            : value === "page" ? fitP
            : Number(value) / 100
        if (!(next > 0)) return
        const old = scaleRef.current
        const cx = (view.scrollLeft + view.clientWidth / 2 - frame.offsetLeft) / old
        const cy = (view.scrollTop + view.clientHeight / 2 - p) / old
        scaleRef.current = next
        frame.style.width = sheetW * next + "px"
        frame.style.height = totalH * next + "px"
        paper.style.setProperty("--z", String(next))
        view.scrollLeft = frame.offsetLeft + cx * next - view.clientWidth / 2
        view.scrollTop = view.scrollTop ? cy * next - view.clientHeight / 2 + p : 0
        setPct(Math.round(next * 100))
    }

    // Re-measure when content or paper size changes (after fonts load).
    useIsoLayoutEffect(() => {
        let alive = true
        const run = () => { if (!alive) return; paginate(); rezoom() }
        run()
        document.fonts?.ready.then(run)
        return () => { alive = false }
    }, [size, cv, failed])

    // Refit when the viewer is resized.
    useEffect(() => {
        const view = viewRef.current
        if (!view || typeof ResizeObserver === "undefined") return
        const ro = new ResizeObserver(() => rezoom())
        ro.observe(view)
        return () => ro.disconnect()
    }, [zoom])

    // Clean PDF filename when printing.
    useEffect(() => {
        const original = document.title
        const before = () => { document.title = "Kunal_Dutt_CV_" + new Date().toLocaleDateString("sv-SE") }
        const after = () => { document.title = original }
        window.addEventListener("beforeprint", before)
        window.addEventListener("afterprint", after)
        return () => {
            window.removeEventListener("beforeprint", before)
            window.removeEventListener("afterprint", after)
        }
    }, [])

    const pickZoom = (v: string) => { setZoom(v); rezoom(v) }
    const step = (dir: number) => {
        const z = dir > 0 ? ZOOMS.find(s => s > pct) : ZOOMS.filter(s => s < pct).slice(-1)[0]
        if (z) pickZoom(String(z))
    }

    const entry = (e: Entry, i: number): JSX.Element => (
        <div className="kcv-entry" key={i}>
            <div className="kcv-date">{e.date}</div>
            <div>
                {e.title && (
                    <div>
                        <span className="kcv-title">{e.title}</span>
                        {e.org && <span>, {e.org}</span>}
                    </div>
                )}
                {e.description && <p className="kcv-desc">{e.description}</p>}
            </div>
        </div>
    )
    return (
        <div className="kcv-root" style={{ ...style, width: "100%", height: "100%" }}>
            <style>{css(sheet.w, sheet.h)}</style>

            <div className="kcv-tools" role="group" aria-label="CV controls">
                <a className="kcv-name" href="/">Kunal <span>Dutt</span></a>
                <select aria-label="Paper size" value={size} onChange={e => setSize(Number(e.target.value))}>
                    {SIZES.map((s, i) => <option key={s.name} value={i}>{s.name}</option>)}
                </select>
                <div className="kcv-group">
                    <button type="button" aria-label="Zoom out" disabled={pct <= ZOOMS[0]} onClick={() => step(-1)}>−</button>
                    <select aria-label="Zoom" value={zoom} onChange={e => pickZoom(e.target.value)}>
                        <option value="auto">Auto</option>
                        <option value="width">Fit width</option>
                        <option value="page">Fit page</option>
                        {ZOOMS.map(z => <option key={z} value={z}>{z}%</option>)}
                    </select>
                    <button type="button" aria-label="Zoom in" disabled={pct >= ZOOMS[ZOOMS.length - 1]} onClick={() => step(1)}>+</button>
                </div>
                <a className="kcv-print" href={PDF_URL} download="Kunal Dutt CV.pdf" style={{ textDecoration: "none", display: "inline-flex", alignItems: "center" }}>Download PDF</a>
            </div>

            <div className="kcv-view" ref={viewRef} tabIndex={0} role="region" aria-label="Curriculum vitae">
                <div className="kcv-frame" ref={frameRef}>
                    <main className="kcv-paper" ref={paperRef}>
                        {cv ? <Content cv={cv} entry={entry} /> : (
                            <p className="kcv-note">{failed ? "The CV could not be loaded. Try refreshing." : "Loading CV…"}</p>
                        )}
                    </main>
                </div>
            </div>
            <div className="kcv-probe" ref={probeRef} />
        </div>
    )
}

function css(w: string, h: string) {
    return `
@page{size:${w} ${h};margin:${PAD}}
@font-face{font-family:"Jost CV";src:url("${FONT_URL}") format("woff2");font-weight:100 900;font-style:normal;font-display:swap}
.kcv-root{-webkit-text-size-adjust:100%;text-size-adjust:100%;--sheet-w:${w};--sheet-h:${h};--ink:#1B2B45;--ink:color(display-p3 .11 .169 .267);--soft:#4E5D78;--blue:#91C2EE;--blue-dark:#466F9D;
  display:flex;flex-direction:column;overflow:hidden;box-sizing:border-box;
  background:var(--token-9fdb3344-18e9-42cb-9795-df4d7b19463f,#F2F1ED);
  font-family:"Jost CV",Futura,"Century Gothic",sans-serif;font-feature-settings:"ss01";color:var(--ink);
  -webkit-font-smoothing:antialiased}
.kcv-root *{box-sizing:border-box;min-width:0}
.kcv-tools{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;padding:10px max(16px,3vw);background:var(--blue);color:var(--ink)}
.kcv-name{font-size:20px;font-weight:500;margin-right:auto;color:inherit;text-decoration:none;letter-spacing:-.01em}
.kcv-name span{font-weight:300}
.kcv-group{display:flex;gap:6px}
.kcv-tools button,.kcv-tools select,.kcv-tools a.kcv-print{font:inherit;font-size:15px;color:inherit;height:40px;min-width:40px;padding:0 14px;border:0;border-radius:999px;background:rgba(255,255,255,.55);cursor:pointer}
.kcv-tools select{appearance:none;-webkit-appearance:none;padding-right:30px;
  background-image:linear-gradient(45deg,transparent 50%,currentColor 50%),linear-gradient(135deg,currentColor 50%,transparent 50%);
  background-position:right 16px center,right 11px center;background-size:5px 5px;background-repeat:no-repeat}
.kcv-tools button:disabled{opacity:.4;cursor:default}
.kcv-tools :focus-visible,.kcv-view:focus-visible{outline:2px solid var(--ink);outline-offset:2px}
.kcv-tools .kcv-print{background:var(--ink);color:#fff}
.kcv-view{flex:1;overflow:auto;padding:24px}
.kcv-frame{width:816px;margin:0 auto}
.kcv-paper{width:var(--sheet-w);min-height:var(--sheet-h);padding:${PAD};transform:scale(var(--z,1));transform-origin:0 0;
  color:var(--ink);font-size:14px;line-height:1.45;
  background-image:linear-gradient(to bottom,#fff 0 var(--page-px,1056px),transparent var(--page-px,1056px) 100%);
  background-size:100% calc(var(--page-px,1056px) + ${GAP}px);background-repeat:repeat-y;
  filter:drop-shadow(2px 4px 12px rgba(0,0,0,.08))}
.kcv-probe{position:absolute;visibility:hidden;pointer-events:none;height:var(--sheet-h);width:${PAD}}
.kcv-paper header{display:grid;grid-template-columns:1fr auto;align-items:end;gap:4px 24px;padding-bottom:14px;border-bottom:2px solid var(--blue);margin-bottom:22px}
.kcv-paper h1{margin:0;font-size:46px;line-height:1.05;font-weight:500;letter-spacing:-.02em}
.kcv-paper h1 span{font-weight:300}
.kcv-role{text-align:right;font-size:16px;line-height:1.25;max-width:9em}
.kcv-contact{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:4px 18px;color:var(--soft);margin-top:6px}
.kcv-paper a{color:inherit;text-decoration-color:var(--blue);text-underline-offset:2px}
.kcv-contact a:first-child{color:var(--ink)}
.kcv-summary{text-wrap:balance;margin:0 0 20px;font-size:15px;line-height:1.5}
.kcv-paper section{margin-top:20px}
.kcv-paper h2{margin:0 0 8px;font-size:16px;font-weight:600;color:var(--blue-dark)}
.kcv-note{font-weight:400;color:var(--soft);font-size:13px}
.kcv-entry{display:grid;grid-template-columns:1.35in minmax(0,1fr);gap:0 14px}
.kcv-entry + .kcv-entry{margin-top:9px}
.kcv-date{color:var(--soft);font-size:13px;padding-top:1px}
.kcv-title{font-weight:500}
.kcv-desc{text-wrap:pretty;margin:2px 0 0;color:color-mix(in srgb,var(--ink) 82%,#000)}
@media (max-width:600px){.kcv-view{padding:12px}.kcv-name{flex-basis:100%}}
@media print{
  html,body{background:#fff !important}
  body *:has(.kcv-root){height:auto !important;min-height:0 !important;max-height:none !important;overflow:visible !important;position:static !important;transform:none !important;contain:none !important}
  body *:not(:has(.kcv-root)):not(.kcv-root):not(.kcv-root *){display:none !important}
  .kcv-root{display:block;overflow:visible;background:#fff}
  .kcv-tools,.kcv-probe{display:none}
  .kcv-view{overflow:visible;padding:0}
  .kcv-frame{width:auto !important;height:auto !important}
  .kcv-paper{transform:none;width:auto;min-height:0 !important;padding:0;background:none;filter:none}
  .kcv-push{break-before:page;margin-top:0 !important}
  .kcv-paper a{text-decoration:none}
}`
}

function Content({ cv, entry }: { cv: CV; entry: (e: Entry, i: number) => JSX.Element }) {
    const [first, ...rest] = String(cv.name || "").split(" ")
    const site = String(cv.website || "").replace(/^https?:\/\//, "")
    return (
        <>
            <header>
                <h1>{first} <span>{rest.join(" ")}</span></h1>
                <div className="kcv-role">{cv.role}</div>
                <div className="kcv-contact">
                    {site && <a href={"https://" + site}>{site}</a>}
                    {cv.email && <span>{cv.email}</span>}
                    {cv.location && <span>{cv.location}</span>}
                </div>
            </header>
            {cv.summary && <p className="kcv-summary">{cv.summary}</p>}
            {(cv.sections || []).map((s, i) => (
                <section key={i}>
                    <h2>{s.title}{s.note && <span className="kcv-note"> · {s.note}</span>}</h2>
                    {(s.items || []).map(entry)}
                </section>
            ))}
        </>
    )
}

KunalCV.defaultProps = { dataUrl: DATA_URL }

addPropertyControls(KunalCV, {
    dataUrl: { type: ControlType.String, title: "Data URL", defaultValue: DATA_URL },
})
