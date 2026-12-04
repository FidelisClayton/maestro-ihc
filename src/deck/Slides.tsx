import { Glyph } from "./ui"

export type SlideId = "persona" | "uml" | "paradigm" | "data"

const Rows = ({ rows }: { rows: [string, string][] }) => (
  <dl className="rows">
    {rows.map(([k, v], i) => (
      <div key={k} style={{ ["--i" as string]: i }}>
        <dt>{k}</dt>
        <dd>{v}</dd>
      </div>
    ))}
  </dl>
)

type N = { id: string; lane: number; col: number; t: string; kind?: "start" | "end" | "choice" | "pedro" }
const LANES = ["Agente", "Orq. da tarefa", "Orq. principal", "Pedro"]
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
const X0 = 230, DX = 175, NW = 140, NH = 64, LH = 160
const cx = (n: N) => X0 + n.col * DX
const cy = (n: N) => n.lane * LH + LH / 2

function Edge({ a, b, label, i }: { a: N; b: N; label?: string; i: number }) {
  const x1 = cx(a) + NW / 2, y1 = cy(a), x2 = cx(b) - NW / 2, y2 = cy(b)
  const mx = (x1 + x2) / 2
  const d = y1 === y2 ? `M${x1} ${y1}H${x2}` : `M${x1} ${y1}H${mx}V${y2}H${x2}`
  return (
    <g className="edge" style={{ ["--i" as string]: i }}>
      <path d={d} pathLength={1} />
      <path d={`M${x2 - 8} ${y2 - 5}L${x2} ${y2}L${x2 - 8} ${y2 + 5}`} className="head" />
      {label && <text textAnchor={y1 === y2 ? "start" : "end"} x={y1 === y2 ? x2 + 4 : mx - 8} y={y1 === y2 ? y2 - NH / 2 - 8 : y1 + 34}>{label}</text>}
    </g>
  )
}

function Uml() {
  const by = Object.fromEntries(NODES.map((n) => [n.id, n]))
  const W = X0 + 8 * DX
  return (
    <svg className="uml" viewBox={`0 0 ${W} ${LH * 4}`} role="img" aria-label="Diagrama de atividades da triagem, com quatro raias">
      {LANES.map((l, i) => (
        <g key={l}>
          <rect x="0" y={i * LH} width={W} height={LH} className="lane" />
          <text x="20" y={i * LH + LH / 2 + 5} className="ll">{l}</text>
        </g>
      ))}
      {EDGES.map(([a, b, l], i) => <Edge key={a + b} a={by[a]} b={by[b]} label={l} i={i} />)}
      {NODES.map((n, i) => (
        <g key={n.id} className="node" data-kind={n.kind} style={{ ["--i" as string]: i }}>
          {n.kind === "start" ? <circle cx={cx(n)} cy={cy(n)} r="12" className="dot" /> : null}
          {n.kind === "start" ? null : n.kind === "choice" ? (
            <path d={`M${cx(n)} ${cy(n) - 44}L${cx(n) + 70} ${cy(n)}L${cx(n)} ${cy(n) + 44}L${cx(n) - 70} ${cy(n)}Z`} className="box" />
          ) : (
            <rect x={cx(n) - NW / 2} y={cy(n) - NH / 2} width={NW} height={NH} rx="12" className="box" />
          )}
          {n.kind === "start" ? (
            <text x={cx(n)} y={cy(n) + 34} textAnchor="middle">{n.t}</text>
          ) : (
            <text x={cx(n)} y={cy(n)} textAnchor="middle" dominantBaseline="middle">
              {wrap(n.t).map((t, k, a) => <tspan key={k} x={cx(n)} dy={k === 0 ? `${-(a.length - 1) * 0.6}em` : "1.2em"}>{t}</tspan>)}
            </text>
          )}
        </g>
      ))}
    </svg>
  )
}

function wrap(t: string): string[] {
  const out: string[] = []
  let cur = ""
  for (const w of t.split(" ")) {
    if ((cur + " " + w).trim().length > 16) { out.push(cur); cur = w } else cur = (cur + " " + w).trim()
  }
  out.push(cur)
  return out
}

export function Slide({ id }: { id: SlideId }) {
  return (
    <div className="slide" data-id={id}>
      {id === "persona" && (
        <Rows rows={[
          ["Faixa etária", "29 anos."],
          ["Conhecimento", "Domina o código. Orquestrar vários agentes ao mesmo tempo é novo."],
          ["Necessidades", "Ver o estado sem perguntar. Poucas interrupções. Terminar o que começou."],
          ["Dificuldades", "TDAH e altas habilidades: memória de trabalho curta, hiperfoco, decisões que voltam."],
          ["Modelo mental esperado", "Um painel de CI e uma caixa de entrada, não um chat que ele precisa consultar."],
        ]} />
      )}
      {id === "uml" && <Uml />}
      {id === "paradigm" && (
        <div className="two">
          <Rows rows={[
            ["GUI", "Principal. Janelas, ícones de status e manipulação direta das decisões."],
            ["Ubíqua e pervasiva", "Em parte. O orquestrador segura pedidos e resolve os triviais: “a tecnologia age por mim”. Inspirado, não ubíquo."],
            ["Vestível e tangível", "Não se aplicam ao protótipo. Extensão possível: aviso no smartwatch só para pedidos urgentes."],
          ]} />
          <Rows rows={[
            ["Engenharia cognitiva", "O que Pedro precisa pensar: golfos de execução e de avaliação, memória, atenção."],
            ["Engenharia semiótica", "O que o designer comunica: signos de status, a metáfora do maestro, canal e código."],
          ]} />
        </div>
      )}
      {id === "data" && (
        <div className="three">
          <section>
            <h3>O que o harness mede</h3>
            <ul>{["Tempo até decidir", "Interrupções evitadas", "Perguntas de status", "Decisões reabertas", "Tarefas entregues"].map((t) => <li key={t}><Glyph s="done" />{t}</li>)}</ul>
          </section>
          <section>
            <h3>Como melhora a experiência</h3>
            <p>Se o tempo até decidir e as decisões reabertas caem, o agrupamento funciona. Se as perguntas de status sobem, o painel não está dizendo o estado.</p>
          </section>
          <section>
            <h3>Cuidados éticos</h3>
            <ul>
              <li>Local-first: os dados ficam com Pedro.</li>
              <li>Sem registro de teclas.</li>
              <li>Pedro vê e controla tudo.</li>
              <li>O Maestro segura pedidos para proteger o foco, não para capturar atenção.</li>
            </ul>
          </section>
        </div>
      )}
    </div>
  )
}
