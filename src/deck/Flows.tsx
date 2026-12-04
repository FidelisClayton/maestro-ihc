import { useMemo } from "react"
import "./flows.css"
import { FLOWS, type Ev } from "./flows/data"
import { Maestro } from "./flows/Maestro"
import { hlPy, script, shown } from "./py"
import { useClock } from "./ui"

const CPS = 170 // agent prose, characters per second
const LINE = { code: 14, log: 16, md: 22 } // ms per streamed line
const GAP = 250

type Row = { ev: Ev; entry: number; start: number; end: number; typed?: ReturnType<typeof script> }

/** Lays the events of one press on a timeline: each starts when the previous ended. */
function timeline(evs: Ev[], entry: number, row: Row[], at = 0) {
  for (const ev of evs) {
    let end = at
    let typed: Row["typed"]
    if (ev.t === "u") {
      typed = script(ev.text, at, 45)
      end = typed.end
    } else if (ev.t === "a") end = at + (ev.text.length / CPS) * 1000
    else if (ev.t === "wait") end = at + ev.ms
    else if (ev.t !== "note") end = at + ev.src.split("\n").length * LINE[ev.t]
    row.push({ ev, entry, start: at, end, typed })
    at = end + (ev.t === "wait" ? 0 : GAP)
  }
  return at
}

const lines = (src: string, from: number, end: number, t: number) => {
  const all = src.split("\n")
  return t >= end ? all : all.slice(0, Math.ceil(((t - from) / (end - from)) * all.length))
}

const md = (l: string, i: number) => {
  if (l.startsWith("### ")) return <h5 key={i}>{l.slice(4)}</h5>
  if (l.startsWith("## ")) return <h4 key={i}>{l.slice(3)}</h4>
  if (l.startsWith("# ")) return <h3 key={i}>{l.slice(2)}</h3>
  if (l.startsWith("- ")) return <li key={i}>{l.slice(2)}</li>
  if (/^\d\. /.test(l)) return <li key={i} className="n">{l}</li>
  return <p key={i}>{l || " "}</p>
}

const logClass = (l: string) => (/FALHOU|ERRO/.test(l) ? "bad" : /PASSOU|passaram|sucesso/.test(l) ? "ok" : /^(=|-){3}|^##\[/.test(l) ? "rule" : "")

export function FlowLeft({ flow, k: press }: { flow: number; k: number }) {
  const entries = (FLOWS[flow] ?? FLOWS[0]).entries
  const k = Math.min(press, entries.length - 1) // the layer outlives the flow while it fades out
  const cur = entries[k]
  const { rows, end } = useMemo(() => {
    const rows: Row[] = []
    let end = 0
    entries.slice(0, k + 1).forEach((e, i) => {
      if (e.side === "l") {
        const at = timeline(e.ev, i, [], 0)
        if (i === k) end = at
        timeline(e.ev, i, rows, 0)
      }
    })
    return { rows, end }
  }, [flow, k])
  const t = useClock(flow * 100 + k, cur.side === "l" ? end : 0)
  return (
    <div className="fl-thread" key={flow}>
      {rows.map(({ ev, entry, start, end: e, typed }, i) => {
        const now = entry === k ? t : Infinity
        if (now < start) return null
        if (ev.t === "wait") return null
        if (ev.t === "note") return <div className="fl-stale" key={i}>{ev.text}</div>
        if (ev.t === "u") return <div className="fl-u" key={i}>{shown(typed!, now)}{now < e && <span className="caret" aria-hidden />}</div>
        if (ev.t === "a") {
          const n = now >= e ? ev.text.length : Math.floor(((now - start) / 1000) * CPS)
          const dim = ev.dim !== undefined && k >= ev.dim
          return (
            <div className="fl-a" data-dim={dim} key={i}>
              <small>{ev.who}{dim && ev.tag && <em>{ev.tag}</em>}</small>
              {ev.text.slice(0, n).split("\n\n").map((p, j, a) => (
                <p key={j}>{p}{n < ev.text.length && j === a.length - 1 && <span className="caret" aria-hidden />}</p>
              ))}
            </div>
          )
        }
        const shownLines = lines(ev.src, start, e, now)
        if (ev.t === "code")
          return (
            <figure className="fl-code" key={i}>
              <figcaption>{ev.file}</figcaption>
              <pre>{shownLines.map((l, j) => <div key={j} dangerouslySetInnerHTML={{ __html: hlPy(l) || " " }} />)}</pre>
            </figure>
          )
        if (ev.t === "log")
          return (
            <pre className="fl-log" key={i}>{shownLines.map((l, j) => <div key={j} className={logClass(l)}>{l || " "}</div>)}</pre>
          )
        return <div className="fl-md" key={i}>{shownLines.map(md)}</div>
      })}
    </div>
  )
}

export const FlowRight = Maestro
