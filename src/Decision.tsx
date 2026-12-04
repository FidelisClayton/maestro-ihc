import { GitMerge, Info } from "lucide-react"
import { useState, type KeyboardEvent, type ReactNode } from "react"
import { Button } from "~/components/ui/button"
import { cn } from "~/lib/utils"
import { COMMENTS, PR, REVIEWER_ARGUMENT, type Ctx, type PlanQuestion, type Request } from "./data"
import { StatusGlyph } from "./parts"
import { useStore } from "./store"

/** How each library draws a bar chart out of the box, so Pedro sees the visual difference before choosing. */
function Thumb({ kind }: { kind: "recharts" | "visx" }) {
  const v = [18, 30, 24, 38, 32, 44]
  const w = 128, h = 60, x0 = 18, step = 17
  return (
    <svg viewBox={`0 0 ${w} ${h}`} role="img" aria-label={kind === "recharts" ? "Barras com grade pontilhada, eixos e legenda" : "Área limpa sem grade, só o traço"} className="h-[60px] w-[128px] shrink-0 rounded-md ring-1 ring-line">
      {kind === "recharts" ? (
        <>
          {[14, 28, 42].map((y) => <line key={y} x1={x0} x2={w - 6} y1={y} y2={y} stroke="var(--line-strong)" strokeDasharray="2 2" />)}
          <line x1={x0} x2={x0} y1="8" y2="50" stroke="var(--fg-3)" />
          <line x1={x0} x2={w - 6} y1="50" y2="50" stroke="var(--fg-3)" />
          {v.map((n, i) => <rect key={i} x={x0 + 4 + i * step} y={50 - n} width="10" height={n} fill="var(--c1)" />)}
          <rect x="52" y="53" width="6" height="4" fill="var(--c1)" />
          <rect x="60" y="54" width="22" height="2" rx="1" fill="var(--fg-3)" />
        </>
      ) : (
        <>
          <path d={`M10 50 ${v.map((n, i) => `L${10 + i * 21} ${50 - n}`).join(" ")} L115 50 Z`} fill="var(--c2)" opacity=".28" />
          <path d={`M10 ${50 - v[0]} ${v.map((n, i) => `L${10 + i * 21} ${50 - n}`).join(" ")}`} fill="none" stroke="var(--c2)" strokeWidth="2" />
          <line x1="10" x2="118" y1="50" y2="50" stroke="var(--fg-3)" />
        </>
      )}
    </svg>
  )
}

/** The facts that make a card decidable on its own: what is being built, who waits, how reversible, what relates. */
export function Context({ ctx, rec }: { ctx: Ctx; rec?: string }) {
  const { d } = useStore()
  const rows: [string, ReactNode][] = [
    ["Construindo", ctx.building],
    ["Esperando", ctx.waiting],
    ["Reversível?", ctx.undo],
    ["Relacionadas", (
      <>
        {ctx.related.join(" · ")}{" "}
        <button type="button" onClick={() => d({ type: "view", view: "registro" })} className="rounded text-accent-ink underline decoration-line-strong underline-offset-4">Ver no Registro</button>
      </>
    )],
    ["Motivo", <>{rec && <span className="font-medium">{rec}. </span>}{ctx.why}</>],
  ]
  return (
    <dl className="m-0 divide-y divide-line border-y border-line text-[13px]">
      {rows.map(([k, v]) => (
        <div key={k} className="flex gap-3 py-2">
          <dt className="w-[5.75rem] shrink-0 text-fg-3">{k}</dt>
          <dd className="m-0 min-w-0 flex-1">{v}</dd>
        </div>
      ))}
    </dl>
  )
}

function Comment({ r }: { r: Request }) {
  const c = COMMENTS.find((x) => x.id === "c3")!
  return (
    <div className="space-y-3">
      <blockquote className="m-0 border-l-2 border-line-strong pl-3">
        <p className="m-0 font-mono text-xs text-fg-3">{c.file} · {PR.reviewer}</p>
        <p className="m-0 mt-1">{c.text}</p>
      </blockquote>
    </div>
  )
}

function Package() {
  const facts = [["Versão", "4.1.0"], ["Licença", "MIT"], ["Tamanho", "~20 kB usado"], ["Já é dependência indireta", "sim"]]
  return (
    <dl className="divide-y divide-line border-y border-line">
      {facts.map(([k, v]) => (
        <div key={k} className="flex items-center justify-between gap-4 py-2.5">
          <dt className="text-fg-2">{k}</dt>
          <dd className="m-0 font-medium">{v}</dd>
        </div>
      ))}
    </dl>
  )
}

