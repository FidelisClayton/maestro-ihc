import { useEffect, useRef } from "react"
import { ArrowLeft, Bookmark } from "lucide-react"
import { Button } from "~/components/ui/button"
import { cn } from "~/lib/utils"
import { Conversa } from "./chat"
import { partsOf, type Task } from "./data"
import { Inbox } from "./Inbox"
import { Orquestracao } from "./Orquestracao"
import { hasOrq, orqMeta, fmtMin } from "./orq"
import { PlanMap } from "./PlanMap"
import { Planning } from "./Planning"
import { Registro } from "./Registro"
import { Review } from "./Review"
import { EventMark, Keys, Segments, StatusGlyph } from "./parts"
import { useStore, type TaskTab } from "./store"
import { useMobile } from "./useMobile"

const statusColor = (t: Task) => (t.status === "waiting" ? "text-amber-ink" : "text-fg")

function AgentGlyphs({ task }: { task: Task }) {
  if (!task.agents.length) return <span className="text-fg-3">Nenhum</span>
  return (
    <span className="inline-flex gap-1.5">
      {task.agents.map((a) => (
        <StatusGlyph key={a.n} state={a.state} label={`Agente ${a.n}, ${a.label}`} />
      ))}
    </span>
  )
}

function Resume() {
  const { d, scene } = useStore()
  const task = scene.tasks.find((t) => t.id === scene.resume.taskId)!
  const { away, what } = scene.resume
  return (
    <section
      aria-label={away ? "Você parou aqui" : "Você está aqui"}
      className={`flex items-center gap-3 rounded-xl px-4 py-3 max-shell:flex-wrap ring-1 ${away ? "bg-amber-wash ring-amber/35" : "ring-line-strong"}`}
    >
      {away ? <Bookmark className="size-4 shrink-0 fill-amber text-amber" aria-hidden /> : <StatusGlyph state="working" />}
      <p className="min-w-0 flex-1 shell:truncate max-shell:basis-[calc(100%-2rem)]">
        <span className={`font-semibold ${away ? "text-amber-ink" : ""}`}>{away ? "Você parou aqui" : "Você está aqui"}</span>
        <span className="text-fg-3"> · </span>
        <span className="font-medium">{task.title}</span>
        <span className="text-fg-3"> · </span>
        <span className="text-fg-2">{what}</span>
      </p>
      <Button variant="outline" className="gap-2 max-shell:w-full" onClick={() => d({ type: "task", id: task.id })}>
        Retomar <Keys />
      </Button>
    </section>
  )
}

