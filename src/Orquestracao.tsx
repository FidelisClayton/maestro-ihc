import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react"
import { ChevronDown, Maximize2, Minus, Plus, X } from "lucide-react"
import { cn } from "~/lib/utils"
import { EventMark, StatusGlyph } from "./parts"
import { hhmm } from "./data"
import { fmtMin, fmtMoney, fmtTokens, orqCols, orqEvents, orqNodes, type DNode, type OState } from "./orq"
import { useStore } from "./store"

const WORD: Record<OState, string> = { done: "feito", working: "trabalhando", waiting: "espera você", failed: "falhou", queued: "na fila" }
const PILL: Record<OState, string> = {
  done: "text-fg-2 ring-line-strong",
  working: "text-fg ring-line-strong",
  waiting: "bg-amber-wash text-amber-ink ring-amber/40",
  failed: "text-del ring-del/45",
  queued: "text-fg-3 ring-line",
}

/** Status shape for the five states; the word always travels with it. */
export function OMark({ state, size = 10 }: { state: OState; size?: number }) {
  if (state === "failed") return <X aria-hidden width={size + 2} height={size + 2} strokeWidth={2.75} className="-mx-px shrink-0 text-del" />
  if (state === "queued") return <span aria-hidden className="size-[10px] shrink-0 rounded-full ring-1 ring-fg-3 ring-inset" />
  return <StatusGlyph state={state} size={size} label="" />
}
export const OPill = ({ state }: { state: OState }) => (
  <span className={cn("inline-flex shrink-0 items-center gap-1 rounded-full px-1.5 py-px text-[11px] ring-1 ring-inset", PILL[state])}>
    <OMark state={state} size={8} />
    {WORD[state]}
  </span>
)

const W = 196, H = 72, GX = 14, GY = 12, IND = 16, LABEL = 20, ORQ_W = 264, BUS = 56

function Card({ n, x, y, w, focus, onWait }: { n: DNode; x: number; y: number; w: number; focus: boolean; onWait?: () => void }) {
  const body = (
    <>
      <span className="flex items-center gap-2">
        <span className="min-w-0 flex-1 truncate text-[12px] font-semibold" title={n.name}>{n.name}</span>
        <OPill state={n.state} />
      </span>
      <span className={cn("mt-0.5 block truncate text-[12px]", n.state === "queued" ? "text-fg-3" : "text-fg-2")}>{n.line}</span>
      <span className="mt-1.5 flex items-center gap-2 text-[11px] text-fg-3">
        <span className="truncate">{n.model}</span>
        <span className="ml-auto shrink-0 text-fg-2">{n.mins === null ? "–" : `$${n.cost.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} · ${fmtMin(n.mins)}`}</span>
      </span>
    </>
  )
  const cls = cn(
    "absolute block rounded-lg bg-surface px-2.5 py-2 text-left ring-1",
    n.state === "waiting" ? "bg-amber-wash ring-amber/50" : n.state === "failed" ? "ring-del/40" : "ring-line-strong",
    focus && "ring-2 ring-ring",
  )
  const style = { left: x, top: y, width: w, height: H }
  return onWait ? (
    <button type="button" data-node={n.id} onClick={onWait} aria-label={`${n.name}, ${n.line}, espera você. Abrir a decisão na Conversa`} style={style} className={cn(cls, "cursor-default outline-offset-2 active:scale-[0.99] motion-safe:transition-transform motion-safe:duration-150 [@media(hover:hover)_and_(pointer:fine)]:hover:ring-amber")}>{body}</button>
  ) : (
    <div data-node={n.id} role="group" aria-label={`${n.name}, ${n.line}, ${WORD[n.state]}`} style={style} className={cls}>{body}</div>
  )
}

type Box = { x: number; y: number; w: number }

