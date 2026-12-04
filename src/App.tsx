import { useEffect } from "react"
import { TooltipProvider } from "~/components/ui/tooltip"
import { Inspector } from "./Inspector"
import { Main } from "./Main"
import { ResumeCard } from "./ResumeCard"
import { ScenesPill } from "./ScenesPill"
import { Sidebar } from "./Sidebar"
import { TabBar } from "./MobileNav"
import { StoreProvider, useStore } from "./store"
import { useMobile } from "./useMobile"
import { Toolbar, WindowChrome } from "./Toolbar"

/** Phone shell glue: scrim behind drawer and sheet, both closed whenever the view changes. */
function Shell() {
  const m = useMobile()
  const { s, d } = useStore()
  useEffect(() => {
    if (!m) return
    d({ type: "sidebar", open: false })
    d({ type: "inspector", open: false })
  }, [m, s.task, s.view]) // eslint-disable-line react-hooks/exhaustive-deps
  const open = m && (s.sidebar || s.inspector)
  return (
    <>
      <WindowChrome />
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Toolbar />
        <div className="flex min-h-0 flex-1">
          <Main />
          <Inspector />
        </div>
        {m && <TabBar />}
      </div>
      {m && (
        <div
          aria-hidden
          data-open={open}
          onClick={() => { d({ type: "sidebar", open: false }); d({ type: "inspector", open: false }) }}
          className={`scrim fixed inset-0 z-40 bg-black/50 ${open ? "opacity-100" : "pointer-events-none opacity-0"}`}
        />
      )}
    </>
  )
}

export default function App() {
  return (
    <StoreProvider>
      <TooltipProvider delay={300} closeDelay={0}>
        <div className="flex h-dvh overflow-clip bg-window">
          <Shell />
        </div>
        <ResumeCard />
        <ScenesPill />
      </TooltipProvider>
    </StoreProvider>
  )
}
