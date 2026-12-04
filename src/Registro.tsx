import { effectivePlan } from "./planModel"
import { recordsFor, useStore } from "./store"

export function Registro() {
  const { s, scene } = useStore()
  const rows = recordsFor(s.answers, effectivePlan(s.plan, scene.id))
  return (
    <div className="mx-auto w-full max-w-[1000px]">
      <h2 className="mb-2 text-sm font-semibold">Decisões tomadas</h2>
      <ul className="divide-y divide-line border-y border-line">
        {rows.map((r) => (
          <li key={r.question} className="flex items-center gap-x-4 gap-y-1 py-3 max-shell:flex-wrap">
            <span className="min-w-0 flex-1">
              <span className="block">
                <span className="font-semibold">{r.decision}</span>
                <span className="text-fg-3"> · </span>
                <span className="text-fg-2">{r.question.replace(/`/g, "")}</span>
              </span>
              <span className="mt-0.5 block text-xs text-fg-3">{r.reason}</span>
            </span>
            <span className="shrink-0 text-fg-2">{r.who} · {r.time}</span>
            <span className="shrink-0 rounded-md px-2 py-0.5 text-xs text-fg-2 ring-1 ring-line-strong">
              {scene.tasks.find((t) => t.id === r.taskId)!.title}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