function Graph({ task, nodes, onWait }: { task: string; nodes: DNode[]; onWait: (req: string) => void }) {
  const { s } = useStore()
  const cols = orqCols(task)
  const { box, paths, width, height, labels } = useMemo(() => {
    const box: Record<string, Box> = {}
    const width = cols.length * (W + GX) - GX
    const top = 72 + BUS + LABEL
    const bottoms: number[] = []
    const paths: { d: string; id: string }[] = []
    const labels = cols.map((c, i) => ({ c, x: i * (W + GX) }))
    box.orq = { x: (width - ORQ_W) / 2, y: 0, w: ORQ_W }
    cols.forEach((_, ci) => {
      let y = top
      let tops = 0
      nodes.filter((x) => x.col === ci).forEach((x) => {
        const depth = x.parent === "orq" ? 0 : 1
        const b = { x: ci * (W + GX) + depth * IND, y, w: W - depth * IND }
        box[x.id] = b
        const busY = 72 + BUS / 2
        if (depth === 0) {
          const cx = b.x + b.w / 2
          paths.push({ id: x.id, d: tops++ === 0 ? `M${width / 2} 72V${busY}H${cx}V${b.y}` : `M${cx} ${busY}H${b.x - 8}V${b.y + H / 2}H${b.x}` })
        } else {
          const p = box[x.parent!]
          paths.push({ id: x.id, d: `M${p.x + 10} ${p.y + H}V${b.y + H / 2}H${b.x}` })
        }
        y += H + GY
      })
      bottoms.push(y - GY)
    })
    return { box, paths, width, height: Math.max(...bottoms), labels }
  }, [cols, nodes])

  const ref = useRef<HTMLDivElement>(null)
  const [v, setV] = useState({ x: 0, y: 0, z: 1 })
  const [size, setSize] = useState({ w: 0, h: 0 })
  const fit = (cw = size.w, ch = size.h) => {
    const z = Math.min(1, Math.max(cw < 640 ? 0.3 : 0.55, Math.min((cw - 48) / width, (ch - 40) / height)))
    setV({ z, x: Math.max(24, (cw - width * z) / 2), y: 24 })
  }
  const inited = useRef(false)
  useLayoutEffect(() => {
    const el = ref.current!
    const ro = new ResizeObserver(() => {
      const r = el.getBoundingClientRect()
      setSize({ w: r.width, h: r.height })
      if (!inited.current && r.width > 0) {
        inited.current = true
        // Starts readable: fits the graph unless that would shrink the text below 78%.
        const z = Math.min(1, Math.max(r.width < 640 ? 0.3 : 0.78, Math.min((r.width - 48) / width, (r.height - 40) / height)))
        setV({ z, x: Math.max(24, (r.width - width * z) / 2), y: 24 })
      }
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [width, height])

  // Opened from an agent chip: center that card.
  useEffect(() => {
    const b = s.orqFocus && box[s.orqFocus]
    if (!b || !size.w) return
    setV((o) => ({ ...o, x: size.w / 2 - (b.x + b.w / 2) * o.z, y: size.h / 2 - (b.y + H / 2) * o.z }))
  }, [s.orqFocus, size.w > 0]) // eslint-disable-line react-hooks/exhaustive-deps

  const zoomAt = (f: number, cx: number, cy: number) => setV((o) => {
    const z = Math.min(1.5, Math.max(size.w < 640 ? 0.3 : 0.5, o.z * f))
    return { z, x: cx - ((cx - o.x) / o.z) * z, y: cy - ((cy - o.y) / o.z) * z }
  })
  const zoom = (f: number) => zoomAt(f, size.w / 2, size.h / 2)
  // Pointers on the canvas: one pans, two pinch-zoom around their midpoint.
  const ptrs = useRef(new Map<number, { x: number; y: number }>())
  const dist = () => { const [a, b] = [...ptrs.current.values()]; return Math.hypot(a.x - b.x, a.y - b.y) }

  useEffect(() => {
    const el = ref.current!
    const wheel = (e: WheelEvent) => {
      e.preventDefault()
      if (e.ctrlKey || e.metaKey) zoom(e.deltaY < 0 ? 1.1 : 1 / 1.1)
      else setV((o) => ({ ...o, x: o.x - e.deltaX, y: o.y - e.deltaY }))
    }
    el.addEventListener("wheel", wheel, { passive: false })
    return () => el.removeEventListener("wheel", wheel)
  })

  return (
    <div
      ref={ref}
      tabIndex={0}
      role="application"
      aria-label="Grafo dos agentes. Setas movem, mais e menos aproximam, zero ajusta à tela"
      className="relative min-h-0 flex-1 touch-none overflow-clip bg-[radial-gradient(var(--line)_1px,transparent_1px)] [background-size:22px_22px] outline-offset-[-2px] select-none"
      style={{ cursor: ptrs.current.size ? "grabbing" : "grab" }}
      onPointerDown={(e) => {
        if ((e.target as HTMLElement).closest("button")) return
        ptrs.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
        e.currentTarget.setPointerCapture(e.pointerId)
      }}
      onPointerMove={(e) => {
        const p = ptrs.current.get(e.pointerId)
        if (!p) return
        const before = ptrs.current.size === 2 ? dist() : 0
        ptrs.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
        if (ptrs.current.size === 2) {
          const r = e.currentTarget.getBoundingClientRect()
          const [a, b] = [...ptrs.current.values()]
          zoomAt(dist() / before, (a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top)
        } else {
          const dx = e.clientX - p.x, dy = e.clientY - p.y
          setV((o) => ({ ...o, x: o.x + dx, y: o.y + dy }))
        }
      }}
      onPointerUp={(e) => { ptrs.current.delete(e.pointerId) }}
      onPointerCancel={(e) => { ptrs.current.delete(e.pointerId) }}
      onKeyDown={(e) => {
        if (e.target !== e.currentTarget) return
        const k = e.key
        const step = 48
        if (k === "ArrowLeft") setV((o) => ({ ...o, x: o.x + step }))
        else if (k === "ArrowRight") setV((o) => ({ ...o, x: o.x - step }))
        else if (k === "ArrowUp") setV((o) => ({ ...o, y: o.y + step }))
        else if (k === "ArrowDown") setV((o) => ({ ...o, y: o.y - step }))
        else if (k === "+" || k === "=") zoom(1.15)
        else if (k === "-") zoom(1 / 1.15)
        else if (k === "0") fit()
        else return
        e.preventDefault()
      }}
    >
      <div className="absolute top-0 left-0 origin-top-left" style={{ width, height, transform: `translate(${v.x}px, ${v.y}px) scale(${v.z})` }}>
        <svg className="pointer-events-none absolute top-0 left-0 overflow-visible" width={width} height={height} aria-hidden>
          {paths.map((p) => {
            const st = nodes.find((x) => x.id === p.id)!.state
            return <path key={p.id} d={p.d} fill="none" strokeWidth={1.25} stroke={st === "waiting" ? "var(--amber)" : "var(--line-strong)"} />
          })}
        </svg>
        {labels.map((l) => (
          <span key={l.c} className="absolute text-[11px] font-medium text-fg-3" style={{ left: l.x, top: 72 + BUS }}>{l.c}</span>
        ))}
        {nodes.map((n) => {
          const b = box[n.id]
          return n.id === "orq"
            ? <Card key={n.id} n={n} x={b.x} y={b.y} w={b.w} focus={false} />
            : <Card key={n.id} n={n} x={b.x} y={b.y} w={b.w} focus={s.orqFocus === n.id} onWait={n.state === "waiting" ? () => onWait(n.req!) : undefined} />
        })}
      </div>
      <div role="group" aria-label="Zoom" className="absolute bottom-3 left-3 flex items-center gap-0.5 rounded-lg bg-popover p-0.5 ring-1 ring-line-strong">
        <button type="button" aria-label="Ajustar à tela" title="Ajustar à tela (0)" onClick={() => fit()} className={ctl}><Maximize2 className="size-3.5" /></button>
        <button type="button" aria-label="Diminuir zoom" title="Diminuir (−)" onClick={() => zoom(1 / 1.15)} className={ctl}><Minus className="size-3.5" /></button>
        <span className="w-10 text-center text-xs text-fg-2" aria-live="polite">{Math.round(v.z * 100)}%</span>
        <button type="button" aria-label="Aumentar zoom" title="Aumentar (+)" onClick={() => zoom(1.15)} className={ctl}><Plus className="size-3.5" /></button>
      </div>
    </div>
  )
}
const ctl = "grid size-7 pointer-coarse:size-11 cursor-default place-items-center rounded-md text-fg-2 outline-offset-2 active:scale-[0.95] motion-safe:transition-transform motion-safe:duration-150 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-hover [@media(hover:hover)_and_(pointer:fine)]:hover:text-fg"

const TABS = [["linha", "Linha do tempo"], ["custo", "Tokens e custo"], ["eventos", "Eventos"]] as const
type Tab = (typeof TABS)[number][0]

function Trace({ task, nodes, now }: { task: string; nodes: DNode[]; now: number }) {
  const [tab, setTab] = useState<Tab>("linha")
  const [open, setOpen] = useState(() => !window.matchMedia("(max-width: 831.98px)").matches)
  const agents = nodes.filter((x) => x.id !== "orq" && !x.fail)
  const done = agents.filter((x) => x.state === "done").length
  const tokens = nodes.reduce((a, x) => a + x.tokens, 0)
  const cost = nodes.reduce((a, x) => a + x.cost, 0)
  const elapsed = nodes[0].mins
  const events = orqEvents(task, now)
  const tot = (k: string, v: string) => <span className="shrink-0 whitespace-nowrap"><span className="text-fg-3">{k}</span> <span className="font-medium">{v}</span></span>
  return (
    <section aria-label="Rastro da tarefa" className="flex shrink-0 flex-col border-t border-line-strong">
      <div className="flex h-10 items-center gap-1 px-3 max-shell:h-auto max-shell:flex-wrap max-shell:py-1">
        <div role="tablist" aria-label="Rastro" className="flex gap-0.5 max-shell:order-1 max-shell:flex-1 max-shell:overflow-x-auto">
          {TABS.map(([id, label]) => (
            <button
              key={id}
              role="tab"
              aria-selected={tab === id}
              onClick={() => { setTab(id); setOpen(true) }}
              className={cn("h-7 cursor-default rounded-md px-2.5 whitespace-nowrap text-[12px] font-medium outline-offset-2", tab === id ? "bg-selected text-fg" : "text-fg-3 [@media(hover:hover)_and_(pointer:fine)]:hover:text-fg")}
            >
              {label}
            </button>
          ))}
        </div>
        <p className="m-0 ml-auto flex items-center gap-4 text-[12px] max-shell:order-3 max-shell:ml-0 max-shell:basis-full max-shell:overflow-x-auto max-shell:pb-1">
          {tot("agentes feitos", `${done}/${agents.length}`)}
          {tot("tempo", elapsed === null ? "–" : fmtMin(elapsed))}
          {tot("tokens", fmtTokens(tokens))}
          {tot("custo", fmtMoney(cost))}
        </p>
        <button type="button" aria-label={open ? "Recolher o rastro" : "Abrir o rastro"} aria-expanded={open} onClick={() => setOpen(!open)} className={ctl}>
          <ChevronDown className={cn("size-4", !open && "rotate-180")} />
        </button>
      </div>
      {open && (
        <div role="tabpanel" className="h-[188px] overflow-y-auto border-t border-line">
          {tab === "linha" ? <Gantt nodes={nodes} now={now} /> : tab === "custo" ? <Costs nodes={nodes} cost={cost} tokens={tokens} /> : (
            <ul className="m-0 list-none divide-y divide-line p-0">
              {events.length === 0 && <li className="px-4 py-2.5 text-fg-3">Nada aconteceu ainda.</li>}
              {events.map((e) => (
                <li key={e.t + e.text} className="flex items-center gap-3 px-4 py-2">
                  <span className="w-12 shrink-0 text-fg-3">{hhmm(e.t)}</span>
                  <span className="grid w-3 shrink-0 place-items-center">
                    {e.kind === "fail" ? <X aria-label="falhou" role="img" width={12} height={12} strokeWidth={2.75} className="text-del" /> : <EventMark kind={e.kind === "decision" || e.kind === "review" ? "decision" : e.kind === "done" ? "done" : "ok"} />}
                  </span>
                  <span>{e.text}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  )
}

const BAR: Record<OState, string> = { done: "bg-fg-3", working: "bg-working", waiting: "bg-amber", failed: "bg-del", queued: "" }

function Gantt({ nodes, now }: { nodes: DNode[]; now: number }) {
  const t0 = Math.min(nodes[0].start, now)
  const tail = Math.max(8, (now - t0) * 0.08)
  const R = Math.max(now, t0 + 30) + tail - t0
  const step = [15, 30, 60, 120].find((s) => R / s <= 8) ?? 120
  const ticks: number[] = []
  for (let t = Math.ceil(t0 / step) * step; t <= t0 + R * 0.94; t += step) ticks.push(t)
  const pct = (t: number) => `${((t - t0) / R) * 100}%`
  const grid = "grid grid-cols-[236px_minmax(0,1fr)_88px] items-center"
  return (
    <div className="relative min-w-[560px]">
      <div className={cn(grid, "sticky top-0 z-10 h-7 border-b border-line bg-surface text-[11px] text-fg-3")}>
        <span className="px-4">Agente</span>
        <span className="relative h-full">
          {ticks.map((t) => <span key={t} className="absolute top-1/2 -translate-y-1/2 pl-1" style={{ left: pct(t) }}>{hhmm(t)}</span>)}
        </span>
        <span className="pr-4 text-right">Duração</span>
      </div>
      <ul className="m-0 list-none p-0">
        {nodes.map((n) => (
          <li key={n.id} className={cn(grid, "h-[26px]")}>
            <span className={cn("flex items-center gap-2 pr-2", n.id === "orq" ? "pl-4" : n.parent === "orq" ? "pl-7" : "pl-10")}>
              <OMark state={n.state} size={8} />
              <span className={cn("truncate", n.state === "queued" && "text-fg-3")}>{n.name}{n.agent && n.line ? <span className="text-fg-3"> · {n.line}</span> : null}</span>
            </span>
            <span className="relative h-full">
              {ticks.map((t) => <span key={t} aria-hidden className="absolute inset-y-0 w-px bg-line" style={{ left: pct(t) }} />)}
              {n.state === "queued" ? (
                <span className="absolute top-1/2 left-2 -translate-y-1/2 text-[11px] text-fg-3">na fila</span>
              ) : n.segs.map((sg, i) => (
                <span
                  key={i}
                  className={cn("absolute top-1/2 h-2 -translate-y-1/2 rounded-[2px]", sg.k === "wait" ? "bg-amber" : BAR[n.state === "waiting" ? "working" : n.state])}
                  style={{ left: pct(sg.from), width: `calc(${pct(sg.to)} - ${pct(sg.from)})`, minWidth: 3 }}
                />
              ))}
            </span>
            <span className="pr-4 text-right whitespace-nowrap text-fg-2">{n.mins === null ? "–" : fmtMin(n.mins)}</span>
          </li>
        ))}
      </ul>
      {now >= t0 && (
        <span aria-hidden className="pointer-events-none absolute top-0 bottom-0 w-px bg-accent" style={{ left: `calc(236px + (100% - 324px) * ${(now - t0) / R})` }}>
          <span className="absolute top-1 left-1 rounded bg-surface px-1 text-[11px] text-accent-ink">agora</span>
        </span>
      )}
    </div>
  )
}

function Costs({ nodes, cost, tokens }: { nodes: DNode[]; cost: number; tokens: number }) {
  const max = Math.max(...nodes.map((n) => n.cost), 0.01)
  return (
    <table className="w-full min-w-[560px] border-collapse text-left">
      <thead className="sticky top-0 bg-surface text-[11px] text-fg-3">
        <tr className="border-b border-line">
          <th scope="col" className="h-7 px-4 font-normal">Agente</th>
          <th scope="col" className="font-normal">Modelo</th>
          <th scope="col" className="text-right font-normal">Tokens</th>
          <th scope="col" className="w-28 pl-4 font-normal">Custo</th>
          <th scope="col" className="w-20 pr-4 text-right font-normal"><span className="sr-only">Valor</span></th>
        </tr>
      </thead>
      <tbody className="divide-y divide-line">
        {nodes.map((n) => (
          <tr key={n.id} className="h-[26px]">
            <th scope="row" className={cn("font-normal", n.id === "orq" ? "pl-4" : n.parent === "orq" ? "pl-7" : "pl-10", n.state === "queued" && "text-fg-3")}>{n.name}</th>
            <td className="text-fg-2">{n.model}</td>
            <td className="text-right text-fg-2">{n.state === "queued" ? "–" : fmtTokens(n.tokens)}</td>
            <td className="pl-4"><span aria-hidden className="block h-1.5 rounded-[2px] bg-fg-3" style={{ width: `${(n.cost / max) * 100}%` }} /></td>
            <td className="pr-4 text-right">{n.state === "queued" ? "–" : fmtMoney(n.cost)}</td>
          </tr>
        ))}
        <tr className="h-8 font-semibold">
          <th scope="row" className="pl-4 text-left">Total</th>
          <td />
          <td className="text-right">{fmtTokens(tokens)}</td>
          <td />
          <td className="pr-4 text-right">{fmtMoney(cost)}</td>
        </tr>
      </tbody>
    </table>
  )
}

export function Orquestracao({ task }: { task: { id: string } }) {
  const { d, scene, pending } = useStore()
  const nodes = orqNodes(task.id, scene.now, pending.map((r) => r.id))
  const toRequest = (id: string) => {
    d({ type: "pick", tab: "conversa" })
    // The conversation tab mounts on the next render.
    window.setTimeout(() => document.getElementById(`req-${id}`)?.scrollIntoView({ block: "center" }), 50)
  }
  return (
    <div className="flex h-full min-h-0 flex-1 flex-col">
      <Graph key={task.id} task={task.id} nodes={nodes} onWait={toRequest} />
      <Trace task={task.id} nodes={nodes} now={scene.now} />
    </div>
  )
}
