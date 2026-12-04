import { createContext, useContext, useEffect, useState, type ReactNode } from "react"

/** True when a key press moved forward, so new text streams; false on reload or going back. */
export const FreshCtx = createContext(true)

/** Streams still running. A key press completes them before the deck advances. */
export const finishers = new Set<() => void>()

export function useTyped(text: string, cps = 45, delay = 0) {
  const fresh = useContext(FreshCtx)
  const [n, setN] = useState(fresh ? 0 : text.length)
  useEffect(() => {
    if (!fresh) return
    let raf = 0
    let stop = false
    const t0 = performance.now() + delay
    const end = () => {
      stop = true
      cancelAnimationFrame(raf)
      finishers.delete(done)
    }
    const done = () => {
      end()
      setN(text.length)
    }
    finishers.add(done)
    const tick = (t: number) => {
      if (stop) return
      const c = Math.min(text.length, Math.max(0, Math.floor(((t - t0) / 1000) * cps)))
      setN(c)
      if (c >= text.length) end()
      else raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return end
  }, [text, cps, delay, fresh])
  return n
}

export function Stream({ text, cps = 45, delay = 0 }: { text: string; cps?: number; delay?: number }) {
  const n = useTyped(text, cps, delay)
  return (
    <>
      {text.slice(0, n)}
      {n < text.length && <span className="caret" aria-hidden />}
    </>
  )
}

/** Counts up from 0 to max, one per `ms`. Instant when the step was not reached by a key press. */
export function useCount(max: number, ms: number, delay = 0) {
  const fresh = useContext(FreshCtx)
  const [n, setN] = useState(fresh ? 0 : max)
  useEffect(() => {
    if (!fresh) return
    let id = 0
    const t = setTimeout(() => {
      id = window.setInterval(() => setN((v) => (v >= max ? v : v + 1)), ms)
    }, delay)
    return () => {
      clearTimeout(t)
      clearInterval(id)
    }
  }, [max, ms, delay, fresh])
  return n
}

/** Keeps children mounted while they fade out. */
export function Layer({ on, children, className = "" }: { on: boolean; children: ReactNode; className?: string }) {
  const [mounted, setMounted] = useState(on)
  useEffect(() => {
    if (on) {
      setMounted(true)
      return
    }
    const t = setTimeout(() => setMounted(false), 600)
    return () => clearTimeout(t)
  }, [on])
  if (!mounted && !on) return null
  return (
    <div className={`layer ${className}`} data-on={on}>
      {children}
    </div>
  )
}

const WORD = { working: "trabalhando", stopped: "parado", waiting: "espera Pedro", done: "pronto" }
export type G = keyof typeof WORD

/** Same vocabulary as the app: circle working, square stopped, triangle waits for Pedro, check done. */
export function Glyph({ s, size = 10 }: { s: G; size?: number }) {
  if (s === "done")
    return (
      <svg width={size + 2} height={size + 2} viewBox="0 0 12 12" role="img" aria-label={WORD.done} className="glyph">
        <path d="M2 6.5 5 9.5 10.5 2.8" fill="none" stroke="var(--fg-2)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    )
  return (
    <svg width={size} height={size} viewBox="0 0 10 10" role="img" aria-label={WORD[s]} className="glyph">
      {s === "working" && <circle cx="5" cy="5" r="4.2" fill="var(--working)" />}
      {s === "stopped" && <rect x="1" y="1" width="8" height="8" rx="1.5" fill="var(--stopped)" />}
      {s === "waiting" && <path d="M5 0.8 9.4 9 0.6 9Z" fill="var(--amber)" stroke="var(--amber)" strokeWidth="0.8" strokeLinejoin="round" />}
    </svg>
  )
}

export const Kbd = ({ children }: { children: ReactNode }) => <kbd>{children}</kbd>
