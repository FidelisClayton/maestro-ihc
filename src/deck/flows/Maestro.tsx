import { useContext, type ReactNode } from "react"
import { PLAN_QUESTIONS } from "../../data"
import { hlPy } from "../py"
import { FLOWS } from "./data"
import { FreshCtx, Glyph, Kbd, reduced, useClock, type G } from "../ui"

const Rec = () => <span className="fl-rec">Recomendada</span>

/* ---------- 1 · Como está a tarefa? ---------- */
function Live({ k }: { k: number }) {
  const t = useClock(k, 3200)
  const up = t > 1900
  const tasks: { name: string; s: G; note: string; on: number; of: number }[] = [
    { name: "Bug de login", s: up ? "done" : "working", note: up ? "4 de 4" : "3 de 4", on: up ? 4 : 3, of: 4 },
    { name: "Tela de relatórios", s: "waiting", note: "2 decisões", on: 3, of: 5 },
    { name: "Refatoração", s: "working", note: "agrupada", on: 1, of: 3 },
  ]
  return (
    <div className="fl-live">
      <div>
        <h4>Tarefas</h4>
        {tasks.map((x) => (
          <div className="fl-task rv" key={x.name}>
            <Glyph s={x.s} />
            <div>
              {x.name}
              <span className="fl-segs">
                {Array.from({ length: x.of }, (_, i) => <i key={i} data-on={i < x.on} />)}
                {x.note}
              </span>
            </div>
          </div>
        ))}
        <p className="fl-dim">Limite: 3 de 3 tarefas ativas</p>
      </div>
      <div>
        <h4>Ao vivo · Bug de login <span>atualizado {up ? "11:02" : "10:55"}</span></h4>
        <div className="fl-row rv" style={{ ["--d" as string]: 150 }}><Glyph s="done" /> Agente 1 · correção pronta</div>
        <div className="fl-row rv" key={String(up)} data-flash={up} style={{ ["--d" as string]: 300 }}>
          <Glyph s={up ? "done" : "working"} /> Agente 2 · {up ? "14 de 14 testes passaram" : "roda os testes de login · 12 de 14"}
        </div>
        <p className="fl-dim">{up ? "Atualizado agora, sem perguntar a ninguém." : "Atualizando…"}</p>
      </div>
    </div>
  )
}

/* ---------- 2 · Decisão ---------- */
const Dots = ({ n }: { n: number }) => <span className="fl-dots" aria-label={`${n} de 3`}>{"●".repeat(n)}<s>{"●".repeat(3 - n)}</s></span>

const Prev = ({ rich }: { rich: boolean }) => (
  <svg viewBox="0 0 120 56" className="fl-prev" role="img" aria-label={rich ? "Gráfico com eixos e escalas personalizados" : "Gráfico de barras padrão"}>
    <path d="M10 48H114M10 8V48" stroke="var(--line-strong)" fill="none" />
    {[22, 34, 26, 40, 30].map((h, i) => <rect key={i} x={18 + i * 19} y={48 - h} width={13} height={h} rx="2" fill="var(--c1)" opacity={rich ? 0.35 : 1} />)}
    {rich && <path d="M24 30 43 20 62 26 81 12 100 18" stroke="var(--c3)" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />}
    {rich && [14, 28, 42].map((y) => <path key={y} d={`M10 ${y}H114`} stroke="var(--line)" strokeDasharray="2 3" />)}
  </svg>
)

