import { useState } from "react"
import { Button } from "~/components/ui/button"
import { cn } from "~/lib/utils"
import { FileText, X } from "lucide-react"
import { hhmm, PLANNER_MODEL, PLAN_QUESTIONS, REQUESTS, partsOf, type Glyph, type Task } from "./data"
import { Segments, StatusGlyph } from "./parts"
import { prFacts } from "./Review"
import { effectivePlan } from "./planModel"
import { orqArtifacts, orqEvents } from "./orq"
import { useMobile } from "./useMobile"
import { pendingQ, recordsFor, useStore, type Plan } from "./store"

const link = "rounded text-left text-accent-ink underline decoration-accent/40 underline-offset-4 [@media(hover:hover)_and_(pointer:fine)]:hover:decoration-accent"

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section aria-label={title}>
    <h3 className="mb-1.5 text-sm font-semibold">{title}</h3>
    {children}
  </section>
)

/** Everything about the open task, so the task header can stay short. */
function TaskDetails({ task }: { task: Task }) {
  const { s, d, scene, pending } = useStore()
  const mine = pending.filter((r) => r.taskId === task.id)
  const hasPlan = task.id === "rel" && !task.planning
  const showPr = !!task.review && s.pr.rv !== "none"
  const toCard = (id: string) => {
    d({ type: "pick", tab: "conversa" })
    // The conversation tab mounts on the next render.
    window.setTimeout(() => document.getElementById(`req-${id}`)?.scrollIntoView({ block: "center" }), 50)
  }
  const happened = orqEvents(task.id, scene.now).slice(0, 4)
  const files = orqArtifacts(task.id, scene.now)
  // Decisions of this task; the ones answered before the scene's clock count as taken with the recommended option, like in the chat.
  const decided = recordsFor(s.answers, effectivePlan(s.plan, scene.id)).filter((r) => r.taskId === task.id)
  if (scene.now >= 657 && task.id === "rel")
    for (const r of REQUESTS.filter((x) => ["chart", "pkg"].includes(x.id) && !s.answers.some(([id]) => id === x.id)))
      decided.push({ decision: r.options.find((o) => o.rec)!.label, question: r.title, reason: "", who: "Pedro", time: "10:57", taskId: "rel" })
  decided.sort((a, b) => b.time.localeCompare(a.time))
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-[15px] font-semibold">{task.title} <span className="ml-1 font-mono text-xs font-normal text-fg-3">{task.code}</span></h2>
        <p className={cn("mt-1 flex items-center gap-2", task.status === "waiting" ? "text-amber-ink" : "text-fg")}>
          <StatusGlyph state={task.status} label="" />{task.statusText}
        </p>
      </div>
      {mine.length > 0 && (
        <Section title="Espera você">
          <ul className="space-y-1.5 border-y border-line py-2">
            {mine.map((r) => (
              <li key={r.id} className="flex items-start gap-2.5">
                <span className="mt-[3px]"><StatusGlyph state="waiting" label="" /></span>
                <button className={cn(link, "!text-amber-ink")} onClick={() => toCard(r.id)}>{r.title.replace(/`/g, "")}</button>
              </li>
            ))}
          </ul>
        </Section>
      )}
      {happened.length > 0 && (
        <Section title="O que aconteceu até agora">
          <ul className="m-0 list-none divide-y divide-line border-y border-line p-0">
            {happened.map((e) => (
              <li key={e.t + e.text} className="flex items-baseline gap-2.5 py-2">
                <span className="w-9 shrink-0 text-xs text-fg-3">{hhmm(e.t)}</span>
                <span className={e.kind === "fail" ? "text-del" : undefined}>{e.text}</span>
              </li>
            ))}
          </ul>
        </Section>
      )}
      <Section title={`Partes · ${task.done} de ${task.total}`}>
        <div className="mb-2"><Segments parts={partsOf(task)} /></div>
        <ul className="divide-y divide-line border-y border-line">
          {partsOf(task).map((p) => (
            <li key={p.name} className="flex items-start gap-2.5 py-2">
              <span className="mt-[3px]"><StatusGlyph state={p.state} /></span>
              <span className="min-w-0 flex-1">
                <span className={cn("block", p.state === "waiting" ? "text-amber-ink" : "text-fg")}>{p.name}</span>
                <span className="block text-xs text-fg-3">{p.agent}</span>
              </span>
            </li>
          ))}
        </ul>
      </Section>
      {task.agents.length > 0 && (
        <Section title="Agentes">
          <ul className="divide-y divide-line border-y border-line">
            {task.agents.map((a) => (
              <li key={a.n} className="flex items-start gap-2.5 py-2">
                <span className="mt-[3px]"><StatusGlyph state={a.state} /></span>
                <span className="min-w-0 flex-1">
                  <span className={cn("block", a.state === "waiting" ? "text-amber-ink" : "text-fg")}>Agente {a.n} <span className="text-fg-3">·</span> {a.label}</span>
                  <span className="block text-xs text-fg-3">{a.model}</span>
                </span>
              </li>
            ))}
          </ul>
        </Section>
      )}
      {files.length > 0 && (
        <Section title="Arquivos gerados">
          <ul className="m-0 flex list-none flex-wrap gap-1.5 p-0">
            {files.map((f) => (
              <li key={f.name}>
                <button
                  type="button"
                  onClick={() => d({ type: "pick", tab: f.to === "plano" && !hasPlan ? "conversa" : f.to })}
                  className="inline-flex h-6 cursor-default items-center gap-1.5 rounded-md px-1.5 text-xs text-fg-2 ring-1 ring-line-strong outline-offset-2 active:scale-[0.97] motion-safe:transition-transform motion-safe:duration-150 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-hover"
                >
                  <FileText aria-hidden className="size-3 text-fg-3" />
                  {f.name}
                </button>
              </li>
            ))}
          </ul>
        </Section>
      )}
      {decided.length > 0 && (
        <Section title="Decidido">
          <ul className="m-0 list-none divide-y divide-line border-y border-line p-0">
            {decided.slice(0, 3).map((r) => (
              <li key={r.question} className="py-2">
                <span className="block"><span className="font-medium">{r.decision}</span> <span className="text-fg-3">·</span> <span className="text-fg-2">{r.question.replace(/`/g, "")}</span></span>
                <span className="block text-xs text-fg-3">{r.who}, {r.time}</span>
              </li>
            ))}
          </ul>
        </Section>
      )}
      {hasPlan && (
        <Section title="Plano">
          <p className="text-fg-2">docs/plans/{task.code}.md · v{Math.max(s.plan.version, 5)}</p>
          <p className="text-fg-2">{PLAN_QUESTIONS.length} decisões congeladas</p>
          <button className={cn(link, "mt-1")} onClick={() => d({ type: "pick", tab: "plano" })}>Abrir na aba Plano</button>
        </Section>
      )}
      {showPr && (
        <Section title="Pull request #518">
          <dl className="divide-y divide-line border-y border-line">
            {prFacts(s.pr).map(([k, v, ok]) => (
              <div key={k} className="flex items-center justify-between gap-3 py-2">
                <dt className="text-fg-2">{k}</dt>
                <dd className="m-0 flex items-center gap-2 font-medium">{ok && <StatusGlyph state="done" />}{v}</dd>
              </div>
            ))}
          </dl>
        </Section>
      )}
      {s.fileOpen && task.id === scene.resume.taskId && (
        <Section title="Arquivo aberto">
          <p className="flex items-center gap-2 text-fg-2">
            <FileText className="size-3.5 shrink-0 text-fg-3" aria-hidden />
            <code className="font-[inherit] text-fg">{scene.resume.file}</code> <span className="text-fg-3">·</span> linha {scene.resume.line}
          </p>
        </Section>
      )}
      <button className={cn(link, "text-xs")} onClick={() => d({ type: "liveAll", on: true })}>Ver tudo que está ocorrendo</button>
    </div>
  )
}

