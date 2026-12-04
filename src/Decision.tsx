import { GitMerge, Info } from "lucide-react"
import type { KeyboardEvent, ReactNode } from "react"
import { Button } from "~/components/ui/button"
import { cn } from "~/lib/utils"
import { COMMENTS, PR, REVIEWER_ARGUMENT, type PlanQuestion, type Request } from "./data"
import { StatusGlyph } from "./parts"
import { useStore } from "./store"

function Dots({ n, label }: { n: number; label: string }) {
  return (
    <span className="inline-flex gap-1" role="img" aria-label={label}>
      {[0, 1, 2].map((i) => (
        <span key={i} className={cn("size-2 rounded-full", i < n ? "bg-fg-2" : "bg-line-strong")} />
      ))}
    </span>
  )
}

function Chart() {
  const rows = [
    { name: "Recharts", rec: true, code: 3, flex: 1, inProject: true },
    { name: "Visx", rec: false, code: 1, flex: 3, inProject: false },
  ]
  return (
    <table className="w-full border-collapse text-left">
      <thead>
        <tr className="border-b border-line text-xs text-fg-3">
          {["Biblioteca", "Pouco código", "Flexível", "No projeto"].map((h) => (
            <th key={h} scope="col" className="py-2 pr-4 font-medium">{h}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.name} className="border-b border-line">
            <th scope="row" className="py-3 pr-4 text-left font-medium">
              {r.name}
              {r.rec && <span className="ml-2 text-xs font-normal text-fg-3">Recomendada</span>}
            </th>
            <td className="py-3 pr-4"><Dots n={r.code} label={`${r.code} de 3`} /></td>
            <td className="py-3 pr-4"><Dots n={r.flex} label={`${r.flex} de 3`} /></td>
            <td className="py-3">{r.inProject ? <StatusGlyph state="done" label="sim" /> : <span className="text-fg-2">não</span>}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function Comment({ r }: { r: Request }) {
  const c = COMMENTS.find((x) => x.id === "c3")!
  const rec = r.options.find((o) => o.rec)!
  return (
    <div className="space-y-3">
      <blockquote className="m-0 border-l-2 border-line-strong pl-3">
        <p className="m-0 font-mono text-xs text-fg-3">{c.file} · {PR.reviewer}</p>
        <p className="m-0 mt-1">{c.text}</p>
      </blockquote>
      <p className="text-fg-2"><span className="font-medium text-fg">Recomendada</span> · {rec.reason}</p>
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


type Opt = { key: string; hint?: string; label: string; rec?: boolean; effect: string }

/** Shortcut keys of a card, next to the options they act on. */
const Hints = ({ opts, nav, rec }: { opts: Opt[]; nav?: boolean; rec?: Opt }) => (
  <p className="kbd-hint m-0 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-fg-3">
    {nav && <span className="inline-flex items-center gap-1.5"><kbd>J</kbd><kbd>K</kbd> trocar de pedido</span>}
    <span className="inline-flex items-center gap-1.5">{opts.map((o) => <kbd key={o.key}>{o.hint ?? o.key}</kbd>)} escolher</span>
    {rec && <span className="inline-flex items-center gap-1.5"><kbd>Enter</kbd> confirmar {rec.label}</span>}
  </p>
)

/**
 * Answer buttons with the consequence under each option and the shortcut keys beside them.
 * `keys` makes the group focusable so the same keys work in the chat card; the Caixa listens on the window instead.
 */
function Options({ opts, onPick, keys, current }: { opts: Opt[]; onPick: (key: string) => void; keys?: boolean; current?: string }) {
  const rec = opts.find((o) => o.rec)
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return
    const k = e.key.toLowerCase()
    const o = opts.find((x) => x.key === k)
    if (o) onPick(o.key)
    else if (e.key === "Enter" && e.target === e.currentTarget && rec) onPick(rec.key)
  }
  return (
    <div className="flex flex-col gap-2.5">
      <div
        className="flex flex-col gap-2.5 rounded-lg outline-offset-4"
        role="group"
        aria-label="Opções"
        tabIndex={keys ? 0 : undefined}
        onKeyDown={keys ? onKeyDown : undefined}
      >
        {opts.map((o) => (
          <div key={o.key} className="flex flex-col gap-1">
            <Button
              variant={o.rec ? "primary" : "outline"}
              className="h-9 justify-start gap-3 px-3"
              aria-keyshortcuts={o.hint ?? o.key}
              onClick={() => onPick(o.key)}
            >
              <kbd>{o.hint ?? o.key}</kbd>
              {o.label}
              {o.rec && <span className="ml-auto text-xs font-normal opacity-80">Recomendada</span>}
              {current === o.key && <span className="ml-auto text-xs font-normal opacity-80">Decisão atual</span>}
            </Button>
            <p className="pl-9 text-xs text-fg-2 [@media(hover:none)]:pl-3">{o.effect}</p>
          </div>
        ))}
      </div>
      <Hints opts={opts} rec={rec} nav={!keys} />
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
export function RequestCard({ r, inline, toInbox }: { r: Request; inline?: boolean; toInbox?: () => void }) {
  const { d } = useStore()
  const body = (
    <>
      {!inline && r.kind && <p className="-mb-3 text-xs font-medium text-fg-3">{r.kind[0].toUpperCase() + r.kind.slice(1)}</p>}
      {inline ? <h4 className="m-0 text-[15px] font-semibold">{r.title.replace(/`/g, "")}</h4> : <h2 id="req-title" className="text-xl font-semibold">{r.title.replace(/`/g, "")}</h2>}
      <p className="text-fg-2">
        <span className="font-medium text-fg">{inline ? r.from : "Por que chegou até você"}</span> · {r.context}
      </p>
      {r.merged && <Note icon={GitMerge}>{r.merged}</Note>}
      {r.note && <Note icon={Info}>{r.note}</Note>}
      {r.artifact === "chart" ? <Chart /> : r.artifact === "pkg" ? <Package /> : <Comment r={r} />}
      <Options opts={r.options} keys={inline} onPick={(opt) => d({ type: "answer", id: r.id, opt })} />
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
      <Options
        keys
        opts={reopened ? q.options.map((o) => ({ ...o, rec: false })) : q.options}
        current={reopened?.key}
        onPick={(key) => { d({ type: "plan", a: "pick", id: q.id, key }); d({ type: "plan", a: "answer", id: q.id }) }}
      />
    </Inline>
  )
}
