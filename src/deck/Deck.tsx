import { useEffect, useRef, useState } from "react"
import { Evolution } from "./Evolution"
import { AppTour } from "./AppTour"
import { FlowLeft, FlowRight } from "./Flows"
import { ACTS, CLOSE_K, EVO_K, REGIONS, STEPS, type Step } from "./steps"
import { Harness, Slide, TDAH, type SlideId } from "./Slides"
import { FreshCtx, Glyph, Layer, finishers } from "./ui"

const N = STEPS.length
const APP0 = STEPS.findIndex((x) => x.scene === "app")
const read = () => Math.min(N - 1, Math.max(0, (parseInt(location.hash.slice(1)) || 1) - 1))

type Geo = { x: number; y: number; w: number; h: number; show: boolean }
const hidden: Geo = { x: 400, y: 220, w: 800, h: 600, show: false }

function geo(s: Step): { a: Geo; b: Geo; bar: boolean } {
  if (s.scene === "evo") return { a: { x: 120, y: 190, w: 1360, h: 690, show: true }, b: hidden, bar: true }
  if (s.scene === "harness") return { a: { x: 240, y: 170, w: 1120, h: 700, show: true }, b: hidden, bar: true }
  if (s.scene === "app") {
    const full = !!REGIONS[s.region!]?.full
    return { a: full ? { x: 240, y: 170, w: 1120, h: 700, show: true } : { x: 40, y: 170, w: 960, h: 700, show: true }, b: hidden, bar: false }
  }
  if (s.scene === "flow") {
    const both = !!s.both
    return {
      a: both ? { x: 40, y: 190, w: 740, h: 690, show: true } : { x: 300, y: 190, w: 1000, h: 690, show: true },
      b: both ? { x: 820, y: 190, w: 740, h: 690, show: true } : { x: 1100, y: 190, w: 740, h: 690, show: false },
      bar: true,
    }
  }
  return { a: { x: 400, y: 260, w: 800, h: 420, show: false }, b: hidden, bar: true }
}

const style = (g: Geo) => ({ insetInlineStart: g.x, insetBlockStart: g.y, inlineSize: g.w, blockSize: g.h })

function Caption({ s }: { s: Step }) {
  const [prev, setPrev] = useState<Step | null>(null)
  const cur = useRef(s)
  useEffect(() => {
    if (cur.current === s) return
    const same = cur.current.era === s.era && cur.current.title === s.title
    if (same) {
      cur.current = s
      return
    }
    setPrev(cur.current)
    cur.current = s
    const t = setTimeout(() => setPrev(null), 500)
    return () => clearTimeout(t)
  }, [s])
  const one = (x: Step, out: boolean) =>
    x.title ? (
      <div className="cap" data-out={out} key={`${x.era}${x.title}${out}`}>
        <span className="era">{x.era}</span>
        <h2>{x.title}</h2>
        {x.line && <p>{x.line}</p>}
      </div>
    ) : null
  return (
    <div className="caps">
      {prev && one(prev, true)}
      {one(s, false)}
    </div>
  )
}

