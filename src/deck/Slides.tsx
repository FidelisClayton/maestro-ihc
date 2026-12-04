import {
  AppWindow, ArrowDown, Check, MessageSquareOff, Timer, ArrowUp, BatteryLow, BellRing, Brain, CodeXml, Eye, Flag, FileText, Flame, Focus, HardDrive, Hourglass, KeyboardOff, LayoutDashboard, Loader, MessagesSquare, Moon, Network, Play, Radio, RotateCcw, ShieldCheck, Signpost, Split, Target, TriangleAlert, UserRound, Watch, type LucideIcon, Bot, Workflow, User,
} from "lucide-react"
import { useContext } from "react"
import { FreshCtx, Glyph, useClock } from "./ui"
import { hl } from "./hl"
import { Wall } from "./scenes/wall"
import "./slides.css"

export type SlideId = "persona" | "tdah" | "wall" | "thesis" | "arch" | "uml" | "paradigm" | "data"

const rv = (off: boolean, i = 0) => ({ className: "rv", "data-off": off, style: { ["--i" as string]: i } })

const Chips = ({ items, off, icons }: { items: string[]; off: boolean; icons?: LucideIcon[] }) => (
  <div className="chips">
    {items.map((c, i) => {
      const Ico = icons?.[i]
      return <span key={c} {...rv(off, i + 1)}>{Ico && <Ico size={15} strokeWidth={1.7} />}{c}</span>
    })}
  </div>
)

/** Same icons as the cards on the TDAH slide. Blue: memory, attention and follow-through; violet: focus and decisions. */
const TRAITS: [string, LucideIcon, "blue" | "violet"][] = [
  ["memória de trabalho", Brain, "blue"], ["interrupções", BellRing, "blue"], ["hiperfoco", Focus, "violet"], ["cegueira temporal", Hourglass, "blue"],
  ["dificuldade de finalizar", Flag, "blue"], ["paralisia de decisão", Split, "violet"], ["busca por complexidade", Network, "violet"],
]

function Persona({ k }: { k: number }) {
  // rows appear in three presses: g is the press that reveals the row, i its place in the stagger
  const row = (g: number, i: number, Ico: LucideIcon, label: string, body: React.ReactNode, cls = "") => (
    <div key={label} className={`prow rv ${cls}`} data-off={k < g} style={{ ["--i" as string]: 0 }}>
      <dt><Ico size={20} strokeWidth={1.6} />{label}</dt>
      <dd>{body}</dd>
    </div>
  )
  return (
    <dl className="persona">
      {row(0, 0, UserRound, "Perfil", <>29 anos<Chips items={["TDAH", "altas habilidades"]} off={k < 0} /></>)}
      {row(1, 0, CodeXml, "Conhecimento", <>
        Domina o código e domina desenvolvimento agêntico.
        <div className="bars">
          {[["Código", 95], ["Desenvolvimento agêntico", 90]].map(([l, v]) => (
            <div key={l}><small>{l}</small><span className="track"><i style={{ ["--w" as string]: `${v}%` }} /></span></div>
          ))}
        </div>
      </>)}
      {row(2, 0, Target, "Necessidades", "Entender o panorama geral do seu trabalho sem precisar ler páginas e mais páginas de texto.")}
      {row(3, 0, TriangleAlert, "Dificuldades", <div className="chips traits">
        {TRAITS.map(([t, Ico, tone], i) => <span key={t} data-tone={tone} {...rv(k < 3, i)}><Ico size={19} strokeWidth={1.7} />{t}</span>)}
      </div>)}
      {row(4, 0, LayoutDashboard, "Modelo mental esperado", "Um painel de CI e uma caixa de entrada, não um chat que ele precisa consultar.")}
      {row(5, 0, Moon, "Como Pedro se sente no fim do dia", <>
        Às 18h, os agentes trabalharam muito e {hl("[[!nenhuma tarefa foi entregue]]")}.
        <Chips items={["Frustrado: começou muito e entregou pouco", "Mente extremamente cansada", "Burnouts frequentes"]} off={k < 5} icons={[BatteryLow, Brain, Flame]} />
      </>, "calm")}
    </dl>
  )
}

