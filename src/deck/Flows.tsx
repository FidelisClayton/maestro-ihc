import { useEffect, useState } from "react"
import { Glyph, Kbd, Stream, type G } from "./ui"

const Pedro = ({ children }: { children: string }) => <div className="u">{children}</div>
const Agent = ({ text, who, dim, tag }: { text: string; who?: string; dim?: boolean; tag?: string }) => (
  <div className="a wall" data-dim={dim}>
    {who && <small>{who}{tag && <em>{tag}</em>}</small>}
    {text.split("\n\n").map((t, i) => (
      <p key={i}>
        <Stream text={t} cps={55} delay={i * 0} />
      </p>
    ))}
  </div>
)

const STATUS =
  "O Agente 2 está executando a suíte de testes de login neste momento. Até agora 12 dos 14 testes passaram e 2 ainda estão falhando: o que verifica a renovação do token com a aba em segundo plano e o que verifica se o logout encerra a sessão em todas as abas.\n\nEstou acompanhando a execução e, assim que ela terminar, volto a te atualizar com o resultado final."
const DECISION =
  "Preciso de uma decisão sua para seguir com a tela de relatórios: qual biblioteca de gráficos devemos usar. O Agente 1 e o Agente 3 perguntaram a mesma coisa, então juntei os dois pedidos em um só.\n\nAs opções são Recharts, que exige menos código e já é usada no projeto, e Visx, que é mais flexível mas dá mais trabalho. Você prefere Recharts ou Visx?"
const PKG =
  "Preciso instalar o date-fns para formatar as datas nos eixos dos gráficos. Ele não está nas dependências diretas do projeto, então a política pede a sua autorização. Já é dependência indireta, tem licença MIT e uso cerca de 20 kB.\n\nPosso instalar?"
const FIX =
  "Corrigi o problema de renovação do token. O que acontecia é que a renovação só era disparada depois que o token já tinha expirado, então qualquer requisição feita nesse intervalo falhava e o usuário era levado para fora da sessão sem nenhum aviso. Agora a renovação roda 60 segundos antes do vencimento, usando o horário de expiração que vem no próprio token.\n\nPara isso, alterei auth/session.ts (42 linhas adicionadas e 18 removidas), auth/token.ts (12 adicionadas e 3 removidas) e tests/login.test.ts (30 linhas novas com os casos de teste), ou seja, 84 linhas adicionadas e 21 removidas em três arquivos.\n\nO principal risco é a renovação concorrente quando o usuário tem mais de uma aba aberta, e ainda não validei esse cenário por completo."

export function FlowLeft({ flow, k }: { flow: number; k: number }) {
  return (
    <div className="thread" key={flow}>
      {flow === 0 && (
        <>
          <Pedro>Como está a tarefa do login?</Pedro>
          <Agent who="Agente · 10:55" text={STATUS} dim={k >= 1} tag={k >= 1 ? "desatualizada" : undefined} />
          {k >= 1 && <div className="stale">11:02 · Os 14 testes passaram depois desta resposta. Pedro leu um estado que já não existe.</div>}
        </>
      )}
      {flow === 1 && (
        <>
          <Agent who="Agente 1" text={DECISION} />
          {k >= 1 && <Agent who="Agente 4 · interrompe" text={PKG} />}
        </>
      )}
      {flow === 2 && (
        <>
          <Pedro>Terminou o bug de login?</Pedro>
          <Agent who="Agente 1" text={FIX} />
        </>
      )}
    </div>
  )
}

type Task = { name: string; s: G; note: string; parts: [number, number] }

