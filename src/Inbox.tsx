import { useEffect } from "react"
import { useState } from "react"
import { ArrowLeft, ChevronRight } from "lucide-react"
import { Button } from "~/components/ui/button"
import { useMobile } from "./useMobile"
import { cn } from "~/lib/utils"
import { AUTO_RESOLVED } from "./data"
import { RequestCard } from "./Decision"
import { StatusGlyph } from "./parts"
import { useStore } from "./store"

const taskName = (scene: { tasks: { id: string; title: string }[] }, id: string) => scene.tasks.find((t) => t.id === id)!.title

export function Inbox() {
  const { s, d, scene, pending } = useStore()
  const cur = pending.find((r) => r.id === s.sel) ?? pending[0]
  const m = useMobile()
  // Phone: list first, a tap opens the request full width. Answering removes it from `pending`, which returns to the list.
  const [open, setOpen] = useState<string | null>(null)
  // Nothing is picked until Pedro picks; keys 1/2/A/N pick, Enter confirms.
  const [picks, setPicks] = useState<Record<string, string>>({})
  const detail = m && open !== null && pending.some((r) => r.id === open)

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || !cur) return
      const t = e.target
      if (t instanceof HTMLElement && (t.tagName === "INPUT")) return
      const k = e.key.toLowerCase()
      const i = pending.indexOf(cur)
      if (k === "j" || k === "arrowdown" || k === "k" || k === "arrowup") {
        const step = k === "j" || k === "arrowdown" ? 1 : -1
        e.preventDefault()
        d({ type: "select", id: pending[(i + step + pending.length) % pending.length].id })
        return
      }
      const opt = cur.options.find((o) => o.key === k)
      // Enter on a focused button activates that button natively.
      if (k === "enter") { if (picks[cur.id] && !(t instanceof HTMLButtonElement || (t instanceof HTMLElement && t.tagName === "SUMMARY"))) d({ type: "answer", id: cur.id, opt: picks[cur.id] }) }
      else if (opt) setPicks((p) => ({ ...p, [cur.id]: opt.key }))
    }
    window.addEventListener("keydown", key)
    return () => window.removeEventListener("keydown", key)
  }, [cur, pending, picks, d])

  const empty = (
    <div className="grid h-full place-items-center px-8 max-shell:py-12">
      <div className="flex flex-col items-center gap-2 text-center">
        <StatusGlyph state="done" size={18} label="nada pendente" />
        <h2 className="text-[15px] font-semibold">Nada esperando por você</h2>
        <p className="max-w-[40ch] text-fg-2">Os agentes retomaram o trabalho e avisam aqui quando precisarem de você.</p>
      </div>
    </div>
  )
  const tasks = [...new Set(pending.map((r) => r.taskId))]
  return (
    <div className="flex h-full">
      <section aria-label="Pedidos" className={cn("overflow-y-auto", m ? "w-full" : "w-[300px] shrink-0 border-r border-line", detail && "hidden")}>
        {m && !cur && empty}
        <p className="px-4 pt-3 text-xs text-fg-3">Também respondíveis na conversa de cada tarefa</p>
        {tasks.map((id) => (
          <div key={id}>
            <h2 className="px-4 pt-4 pb-1 text-xs font-medium text-fg-3">{taskName(scene, id)}</h2>
            <ul className="divide-y divide-line border-y border-line">
              {pending.filter((r) => r.taskId === id).map((r) => (
                <li key={r.id}>
                  <button
                    aria-current={r === cur ? "true" : undefined}
                    onClick={() => { d({ type: "select", id: r.id }); setOpen(r.id) }}
                    className={cn(
                      "flex w-full cursor-default items-start gap-2.5 px-4 py-2.5 text-left outline-offset-[-2px] active:scale-[0.99] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-hover",
                      r === cur && "bg-accent-wash"
                    )}
                  >
                    <span className="mt-[4px]"><StatusGlyph state="waiting" /></span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-medium">{r.title.replace(/`/g, "")}</span>
                      <span className="mt-0.5 block text-xs text-fg-3">{r.kind ? `${r.kind} · ` : ""}{r.from} · há {r.ago} min</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}
        {scene.requests.length > 0 && (
          <details className="group mt-4 border-t border-line">
            <summary className="flex cursor-default list-none items-center gap-1.5 px-4 py-2.5 text-fg-2 outline-offset-[-2px] marker:hidden [@media(hover:hover)_and_(pointer:fine)]:hover:bg-hover [&::-webkit-details-marker]:hidden">
              <ChevronRight className="size-3.5 group-open:rotate-90" aria-hidden />
              Resolvidos sem você · {AUTO_RESOLVED.length}
            </summary>
            <ul className="divide-y divide-line border-t border-line">
              {AUTO_RESOLVED.map((a) => (
                <li key={a.title} className="px-4 py-2.5">
                  <span className="block">{a.title}</span>
                  <span className="mt-0.5 block text-xs text-fg-3">{a.reason}</span>
                </li>
              ))}
            </ul>
          </details>
        )}
      </section>
      <div className={cn("min-w-0 flex-1 overflow-y-auto", m && !detail && "hidden")}>
        {detail && (
          <Button variant="ghost" className="mt-2 ml-2 gap-1.5" onClick={() => setOpen(null)}><ArrowLeft className="size-3.5" aria-hidden />Caixa de decisões</Button>
        )}
        {cur ? (
          <RequestCard key={cur.id} r={cur} ctl={{ picked: picks[cur.id], onPick: (key) => setPicks((p) => ({ ...p, [cur.id]: key })) }} />
        ) : (
          empty
        )}
      </div>
    </div>
  )
}