export const TDAH: [LucideIcon, string, string][] = [
  [Play, "Dificuldade em começar uma tarefa", "A tela em branco e o chat vazio paralisam."],
  [Flag, "Dificuldade de finalizar", "As tarefas ficam “90% prontas”."],
  [Brain, "Memória de trabalho curta", "Esquece o que o agente fazia e o que já decidiu."],
  [BellRing, "Distrai-se fácil", "Cada notificação tira do que estava fazendo."],
  [RotateCcw, "Muita dificuldade em retomar tarefas", "Voltar de uma reunião custa minutos relendo conversas."],
  [Hourglass, "Cegueira temporal", "Perde a noção do tempo e do que ficou para trás."],
  [Focus, "Hiperfoco", "Mergulha numa tarefa e esquece os agentes bloqueados nas outras."],
  [Split, "Paralisia de decisão", "Muitas decisões pequenas esgotam a energia."],
  [FileText, "Sobrecarga com excesso de texto", "Paredes de texto exigem a memória que já está no limite."],
]

/** Press that reveals each limitation: 1–2, 3–5, then each of the "e também" four on its own. */
const TDAH_GROUP = [0, 0, 1, 1, 1, 2, 3, 4, 5]

function Tdah({ k }: { k: number }) {
  return (
    <div className="tdah">
      {TDAH.map(([Ico, t, d], i) => (
        <section key={t} {...rv(k < TDAH_GROUP[i], i - [0, 0, 2, 2, 2, 5, 6, 7, 8][i])}>
          <span className="tico"><Ico size={28} strokeWidth={1.6} /></span>
          <h3>{t}</h3>
          <p>{d}</p>
        </section>
      ))}
    </div>
  )
}

function Thesis({ k }: { k: number }) {
  return (
    <div className="thesis">
      <p className="tline">Para retomar o contexto, Pedro olha a tela. Não precisa perguntar a um agente o que aconteceu.</p>
      <div className="tpair">
        <article className="rv" data-off={k < 0}>
          <h3><span className="tico"><Eye size={28} strokeWidth={1.6} /></span>Olhar</h3>
          <p>Estado sempre visível na tela.</p>
          <ul className="mock">
            <li {...rv(k < 0, 2)}><Glyph s="working" size={12} />Tela de relatórios<small>3 agentes trabalhando</small></li>
            <li {...rv(k < 0, 3)}><Glyph s="waiting" size={12} />Bug de login<small>espera você</small></li>
            <li {...rv(k < 0, 4)}><Glyph s="done" size={12} />Exportar CSV<small>pronto</small></li>
          </ul>
        </article>
        <article className="dim rv" data-off={k < 0} style={{ ["--i" as string]: 6 }}>
          <h3><span className="tico"><MessageSquareOff size={28} strokeWidth={1.6} /></span>Perguntar</h3>
          <p>Nenhuma conversa para saber o que houve.</p>
          <div className="mock chat">
            <span className="ask">Como está a tarefa?</span>
            <i /><i /><i className="s" />
          </div>
        </article>
      </div>
      <p className="tclose rv" data-off={k < 1}><Brain size={30} strokeWidth={1.5} />A interface faz o papel da memória de trabalho.</p>
    </div>
  )
}

