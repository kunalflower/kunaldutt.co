import { useEffect, useRef, type CSSProperties } from "react"
import { addPropertyControls, ControlType } from "framer"

// A project's 3D model for Framer pages. The models and the viewer live on GitHub (assets/model-stage.js, spatial/models/),
// so this only loads them and mounts one by name.
const SITE = "https://kunalflower.github.io/kunaldutt.co/"

interface Props { model: string; title: string; color: string; dark: string; wide: boolean; src: string; style?: CSSProperties }

/**
 * @framerSupportedLayoutWidth any
 * @framerSupportedLayoutHeight auto
 */
export default function KunalModel({ model = "bus-stop", title = "Please Look Inside", color = "#7F2F9A", dark = "#D7A9EA", wide = true, src = SITE, style }: Props) {
    const el = useRef<HTMLDivElement>(null)
    useEffect(() => {
        let gone = false
        // A fresh copy each minute: GitHub Pages lets browsers keep files 10 minutes, so edits showed up late.
        import(/* @vite-ignore */ src + "assets/model-stage.js?v=" + Math.floor(Date.now() / 60000))
            .then((m) => !gone && el.current && m.mountModel(el.current, model, title, { still: src + "work/covers/" + model + "-whole.webp", color, dark, wide }))
            .catch((e) => console.error(e))
        return () => { gone = true }
    }, [model, title, color, dark, wide, src])
    return <div ref={el} style={{ width: "100%", minHeight: 300, ...style }} />
}

addPropertyControls(KunalModel, {
    model: { type: ControlType.String, title: "Model", defaultValue: "bus-stop" },
    title: { type: ControlType.String, title: "Name", defaultValue: "Please Look Inside" },
    color: { type: ControlType.Color, title: "Color", defaultValue: "#7F2F9A" },
    dark: { type: ControlType.Color, title: "Dark mode", defaultValue: "#D7A9EA" },
    wide: { type: ControlType.Boolean, title: "Shape", enabledTitle: "Wide", disabledTitle: "Circle", defaultValue: true },
    src: { type: ControlType.String, title: "Site files", defaultValue: SITE },
})