const Note = ({ icon: Icon, children }: { icon: typeof Info; children: string }) => (
  <p className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-fg-2 ring-1 ring-line-strong">
    <Icon className="size-4 shrink-0" aria-hidden />
    {children}
  </p>
)


type Opt = { key: string; hint?: string; label: string; rec?: boolean; effect: string; facts?: [string, string][]; preview?: "recharts" | "visx" }

/** Shortcut keys of a card, next to the options they act on. Enter only works once an option is picked. */
const Hints = ({ opts, nav, picked }: { opts: Opt[]; nav?: boolean; picked?: Opt }) => (
  <p className="kbd-hint m-0 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-fg-3">
    {nav && <span className="inline-flex items-center gap-1.5"><kbd>J</kbd><kbd>K</kbd> trocar de pedido</span>}
    <span className="inline-flex items-center gap-1.5">{opts.map((o) => <kbd key={o.key}>{o.hint ?? o.key}</kbd>)} escolher</span>
    {picked && <span className="inline-flex items-center gap-1.5"><kbd>Enter</kbd> confirmar</span>}
  </p>
)

/**
 * Options as equal cards: nothing is selected until Pedro picks; the recommended one only carries a badge.
 * Each card lists what the choice changes. `keys` makes the group focusable so the same keys work in the chat card; the Caixa listens on the window instead.
 */