/* Architecture: positions in the 1440x640 stage of .arch */
type P = [number, number]
const AY = (i: number) => 30 + i * 41 + 18
const ORIGIN = (p: number): P => [190, AY(p % 10)]
/** Where each request waits inside the task orchestrator. */
const ZONE = (p: number): P => [372 + (p % 5) * 50, 346 + Math.floor(p / 5) * 26]
const SURV_P = [3, 6, 8, 11, 14, 19]
const SV = (s: number): P => [420 + (s % 3) * 66, 364 + Math.floor(s / 3) * 34]
const QUEUE = (s: number): P => [836 + s * 40, 384]
const CARD = (c: number): P => [1277, 266 + c * 111]
/** 14 requests do not reach the main orchestrator: 5 are settled by a rule, 9 repeat another request and fold into it. */
const GONE = [0, 1, 2, 4, 5, 7, 9, 10, 12, 13, 15, 16, 17, 18]
const POLICY = [2, 9, 12, 16, 18]
const MERGE: Record<number, number> = { 0: 6, 15: 6, 10: 3, 17: 3, 1: 8, 4: 11, 5: 14, 7: 19, 13: 8 }
const KIND = (p: number) => (p % 7 === 3 ? "err" : p % 3 === 0 ? "auth" : "ask")
const ARCH_END = [1000, 2300, 3000, 2000, 1800]

const clamp = (x: number) => Math.min(1, Math.max(0, x))
/** Ease-in-out for things that cross the screen: they start and stop softly. */
const io = (x: number) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2 }
/** Point at eased progress e on a quadratic curve a→b, bowed sideways by `bow` px. */
function arc(a: P, b: P, e: number, bow: number): P {
  const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1
  const cx = (a[0] + b[0]) / 2 - (dy / len) * bow, cy = (a[1] + b[1]) / 2 + (dx / len) * bow, u = 1 - e
  return [u * u * a[0] + 2 * u * e * cx + e * e * b[0], u * u * a[1] + 2 * u * e * cy + e * e * b[1]]
}
type Spot = { x: number; y: number; o: number; s: number; b: number }
const pt = ([x, y]: P, o = 1, s = 1, b = 0): Spot => ({ x, y, o, s, b })

const MERGE_AT = (p: number) => 250 + GONE.indexOf(p) * 110
const MERGE_MS = 650
const GLIDE = 2250
const SURV_GROW = (s: number, t: number) => {
  const p = SURV_P[s]
  return 1 + 0.16 * Object.entries(MERGE).filter(([q, to]) => to === p && t >= MERGE_AT(+q) + MERGE_MS).length
}

/** Where request p is at step k, t ms in. Each step settles on a state that a reload shows directly (t = Infinity). */
function spot(p: number, k: number, t: number): Spot | null {
  const s = SURV_P.indexOf(p)
  const bow = (p % 2 ? 1 : -1) * (26 + (p % 4) * 7)
  if (k === 1) {
    const d = t - (150 + p * 50)
    return d < 0 ? null : pt(arc(ORIGIN(p), ZONE(p), io(d / 900), bow), clamp(d / 140))
  }
  if (k === 2) {
    if (s >= 0) {
      const g = clamp((t - GLIDE) / 600)
      return pt(arc(ZONE(p), SV(s), io(g), 0), 1, SURV_GROW(s, t))
    }
    const d = t - MERGE_AT(p)
    if (d < 0) return pt(ZONE(p))
    if (POLICY.includes(p)) return d >= 500 ? null : pt(ZONE(p), 1 - d / 500, 1, d / 500)
    const m = d / MERGE_MS
    return m >= 1 ? null : pt(arc(ZONE(p), ZONE(MERGE[p]), io(m), bow / 2), m < 0.8 ? 1 : (1 - m) / 0.2, 1 - 0.4 * io(m))
  }
  if (s < 0 || k < 2) return null
  const grow = SURV_GROW(s, Infinity)
  if (k === 3) return pt(arc(SV(s), QUEUE(s), io((t - (200 + s * 70)) / 1000), -bow), 1, grow)
  const m = (t - (150 + s * 70)) / 900
  return m >= 1 ? null : pt(arc(QUEUE(s), CARD(s % 2), io(m), bow / 2), m < 0.85 ? 1 : (1 - m) / 0.15, grow - 0.4 * io(m))
}

