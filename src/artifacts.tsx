import { lazy, Suspense, useId, useState, type ReactNode } from "react"
import { Check, Copy } from "lucide-react"
import { highlight } from "sugar-high"
import { Tip } from "~/components/ui/tooltip"
import { cn } from "~/lib/utils"
import type { Panel, Part } from "./thread"

/** Section frame shared by every message artifact. */
export const Block = ({ title, aside, children }: { title?: string; aside?: string; children: ReactNode }) => (
  <section aria-label={title} className="mt-3 border-t border-line pt-2">
    {title && (
      <div className="flex items-baseline justify-between gap-3">
        <h4 className="m-0 text-xs font-medium text-fg-3">{title}</h4>
        {aside && <span className="text-xs text-fg-3">{aside}</span>}
      </div>
    )}
    {children}
  </section>
)

// ---- Code ----

const TINT = { "+": "bg-[color-mix(in_oklch,var(--working)_13%,transparent)]", "-": "bg-[color-mix(in_oklch,var(--del)_13%,transparent)]" } as const

/** Highlighted lines with line numbers; lines starting with "+" or "-" are tinted and get a second gutter for the old number. */
export function CodeLines({ lines, from }: { lines: string[]; from: number }) {
  const diff = lines.some((l) => l[0] === "+" || l[0] === "-")
  let a = from, b = from
  return (
    <div className="overflow-x-auto py-1 font-mono text-xs leading-5">
      {lines.map((l, i) => {
        const k = l[0] as " " | "+" | "-"
        const old = k === "+" ? "" : a++
        const now = k === "-" ? "" : b++
        return (
          <div key={i} className={cn("flex min-w-max", k !== " " && TINT[k])}>
            {diff && <span aria-hidden className="w-9 shrink-0 pr-2 text-right text-fg-3 select-none">{old}</span>}
            <span aria-hidden className="w-9 shrink-0 pr-2 text-right text-fg-3 select-none">{now}</span>
            {diff && <span aria-hidden className={cn("w-4 shrink-0 select-none", k === "+" && "text-working", k === "-" && "text-del")}>{k === " " ? "" : k}</span>}
            <span
              className="whitespace-pre pr-4"
              // highlight() escapes the code; the lines are static mock data.
              dangerouslySetInnerHTML={{ __html: highlight(l.slice(1) || " ", { lang: "typescript" }) }}
            />
          </div>
        )
      })}
    </div>
  )
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    } catch {
      // Clipboard blocked: the button stays as it was.
    }
  }
  return (
    <Tip label={copied ? "Copiado" : "Copiar código"} side="top">
      <button
        type="button"
        onClick={copy}
        aria-label={copied ? "Código copiado" : "Copiar código"}
        className="grid size-6 cursor-default place-items-center rounded text-fg-3 outline-offset-2 active:scale-[0.94] motion-safe:transition-transform motion-safe:duration-150 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-hover [@media(hover:hover)_and_(pointer:fine)]:hover:text-fg"
      >
        {copied ? <Check className="size-3.5 text-accent-ink" aria-hidden /> : <Copy className="size-3.5" aria-hidden />}
      </button>
    </Tip>
  )
}

export function CodeBlock({ part }: { part: Extract<Part, { k: "code" }> }) {
  const add = part.lines.filter((l) => l[0] === "+").length
  const del = part.lines.filter((l) => l[0] === "-").length
  const code = part.lines.filter((l) => l[0] !== "-").map((l) => l.slice(1)).join("\n")
  return (
    <Block>
      <figure className="m-0 overflow-hidden rounded-lg bg-window ring-1 ring-line">
        <figcaption className="flex items-center gap-3 border-b border-line py-1.5 pr-1.5 pl-3">
          <span className="min-w-0 flex-1 truncate font-mono text-xs">{part.file}</span>
          {(add > 0 || del > 0) && (
            <span className="text-xs">
              <span className="text-working">+{add}</span> <span className="text-del">−{del}</span>
            </span>
          )}
          <CopyButton text={code} />
        </figcaption>
        <CodeLines lines={part.lines} from={part.from} />
      </figure>
      {part.note && <p className="m-0 mt-1.5 text-xs text-fg-3">{part.note}</p>}
    </Block>
  )
}