export function Deck() {
  const [st, setSt] = useState({ i: read(), fresh: false })
  const [sc, setSc] = useState(1)
  const s = STEPS[st.i]

  const next = () => {
    if (finishers.size) return [...finishers].forEach((f) => f())
    setSt((v) => ({ i: Math.min(N - 1, v.i + 1), fresh: true }))
  }
  const prev = () => setSt((v) => ({ i: Math.max(0, v.i - 1), fresh: false }))

  useEffect(() => {
    const fit = () => setSc(Math.min(innerWidth / 1600, innerHeight / 900))
    fit()
    addEventListener("resize", fit)
    return () => removeEventListener("resize", fit)
  }, [])
  useEffect(() => {
    history.replaceState(null, "", `#${st.i + 1}`)
  }, [st.i])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      if (["ArrowRight", " ", "PageDown"].includes(e.key)) next()
      else if (["ArrowLeft", "PageUp"].includes(e.key)) prev()
      else if (e.key === "Home") setSt({ i: 0, fresh: false })
      else return
      e.preventDefault()
    }
    // Right click goes back, like a presentation clicker; the browser menu is suppressed.
    const onMenu = (e: MouseEvent) => {
      e.preventDefault()
      prev()
    }
    addEventListener("keydown", onKey)
    addEventListener("contextmenu", onMenu)
    return () => {
      removeEventListener("keydown", onKey)
      removeEventListener("contextmenu", onMenu)
    }
  }, [])

  const g = geo(s)
  const actStart = STEPS.findIndex((x) => x.act === s.act)
  const [appLoaded, setAppLoaded] = useState(false)
  useEffect(() => {
    if (st.i >= APP0 - 2) setAppLoaded(true)
  }, [st.i])
  const region = s.scene === "app" ? s.region! : null
  const info = region && !REGIONS[region]?.full ? REGIONS[region] : null
  const size: [number, number] = [g.a.w, g.a.h]
  const flow = s.scene === "flow"
  const lastSlide = useRef<SlideId>("persona")
  const lastK = useRef(0)
  if (s.slide) {
    lastSlide.current = s.slide
    lastK.current = s.k ?? 0
  }
  const winTitle = s.scene === "evo" ? ["session.py", "session.py", "session.py", "session.py · chat", "3 arquivos · chat", "agente", "agentes", "agentes"][s.p!] : s.scene === "harness" ? "Harness · tarefas" : flow ? "Harness tradicional" : ""

  return (
    <FreshCtx.Provider value={st.fresh}>
      <div className="deck" onClick={next}>
        <div className="prog" aria-hidden>
          {ACTS.map((a, ai) => {
            const idx = STEPS.map((x, i) => (x.act === ai ? i : -1)).filter((i) => i >= 0)
            const done = idx.filter((i) => i <= st.i).length
            return <i key={a} style={{ flexGrow: idx.length }}><b style={{ transform: `scaleX(${done / idx.length})` }} /></i>
          })}
        </div>
        <div className="where">Ato {s.act + 1} · {ACTS[s.act]} · {st.i - actStart + 1}/{STEPS.filter((x) => x.act === s.act).length}</div>
        <div className="stage" style={{ transform: `translate(-50%, -50%) scale(${sc})` }}>
          <Caption s={s} />

          <Layer on={s.scene === "hero"} className="hero">
            <h1>Maestro</h1>
            <p>Como a interface do desenvolvedor evoluiu — e o que falta agora</p>
            <small>Clayton Fidelis · Interação Humano-Computador</small>
          </Layer>

          <div className="win" data-show={g.a.show} data-bar={g.bar} style={style(g.a)}>
            <div className="bar"><i /><i /><i /><span>{winTitle}</span></div>
            <div className="body">
              <Layer on={s.scene === "evo"}><Evolution p={s.p ?? 7} k={s.k ?? (s.p === undefined ? EVO_K[7] - 1 : 0)} /></Layer>
              {appLoaded && <AppTour region={region} size={size} on={s.scene === "app"} />}
              <Layer on={s.scene === "harness"}><Harness k={s.k ?? 0} /></Layer>
              <Layer on={flow}><FlowLeft flow={s.flow ?? 0} k={s.k ?? 0} /></Layer>
            </div>
          </div>

          <div className="win maestro" data-show={g.b.show} data-bar style={style(g.b)}>
            <div className="bar"><i /><i /><i /><span>Maestro</span></div>
            <div className="body"><Layer on={flow && g.b.show}><FlowRight flow={s.flow ?? 0} k={s.k ?? 0} /></Layer></div>
          </div>

          <div className="notes" data-on={!!info} key={region}>
            {info && (
              <>
                {([["O que é", info.o], ["Por que existe", info.w], [`Conceito de IHC · ${info.eng}`, info.c], ["Como ajuda o Pedro", info.p]] as const).map(([l, t], i) => (
                  <section key={l} style={{ ["--i" as string]: i }}>
                    <h4>{l}</h4>
                    <p>{t}</p>
                  </section>
                ))}
                {info.lim && (
                  <section style={{ ["--i" as string]: 4 }}>
                    <h4>Limitação do TDAH</h4>
                    <div className="chips lim">
                      {info.lim.map((i) => {
                        const [Ico, name] = TDAH[i]
                        return <span key={name}><Ico size={15} strokeWidth={1.7} />{name}</span>
                      })}
                    </div>
                  </section>
                )}
              </>
            )}
          </div>

          <Layer on={s.scene === "slide"}><Slide id={lastSlide.current} k={lastK.current} key={lastSlide.current} /></Layer>

          <Layer on={s.scene === "close"} className="close">
            <h1>A interface diz o estado.</h1>
            <ul>
              {[
                ["Planejar sem ser interrompido", "As perguntas esperam em lote até Pedro chamar."],
                ["Decidir uma vez", "Pedidos iguais viram um cartão, com recomendada e registro."],
                ["Entregar o que começou", "O limite de 3 tarefas ativas e o “Você parou aqui” levam cada uma até o fim."],
              ].map(([t, d], i) => (
                <li key={t} className="rv" data-off={(s.k ?? CLOSE_K) < 1} style={{ transitionDelay: `${i * 160}ms` }}><Glyph s="done" size={12} /><b>{t}</b><span>{d}</span></li>
              ))}
            </ul>
            <a className="rv" data-off={(s.k ?? CLOSE_K) < 1} style={{ transitionDelay: "480ms" }} href="./index.html" onClick={(e) => e.stopPropagation()}>Abrir o protótipo</a>
          </Layer>
        </div>
      </div>
    </FreshCtx.Provider>
  )
}