const BULLETS_T = ["Coordena os agentes", "Junta pedidos repetidos", "Resolve o trivial por política ou decisão anterior", "Consolida tudo para uma revisão única"]
const BULLETS_M = ["Mostra onde focar e a visão do dia", "Decide quando cada pedido chega a Pedro", "Segura pedidos durante o bloco de foco", "Gera o relatório de progresso do time"]
const COUNTS = ["10 agentes trabalhando em paralelo", "20 pedidos de decisão", "20 pedidos → 6 depois do filtro", "20 pedidos → 6 em espera no bloco de foco"]

function Arch({ k }: { k: number }) {
  const t = useClock(k, ARCH_END[k])
  const hold = k === 3
  return (
    <div className="arch">
      <svg className="aedges" viewBox="0 0 1440 640" aria-hidden>
        <g className="rv" data-off={k < 3}><path d="M640 235H786" /><path className="head" d="M778 230L786 235L778 240" /></g>
        <g className="rv" data-off={k < 4}><path d="M1100 235H1236" /><path className="head" d="M1228 230L1236 235L1228 240" /></g>
      </svg>
      <span className="elab rv" data-off={k < 3} style={{ insetInlineStart: 640, insetBlockStart: 186 }}>filtra</span>
      <span className="elab two rv" data-off={k < 4} style={{ insetInlineStart: 1100, insetBlockStart: 178 }}>escolhe o<br />momento</span>

      {Array.from({ length: 10 }, (_, i) => (
        <div key={i} className="anode rv" data-off={k === 0 && t < 40} style={{ insetBlockStart: 30 + i * 41, ["--i" as string]: i + 1 }}>
          <Glyph s={k > 1 || (k === 1 && t >= 150 + i * 50 + 60) ? "waiting" : "working"} size={12} />Agente {i + 1}
        </div>
      ))}

      <section className="abox" data-off={k < 1} style={{ insetInlineStart: 330, inlineSize: 310 }}>
        <h3>Orquestrador da tarefa</h3>
        <small>um por tarefa</small>
        <ul>{BULLETS_T.map((b, i) => <li key={b} className="rv" data-off={k < 2} style={{ ["--i" as string]: i * 2 }}>{b}</li>)}</ul>
      </section>

      <section className="abox" data-off={k < 3} style={{ insetInlineStart: 790, inlineSize: 310 }}>
        <h3>Orquestrador principal</h3>
        <small>um acima de todas as tarefas</small>
        <ul>{BULLETS_M.map((b) => <li key={b}>{b}</li>)}</ul>
        <div className="queue" data-hold={hold}><Timer size={14} strokeWidth={1.8} />bloco de foco</div>
      </section>

      <section className="abox pedro" data-off={k < 4} style={{ insetInlineStart: 1236, inlineSize: 204 }}>
        <h3><UserRound size={20} strokeWidth={1.7} />Pedro</h3>
        <small>um cartão visual por decisão, responde por atalho</small>
        {["Qual biblioteca de gráficos?", "CSV vazio precisa de teste?"].map((c, i) => (
          <div key={c} className="dcard2 rv" data-off={k < 4 || t < 750 + i * 140} style={{ ["--i" as string]: 0 }}><kbd>{i + 1}</kbd>{c}</div>
        ))}
      </section>

      {Array.from({ length: 20 }, (_, p) => {
        const sp = spot(p, k, t)
        if (!sp) return null
        const { x, y, o, s, b } = sp
        return b > 0 ? (
          <span key={p} className="burst" style={{ transform: `translate(${x - 9}px, ${y - 9}px) scale(${0.6 + b * 0.6})`, opacity: o }}><Check size={16} strokeWidth={2.4} /></span>
        ) : (
          <i key={p} className={`pt ${KIND(p)}`} style={{ transform: `translate(${x - 6}px, ${y - 6}px) scale(${s})`, opacity: o }} />
        )
      })}

      <div className="legend rv" data-off={k < 1}>
        <span><i className="pt ask" />perguntas</span><span><i className="pt auth" />autorizações</span><span><i className="pt err" />erros</span>
      </div>
      <div className="counter">
        {[...COUNTS, ""].map((c, n) => (
          <span key={n} className="rv" data-off={k !== n}>{n === 4 ? <><b>20 pedidos</b> → <b>2 decisões</b></> : c}</span>
        ))}
      </div>
      <p className="afoot rv" data-off={k < 4}>Nenhum dos dois é um chat para consultar. Eles organizam o que a tela mostra.</p>
    </div>
  )
}

