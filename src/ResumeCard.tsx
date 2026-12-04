import { useRef, useState, type KeyboardEvent } from "react"
import { Bookmark } from "lucide-react"
import { Button } from "~/components/ui/button"
import { Dialog, DialogContent, DialogTitle } from "~/components/ui/dialog"
import { hhmm, partsOf, type Scene, type TimelineEvent, type TimelineKind } from "./data"
import { EventMark, Segments, StatusGlyph } from "./parts"
import { effectivePlan } from "./planModel"
import { recordsFor, useStore } from "./store"

type Filter = "all" | "bug" | "rel"
const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "Todas" },
  { id: "bug", label: "Bug de login" },
  { id: "rel", label: "Tela de relatórios" },
]
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`

/** Timeline marks follow the status vocabulary; neutral shapes are for what no longer waits on Pedro. */
function Mark({ kind, open }: { kind: TimelineKind; open: boolean }) {
  switch (kind) {
    case "start": return <StatusGlyph state="working" size={9} label="começou" />
    case "done": return <EventMark kind="done" />
    case "review": return <EventMark kind="review" />
    case "decision":
      return open ? <EventMark kind="decision" /> : <Diamond label="decisão respondida" />
    case "decided": return <Diamond label="decisão de Pedro" />
    case "left":
      return (
        <svg width="10" height="10" viewBox="0 0 10 10" role="img" aria-label="saída">
          <circle cx="5" cy="5" r="3.6" fill="none" stroke="var(--fg-3)" strokeWidth="1.4" />
        </svg>
      )
    case "back":
      return (
        <svg width="10" height="10" viewBox="0 0 10 10" role="img" aria-label="Pedro presente">
          <circle cx="5" cy="5" r="3.4" fill="var(--fg-2)" />
        </svg>
      )
  }
}
const Diamond = ({ label }: { label: string }) => (
  <svg width="10" height="10" viewBox="0 0 10 10" role="img" aria-label={label}>
    <path d="M5 0.6 9.4 5 5 9.4 0.6 5Z" fill="var(--fg-2)" />
  </svg>
)

function snapshotOf(ev: TimelineEvent, scene: Scene) {
  if (ev.snap) return ev.snap
  const agents = scene.tasks.flatMap((t) => t.agents)
  const done = (id: string) => scene.tasks.find((t) => t.id === id)!.done
  return {
    bug: done("bug"), rel: done("rel"),
    working: agents.filter((a) => a.state === "working").length,
    waiting: agents.filter((a) => a.state === "waiting").length,
  }
}

function Heading({ id, children }: { id: string; children: string }) {
  return <h3 id={id} className="mb-2 text-sm font-semibold">{children}</h3>
}

function Card() {
  const { s, d, scene, pending } = useStore()
  const [filter, setFilter] = useState<Filter>("all")
  const [sel, setSel] = useState<number | null>(null)
  const list = useRef<HTMLUListElement>(null)

  const { resume } = scene
  const task = scene.tasks.find((t) => t.id === resume.taskId)!
  const lastGap = scene.gaps.at(-1)
  const open = pending.length > 0
  const retomar = () => d({ type: "task", id: resume.taskId, file: true })

  // Counts of what happened during the last absence; the leave and return marks are not events of work.
  const during = lastGap ? scene.timeline.filter((e) => e.t > lastGap[0] && e.t < lastGap[1] && e.task) : []
  const n = (k: TimelineKind) => during.filter((e) => e.kind === k).length
  const decisions = n("decision")

  const events = scene.timeline.filter((e) => filter === "all" || e.task === null || e.task === filter)
  const current = events.find((e) => e.t === sel) ?? events.at(-1)!
  const snap = snapshotOf(current, scene)
  const rows = recordsFor(s.answers, effectivePlan(s.plan, scene.id)).filter((r) => filter === "all" || r.taskId === filter)

  const move = (e: KeyboardEvent) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]
    if (!step) return
    e.preventDefault()
    const at = events.indexOf(current) + step
    const next = events[Math.min(events.length - 1, Math.max(0, at))]
    list.current?.querySelector<HTMLElement>(`[data-t="${next.t}"]`)?.focus()
  }
  const enter = (e: KeyboardEvent) => {
    const el = e.target as HTMLElement
    if (e.key === "Enter" && (el.tagName !== "BUTTON" || el.dataset.t)) {
      e.preventDefault()
      retomar()
    }
  }

  // Rows inside an absence share one soft band.
  const bandOf = (t: number) => scene.gaps.findIndex(([a, b]) => t >= a && t <= b)
  const runs: { band: number; items: TimelineEvent[] }[] = []
  for (const ev of events) {
    const band = bandOf(ev.t)
    const last = runs.at(-1)
    if (last && last.band === band && band >= 0) last.items.push(ev)
    else runs.push({ band, items: [ev] })
  }

  const row = (ev: TimelineEvent) => {
    const active = ev === current
    const decisionText = ev.kind === "decision" ? (open ? " (guardado)" : " (respondido)") : ""
    return (
      <li key={ev.t}>
        <button
          data-t={ev.t}
          tabIndex={active ? 0 : -1}
          aria-current={active}
          onFocus={() => setSel(ev.t)}
          onClick={() => setSel(ev.t)}
          className={`flex w-full cursor-default items-start gap-3 rounded-lg px-2 py-1.5 text-left outline-offset-0 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-hover ${active ? "bg-accent-wash" : ""}`}
        >
          <span className="w-10 shrink-0 text-fg-3">{hhmm(ev.t)}</span>
          <span className="mt-[3px] grid w-3 shrink-0 place-items-center"><Mark kind={ev.kind} open={open} /></span>
          <span className="min-w-0 flex-1">
            <span className={ev.task ? "" : "text-fg-2"}>{ev.text}{decisionText}</span>
            {ev.task && <span className="text-fg-3"> · {ev.task === "rel" ? "Tela de relatórios" : "Bug de login"}</span>}
          </span>
        </button>
      </li>
    )
  }

  return (
    <div onKeyDown={enter} className="flex min-h-0 flex-1 flex-col">
      <div className="min-h-0 flex-1 space-y-6 overflow-y-auto px-5 py-5">
        <section
          aria-labelledby="rc-aqui"
          className={`flex items-start gap-3 rounded-xl px-4 py-3 ring-1 ${resume.away ? "bg-amber-wash ring-amber/35" : "ring-line-strong"}`}
        >
          <span className="mt-0.5">
            {resume.away ? <Bookmark className="size-4 fill-amber text-amber" aria-hidden /> : <StatusGlyph state="working" />}
          </span>
          <div className="min-w-0 flex-1">
            <DialogTitle id="rc-aqui" className={`text-sm font-semibold ${resume.away ? "text-amber-ink" : ""}`}>
              {resume.away ? "Você parou aqui" : "Você está aqui"}
            </DialogTitle>
            <p className="mt-0.5">
              <span className="font-medium">{task.title}</span>
              <span className="text-fg-3"> · </span>
              <code className="font-[inherit] text-fg-2">{resume.file}</code>
              <span className="text-fg-3"> · </span>
              <span className="text-fg-2">{resume.what}</span>
            </p>
          </div>
          <span className="shrink-0 text-fg-2">{lastGap && resume.away ? hhmm(lastGap[0]) : "agora"}</span>
        </section>

        {lastGap && (
          <section aria-labelledby="rc-desde">
            <Heading id="rc-desde">{`Desde que você saiu · ${lastGap[1] - lastGap[0]} min`}</Heading>
            <ul className="flex flex-wrap gap-x-5 gap-y-1.5 text-fg-2">
              {n("done") > 0 && <li className="flex items-center gap-2"><EventMark kind="done" />{plural(n("done"), "parte concluída", "partes concluídas")}</li>}
              {decisions > 0 && (
                <li className="flex items-center gap-2">
                  {open ? <EventMark kind="decision" /> : <EventMark kind="done" />}
                  {open ? plural(decisions, "decisão nova", "decisões novas") : plural(decisions, "decisão respondida", "decisões respondidas")}
                </li>
              )}
              {n("review") > 0 && <li className="flex items-center gap-2"><EventMark kind="review" />{plural(n("review"), "pronta para revisar", "prontas para revisar")}</li>}
              <li className="flex items-center gap-2"><EventMark kind="ok" />nenhum erro</li>
            </ul>
          </section>
        )}

        <section aria-labelledby="rc-linha">
          <Heading id="rc-linha">Linha do tempo</Heading>
          <div className="mb-2 flex gap-1.5" role="group" aria-label="Filtrar por tarefa">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                aria-pressed={filter === f.id}
                onClick={() => setFilter(f.id)}
                className={`cursor-default rounded-md px-2 py-0.5 text-xs ring-1 active:scale-[0.97] motion-safe:transition-transform motion-safe:duration-150 ${filter === f.id ? "bg-accent-wash text-accent-ink ring-accent/40" : "text-fg-2 ring-line [@media(hover:hover)_and_(pointer:fine)]:hover:bg-hover"}`}
              >
                {f.label}
              </button>
            ))}
          </div>
          <ul ref={list} onKeyDown={move} aria-label="Pontos da linha do tempo, use as setas para navegar" className="space-y-px">
            {runs.map((r) =>
              r.band < 0 ? (
                r.items.map(row)
              ) : (
                <li key={`b${r.band}`} className="rounded-xl bg-hover py-1">
                  <p className="px-3 pt-1 pb-0.5 text-xs text-fg-3">
                    Você estava fora · {hhmm(scene.gaps[r.band][0])} a {hhmm(scene.gaps[r.band][1])}
                  </p>
                  <ul>{r.items.map(row)}</ul>
                </li>
              )
            )}
          </ul>

          <div className="mt-4 border-t border-line pt-3" aria-live="polite">
            <h4 className="mb-2 text-xs font-medium text-fg-3">Naquele momento · {hhmm(current.t)}</h4>
            <ul className="divide-y divide-line border-y border-line">
              {scene.tasks.filter((t) => (t.id === "bug" || t.id === "rel") && (filter === "all" || t.id === filter)).map((t) => {
                const done = snap[t.id as "bug" | "rel"]
                return (
                  <li key={t.id} className="flex items-center gap-3 py-2">
                    <span className="w-40 shrink-0 font-medium">{t.title}</span>
                    <Segments parts={partsOf(t, done)} />
                    <span className="text-fg-2">{done} de {t.total} partes prontas</span>
                  </li>
                )
              })}
            </ul>
            <p className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-fg-2">
              <span className="flex items-center gap-2"><StatusGlyph state="working" />{plural(snap.working, "agente trabalhando", "agentes trabalhando")}</span>
              {snap.waiting > 0 && (
                <span className="flex items-center gap-2 text-amber-ink">
                  <StatusGlyph state="waiting" />{plural(snap.waiting, "agente", "agentes")} esperando você
                </span>
              )}
            </p>
          </div>
        </section>

        <section aria-labelledby="rc-reg">
          <Heading id="rc-reg">Registro de decisões</Heading>
          {rows.length ? (
            <ul className="divide-y divide-line border-y border-line">
              {rows.map((r) => (
                <li key={r.question} className="flex items-start gap-4 py-2.5">
                  <span className="min-w-0 flex-1">
                    <span className="block">
                      <span className="font-semibold">{r.decision}</span>
                      <span className="text-fg-3"> · </span>
                      <span className="text-fg-2">{r.question.replace(/`/g, "")}</span>
                    </span>
                    <span className="mt-0.5 block text-xs text-fg-3">{r.reason}</span>
                  </span>
                  <span className="shrink-0 text-fg-2">{r.who} · {r.time}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-fg-2">Nenhuma decisão desta tarefa desde as 09:00.</p>
          )}
        </section>
      </div>

      <footer className="flex flex-wrap items-center gap-2 border-t border-line px-5 py-3 max-shell:pr-16">
        <Button variant="primary" className="h-8 gap-2 px-3" onClick={retomar} data-primary>
          {resume.away ? "Retomar no ponto marcado" : "Voltar à tarefa"} <kbd>↵</kbd>
        </Button>
        {open && (
          <Button variant="outline" className="h-8 px-3" onClick={() => d({ type: "view", view: "inbox" })}>
            Ver Caixa de decisões ({pending.length})
          </Button>
        )}
        <Button className="ml-auto h-8 gap-2 px-3" onClick={() => d({ type: "resume", how: null })}>
          Fechar <kbd>Esc</kbd>
        </Button>
      </footer>
    </div>
  )
}

export function ResumeCard() {
  const { s, d } = useStore()
  return (
    // Not modal: the Cenas pill stays reachable above the dialog, since it is a demo tool.
    <Dialog
      modal={false}
      open={s.resume !== null}
      onOpenChange={(o, ev) => {
        if (!o && ev.event.target instanceof Element && ev.event.target.closest("[data-scenes]")) return
        if (!o) d({ type: "resume", how: null })
      }}
    >
      <DialogContent animate={s.resume !== "key"} initialFocus={() => document.querySelector<HTMLElement>("[data-primary]")}>
        <Card />
      </DialogContent>
    </Dialog>
  )
}
