import { useEffect, useRef, useState } from "react"
import { REGIONS, type TourView } from "./steps"
import { finishers, reduced } from "./ui"
import "./tour.css"

const Q = "./index.html?demo=1&"
const URLS: Record<TourView, string> = {
  painel: Q + "scene=s1055",
  plan: Q + "scene=s0920&view=planejamento",
  caixa: Q + "scene=s1055&view=caixa",
  conv: Q + "scene=s1000&task=bug&tab=conversa",
  chat: Q + "scene=s1055&task=rel&tab=conversa",
  orq: Q + "scene=s1055&task=rel&tab=orquestracao",
  rev: Q + "scene=s1645&task=rel&tab=revisao",
  revc: Q + "scene=s1645&task=rel&tab=revisao",
  ret: "./index.html?scene=s1055", // without demo=1 the resume card is open
}
const VIEWS = Object.keys(URLS) as TourView[]

/** Views that start scrolled to a part of the page: text of the element to bring to the middle of the screen. */
const SCROLL: Partial<Record<TourView, string>> = { revc: "Revisão dos colegas" }

// Camera travel matches the .cam transition in tour.css; a hop between two zooms first pulls back to the whole screen.
const MOVE_MS = 800
const FADE_MS = 500
const SWITCH_AT = 480

/** After the iframe's app has rendered, bring the part of the page this view is about to the middle of the screen. */
function settle(view: TourView, f: HTMLIFrameElement) {
  // The app inside may take focus (the resume dialog does): hand every key to the deck so → and ← keep working.
  f.contentWindow?.addEventListener(
    "keydown",
    (e) => {
      e.preventDefault()
      e.stopImmediatePropagation()
      window.dispatchEvent(new KeyboardEvent("keydown", { key: e.key, code: e.code, shiftKey: e.shiftKey }))
    },
    true,
  )
  const text = SCROLL[view]
  if (!text) return
  setTimeout(() => {
    const doc = f.contentDocument
    const li = doc && [...doc.querySelectorAll("li")].find((e) => e.textContent?.startsWith(text))
    li?.scrollIntoView({ block: "center" })
  }, 900)
}

/**
 * Renders the real app at 1440x900 and moves a camera over it. `size` is the viewport it is shown in.
 * A press while a move runs completes it: the camera lands, the page is swapped, the spotlight shows.
 */
export function AppTour({ region, size, on }: { region: string | null; size: [number, number]; on: boolean }) {
  const target = region ?? "full"
  const [cam, setCam] = useState(target)
  const [view, setView] = useState<TourView>(REGIONS[target].view)
  const [spot, setSpot] = useState({ key: target, on: !REGIONS[target].full })
  const [snap, setSnap] = useState(false)
  const was = useRef({ on: false, cam: target, view: REGIONS[target].view })

  useEffect(() => {
    if (!on) {
      was.current.on = false
      return
    }
    const T = REGIONS[target]
    const timers: number[] = []
    const later = (f: () => void, ms: number) => void timers.push(window.setTimeout(f, ms))
    const w = was.current
    const settleAll = () => {
      setSnap(true)
      setCam(target)
      setView(T.view)
      setSpot({ key: target, on: !T.full })
      w.cam = target
      w.view = T.view
      requestAnimationFrame(() => requestAnimationFrame(() => setSnap(false)))
    }
    if (!w.on || reduced()) {
      w.on = true
      settleAll()
      return
    }
    setSpot((v) => ({ ...v, on: false }))
    const zoomed = !REGIONS[w.cam].full
    const swap = T.view !== w.view
    let done = 0
    if (!T.full && !swap && !zoomed) {
      setCam(target) // from the whole screen straight into the zoom
      done = MOVE_MS
    } else if (T.full) {
      setCam(target)
      if (swap) later(() => setView(T.view), zoomed ? SWITCH_AT : 0)
      done = MOVE_MS
    } else {
      // zoom to zoom, or a zoom on another page: pull back, swap the page if needed, then zoom in
      setCam("full")
      if (swap) later(() => setView(T.view), zoomed ? SWITCH_AT : 0)
      const wait = zoomed ? MOVE_MS : swap ? FADE_MS : 0
      later(() => setCam(target), wait)
      done = wait + MOVE_MS
    }
    w.cam = target
    w.view = T.view
    if (!T.full) later(() => setSpot({ key: target, on: true }), done)
    const finish = () => {
      timers.forEach(clearTimeout)
      timers.length = 0
      finishers.delete(finish)
      settleAll()
    }
    finishers.add(finish)
    later(() => finishers.delete(finish), done + 50)
    return () => {
      timers.forEach(clearTimeout)
      finishers.delete(finish)
    }
  }, [target, on])

  const fit = (k: string) => {
    const q = REGIONS[k]
    const p = q.full ? 0 : 12
    return [q.rect[0] - p, q.rect[1] - p, q.rect[2] + p * 2, q.rect[3] + p * 2] as const
  }
  const [x, y, w, h] = fit(cam)
  const s = Math.min(size[0] / w, size[1] / h, 2.4)
  // Keep the app covering the viewport: a zoom near an edge shifts off-centre instead of showing the empty window.
  const lock = (c: number, vp: number, full: number) => (s * full <= vp ? (vp - s * full) / 2 : Math.min(0, Math.max(vp - s * full, c)))
  const tx = lock(size[0] / 2 - s * (x + w / 2), size[0], 1440)
  const ty = lock(size[1] / 2 - s * (y + h / 2), size[1], 900)
  const [sx, sy, sw, sh] = fit(spot.key)
  return (
    <div className="tour" data-on={on}>
      <div className="cam" data-snap={snap} style={{ transform: `translate(${tx}px, ${ty}px) scale(${s})` }}>
        {VIEWS.map((k) => (
          <iframe key={k} src={URLS[k]} title={`Protótipo Maestro · ${k}`} tabIndex={-1} data-on={view === k} onLoad={(e) => settle(k, e.currentTarget)} />
        ))}
        <div className="spot" data-on={spot.on} style={{ insetInlineStart: sx + 4, insetBlockStart: sy + 4, inlineSize: Math.max(0, sw - 8), blockSize: Math.max(0, sh - 8) }} />
      </div>
    </div>
  )
}