type N = { id: string; lane: number; col: number; t: string; kind?: "start" | "end" | "choice" | "pedro" }
const LANES = ["Agente", "Orq. da tarefa", "Orq. principal", "Pedro"]
const LANE_ICONS = [Bot, Workflow, Network, User]
const NODES: N[] = [
  { id: "a", lane: 0, col: 0, t: "Tem uma dúvida", kind: "start" },
  { id: "b", lane: 1, col: 1, t: "Recebe o pedido" },
  { id: "c", lane: 1, col: 2, t: "Já decidido ou política?", kind: "choice" },
  { id: "d", lane: 1, col: 3, t: "Responde pela regra" },
  { id: "e", lane: 2, col: 3, t: "Agrupa e segura até o fim do foco" },
  { id: "f", lane: 3, col: 4, t: "Decide com 1 tecla", kind: "pedro" },
  { id: "g", lane: 2, col: 5, t: "Registra a decisão" },
  { id: "h", lane: 1, col: 6, t: "Repassa aos agentes" },
  { id: "i", lane: 0, col: 7, t: "Segue o trabalho", kind: "end" },
]
const EDGES: [string, string, string?][] = [["a", "b"], ["b", "c"], ["c", "d", "sim"], ["c", "e", "não"], ["d", "i"], ["e", "f"], ["f", "g"], ["g", "h"], ["h", "i"]]
const X0 = 200, DX = 165, NW = 144, NH = 68, LH = 160
const cx = (n: N) => X0 + n.col * DX
const cy = (n: N) => n.lane * LH + LH / 2

function Edge({ a, b, label, off }: { a: N; b: N; label?: string; off: boolean }) {
  const x2 = cx(b) - NW / 2, y2 = cy(b)
  const down = a.kind === "choice" && b.lane > a.lane
  const x1 = cx(a) + (a.kind === "start" ? 12 : a.kind === "choice" ? 70 : NW / 2), y1 = cy(a)
  const mx = (x1 + x2) / 2
  // the "não" branch leaves the diamond's bottom point, the others leave the right side
  const d = down ? `M${cx(a)} ${y1 + 44}V${y2}H${x2}` : y1 === y2 ? `M${x1} ${y1}H${x2}` : `M${x1} ${y1}H${mx}V${y2}H${x2}`
  const lx = down ? cx(a) + 10 : a.kind === "choice" ? cx(a) + 34 : x1 + 4
  const ly = down ? y1 + 66 : a.kind === "choice" ? y1 - 30 : y1 - 10
  return (
    <g className="edge" data-off={off}>
      <path d={d} pathLength={1} />
      <path d={`M${x2 - 8} ${y2 - 5}L${x2} ${y2}L${x2 - 8} ${y2 + 5}`} className="head" />
      {label && <text className="elabel" x={lx} y={ly}>{label}</text>}
    </g>
  )
}

// one press per step: lanes first, then the nodes in reading order, then the way back
const GROUP: Record<string, number> = { a: 1, b: 1, c: 2, d: 3, e: 4, f: 5, g: 6, h: 7, i: 7 }