function Card({ stage, k }: { stage: number; k: number }) {
  const t = useClock(k, stage ? 1900 : 0)
  const picked = stage >= 1 && t > 350
  const closed = stage >= 1 && t > 1300
  const opts = [
    { key: "1", name: "Recharts", rec: true, code: "Menos código · termina hoje", cons: "Já usada no projeto", maint: "Uma dependência, API simples", dots: [3, 1, 3] },
    { key: "2", name: "Visx", rec: false, code: "Mais código · cerca de +1 dia", cons: "Nova no projeto", maint: "Mais peças para manter", dots: [1, 3, 1] },
  ]
  return (
    <div className="fl-dec">
      <div className="fl-fold" data-open={!closed}>
        <div>
          <div className="fl-top"><Glyph s="waiting" /> Espera você <span>Agente 1 e Agente 3 · há 7 min</span></div>
          <h3 className="rv">Qual biblioteca de gráficos usar?</h3>
          <p className="fl-ctx rv" style={{ ["--d" as string]: 80 }}>Para a tela de relatórios do financeiro: gráfico mensal e gráfico por região. Os dois agentes pediram o mesmo. Juntei em uma decisão.</p>
          <div className="fl-opts">
            {opts.map((o, i) => (
              <div className="fl-opt rv" key={o.key} data-on={picked && o.rec} style={{ ["--d" as string]: 160 + i * 90 }}>
                <div className="fl-oh"><Kbd>{o.key}</Kbd><b>{o.name}</b>{o.rec && <Rec />}</div>
                <Prev rich={!o.rec} />
                <dl>
                  <dt>Código e tempo</dt><dd>{o.code}</dd>
                  <dt>Consistência</dt><dd>{o.cons}</dd>
                  <dt>Manutenção</dt><dd>{o.maint}</dd>
                </dl>
                {o.rec && <p className="fl-why">Menos código, já usada no projeto.</p>}
              </div>
            ))}
          </div>
          <dl className="fl-meta rv" style={{ ["--d" as string]: 320 }}>
            <dt>Reversível</dt><dd>Sim. Trocar depois custa reescrever 2 gráficos.</dd>
            <dt>Relacionadas</dt><dd>D5 do plano, “Biblioteca de gráficos” · date-fns do Agente 4</dd>
          </dl>
          <p className="fl-hint"><Kbd>1</Kbd> <Kbd>2</Kbd> escolher</p>
        </div>
      </div>
      {closed && <div className="fl-decided"><Glyph s="done" /> Você decidiu Recharts · 10:57</div>}
    </div>
  )
}

/* ---------- 3 · Correção do bug ---------- */
const FILES: [string, string, string][] = [["auth/session.py", "+42", "−18"], ["auth/token.py", "+12", "−3"], ["tests/test_login.py", "+30", "−0"]]
const DIFF = [
  " REFRESH_MARGIN_S = 60",
  " ",
  " def schedule_refresh(token: Token) -> None:",
  "-    wait = token.expires_at - time.time()",
  "+    # Renova antes do vencimento, para a sessão nunca cair sem aviso.",
  "+    wait = token.expires_at - time.time() - REFRESH_MARGIN_S",
  "     with _lock:",
  "         _cancel_timer()",
  "-        _timer = threading.Timer(wait, _refresh, args=(token,))",
  "+        _timer = threading.Timer(max(wait, 0), _refresh, args=(token,))",
]
const ACTORS = ["Aba ativa", "session.py", "API de login", "Outras abas"]
const MSGS: [number, number, string, boolean?][] = [[0, 1, "faltam 60 s para vencer"], [1, 2, "POST /auth/refresh"], [2, 1, "token novo", true], [1, 3, "BroadcastChannel: token novo"]]

function Sequence() {
  const col = 170, top = 4, box = 26, gap = 34
  const w = col * 4, h = top + box + 10 + gap * MSGS.length + 4
  const x = (i: number) => col / 2 + i * col
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="fl-seq" role="img" aria-label={`Renovação do token: ${MSGS.map(([f, to, s]) => `${ACTORS[f]} para ${ACTORS[to]}, ${s}`).join("; ")}`}>
      <defs><marker id="fl-ar" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M1 1.5 8.5 5 1 8.5" fill="none" stroke="var(--fg-3)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></marker></defs>
      {ACTORS.map((a, i) => (
        <g key={a}>
          <line x1={x(i)} x2={x(i)} y1={top + box} y2={h} stroke="var(--line-strong)" strokeDasharray="3 4" />
          <rect x={x(i) - 62} y={top} width={124} height={box} rx={6} fill="var(--hover)" stroke="var(--line-strong)" />
          <text x={x(i)} y={top + box / 2 + 4} textAnchor="middle" fill="var(--fg)" fontWeight={500}>{a}</text>
        </g>
      ))}
      {MSGS.map(([f, to, text, reply], i) => {
        const y = top + box + 10 + gap * i + gap / 2 + 4
        const d = to > f ? 1 : -1
        return (
          <g key={text} className="rv" style={{ ["--d" as string]: 120 + i * 260 }}>
            <line x1={x(f) + 3 * d} x2={x(to) - 3 * d} y1={y} y2={y} stroke="var(--fg-3)" strokeWidth={1.4} strokeDasharray={reply ? "4 3" : undefined} markerEnd="url(#fl-ar)" />
            <text x={(x(f) + x(to)) / 2} y={y - 7} textAnchor="middle" fill="var(--fg-2)" stroke="var(--window)" strokeWidth={4} paintOrder="stroke">{text}</text>
          </g>
        )
      })}
    </svg>
  )
}