// ---- Chart (Recharts loads on demand) ----

const ChartView = lazy(() => import("./ChartView"))

export function ChartBlock({ part }: { part: Extract<Part, { k: "chart" }> }) {
  const id = useId()
  return (
    <Block title={part.title}>
      <div role="img" aria-labelledby={id} className="mt-2">
        <span id={id} className="sr-only">
          {part.title}. {part.data.map((d) => `${d.name}: ${d.value} ${part.unit}`).join("; ")}
        </span>
        <Suspense fallback={<div className="h-[210px]" aria-hidden />}>
          <ChartView part={part} />
        </Suspense>
      </div>
      {part.note && <p className="m-0 mt-1 text-xs text-fg-3">{part.note}</p>}
    </Block>
  )
}

// ---- Before and after ----

function PanelView({ p, after }: { p: Panel; after?: boolean }) {
  return (
    <div className={cn("min-w-0 rounded-lg p-3 ring-1", after ? "bg-accent-wash ring-accent/40" : "ring-line-strong")}>
      <p className={cn("m-0 text-xs font-semibold", after ? "text-accent-ink" : "text-fg-2")}>{p.label}</p>
      <p className="m-0 mb-2 text-xs text-fg-3">{p.caption}</p>
      <div className="overflow-hidden rounded-md bg-surface text-[11px] ring-1 ring-line">
        {p.head && (
          <div className="flex border-b border-line bg-hover px-2 py-1 font-medium text-fg-3">
            {p.head.map((h) => <span key={h} className="flex-1">{h}</span>)}
          </div>
        )}
        {p.rows?.map((r, i) => (
          <div key={i} className={cn("flex border-b border-line px-2 py-1 last:border-b-0", p.changed?.includes(i) ? "font-medium text-fg" : "text-fg-2")}>
            {r.map((c, j) => <span key={j} className="flex-1">{c}</span>)}
          </div>
        ))}
        {p.rows?.length === 0 && <div aria-hidden className="h-14" />}
        {p.empty && <p className="m-0 grid h-14 place-items-center px-3 text-center text-fg-2">{p.empty}</p>}
      </div>
    </div>
  )
}

export function BeforeAfter({ part }: { part: Extract<Part, { k: "beforeafter" }> }) {
  return (
    <Block title={part.title}>
      <div className="mt-2 grid grid-cols-1 gap-3 @min-[560px]:grid-cols-2 sm:grid-cols-2">
        <PanelView p={part.before} />
        <PanelView p={part.after} after />
      </div>
    </Block>
  )
}

// ---- Diagrams: hand-built SVG, colored by tokens so both themes follow ----

const SVG_TEXT = { fontSize: 12, fontFamily: "var(--font-sans)", fontVariantNumeric: "tabular-nums" } as const
const halo = { stroke: "var(--surface)", strokeWidth: 4, paintOrder: "stroke" } as const

function Arrow({ id }: { id: string }) {
  return (
    <marker id={id} viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M1 1.5 8.5 5 1 8.5" fill="none" stroke="var(--fg-3)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </marker>
  )
}