function Uml({ k }: { k: number }) {
  const by = Object.fromEntries(NODES.map((n) => [n.id, n]))
  const W = 1440
  const fresh = useContext(FreshCtx)
  return (
    <svg className="uml" viewBox={`0 0 ${W} ${LH * 4}`} role="img" aria-label="Diagrama de atividades da triagem, com quatro raias">
      {LANES.map((l, i) => (
        <g key={l} className="lanein" data-still={!fresh} style={{ ["--i" as string]: i }}>
          <rect x="0" y={i * LH} width={W} height={LH} className="lane" />
          {(() => { const Icon = LANE_ICONS[i]; return <Icon x={16} y={i * LH + 13} width={22} height={22} className={i === 3 ? "lli me" : "lli"} aria-hidden /> })()}
          <text x="48" y={i * LH + 30} className="ll">{l}</text>
        </g>
      ))}
      {EDGES.map(([a, b, l]) => <Edge key={a + b} a={by[a]} b={by[b]} label={l} off={k < Math.max(GROUP[a], GROUP[b])} />)}
      {NODES.map((n) => (
        <g key={n.id} className="node" data-kind={n.kind} data-off={k < GROUP[n.id]}>
          {n.kind === "start" ? <circle cx={cx(n)} cy={cy(n)} r="12" className="dot" /> : null}
          {n.kind === "start" ? null : n.kind === "choice" ? (
            <path d={`M${cx(n)} ${cy(n) - 44}L${cx(n) + 70} ${cy(n)}L${cx(n)} ${cy(n) + 44}L${cx(n) - 70} ${cy(n)}Z`} className="box" />
          ) : (
            <rect x={cx(n) - NW / 2} y={cy(n) - NH / 2} width={NW} height={NH} rx="12" className="box" />
          )}
          {n.kind === "start" ? (
            <text x={cx(n)} y={cy(n) - 26} textAnchor="middle">{n.t}</text>
          ) : (
            <text x={cx(n)} y={cy(n)} textAnchor="middle" dominantBaseline="middle">
              {wrap(n.t, n.kind === "choice" ? 12 : 14).map((t, k, a) => <tspan key={k} x={cx(n)} dy={k === 0 ? `${-(a.length - 1) * 0.6}em` : "1.2em"}>{t}</tspan>)}
            </text>
          )}
        </g>
      ))}
    </svg>
  )
}

function wrap(t: string, max: number): string[] {
  const out: string[] = []
  let cur = ""
  for (const w of t.split(" ")) {
    if ((cur + " " + w).trim().length > max) { out.push(cur); cur = w } else cur = (cur + " " + w).trim()
  }
  out.push(cur)
  return out
}

const PARADIGMS: [LucideIcon, string, string, number, string][] = [
  [AppWindow, "GUI", "Janelas, ícones de status e manipulação direta das decisões.", 1, "principal"],
  [Radio, "Ubíqua e pervasiva", "O orquestrador segura pedidos e resolve os triviais: “a tecnologia age por mim”. Inspirado, não ubíquo.", 0.5, "em parte"],
  [Watch, "Vestível e tangível", "Não se aplicam ao protótipo. Extensão possível: aviso no smartwatch só para pedidos urgentes.", 0, "não se aplica"],
]
const LENSES: [LucideIcon, string, string][] = [
  [Brain, "Engenharia cognitiva", "O que Pedro precisa pensar: golfos de execução e de avaliação, memória, atenção."],
  [Signpost, "Engenharia semiótica", "O que o designer comunica: signos de status, a metáfora do maestro, canal e código."],
]

function Paradigm({ k }: { k: number }) {
  return (
    <div className="two">
      <div className="pcol">
        {PARADIGMS.map(([Ico, t, d, lv, tag], i) => (
          <article key={t} className="pcard rv" data-off={k < 0} style={{ ["--i" as string]: i * 3 }}>
            <Ico size={30} strokeWidth={1.5} />
            <div>
              <h3>{t}<em>{tag}</em></h3>
              <p>{d}</p>
              <span className="meter"><i style={{ ["--w" as string]: lv }} /></span>
            </div>
          </article>
        ))}
      </div>
      <div className="pcol">
        {LENSES.map(([Ico, t, d], i) => (
          <article key={t} className="pcard lens rv" data-off={k < 0} style={{ ["--i" as string]: 9 + i * 3 }}>
            <Ico size={30} strokeWidth={1.5} />
            <div><h3>{t}</h3><p>{d}</p></div>
          </article>
        ))}
      </div>
    </div>
  )
}

