import { Inbox, LayoutDashboard, ListChecks, ScrollText } from "lucide-react"
import { cn } from "~/lib/utils"
import { useStore } from "./store"

/** Bottom tab bar of the phone shell. "Tarefas" opens the drawer with the task list. */
export function TabBar() {
  const { s, d, scene } = useStore()
  const onPainel = !s.task && s.view === "painel"
  const tabs = [
    { id: "painel", label: "Painel", Icon: LayoutDashboard, on: onPainel && !s.sidebar, go: () => { d({ type: "sidebar", open: false }); d({ type: "task", id: null }) } },
    { id: "caixa", label: "Caixa", Icon: Inbox, on: s.view === "inbox" && !s.sidebar, badge: scene.decisions, go: () => { d({ type: "sidebar", open: false }); d({ type: "view", view: "inbox" }) } },
    { id: "tarefas", label: "Tarefas", Icon: ListChecks, on: s.sidebar || !!s.task || s.view === "planejamento", go: () => d({ type: "sidebar" }) },
    { id: "registro", label: "Registro", Icon: ScrollText, on: s.view === "registro" && !s.sidebar, go: () => { d({ type: "sidebar", open: false }); d({ type: "view", view: "registro" }) } },
  ]
  return (
    <nav aria-label="Navegação" className="relative z-[51] flex shrink-0 border-t border-line bg-window pb-[env(safe-area-inset-bottom)]">
      {tabs.map(({ id, label, Icon, on, badge, go }) => (
        <button
          key={id}
          aria-current={on ? "page" : undefined}
          onClick={go}
          className={cn("relative flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 text-[11px] font-medium active:scale-[0.97] motion-safe:transition-transform motion-safe:duration-150", on ? "text-accent-ink" : "text-fg-3")}
        >
          <span className="relative">
            <Icon className="size-5" aria-hidden />
            {!!badge && (
              <span className="absolute -top-1 left-3 min-w-4 rounded-full bg-amber-wash px-1 text-center text-[11px] leading-4 font-semibold text-amber-ink ring-1 ring-amber/40">
                <span className="sr-only">{badge} guardadas: </span>{badge}
              </span>
            )}
          </span>
          {label}
        </button>
      ))}
    </nav>
  )
}