function Delivery({ stage }: { stage: number }) {
  return (
    <div className="fl-del">
      <div className="fl-concl rv"><Glyph s="done" size={12} /> Renovação do token agora roda 60 s antes do vencimento.</div>
      <div className="fl-files">
        {FILES.map(([f, a, d], i) => (
          <span className="rv" key={f} style={{ ["--d" as string]: 100 + i * 80 }}>{f} <b className="add">{a}</b> <b className="del">{d}</b></span>
        ))}
      </div>
      <figure className="fl-diff rv" style={{ ["--d" as string]: 450 }}>
        <figcaption>auth/session.py</figcaption>
        {DIFF.map((l, i) => (
          <div key={i} data-k={l[0]}><i>{l[0] === " " ? "" : l[0] === "-" ? "−" : "+"}</i><span dangerouslySetInnerHTML={{ __html: hlPy(l.slice(1)) || " " }} /></div>
        ))}
      </figure>
      {stage >= 1 && (
        <>
          <Sequence />
          <div className="fl-metrics rv" style={{ ["--d" as string]: 1200 }}>
            <span><b>14 de 14</b> testes passaram</span><span><b>3</b> arquivos</span><span><b className="add">+84</b> <b className="del">−21</b> linhas</span>
          </div>
          <p className="fl-dim rv" style={{ ["--d" as string]: 1400 }}>Risco: renovação concorrente com várias abas ainda não validada.</p>
        </>
      )}
    </div>
  )
}

/* ---------- 4 · Planejamento ---------- */
const PARTS: [string, string][] = [["Tabela de vendas", "Agente 2"], ["Gráfico mensal", "Agente 1"], ["Gráfico por região", "Agente 3"], ["Datas formatadas", "Agente 4"], ["Testes da tela", "Agente 4"]]

function Planning({ stage, k }: { stage: number; k: number }) {
  const t = useClock(k, stage === 1 ? 2200 : stage >= 2 ? 3000 : 0)
  // One decision card at a time: the next one slides in only after the previous is decided.
  const qi = stage === 0 || (stage === 1 && t <= 1300) ? 0 : 1
  const picked = stage >= 1 && t > 350
  const closed = stage >= 2 && t > 1300
  const deciding = stage === 1 ? 0 : 1
  const q = PLAN_QUESTIONS[qi]
  const decided = PLAN_QUESTIONS.slice(0, qi)
  return (
    <div className="fl-plan">
      <div className="fl-fold" data-open={!closed}>
        <div>
          <div className="fl-top"><Glyph s="waiting" /> Espera você <span>Agente de plano · há 4 min</span></div>
          <p className="fl-queue rv">
            <span className="fl-segs">{PLAN_QUESTIONS.map((x, i) => <i key={x.id} data-on={i <= qi} />)}</span>
            4 perguntas na fila · {qi + 1} de 4
          </p>
          {decided.map((d) => (
            <div className="fl-decided" key={d.id}><Glyph s="done" /> Você decidiu {d.id} · {d.options.find((o) => o.rec)!.label}</div>
          ))}
          <div key={q.id} className="fl-card">
            <h3 className="rv">{q.id} · {q.title}</h3>
            <p className="fl-ctx rv" style={{ ["--d" as string]: 60 }}>{q.talk}</p>
            <div className="fl-qo col">
              {q.options.map((o, i) => (
                <div className="fl-pill rv" key={o.key} data-on={picked && o.rec && qi === deciding} style={{ ["--d" as string]: 120 + i * 70 }}>
                  <div><Kbd>{o.key}</Kbd> {o.label} {o.rec && <Rec />}</div>
                  <small>{o.rec ? `${o.reason}. ${o.effect}.` : o.effect}</small>
                </div>
              ))}
            </div>
            <dl className="fl-meta rv" style={{ ["--d" as string]: 320 }}>
              <dt>Quem espera</dt><dd>{q.ctx.waiting}</dd>
              <dt>Reversível</dt><dd>{q.ctx.undo}</dd>
              <dt>Relacionadas</dt><dd>{q.ctx.related.join(" · ")}</dd>
            </dl>
          </div>
        </div>
      </div>
      {closed && (
        <div className="fl-after">
          <div className="fl-decided"><Glyph s="done" /> D2 decidida · D3 e D4 decididas: Lucide e 4 agentes</div>
          <div className="fl-how">
            <h4>Como fica quando isso entrar</h4>
            <div className="fl-ba">
              <div><b>Hoje</b><p>Planilha pedida toda semana, gráficos à mão</p></div>
              <div data-after><b>Depois</b><p>Tela única: filtrar o período, ver os gráficos, baixar o CSV</p></div>
            </div>
          </div>
          <ol className="fl-steps">
            {PARTS.map(([p, a], i) => (
              <li className="rv" key={p} style={{ ["--d" as string]: 200 + i * 120 }}><Glyph s="stopped" /> {p}<span>{a}</span></li>
            ))}
          </ol>
        </div>
      )}
    </div>
  )
}