const METRICS: [string, boolean][] = [
  ["Tempo até decidir", false], ["Interrupções evitadas", true], ["Perguntas de status", false], ["Decisões reabertas", false], ["Tarefas entregues", true],
]
const CARE: [LucideIcon, string][] = [
  [HardDrive, "Dados locais: ficam com Pedro."],
  [KeyboardOff, "Sem registro de teclas."],
  [Eye, "Pedro vê e controla tudo."],
  [ShieldCheck, "O Maestro segura pedidos para proteger o foco, não para capturar atenção."],
]

function Data({ k }: { k: number }) {
  return (
    <div className="three">
      <section {...rv(k < 0)}>
        <h3>O que o harness mede</h3>
        <ul>
          {METRICS.map(([t, up], i) => (
            <li key={t} {...rv(k < 0, i + 1)}>
              <span className="trend">{up ? <ArrowUp size={16} strokeWidth={2} /> : <ArrowDown size={16} strokeWidth={2} />}</span>
              {t}
            </li>
          ))}
        </ul>
        <small className="hint">Seta: o sentido em que o número deve ir.</small>
      </section>
      <section {...rv(k < 0, 6)}>
        <h3>Como melhora a experiência</h3>
        <div className="cause">
          <p><b>Tempo até decidir e decisões reabertas caem</b></p>
          <p className="then"><Glyph s="done" size={14} />o agrupamento funciona</p>
        </div>
        <div className="cause">
          <p><b>Perguntas de status sobem</b></p>
          <p className="then"><TriangleAlert size={16} strokeWidth={1.8} />o painel não diz o estado</p>
        </div>
      </section>
      <section {...rv(k < 1)}>
        <h3>Cuidados éticos</h3>
        <ul>
          {CARE.map(([Ico, t], i) => <li key={t} {...rv(k < 1, i + 1)}><Ico size={20} strokeWidth={1.6} />{t}</li>)}
        </ul>
      </section>
    </div>
  )
}

export function Slide({ id, k }: { id: SlideId; k: number }) {
  return (
    <div className="slide" data-id={id}>
      {id === "persona" && <Persona k={k} />}
      {id === "tdah" && <Tdah k={k} />}
      {id === "wall" && <Wall k={k} />}
      {id === "thesis" && <Thesis k={k} />}
      {id === "arch" && <Arch k={k} />}
      {id === "uml" && <Uml k={k} />}
      {id === "paradigm" && <Paradigm k={k} />}
      {id === "data" && <Data k={k} />}
    </div>
  )
}

/* ---------- a generic, unbranded agent harness: long task list, nearly empty chat ---------- */
const PROJ = ["relatorios-financeiro", "auth-service", "app-mobile", "infra"]
const TITLES = [
  "Corrigir renovação do token", "Tela de relatórios", "Refatorar o módulo de login", "Revisar PR #512", "Migrar o banco de testes",
  "Atualizar dependências", "Gráfico mensal de vendas", "Erro 500 ao exportar CSV", "Ajustar o cache de sessão", "Escrever testes do logout",
  "Padronizar datas no formato BR", "Investigar timeout na API", "Limpar branches antigas", "Documentar a rota de login", "Corrigir conflito de merge",
  "Otimizar a consulta de vendas", "Revisar permissões de admin", "Tela de configurações", "Migração da tabela de usuários", "Lint: remover avisos",
  "Notificações push", "Corrigir build do CI", "Renomear variáveis de ambiente", "Testar o fluxo de recuperação de senha", "Agendar o job de relatórios",
  "Substituir a biblioteca de datas", "Falha intermitente no teste de login", "Atualizar o README", "Mapear dependências", "Cobertura de testes do token",
  "Revisar logs de erro", "Subir o ambiente de homologação", "Ajustar o tema escuro", "Corrigir o scroll da lista", "Revisar o plano de rollback", "Automatizar o deploy",
]
const AGO = ["agora", "2 min", "5 min", "12 min", "31 min", "1 h", "2 h", "ontem", "ontem", "2 d"]

