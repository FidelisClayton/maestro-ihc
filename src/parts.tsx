import { useState } from "react"
import { Check, Minus } from "lucide-react"
import { Tip } from "~/components/ui/tooltip"
import type { EventKind, Glyph, PartInfo } from "./data"
import { cn } from "~/lib/utils"

const LABEL: Record<Glyph, string> = { working: "trabalhando", stopped: "parado", waiting: "espera Pedro", done: "pronto" }

/** Status shape: circle = working, square = stopped, triangle = waits for Pedro. */
export function StatusGlyph({ state, size = 10, label }: { state: Glyph; size?: number; label?: string }) {
  const text = label ?? LABEL[state]
  if (state === "done") return <Check role="img" aria-label={text} width={size + 2} height={size + 2} strokeWidth={2.75} className="-mx-px shrink-0 text-fg-2" />
  return (
    <svg width={size} height={size} viewBox="0 0 10 10" role="img" aria-label={text} className="shrink-0">
      {state === "working" && <circle cx="5" cy="5" r="4.2" fill="var(--working)" />}
      {state === "stopped" && <rect x="1" y="1" width="8" height="8" rx="1.5" fill="var(--stopped)" />}
      {state === "waiting" && <path d="M5 0.8 9.4 9 0.6 9Z" fill="var(--amber)" stroke="var(--amber)" strokeWidth="0.8" strokeLinejoin="round" />}
    </svg>
  )
}

/** Hollow ring: planned or queued work that nobody has started. */
export const PendingGlyph = ({ label = "planejado" }: { label?: string }) => (
  <span role="img" aria-label={label} className="size-[10px] shrink-0 rounded-full ring-1 ring-fg-3 ring-inset" />
)

const PART_WORD: Record<Glyph, string> = { working: "em andamento", stopped: "na fila", waiting: "espera Pedro", done: "pronta" }
const PartLine = ({ p }: { p: PartInfo }) => (
  <span className="flex items-center gap-2 whitespace-nowrap">
    <StatusGlyph state={p.state} size={8} label="" />
    {p.name}<span className="text-fg-3">·</span>{p.agent}<span className="text-fg-3">·</span>{PART_WORD[p.state]}
  </span>
)

/** One rectangle per part. Hover names a part; the bar takes one tab stop (when `focusable`) and lists all parts on focus. */
export function Segments({ parts, small, focusable }: { parts: PartInfo[]; small?: boolean; focusable?: boolean }) {
  const [focus, setFocus] = useState(false)
  const done = parts.filter((p) => p.state === "done").length
  return (
    <span
      role="img"
      aria-label={`${done} de ${parts.length} partes prontas: ${parts.map((p) => `${p.name}, ${p.agent}, ${PART_WORD[p.state]}`).join("; ")}`}
      tabIndex={focusable ? 0 : undefined}
      onFocus={focusable ? () => setFocus(true) : undefined}
      onBlur={focusable ? () => setFocus(false) : undefined}
      className="relative inline-flex gap-[2px] rounded-[2px] outline-offset-4"
    >
      {parts.map((p) => (
        <Tip key={p.name} side="top" label={<PartLine p={p} />}>
          <span className="-my-2 flex cursor-default py-2">
            <span className={cn("block rounded-[2px]", small ? "h-[3px] w-2" : "h-1.5 w-5", p.state === "done" ? "bg-accent" : "bg-line-strong")} />
          </span>
        </Tip>
      ))}
      {focus && (
        <span aria-hidden className="absolute top-full left-0 z-50 mt-3 flex flex-col gap-1 rounded-md bg-popover px-2.5 py-1.5 text-xs text-fg shadow-[var(--shadow-tip)] ring-1 ring-line-strong">
          {parts.map((p) => <PartLine key={p.name} p={p} />)}
        </span>
      )}
    </span>
  )
}

export function Keys() {
  return (
    <span className="inline-flex gap-1" aria-hidden>
      <kbd>Ctrl</kbd>
      <kbd>⌫</kbd>
    </span>
  )
}

/** One mark per event type, shared by the resume timeline and "Desde que você saiu". */
export function EventMark({ kind, size = 12 }: { kind: EventKind; size?: number }) {
  if (kind === "done") return <Check aria-hidden width={size} height={size} strokeWidth={2.75} className="text-fg" />
  if (kind === "ok") return <Minus aria-hidden width={size} height={size} strokeWidth={2.5} className="text-fg-3" />
  return (
    <svg width={size} height={size} viewBox="0 0 10 10" aria-hidden>
      <path d="M5 0.8 9.4 9 0.6 9Z" fill="var(--amber)" stroke="var(--amber)" strokeWidth="0.8" strokeLinejoin="round" />
    </svg>
  )
}

/** Added and removed line counts with a proportional bar; `max` is the largest change in the list. */
export function DiffStat({ add, del, max }: { add: number; del: number; max: number }) {
  return (
    <>
      <span className="w-10 text-right text-working">+{add}</span>
      <span className="w-8 text-right text-del">−{del}</span>
      <span className="flex h-1.5 w-24 justify-end" aria-hidden>
        <span className="flex h-full gap-px" style={{ width: `${((add + del) / max) * 100}%` }}>
          <span className="rounded-[1px] bg-working/70" style={{ flexGrow: add }} />
          {del > 0 && <span className="rounded-[1px] bg-del/70" style={{ flexGrow: del }} />}
        </span>
      </span>
    </>
  )
}