export function Options({ opts, picked, onPick, onConfirm, keys, current, confirmLabel = "Confirmar", nav }: { opts: Opt[]; picked?: string; onPick: (key: string) => void; onConfirm: () => void; keys?: boolean; current?: string; confirmLabel?: string; nav?: boolean }) {
  const sel = opts.find((o) => o.key === picked)
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return
    const o = opts.find((x) => x.key === e.key.toLowerCase())
    if (o) onPick(o.key)
    else if (e.key === "Enter" && e.target === e.currentTarget && sel) onConfirm()
  }
  return (
    <div className="flex flex-col gap-3">
      <div
        className="flex flex-col gap-2.5 rounded-lg outline-offset-4"
        role="group"
        aria-label="Opções"
        tabIndex={keys ? 0 : undefined}
        onKeyDown={keys ? onKeyDown : undefined}
      >
        {opts.map((o) => (
          <div key={o.key} onClick={() => onPick(o.key)} className={cn("flex flex-col gap-2 rounded-lg p-2 ring-1", o.key === picked ? "bg-accent-wash ring-accent/50" : "ring-line")}>
            <Button
              variant={o.key === picked ? "primary" : "outline"}
              aria-pressed={o.key === picked}
              className="h-9 justify-start gap-3 px-3"
              aria-keyshortcuts={o.hint ?? o.key}
              onClick={(e) => { e.stopPropagation(); onPick(o.key) }}
            >
              <kbd>{o.hint ?? o.key}</kbd>
              <span className="min-w-0 truncate">{o.label}</span>
              {o.rec && <span className="ml-auto shrink-0 rounded px-1.5 py-px text-xs font-normal ring-1 ring-current/40">Recomendada</span>}
              {current === o.key && <span className="ml-auto text-xs font-normal opacity-80">Decisão atual</span>}
            </Button>
            <div className="flex items-start gap-3 px-1 max-shell:flex-col">
              {o.preview && <Thumb kind={o.preview} />}
              <div className="min-w-0 flex-1 space-y-2">
                <p className="m-0 text-[13px]">{o.effect}</p>
                {o.facts && (
                  <dl className="m-0 space-y-0.5 text-xs">
                    {o.facts.map(([k, v]) => (
                      <div key={k} className="flex gap-2"><dt className="w-[6.5rem] shrink-0 text-fg-3">{k}</dt><dd className="m-0 min-w-0 flex-1 text-fg-2">{v}</dd></div>
                    ))}
                  </dl>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <Button variant="primary" className="h-8 gap-2 px-3" disabled={!sel} onClick={onConfirm}>
          {sel ? `${confirmLabel} ${sel.label}` : "Escolha uma opção"}
          {sel && <kbd>Enter</kbd>}
        </Button>
        <Hints opts={opts} picked={sel} nav={nav} />
      </div>
    </div>
  )
}

/** Inline in the chat: the card waits for Pedro, with a way to the Caixa. */
const Inline = ({ children, caixa, id }: { children: ReactNode; caixa?: () => void; id?: string }) => {
  const { pending } = useStore()
  return (
    <section id={id} className="mt-3 flex flex-col gap-3.5 rounded-xl px-4 py-3.5 ring-1 ring-amber/40" aria-label="Decisão que espera você">
      <p className="flex items-center gap-2 text-xs font-medium text-amber-ink"><StatusGlyph state="waiting" size={9} label="" />Espera você</p>
      {children}
      {caixa && <button type="button" onClick={caixa} className="self-start rounded text-xs text-fg-2 underline decoration-line-strong underline-offset-4 [@media(hover:hover)_and_(pointer:fine)]:hover:text-accent-ink">Ver na Caixa ({pending.length})</button>}
    </section>
  )
}

/** A decision already made: one collapsed line with the choice and the reason. */
export function Answered({ verb = "decidiu", choice, title, reason, time }: { verb?: string; choice: string; title: string; reason: string; time: string }) {
  return (
    <section className="mt-3 flex items-start gap-2.5 border-t border-line pt-2.5" aria-label="Decisão respondida">
      <span className="mt-[5px]"><StatusGlyph state="done" label="respondida" /></span>
      <p className="m-0 min-w-0 flex-1">
        <span>Você {verb} <span className="font-semibold">{choice}</span> <span className="text-fg-3">·</span> {time}</span>
        <span className="mt-0.5 block text-xs text-fg-3">{title} · {reason}</span>
      </p>
    </section>
  )
}

/** A request from an agent. Page layout in the Caixa; `inline` in the task conversation. */
export function RequestCard({ r, inline, toInbox, ctl }: { r: Request; inline?: boolean; toInbox?: () => void; ctl?: { picked?: string; onPick: (key: string) => void } }) {
  const { d } = useStore()
  const [own, setOwn] = useState<string>()
  const picked = ctl ? ctl.picked : own
  const rec = r.options.find((o) => o.rec)!
  const body = (
    <>
      {!inline && r.kind && <p className="-mb-3 text-xs font-medium text-fg-3">{r.kind[0].toUpperCase() + r.kind.slice(1)}</p>}
      {inline ? <h4 className="m-0 text-[15px] font-semibold">{r.title.replace(/`/g, "")}</h4> : <h2 id="req-title" className="text-xl font-semibold">{r.title.replace(/`/g, "")}</h2>}
      <p className="text-fg-2">
        <span className="font-medium text-fg">{inline ? r.from : "Por que chegou até você"}</span> · {r.context}
      </p>
      {r.merged && <Note icon={GitMerge}>{r.merged}</Note>}
      {r.note && <Note icon={Info}>{r.note}</Note>}
      <Context ctx={r.ctx} rec={rec.label} />
      {r.artifact === "pkg" ? <Package /> : r.artifact === "comment" ? <Comment r={r} /> : null}
      <Options opts={r.options} picked={picked} keys={inline} nav={!inline} onPick={ctl ? ctl.onPick : setOwn} onConfirm={() => picked && d({ type: "answer", id: r.id, opt: picked })} />
    </>
  )
  if (inline) return <Inline id={`req-${r.id}`} caixa={toInbox}>{body}</Inline>
  return (
    <article aria-labelledby="req-title" className="mx-auto flex min-h-full w-full max-w-[640px] flex-col gap-5 px-4 py-5 shell:px-8 shell:py-8">
      {body}
    </article>
  )
}

/** A planning question in the chat; `reopened` carries the current decision and the reviewer's argument. */
export function PlanCard({ q, reopened }: { q: PlanQuestion; reopened?: { label: string; key: string } }) {
  const { d } = useStore()
  const [picked, setPicked] = useState<string>()
  return (
    <Inline>
      <h4 className="m-0 text-[15px] font-semibold"><span className="mr-1.5 font-mono text-xs font-normal text-fg-3">{q.id}</span>{q.title}</h4>
      {reopened ? (
        <div className="space-y-1 rounded-lg bg-amber-wash px-3 py-2 text-xs">
          <p><span className="font-medium">Decisão atual:</span> {reopened.label} <span className="text-fg-3">·</span> Pedro, {q.time}</p>
          <p className="text-amber-ink">{REVIEWER_ARGUMENT}</p>
        </div>
      ) : (
        <p className="text-fg-2">{q.talk}</p>
      )}
      <Context ctx={q.ctx} rec={reopened ? undefined : q.options.find((o) => o.rec)?.label} />
      <Options
        keys
        opts={reopened ? q.options.map((o) => ({ ...o, rec: false })) : q.options}
        picked={picked}
        current={reopened?.key}
        confirmLabel={reopened ? "Confirmar decisão:" : "Confirmar"}
        onPick={setPicked}
        onConfirm={() => { if (!picked) return; d({ type: "plan", a: "pick", id: q.id, key: picked }); d({ type: "plan", a: "answer", id: q.id }) }}
      />
    </Inline>
  )
}
