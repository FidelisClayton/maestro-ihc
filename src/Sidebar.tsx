import { useState } from "react"
import { ClipboardList, Inbox, LayoutDashboard, ScrollText, Search, Settings } from "lucide-react"
import { Button } from "~/components/ui/button"
import { Tip } from "~/components/ui/tooltip"
import { cn } from "~/lib/utils"
import { partsOf } from "./data"
import { Segments, StatusGlyph } from "./parts"
import { useStore } from "./store"
import { useMobile } from "./useMobile"

const row =
  "flex h-8 w-full cursor-default items-center gap-2.5 rounded-md px-2.5 text-left text-fg-2 outline-offset-0 active:scale-[0.98] motion-safe:transition-transform motion-safe:duration-150 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-hover"

export function Sidebar() {
  const { s, d, scene } = useStore()
  const m = useMobile()
  const [q, setQ] = useState("")
  const found = scene.tasks.filter((t) => t.title.toLowerCase().includes(q.trim().toLowerCase()))
  const tasks = found.filter((t) => !t.delivered)
  const delivered = found.filter((t) => t.delivered)
  const active = scene.tasks.filter((t) => t.id !== "pr" && !t.delivered).length

  return (
    <aside
      aria-label="Barra lateral"
      inert={!s.sidebar}
      data-open={s.sidebar}
      className={m
        ? "sheet sheet-x fixed inset-y-0 left-0 z-50 w-[min(320px,86vw)] border-r border-line bg-sidebar pt-[env(safe-area-inset-top)] pb-[calc(3.5rem+env(safe-area-inset-bottom))]"
        : "panel h-full shrink-0 border-r border-line bg-sidebar"}
      style={m ? { transform: s.sidebar ? "none" : "translateX(-100%)" } : { width: s.sidebar ? 260 : 0 }}
    >
      <div className={cn("flex h-full flex-col", m ? "w-full" : "w-[260px]")}>
        <div className={m ? "h-3 shrink-0" : "h-[52px] shrink-0"} />
        <div className="px-3 pb-2">
          <label className="flex h-8 items-center gap-2 rounded-md bg-hover px-2.5 text-fg-3 focus-within:outline-2 focus-within:outline-ring">
            <Search className="size-3.5 shrink-0" aria-hidden />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Buscar"
              aria-label="Buscar tarefas"
              className="w-full bg-transparent text-fg outline-none focus-visible:outline-none"
            />
          </label>
        </div>

        <nav aria-label="Principal" className="flex flex-col gap-0.5 px-3">
          <button
            className={cn(row, !s.task && s.view === "painel" && "bg-accent-wash text-accent-ink")}
            aria-current={!s.task && s.view === "painel" ? "page" : undefined}
            onClick={() => d({ type: "task", id: null })}
          >
            <LayoutDashboard className="size-4 shrink-0" aria-hidden />
            Painel
          </button>
          <button
            className={cn(row, s.view === "inbox" && "bg-accent-wash text-accent-ink")}
            aria-current={s.view === "inbox" ? "page" : undefined}
            onClick={() => d({ type: "view", view: "inbox" })}
          >
            <Inbox className="size-4 shrink-0" aria-hidden />
            <span className="flex-1">Caixa de decisões</span>
            {scene.decisions > 0 && (
              <span className="rounded-full bg-amber-wash px-1.5 text-xs font-semibold text-amber-ink ring-1 ring-amber/40">
                <span className="sr-only">{scene.decisions} guardadas: </span>
                {scene.decisions}
              </span>
            )}
          </button>
          <button
            className={cn(row, s.view === "registro" && "bg-accent-wash text-accent-ink")}
            aria-current={s.view === "registro" ? "page" : undefined}
            onClick={() => d({ type: "view", view: "registro" })}
          >
            <ScrollText className="size-4 shrink-0" aria-hidden />
            Registro de decisões
          </button>
        </nav>

        <div className="mt-4 flex min-h-0 flex-1 flex-col">
          <h2 className="px-5 pb-1 text-xs font-medium text-fg-3">Tarefas</h2>
          <ul className="flex-1 space-y-0.5 overflow-y-auto px-3 pb-2">
            {tasks.map((t) => (
              <li key={t.id}>
                <button
                  className={cn(row, "h-auto items-start py-1.5", s.task === t.id && "bg-accent-wash")}
                  aria-current={s.task === t.id && s.view !== "planejamento" ? "true" : undefined}
                  onClick={() => d({ type: "task", id: t.id })}
                >
                  <span className="mt-[5px]"><StatusGlyph state={t.status} /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-fg">{t.title}</span>
                    <span className="mt-0.5 flex items-center gap-2 text-xs text-fg-3">
                      <Segments parts={partsOf(t)} small />
                      <span className="truncate">{t.note}</span>
                    </span>
                  </span>
                </button>
                {t.planning && (
                  <button
                    className={cn(row, "mt-0.5 h-7 pl-8", s.view === "planejamento" && "bg-accent-wash text-accent-ink")}
                    aria-current={s.view === "planejamento" ? "page" : undefined}
                    onClick={() => d({ type: "view", view: "planejamento" })}
                  >
                    <ClipboardList className="size-3.5 shrink-0" aria-hidden />
                    Planejamento
                  </button>
                )}
              </li>
            ))}
            {found.length === 0 && <li className="px-2.5 py-2 text-fg-3">Nenhuma tarefa encontrada</li>}
          </ul>
          {delivered.length > 0 && (
            <div className="px-3 pb-2">
              <h2 className="px-2 pb-1 text-xs font-medium text-fg-3">Entregues hoje</h2>
              <ul>
                {delivered.map((t) => (
                  <li key={t.id} className="flex h-8 items-center gap-2.5 px-2.5 text-fg-3">
                    <StatusGlyph state="done" label="entregue" />
                    <span className="flex-1 truncate">{t.title}</span>
                    <span className="text-xs">{t.delivered}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <p className="px-5 pb-3 text-xs text-fg-3">Limite: {active} de 3 tarefas ativas</p>
        </div>

        <div className="space-y-1 border-t border-line p-3">
          <div className="flex h-8 items-center gap-2 px-1.5 text-xs text-fg-2">
            {s.focusOn && scene.focus ? (
              <>
                <StatusGlyph state="working" size={8} label="foco ativo" />
                <span className="flex-1 whitespace-nowrap">Foco · {scene.focus}</span>
                <Button variant="outline" className="h-6 px-1.5 text-xs" onClick={() => d({ type: "focus", on: false })}>Encerrar</Button>
              </>
            ) : (
              <>
                <StatusGlyph state="stopped" size={8} label="sem foco" />
                <span className="flex-1">Sem bloco de foco</span>
                <Button variant="ghost" className="h-6 px-2 text-xs" onClick={() => d({ type: "focus", on: true })}>Iniciar</Button>
              </>
            )}
          </div>
          <div className="flex items-center gap-2 px-1">
            <Tip label="Ajustes" side="top">
              <Button variant="ghost" size="icon" aria-label="Ajustes"><Settings /></Button>
            </Tip>
            <span className="grid size-6 place-items-center rounded-full bg-selected text-xs font-semibold text-fg" aria-hidden>P</span>
            <span className="text-fg">Pedro</span>
          </div>
        </div>
      </div>
    </aside>
  )
}