// Callouts pop in one after another; the gaps shrink so the pile-up accelerates.
const POP = [0, 420, 740, 980, 1160, 1300]

export function Harness({ k }: { k: number }) {
  // press 1 shows the grey blocks, then the sidebar replaces them after a beat
  const t = useClock(k, k === 0 ? 1100 : 0)
  const side = k > 0 || t >= 600
  const bar = (key: string, x: number, y: number, w: number, h: number, on: boolean) => (
    <i key={key} className="sk" data-on={on} style={{ insetInlineStart: x, insetBlockStart: y, inlineSize: w, blockSize: h }} />
  )
  // chip x, y, title, limitation; line from the chip to the part of the window it is about (x1, y1, x2, y2)
  const marks: [number, number, string, string, [number, number, number, number]][] = [
    [370, 36, "36 tarefas, nenhum estado visível", "memória de trabalho · retomar tarefas", [372, 80, 326, 150]],
    [370, 124, "notificações espalhadas", "distração", [372, 166, 322, 246]],
    [900, 150, "chat vazio", "dificuldade em começar", [980, 208, 980, 309]],
    [370, 556, "nada mostra o que falta", "dificuldade de finalizar", [372, 584, 326, 584]],
    [760, 556, "status só perguntando", "memória de trabalho", [845, 556, 845, 422]],
  ]
  return (
    <div className="harness">
      <aside className="hside">
        {PROJ.map((pj, g) => (
          <div key={pj}>
            <h5 {...rv(!side, g * 9)}>{pj}</h5>
            {TITLES.slice(g * 9, g * 9 + 9).map((t, j) => {
              const i = g * 9 + j
              const unread = i % 5 === 2 || i % 7 === 0
              const spin = i % 11 === 4
              return (
                <div key={t} className="hrow rv" data-off={!side} style={{ ["--i" as string]: i }}>
                  <span className="hs">{spin ? <Loader size={12} className="spin" /> : unread ? <b className="udot" /> : null}</span>
                  <span className="ht">{t}</span>
                  <small>{AGO[i % 10]}</small>
                </div>
              )
            })}
          </div>
        ))}
        {Array.from({ length: 14 }, (_, i) => bar("s" + i, 16, 18 + i * 28, 90 + ((i * 53) % 170), 10, !side))}
      </aside>
      <main className="hmain">
        <h2 {...rv(k < 1)}>O que vamos construir?</h2>
        <div className="composer rv" data-off={k < 1}>
          <span>Peça algo ao agente…</span>
          <button tabIndex={-1} aria-hidden><ArrowUp size={16} /></button>
        </div>
        {bar("ct", 280, 232, 230, 22, k < 1)}
        {bar("c", 75, 285, 640, 110, k < 1)}
      </main>
      <svg className="mlines" viewBox="0 0 1120 664" aria-hidden>
        {marks.map(([, , t, , [x1, y1, x2, y2]], i) => (
          <g key={t} className="rv pop" data-off={k < 2} style={{ ["--i" as string]: i * 3 + 1, transitionDelay: k >= 2 ? `${POP[i] + 80}ms` : undefined }}>
            <path d={`M${x1} ${y1}L${x2} ${y2}`} pathLength={1} />
            <circle cx={x2} cy={y2} r="3.5" />
          </g>
        ))}
      </svg>
      {marks.map(([x, y, t, l], i) => (
        <div key={t} className="mark rv pop" data-off={k < 2} style={{ insetInlineStart: x, insetBlockStart: y, ["--i" as string]: i * 3, transitionDelay: k >= 2 ? `${POP[i]}ms` : undefined }}>
          <b>{t}</b>
          <small>{l}</small>
        </div>
      ))}
    </div>
  )
}