export function Sequence({ part }: { part: Extract<Part, { k: "sequence" }> }) {
  const id = useId()
  const col = 170, top = 14, boxH = 28, gap = 40
  const w = part.actors.length * col
  const h = top + boxH + 16 + part.msgs.length * gap + 8
  const x = (i: number) => col / 2 + i * col
  return (
    <Block title={part.title}>
      <svg role="img" aria-label={`${part.title}: ${part.msgs.map(([f, t, s]) => `${part.actors[f]} para ${part.actors[t]}, ${s}`).join("; ")}`} viewBox={`0 0 ${w} ${h}`} className="mt-2 h-auto w-full" style={{ maxWidth: w * 1.15, ...SVG_TEXT }}>
        <defs><Arrow id={id} /></defs>
        {part.actors.map((a, i) => (
          <g key={a}>
            <line x1={x(i)} x2={x(i)} y1={top + boxH} y2={h - 4} stroke="var(--line-strong)" strokeDasharray="3 4" />
            <rect x={x(i) - 62} y={top} width={124} height={boxH} rx={6} fill="var(--hover)" stroke="var(--line-strong)" />
            <text x={x(i)} y={top + boxH / 2 + 4} textAnchor="middle" fill="var(--fg)" fontWeight={500}>{a}</text>
          </g>
        ))}
        {part.msgs.map(([f, t, text, reply], i) => {
          const y = top + boxH + 16 + gap * i + gap / 2
          const dir = t > f ? 1 : -1
          return (
            <g key={text}>
              <line x1={x(f) + 3 * dir} x2={x(t) - 3 * dir} y1={y} y2={y} stroke="var(--fg-3)" strokeWidth={1.4} strokeDasharray={reply ? "4 3" : undefined} markerEnd={`url(#${id})`} />
              <text x={(x(f) + x(t)) / 2} y={y - 7} textAnchor="middle" fill="var(--fg-2)" {...halo}>{text}</text>
            </g>
          )
        })}
      </svg>
    </Block>
  )
}

export function Graph({ part }: { part: Extract<Part, { k: "graph" }> }) {
  const id = useId()
  const right = part.dir === "right"
  const nh = 32, lgap = right ? 36 : 52, igap = 16
  const size = (l: string) => Math.max(84, l.length * 7 + 26)
  // Main axis: one layer after another. Cross axis: boxes of a layer centered on the widest layer.
  const span = (layer: string[]) => layer.reduce((s, l) => s + (right ? nh : size(l)), 0) + (layer.length - 1) * igap
  const cross = Math.max(...part.layers.map(span))
  const pos: Record<string, { x: number; y: number; w: number }> = {}
  let main = 4
  for (const layer of part.layers) {
    let c = (cross - span(layer)) / 2 + 4
    const lw = right ? Math.max(...layer.map(size)) : nh
    for (const l of layer) {
      const w = size(l)
      pos[l] = right ? { x: main, y: c, w: lw } : { x: c, y: main, w }
      c += (right ? nh : w) + igap
    }
    main += lw + lgap
  }
  const W = right ? main - lgap + 4 : cross + 8
  const H = right ? cross + 8 : main - lgap + 4
  const done = new Set(part.done ?? [])
  return (
    <Block title={part.title}>
      <svg role="img" aria-label={`${part.title}: ${part.edges.map(([a, b]) => `${a} leva a ${b}`).join("; ")}`} viewBox={`0 0 ${W} ${H}`} className="mt-2 h-auto w-full" style={{ maxWidth: W * 1.15, ...SVG_TEXT }}>
        <defs><Arrow id={id} /></defs>
        {part.edges.map(([a, b]) => {
          const p = pos[a], q = pos[b]
          const d = right
            ? `M${p.x + p.w} ${p.y + nh / 2} C${p.x + p.w + lgap / 2} ${p.y + nh / 2} ${q.x - lgap / 2} ${q.y + nh / 2} ${q.x} ${q.y + nh / 2}`
            : `M${p.x + p.w / 2} ${p.y + nh} C${p.x + p.w / 2} ${p.y + nh + lgap / 2} ${q.x + q.w / 2} ${q.y - lgap / 2} ${q.x + q.w / 2} ${q.y}`
          return <path key={a + b} d={d} fill="none" stroke="var(--fg-3)" strokeWidth={1.4} markerEnd={`url(#${id})`} />
        })}
        {Object.entries(pos).map(([l, p]) => {
          const now = part.now === l
          return (
            <g key={l}>
              <rect x={p.x} y={p.y} width={p.w} height={nh} rx={7} fill={now ? "var(--accent-wash)" : "var(--surface)"} stroke={now ? "var(--accent)" : "var(--line-strong)"} strokeWidth={now ? 1.5 : 1} />
              <text x={p.x + p.w / 2} y={p.y + nh / 2 + 4} textAnchor="middle" fill={now ? "var(--accent-ink)" : done.has(l) ? "var(--fg-2)" : "var(--fg)"} fontWeight={now ? 600 : 500}>{l}{done.has(l) ? " ✓" : ""}</text>
            </g>
          )
        })}
      </svg>
    </Block>
  )
}