/** Planner status lane: where the plan is, so Pedro never has to ask. */
export function PlannerLane({ plan }: { plan: Plan }) {
  const [notify, setNotify] = useState(true)
  const pend = pendingQ(plan)
  const first = ["D1", "D2", "D3", "D4"].every((id) => plan.answers[id])
  const ready = first && pend.length === 0
  const stages: [string, Glyph, string, string][] = [
    ["Pesquisa", "done", "leu o código e os pedidos", "6 min"],
    ["Escrita", first ? "done" : "working", first ? "plano escrito" : "escreve conforme você responde", "11 min"],
    ["Revisão", !first ? "stopped" : plan.reopen === "open" ? "working" : "done", !first ? "começa quando você responder" : plan.reopen === "open" ? "contestou D2" : plan.reopen === "done" ? "D2 reconfirmada" : "revisando", !first ? "—" : "3 min"],
    ["Perguntas", ready ? "done" : pend.length ? "waiting" : "stopped", ready ? "todas respondidas" : pend.length === 1 ? "1 aberta" : `${pend.length} abertas`, ready ? "—" : "desde 09:20"],
  ]
  return (
    <div className="space-y-6">
      <section aria-label="Etapas do planejador">
        <p className="mb-2 flex items-center gap-2 font-medium">
          <StatusGlyph state={ready ? "done" : "working"} />
          {ready ? "Plano pronto para aprovar" : "Planejando"}
        </p>
        <ol className="divide-y divide-line border-y border-line">
          {stages.map(([name, state, note, time]) => (
            <li key={name} className="flex items-start gap-2.5 py-2">
              <span className="mt-[3px]"><StatusGlyph state={state} /></span>
              <span className="min-w-0 flex-1">
                <span className={cn("block", state === "waiting" ? "text-amber-ink" : "text-fg")}>{name}</span>
                <span className="block text-xs text-fg-3">{note}</span>
              </span>
              <span className="text-xs text-fg-3">{time}</span>
            </li>
          ))}
        </ol>
      </section>
      <dl className="divide-y divide-line border-y border-line">
        <div className="flex items-center justify-between gap-3 py-2"><dt className="text-fg-2">Modelo</dt><dd className="m-0 font-medium">{PLANNER_MODEL}</dd></div>
        <div className="flex items-center justify-between gap-3 py-2">
          <dt className="text-fg-2">Avisar quando o plano estiver pronto</dt>
          <dd className="m-0">
            <button
              role="switch"
              aria-checked={notify}
              aria-label="Avisar quando o plano estiver pronto"
              onClick={() => setNotify(!notify)}
              className={cn("flex h-4 w-7 cursor-default items-center rounded-full p-0.5", notify ? "justify-end bg-accent" : "justify-start bg-line-strong")}
            >
              <span className={cn("size-3 rounded-full", notify ? "bg-on-accent" : "bg-fg-3")} />
            </button>
          </dd>
        </div>
      </dl>
    </div>
  )
}

