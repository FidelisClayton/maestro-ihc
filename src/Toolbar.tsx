import { PanelLeft, PanelRight, Moon, Sun, Undo2 } from "lucide-react"
import { Button } from "~/components/ui/button"
import { Tip } from "~/components/ui/tooltip"
import { Keys } from "./parts"
import { useStore } from "./store"
import { useMobile } from "./useMobile"

export function Toolbar() {
  const { s, d, scene } = useStore()
  const m = useMobile()
  const title = s.task ? scene.tasks.find((t) => t.id === s.task)!.title : { painel: "Painel", inbox: "Caixa de decisões", registro: "Registro de decisões", planejamento: "Planejamento · Tela de relatórios" }[s.view]
  return (
    <header className="@container relative z-10 h-[52px] shrink-0 border-b border-line bg-window px-3 max-shell:h-[calc(52px+env(safe-area-inset-top))] max-shell:pt-[env(safe-area-inset-top)]">
      <div className="flex h-full items-center justify-between gap-4">
      <h1 className="truncate text-[15px] font-semibold" style={{ paddingInlineStart: m ? 4 : s.sidebar ? 8 : 116 }}>{title}</h1>
      <div className="flex items-center justify-end gap-1">
        <Tip label="Voltar ao ponto em que você parou">
          <Button variant="outline" className="gap-2 max-shell:w-11 max-shell:px-0" aria-keyshortcuts="Control+Backspace" onClick={() => d({ type: "resume", how: "click" })}>
            <Undo2 className="size-3.5" />
            <span className="max-shell:sr-only">Onde eu estava?</span>
            <span className="hidden @min-[900px]:inline-flex max-shell:!hidden"><Keys /></span>
          </Button>
        </Tip>
        <Tip label={s.theme === "dark" ? "Tema claro" : "Tema escuro"}>
          <Button size="icon" aria-label={s.theme === "dark" ? "Usar tema claro" : "Usar tema escuro"} onClick={() => d({ type: "theme" })}>
            {s.theme === "dark" ? <Sun /> : <Moon />}
          </Button>
        </Tip>
        <Tip label={s.inspector ? "Ocultar painel ao vivo" : "Mostrar painel ao vivo"}>
          <Button size="icon" aria-label={m ? "Detalhes" : "Alternar painel ao vivo"} aria-pressed={s.inspector} onClick={() => d({ type: "inspector" })}>
            <PanelRight />
          </Button>
        </Tip>
      </div>
      </div>
    </header>
  )
}

export function WindowChrome() {
  const { s, d } = useStore()
  if (useMobile()) return null
  return (
    <div className="pointer-events-none fixed top-0 left-0 z-30 flex h-[52px] items-center gap-2 pl-4">
      <div className="flex gap-2" aria-hidden>
        <span className="size-3 rounded-full bg-fg/25" />
        <span className="size-3 rounded-full bg-fg/25" />
        <span className="size-3 rounded-full bg-fg/25" />
      </div>
      <Tip label={s.sidebar ? "Ocultar barra lateral" : "Mostrar barra lateral"}>
        <Button className="pointer-events-auto ml-3" size="icon" aria-label="Alternar barra lateral" aria-pressed={s.sidebar} onClick={() => d({ type: "sidebar" })}>
          <PanelLeft />
        </Button>
      </Tip>
    </div>
  )
}