function Live() {
  const [done, setDone] = useState(false)
  useEffect(() => {
    const t = setTimeout(() => setDone(true), 1600)
    return () => clearTimeout(t)
  }, [])
  const tasks: Task[] = [
    { name: "Bug de login", s: "working", note: done ? "3 de 4" : "2 de 4", parts: [done ? 3 : 2, 4] },
    { name: "Tela de relatórios", s: "waiting", note: "2 decisões", parts: [3, 5] },
    { name: "Refatoração", s: "working", note: "agrupada", parts: [1, 3] },
  ]
  return (
    <div className="mlive">
      <div className="mside">
        <h4>Tarefas</h4>
        {tasks.map((t) => (
          <div className="mt" key={t.name}>
            <Glyph s={t.s} />
            <div>
              {t.name}
              <span className="segs">
                {Array.from({ length: t.parts[1] }, (_, i) => (
                  <i key={i} data-on={i < t.parts[0]} />
                ))}
                {t.note}
              </span>
            </div>
          </div>
        ))}
        <p className="lim">Limite: 3 de 3 tarefas ativas</p>
      </div>
      <div className="mmain">
        <h4>Ao vivo · Bug de login</h4>
        <div className="mr">
          <Glyph s="done" /> Agente 1 · correção pronta
        </div>
        <div className="mr" key={String(done)} data-flash={done}>
          <Glyph s={done ? "done" : "working"} /> Agente 2 · {done ? "14 de 14 testes passaram" : "roda os testes de login"}
        </div>
        <p className="lim">{done ? "Atualizado agora, sem perguntar a ninguém." : "Atualizando..."}</p>
      </div>
    </div>
  )
}

function Card({ k }: { k: number }) {
  const decided = k >= 3
  return (
    <div className="mdec">
      <div className="fold" data-open={!decided}>
        <div className="cin">
          <div className="top">
            <Glyph s="waiting" /> Espera você
          </div>
          <h3>Qual biblioteca de gráficos usar?</h3>
          <p className="merge">Agente 1 e Agente 3 pediram a mesma coisa. Juntei em uma decisão.</p>
          <table>
            <thead>
              <tr><th>Biblioteca</th><th>Pouco código</th><th>Flexível</th><th>No projeto</th></tr>
            </thead>
            <tbody>
              <tr><td>Recharts <em>Recomendada</em></td><td>●●●</td><td>●○○</td><td>sim</td></tr>
              <tr><td>Visx</td><td>●○○</td><td>●●●</td><td>não</td></tr>
            </tbody>
          </table>
          <div className="opt" data-on><Kbd>1</Kbd> Recharts <em>Recomendada</em></div>
          <div className="opt"><Kbd>2</Kbd> Visx</div>
          <p className="hint"><Kbd>1</Kbd> <Kbd>2</Kbd> escolher · <Kbd>Enter</Kbd> confirmar</p>
        </div>
      </div>
      {decided && (
        <div className="decided">
          <Glyph s="done" /> Você decidiu Recharts · 10:57
        </div>
      )}
    </div>
  )
}

const FILES: [string, string, string][] = [
  ["auth/session.ts", "+42", "−18"],
  ["auth/token.ts", "+12", "−3"],
  ["tests/login.test.ts", "+30", "−0"],
]

function Delivery({ k }: { k: number }) {
  return (
    <div className="mdel">
      <div className="concl"><Glyph s="done" size={12} /> Renovação do token agora roda 60 s antes do vencimento.</div>
      <div className="files">
        {FILES.map(([f, a, d], i) => (
          <div key={f} style={{ ["--i" as string]: i }}><span>{f}</span><span className="num"><b className="add">{a}</b> <b className="del">{d}</b></span></div>
        ))}
      </div>
      {k >= 1 && (
        <>
          <pre className="blk" style={{ animationDelay: "900ms" }}>
            <span className="del">{"-  if (left < 0) {"}</span>{"\n"}
            <span className="add">{"+  if (left < 60_000) {"}</span>
          </pre>
          <ol className="steps">
            {["Ler o código de sessão", "Editar renovação e teste", "Rodar os testes"].map((s, i) => (
              <li key={s} style={{ animationDelay: `${1300 + i * 300}ms` }}><Glyph s="done" /> {s}</li>
            ))}
          </ol>
          <div className="metrics" style={{ animationDelay: "2300ms" }}>
            <span><b>3</b> arquivos</span><span><b>+84 −21</b> linhas</span><span><b>14/14</b> testes</span>
          </div>
          <p className="risk" style={{ animationDelay: "2700ms" }}>Risco: renovação concorrente com várias abas ainda não validada.</p>
        </>
      )}
    </div>
  )
}

export function FlowRight({ flow, k }: { flow: number; k: number }) {
  return (
    <div className="mpane" key={flow}>
      {flow === 0 && <Live />}
      {flow === 1 && <Card k={k} />}
      {flow === 2 && <Delivery k={k} />}
    </div>
  )
}