export function Inspector() {
  const { s, d, scene } = useStore()
  const m = useMobile()
  const planning = s.view === "planejamento"
  const task = s.task && s.view === "painel" ? scene.tasks.find((t) => t.id === s.task) : undefined
  const focused = !!task && !s.liveAll
  return (
    <aside
      aria-label={planning ? "Planejador" : focused ? "Detalhes da tarefa" : "Ao vivo"}
      inert={!s.inspector}
      data-open={s.inspector}
      className={m
        ? "sheet sheet-y fixed inset-x-0 bottom-[calc(3.5rem+env(safe-area-inset-bottom))] z-50 max-h-[75dvh] rounded-t-2xl border-t border-line-strong bg-surface"
        : "panel h-full shrink-0 border-l border-line bg-surface"}
      style={m ? { transform: s.inspector ? "none" : "translateY(100%)" } : { width: s.inspector ? 300 : 0 }}
    >
      {m && (
        <div className="flex items-center justify-between px-3 pt-1.5">
          <span aria-hidden className="ml-2 h-1 w-9 rounded-full bg-line-strong" />
          <Button size="icon" aria-label="Fechar detalhes" onClick={() => d({ type: "inspector", open: false })}><X /></Button>
        </div>
      )}
      <div className={cn("overflow-y-auto px-5 py-5", m ? "max-h-[calc(75dvh-52px)] w-full pt-1" : "h-full w-[300px]")}>
        {focused ? <TaskDetails task={task} /> : <>
        <h2 className="mb-4 text-[15px] font-semibold">{planning ? "Planejador" : "Ao vivo"}</h2>
        {task && <button className={cn(link, "mb-4 text-xs")} onClick={() => d({ type: "liveAll", on: false })}>Ver só esta tarefa</button>}
        {planning ? <PlannerLane plan={s.plan} /> : <div className="space-y-6">
          {scene.tasks.filter((t) => t.agents.length).map((t) => (
            <section key={t.id} aria-label={t.title}>
              <h3 className="mb-1.5 text-sm font-semibold">{t.title}</h3>
              <ul className="divide-y divide-line border-y border-line">
                {t.agents.map((a) => (
                  <li key={a.n} className="flex items-start gap-2.5 py-2">
                    <span className="mt-[3px]"><StatusGlyph state={a.state} /></span>
                    <span className={a.state === "waiting" ? "text-amber-ink" : "text-fg"}>
                      Agente {a.n} <span className="text-fg-3">·</span> {a.label}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>}
        </>}
      </div>
    </aside>
  )
}