/* ---------- 5 · Revisão do PR ---------- */
function Review({ stage }: { stage: number }) {
  const cells: [string, ReactNode, string][] = [
    ["Aprovação", "0 de 1", "espera Marina"],
    ["CI", <><Glyph s="done" size={11} /> Passando</>, "no GitHub"],
    ["Comentários abertos", "3", "da Marina"],
    ["Conflitos", "Nenhum", "com a main"],
  ]
  return (
    <div className="fl-rev">
      <div className="fl-pr rv">
        <b>PR #518</b> feat(reports): tela de relatórios com gráficos e exportação
        <div className="fl-cells">
          {cells.map(([l, v, n]) => (
            <div key={l}><small>{l}</small><strong>{v}</strong><small>{n}</small></div>
          ))}
        </div>
      </div>
      {stage >= 1 && (
        <>
          <h4 className="fl-grp rv">Os agentes resolvem · 2</h4>
          {[["sales_table.py:42", "Extrair a formatação de moeda para o util existente", "Agente 2"], ["monthly_chart.py:18", "Incluir um rótulo acessível no gráfico", "Agente 1"]].map(([f, c, a], i) => (
            <div className="fl-cm rv" key={f} style={{ ["--d" as string]: 150 + i * 120 }}><Glyph s="working" /><span><code>{f}</code> {c}</span><em>{a}</em></div>
          ))}
          <h4 className="fl-grp amber rv" style={{ ["--d" as string]: 500 }}>Espera você · 1</h4>
          <div className="fl-cm wait rv" style={{ ["--d" as string]: 600 }}>
            <Glyph s="waiting" />
            <span><code>tests/test_reports.py</code> Marina pergunta: o CSV precisa de teste de arquivo vazio?<small>Recomendada: <b>Sim, adicionar teste</b>. O critério de pronto inclui o estado vazio.</small></span>
            <em><Kbd>1</Kbd> <Kbd>2</Kbd></em>
          </div>
        </>
      )}
    </div>
  )
}

export function Maestro({ flow: f, k: press }: { flow: number; k: number }) {
  const flow = FLOWS[f] ? f : 0
  const k = Math.min(press, FLOWS[flow].entries.length - 1) // the layer outlives the flow while it fades out
  const fresh = useContext(FreshCtx) && !reduced()
  const stage = k - FLOWS[flow].entries.findIndex((e) => e.side === "r")
  return (
    <div className="fl-pane" data-fresh={fresh} key={flow}>
      {flow === 0 && <Live k={k} />}
      {flow === 1 && <Card stage={stage} k={k} />}
      {flow === 2 && <Delivery stage={stage} />}
      {flow === 3 && <Planning stage={stage} k={k} />}
      {flow === 4 && <Review stage={stage} />}
    </div>
  )
}
