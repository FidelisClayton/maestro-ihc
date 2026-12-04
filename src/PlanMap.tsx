import { AlertTriangle } from "lucide-react"
import { Button } from "~/components/ui/button"
import { PARTES, PLAN_D5, PR, PLAN_QUESTIONS, type Glyph, type Task } from "./data"
import { agentsFor, choice, when } from "./planModel"
import { StatusGlyph } from "./parts"
import { useStore } from "./store"

const STATE: Record<Glyph, string> = { done: "pronta", working: "em andamento", waiting: "espera você", stopped: "não começou" }

/** Plan map: the plan's five parts with their state in the current scene, the frozen decisions and any drift from the criteria. */
export function PlanMap({ task, onReview }: { task: Task; onReview: () => void }) {
  const { s, scene, pending } = useStore()
  const ag = agentsFor(s.plan)
  const open = (id: string) => pending.some((r) => r.id === id)
  // Parts 0 to 2 are the ones finished when 3 of 5 are ready; the other two wait on the requests, if any.
  const states: Glyph[] = task.done === 5
    ? PARTES.map(() => "done")
    : ["done", "done", open("chart") ? "waiting" : "working", "done", open("pkg") ? "waiting" : "working"]
  const chartDone = s.answers.some(([id]) => id === "chart")
  const drift = task.review && s.fix === "none"
  const { rv } = s.pr
  const prStages: [string, Glyph, string][] = [
    [`PR #${PR.n} aberto`, rv === "none" ? "stopped" : "done", rv === "none" ? "não aberto" : "16:05"],
    ["Em revisão", rv === "approved" ? "done" : rv === "none" ? "stopped" : "working", rv === "approved" ? "Marina aprovou" : rv === "none" ? "" : PR.reviewer],
    ["Aprovado", rv === "approved" ? "done" : "stopped", rv === "approved" ? "1 de 1" : "0 de 1"],
    ["Integrado na main", s.steps === 3 ? "done" : "stopped", s.steps === 3 ? "17:05" : ""],
  ]
  return (
    <div className="mx-auto w-full max-w-[720px] space-y-7">
      {drift && (
        <section aria-label="Desvio do plano" className="flex items-center gap-3 rounded-xl bg-amber-wash px-4 py-3 ring-1 ring-amber/35">
          <AlertTriangle className="size-4 shrink-0 text-amber" aria-hidden />
          <p className="flex-1"><span className="font-semibold text-amber-ink">Desvio:</span> a tabela não tem estado vazio, previsto no critério de pronto</p>
          <Button variant="outline" className="h-7 px-2.5" onClick={onReview}>Ver na Revisão</Button>
        </section>
      )}
      <section aria-labelledby="m-partes">
        <h3 id="m-partes" className="mb-2 text-sm font-semibold">Partes do plano · {states.filter((x) => x === "done").length} de 5</h3>
        <ul className="divide-y divide-line border-y border-line">
          {PARTES.map((p, i) => (
            <li key={p} className="flex items-center gap-3 py-2.5">
              <span className="grid w-3 shrink-0 place-items-center"><StatusGlyph state={states[i]} label={STATE[states[i]]} /></span>
              <span className={states[i] === "waiting" ? "flex-1 text-amber-ink" : "flex-1"}>{p}</span>
              <span className="text-fg-3">Agente {ag.list[i]}</span>
              <span className="w-24 text-right text-fg-2">{STATE[states[i]]}</span>
            </li>
          ))}
        </ul>
      </section>
      {task.done === 5 && (
        <section aria-labelledby="m-pr">
          <h3 id="m-pr" className="mb-2 text-sm font-semibold">Pull request</h3>
          <ul className="divide-y divide-line border-y border-line">
            {prStages.map(([name, state, note]) => (
              <li key={name} className="flex items-center gap-3 py-2.5">
                <span className="grid w-3 shrink-0 place-items-center"><StatusGlyph state={state} label={name} /></span>
                <span className={state === "stopped" ? "flex-1 text-fg-3" : "flex-1"}>{name}</span>
                <span className="text-fg-2">{note}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
      <section aria-labelledby="m-dec">
        <h3 id="m-dec" className="mb-2 text-sm font-semibold">Decisões congeladas <span className="ml-1 text-xs font-normal text-fg-3">mudar uma delas reabre o plano</span></h3>
        <ul className="divide-y divide-line border-y border-line">
          {PLAN_QUESTIONS.map((q) => {
            const c = choice(s.plan, q.id)
            return (
              <li key={q.id} className="flex items-center gap-3 py-2.5">
                <span className="w-6 shrink-0 font-mono text-xs text-fg-3">{q.id}</span>
                <span className="flex-1">{q.title}<span className="font-medium"> <span className="text-fg-3">·</span> {c.opt.label}</span></span>
                <span className="text-fg-2">Pedro · {when(s.plan, q.id)}</span>
              </li>
            )
          })}
          <li className="flex items-center gap-3 py-2.5">
            <span className="w-6 shrink-0 font-mono text-xs text-fg-3">{PLAN_D5.id}</span>
            <span className="flex-1">{PLAN_D5.title}{chartDone && <span className="font-medium"> <span className="text-fg-3">·</span> Recharts</span>}</span>
            <span className={chartDone ? "text-fg-2" : "text-fg-3"}>{chartDone ? "Pedro · 10:57" : open("chart") ? "na Caixa de decisões" : "aberta"}</span>
          </li>
        </ul>
      </section>
      <p className="text-xs text-fg-3">Plano em docs/plans/TASK-471.md · {scene.clock}</p>
    </div>
  )
}
