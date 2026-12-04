import { useEffect, useRef, useState } from "react"
import { REGIONS } from "./steps"

const URLS = {
  base: "./index.html?scene=s1055&demo=1",
  caixa: "./index.html?scene=s1055&demo=1&view=caixa",
  plan: "./index.html?scene=s0920&demo=1&view=planejamento",
}

// Matches the .cam transition in deck.css: the camera pulls back to the whole screen before zooming into the next region.
const PULL_BACK_MS = 800

const reduced = () => {
  try {
    return matchMedia("(prefers-reduced-motion: reduce)").matches
  } catch {
    return false
  }
}

/** Renders the real app at 1440x900 and moves a camera over it. `size` is the viewport it is shown in. */
export function AppTour({ region, size, on }: { region: string | null; size: [number, number]; on: boolean }) {
  const target = region ?? "full"
  const [cam, setCam] = useState(target)
  const [view, setView] = useState(REGIONS[target].view)
  const last = useRef(target)

  useEffect(() => {
    const from = last.current
    last.current = target
    const hop = from !== target && from !== "full" && target !== "full" && !reduced()
    if (!hop) {
      setCam(target)
      setView(REGIONS[target].view)
      return
    }
    setCam("full")
    const t = setTimeout(() => {
      setView(REGIONS[target].view)
      setCam(target)
    }, PULL_BACK_MS)
    return () => clearTimeout(t)
  }, [target])

  const r = REGIONS[cam]
  const pad = cam !== "full" ? 12 : 0
  const [x, y, w, h] = [r.rect[0] - pad, r.rect[1] - pad, r.rect[2] + pad * 2, r.rect[3] + pad * 2]
  const s = Math.min(size[0] / w, size[1] / h, 2.4)
  const tx = size[0] / 2 - s * (x + w / 2)
  const ty = size[1] / 2 - s * (y + h / 2)
  return (
    <div className="tour" data-on={on}>
      <div className="cam" style={{ transform: `translate(${tx}px, ${ty}px) scale(${s})` }}>
        {(Object.keys(URLS) as (keyof typeof URLS)[]).map((k) => (
          <iframe key={k} src={URLS[k]} title={`Protótipo Maestro · ${k}`} tabIndex={-1} data-on={view === k} />
        ))}
        <div
          className="spot"
          data-on={pad > 0 && cam === target}
          style={{ insetInlineStart: x + 4, insetBlockStart: y + 4, inlineSize: w - 8, blockSize: h - 8 }}
        />
      </div>
    </div>
  )
}