function Painel() {
  const { d, scene, pending } = useStore()
  const toInbox = () => d({ type: "view", view: "inbox" })
  const m = useMobile()
  return (
    <div className="mx-auto w-full max-w-[1000px] space-y-8">
      <Resume />
      <section aria-labelledby="tarefas">
        <h2 id="tarefas" className="mb-2 text-sm font-semibold">Tarefas em andamento</h2>
        {m ? (
          <ul className="divide-y divide-line border-y border-line">
            {scene.tasks.filter((t) => !t.delivered).map((t) => (
              <li key={t.id} className="space-y-2 py-3">
                <div className="flex items-start gap-3">
                  <button className="min-w-0 flex-1 rounded text-left" onClick={() => d({ type: "task", id: t.id })}>
                    <span className="block font-medium">{t.title}</span>
                    <span className="block text-xs text-fg-3">{t.note}</span>
                  </button>
                  {t.status === "waiting" ? (
                    <button
                      className="inline-flex shrink-0 cursor-default items-center gap-1.5 rounded-full bg-amber-wash px-2.5 py-0.5 text-amber-ink ring-1 ring-amber/40 ring-inset"
                      onClick={() => (t.review || !pending.some((r) => r.taskId === t.id) ? d({ type: "task", id: t.id }) : toInbox())}
                    >
                      <StatusGlyph state="waiting" size={8} label="" />
                      {t.review ? "Revisar agora" : t.statusText === "Espera Pedro" ? "Espera você" : t.statusText}
                    </button>
                  ) : (
                    <span className={`inline-flex shrink-0 items-center gap-2 py-0.5 ${statusColor(t)}`}>
                      <StatusGlyph state={t.status} label={t.statusText} />
                      {t.statusText}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2.5">
                  <Segments parts={partsOf(t)} focusable />
                  <span className="text-fg-2">{t.done} de {t.total}</span>
                  <span className="ml-auto"><AgentGlyphs task={t} /></span>
                </div>
                <p className="m-0 text-fg-2">{t.now}</p>
              </li>
            ))}
          </ul>
        ) : (
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-line text-xs text-fg-3">
              {["Tarefa", "Partes prontas", "Agentes", "Agora", "Arquivos", "Tempo", "Status"].map((h) => (
                <th key={h} scope="col" className={`py-2 pr-4 font-medium ${h === "Arquivos" || h === "Tempo" ? "text-right" : ""}`}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {scene.tasks.filter((t) => !t.delivered).map((t) => (
              <tr
                key={t.id}
                onClick={() => d({ type: "task", id: t.id })}
                className="cursor-default border-b border-line [@media(hover:hover)_and_(pointer:fine)]:hover:bg-hover"
              >
                <td className="py-3 pr-4 whitespace-nowrap">
                  <button className="rounded font-medium" onClick={(e) => { e.stopPropagation(); d({ type: "task", id: t.id }) }}>
                    {t.title}
                  </button>
                  <span className="block text-xs text-fg-3">{t.note}</span>
                </td>
                <td className="py-3 pr-4 whitespace-nowrap">
                  <span className="flex items-center gap-2.5">
                    <Segments parts={partsOf(t)} focusable />
                    <span className="text-fg-2">{t.done} de {t.total}</span>
                  </span>
                </td>
                <td className="py-3 pr-4"><AgentGlyphs task={t} /></td>
                <td className="max-w-44 truncate py-3 pr-4 text-fg-2" title={t.now}>{t.now}</td>
                <td className="py-3 pr-4 text-right text-fg-2">{orqMeta(t.id, scene.now, pending.map((r) => r.id)).files || "–"}</td>
                <td className="py-3 pr-4 text-right whitespace-nowrap text-fg-2">{(() => { const m = orqMeta(t.id, scene.now).mins; return m === null ? "–" : fmtMin(m) })()}</td>
                <td className="py-3">
                  {t.status === "waiting" ? (
                    <button
                      className="inline-flex cursor-default items-center gap-1.5 rounded-full bg-amber-wash px-2 py-0.5 whitespace-nowrap text-amber-ink ring-1 ring-amber/40 ring-inset outline-offset-2"
                      onClick={(e) => { e.stopPropagation(); t.review || !pending.some((r) => r.taskId === t.id) ? d({ type: "task", id: t.id }) : toInbox() }}
                    >
                      <StatusGlyph state="waiting" size={8} label="" />
                      {t.review ? "Revisar agora" : t.statusText === "Espera Pedro" ? "Espera você" : t.statusText}
                    </button>
                  ) : (
                    <span className={`inline-flex items-center gap-2 whitespace-nowrap ${statusColor(t)}`}>
                      <StatusGlyph state={t.status} label={t.statusText} />
                      {t.statusText}
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        )}
      </section>

      {scene.tasks.some((t) => t.delivered) && (
        <section aria-labelledby="entregues">
          <h2 id="entregues" className="mb-2 text-sm font-semibold">Entregues hoje</h2>
          <ul className="divide-y divide-line border-y border-line">
            {scene.tasks.filter((t) => t.delivered).map((t) => (
              <li key={t.id} className="flex items-center gap-3 py-2.5">
                <span className="w-24 shrink-0 text-fg-3">{t.delivered}</span>
                <span className="grid w-3 shrink-0 place-items-center"><StatusGlyph state="done" label="entregue" /></span>
                <span className="font-medium">{t.title}</span>
                <span className="text-fg-3">·</span>
                <span className="text-fg-2">Entregue</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {scene.since && (
        <section aria-labelledby="desde">
          <h2 id="desde" className="mb-2 text-sm font-semibold">{scene.since.title}</h2>
          <ul className="divide-y divide-line border-y border-line">
            {scene.since.items.map((i) => (
              <li key={i.text} className="flex items-center gap-3 py-2.5">
                <span className="w-24 shrink-0 text-fg-3">{i.time || "—"}</span>
                <span className="grid w-3 shrink-0 place-items-center"><EventMark kind={i.kind} /></span>
                {i.kind === "decision" && pending.length > 0 ? (
                  <button className="rounded text-left text-accent-ink underline decoration-accent/40 underline-offset-4" onClick={toInbox}>{i.text}</button>
                ) : (
                  <span>{i.text}</span>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}
      <p className="m-0 flex flex-wrap items-baseline gap-x-5 gap-y-1 border-t border-line pt-4 text-fg-3" aria-label="Este mês">
        <span className="font-semibold text-fg-2">Este mês</span>
        <span><span className="font-medium text-fg">14</span> tarefas entregues</span>
        <span><span className="font-medium text-fg">31</span> decisões tomadas</span>
        <span><span className="font-medium text-fg">18 h 40 min</span> em foco</span>
      </p>
    </div>
  )
}

function TaskView({ task }: { task: Task }) {
  const { s, d } = useStore()
  const { pick } = s
  const setPick = (tab: TaskTab) => d({ type: "pick", tab })
  const inReview = !!task.review
  // Review opens by default while the task is ready for review; the tab disappears when it no longer is.
  const hasPlan = task.id === "rel" && !task.planning
  const hasOrquestracao = hasOrq(task.id)
  const tab = pick === "orquestracao" && hasOrquestracao ? "orquestracao" : pick === "plano" && hasPlan ? "plano" : inReview && (pick ?? "revisao") === "revisao" ? "revisao" : "conversa"
  const tabs: ("conversa" | "orquestracao" | "revisao" | "plano")[] = ["conversa", ...(hasOrquestracao ? (["orquestracao"] as const) : []), ...(inReview ? (["revisao"] as const) : []), ...(hasPlan ? (["plano"] as const) : [])]
  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="space-y-3 px-4 pt-3 shell:px-8 shell:pt-6">
        <Button variant="ghost" className="-ml-2.5 max-shell:hidden" onClick={() => d({ type: "task", id: null })}>
          <ArrowLeft className="size-3.5" /> Voltar ao Painel
        </Button>
        <div className="space-y-2">
          <h2 className="text-xl font-semibold outline-none max-shell:sr-only" tabIndex={-1} data-main-heading>
            {task.title} <span className="ml-1 align-middle font-mono text-xs font-normal text-fg-3">{task.code}</span>
          </h2>
          {!s.inspector || s.liveAll ? (
            <p className={`flex items-center gap-2 ${statusColor(task)}`}>
              <StatusGlyph state={task.status} label={task.statusText} />
              {task.statusText} <span className="text-fg-3">·</span> <span className="text-fg-2">{task.done} de {task.total} partes</span>
            </p>
          ) : null}
        </div>
        <div role="tablist" aria-label="Tarefa" className="flex gap-4 overflow-x-auto border-b border-line">
          {tabs.map((t) => (
            <button
              key={t}
              role="tab"
              aria-selected={tab === t}
              onClick={() => setPick(t)}
              className={cn("-mb-px cursor-default border-b-2 py-2 font-medium", tab === t ? "border-accent text-fg" : "border-transparent text-fg-3 [@media(hover:hover)_and_(pointer:fine)]:hover:text-fg")}
            >
              {t === "conversa" ? "Conversa" : t === "orquestracao" ? "Orquestração" : t === "revisao" ? "Revisão" : "Plano"}
            </button>
          ))}
        </div>
      </div>
      {tab === "conversa" ? (
        <Conversa key={task.id} task={task} onPlan={() => (task.planning ? d({ type: "view", view: "planejamento" }) : setPick("plano"))} />
      ) : tab === "orquestracao" ? (
        <Orquestracao task={task} />
      ) : tab === "plano" ? (
        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4 shell:px-8 shell:py-6"><PlanMap task={task} onReview={() => setPick("revisao")} /></div>
      ) : (
        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4 shell:px-8 shell:py-6"><Review task={task} /></div>
      )}
    </div>
  )
}

export function Main() {
  const { s, scene } = useStore()
  const ref = useRef<HTMLElement>(null)
  const task = s.task ? scene.tasks.find((t) => t.id === s.task) : null

  // Move focus into the new view so keyboard users land where the content changed.
  useEffect(() => {
    if (task) ref.current?.querySelector<HTMLElement>("[data-main-heading]")?.focus({ preventScroll: true })
    ref.current?.scrollTo({ top: 0 })
  }, [s.task, s.view]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <main ref={ref} className={`min-h-0 flex-1 bg-surface ${s.view === "inbox" || s.view === "planejamento" || task ? "overflow-clip" : "overflow-y-auto px-4 py-4 shell:px-8 shell:py-6"}`}>
      {s.view === "planejamento" ? <Planning /> : s.view === "inbox" ? <Inbox /> : s.view === "registro" ? <Registro /> : task ? <TaskView task={task} /> : <Painel />}
    </main>
  )
}
