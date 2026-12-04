/** Mock data for the Orquestração tab: who does what, and when. States are derived from the scene clock. */
export type OState = "done" | "working" | "waiting" | "failed" | "queued"
export type ONode = {
  id: string
  /** "orq" for the task orchestrator's direct children; null for the orchestrator itself. */
  parent: string | null
  col: number
  agent?: number
  name: string
  line: string
  model: string
  /** Minutes since midnight. `end` null = still going. */
  start: number
  end: number | null
  cost: number
  tokens: number
  files?: number
  /** Request this agent waits on from `waitFrom` until Pedro answers. */
  req?: string
  waitFrom?: number
  fail?: true
}
export type OEvent = { t: number; kind: "start" | "done" | "decision" | "fail" | "review" | "ok"; text: string }
export type Artifact = { t: number; name: string; to: "plano" | "conversa" }
type Def = { cols: string[]; nodes: ONode[]; events: OEvent[]; artifacts: Artifact[] }

const m = (h: number, min: number) => h * 60 + min
/** Time the chart and package requests were answered, in the scenes where they are history. */
const ANSWERED = m(10, 57)
const MODEL = ["Sonnet · médio", "Sonnet · médio", "Sonnet · alto", "Haiku · baixo"]
const n = (id: string, parent: string | null, col: number, name: string, line: string, model: string, start: number, end: number | null, cost: number, tokens: number, more: Partial<ONode> = {}): ONode =>
  ({ id, parent, col, name, line, model, start, end, cost, tokens, ...more })
const ROOT = (line: string, start: number, end: number | null, cost: number, tokens: number) => n("orq", null, -1, "Orquestrador da tarefa", line, "Opus · alto", start, end, cost, tokens)

const DEFS: Record<string, Def> = {
  rel: {
    cols: ["Tabela", "Gráficos", "Datas", "Testes", "Revisão"],
    nodes: [
      ROOT("Divide a tela em 5 partes e reparte entre os agentes", m(9, 52), m(15, 58), 1.12, 112000),
      n("t1", "orq", 0, "Agente 2", "Tabela de vendas", MODEL[1], m(9, 56), m(10, 42), 0.41, 52000, { agent: 2, files: 3 }),
      n("t1a", "t1", 0, "Leitor de código", "Lê SalesTable e o util de moeda", MODEL[3], m(9, 56), m(10, 8), 0.03, 9000),
      n("t1b", "t1", 0, "Exportação CSV", "Gera o CSV a partir da tabela", MODEL[1], m(10, 10), m(10, 40), 0.12, 21000, { files: 1 }),
      n("g1", "orq", 1, "Agente 1", "Gráfico mensal", MODEL[0], m(9, 56), m(13, 5), 0.58, 64000, { agent: 1, files: 2 }),
      n("g1a", "g1", 1, "Montador de eixos", "Monta eixos e legenda", MODEL[3], m(10, 0), m(12, 50), 0.06, 12000),
      n("g3", "orq", 1, "Agente 3", "Gráfico por região", MODEL[2], m(9, 56), m(13, 10), 0.66, 70000, { agent: 3, files: 2, req: "chart", waitFrom: m(10, 38) }),
      n("g3a", "g3", 1, "Rótulos acessíveis", "Escreve rótulos e descrições", MODEL[3], m(11, 5), m(13, 0), 0.04, 8000, { files: 1 }),
      n("d4", "orq", 2, "Agente 4", "Formatação de datas", MODEL[3], m(9, 56), m(12, 30), 0.09, 31000, { agent: 4, files: 1, req: "pkg", waitFrom: m(10, 47) }),
      n("e4", "orq", 3, "Agente 4", "Testes da tela", MODEL[3], m(12, 40), m(15, 20), 0.11, 38000, { agent: 4, files: 1 }),
      n("e4a", "e4", 3, "Gerador de testes", "Escreve os casos da tabela e dos gráficos", MODEL[3], m(12, 40), m(13, 20), 0.05, 17000, { files: 2 }),
      n("e4b", "e4", 3, "Teste de exportação", "Valida o CSV exportado", MODEL[3], m(13, 20), m(13, 35), 0.02, 6000, { fail: true }),
      n("e4c", "e4", 3, "Nova tentativa", "Teste de exportação, 2ª vez", MODEL[2], m(13, 36), m(15, 15), 0.07, 15000, { files: 1 }),
      n("rv", "orq", 4, "Revisor da tela", "Confere os critérios de pronto", "Opus · médio", m(15, 20), m(15, 58), 0.19, 27000),
      n("rva", "rv", 4, "Verificador de acessibilidade", "Rótulos, foco e contraste", MODEL[3], m(15, 25), m(15, 50), 0.03, 9000),
    ],
    events: [
      { t: m(9, 52), kind: "ok", text: "Plano aprovado, 4 agentes disparados" },
      { t: m(10, 5), kind: "start", text: "Agente 2 começou a tabela" },
      { t: m(10, 38), kind: "decision", text: "Agentes 1 e 3 pediram a biblioteca de gráficos" },
      { t: m(10, 42), kind: "done", text: "Agente 2 concluiu a tabela" },
      { t: m(10, 47), kind: "decision", text: "Agente 4 pediu para instalar date-fns" },
      { t: m(13, 10), kind: "done", text: "Agente 3 concluiu os gráficos" },
      { t: m(13, 35), kind: "fail", text: "Teste de exportação falhou, nova tentativa iniciada" },
      { t: m(15, 20), kind: "done", text: "Testes da tela passando" },
      { t: m(15, 58), kind: "review", text: "Tela pronta para revisar" },
    ],
    artifacts: [
      { t: m(9, 41), name: "plano.md", to: "plano" },
      { t: m(10, 42), name: "SalesTable.diff", to: "conversa" },
      { t: m(13, 5), name: "grafico-mensal.png", to: "conversa" },
      { t: m(15, 20), name: "testes.txt", to: "conversa" },
    ],
  },
  bug: {
    cols: ["Correção", "Testes"],
    nodes: [
      ROOT("Corrige a renovação do token de sessão", m(9, 20), m(15, 59), 0.74, 61000),
      n("c1", "orq", 0, "Agente 1", "Correção da renovação", MODEL[0], m(9, 20), m(9, 58), 0.28, 33000, { agent: 1, files: 2 }),
      n("c1a", "c1", 0, "Leitor de código", "Lê auth/session.ts", MODEL[3], m(9, 20), m(9, 30), 0.02, 6000),
      n("t2", "orq", 1, "Agente 2", "Testes de login", MODEL[1], m(9, 58), m(15, 59), 0.34, 41000, { agent: 2, files: 2 }),
      n("t2a", "t2", 1, "Gerador de testes", "Escreve os casos de logout", MODEL[3], m(10, 28), m(10, 40), 0.04, 9000, { files: 1 }),
    ],
    events: [
      { t: m(9, 58), kind: "done", text: "Agente 1 concluiu a correção" },
      { t: m(10, 28), kind: "start", text: "Agente 2 incluiu o logout nos testes" },
      { t: m(15, 59), kind: "done", text: "Testes de login passando" },
    ],
    artifacts: [{ t: m(9, 58), name: "session.diff", to: "conversa" }, { t: m(15, 59), name: "testes-login.txt", to: "conversa" }],
  },
  ref: {
    cols: ["Separação", "Aplicação", "Limpeza"],
    nodes: [
      ROOT("Agrupada com a correção do login", m(9, 41), null, 0.3, 36000),
      n("s1", "orq", 0, "Agente 1", "Separa funções de sessão", MODEL[0], m(9, 41), null, 0.21, 27000, { agent: 1, files: 2 }),
      n("s2", "orq", 1, "Agente 2", "Aplica a correção do login", MODEL[1], m(15, 45), null, 0.08, 9000, { agent: 2, files: 1 }),
      n("s3", "orq", 2, "Agente 1", "Remove código morto", MODEL[0], 99999, null, 0.1, 12000, { agent: 1 }),
    ],
    events: [
      { t: m(9, 40), kind: "ok", text: "Agrupada com o Bug de login" },
      { t: m(10, 15), kind: "start", text: "Agente 1 separa as funções de sessão" },
      { t: m(15, 45), kind: "start", text: "Agente 2 aplicou a correção do login" },
    ],
    artifacts: [{ t: m(10, 15), name: "sessao.diff", to: "conversa" }],
  },
}

export const hasOrq = (taskId: string) => taskId in DEFS
export const orqCols = (taskId: string) => DEFS[taskId].cols

export type DNode = ONode & {
  state: OState
  /** Effective end: the clock for nodes still running. */
  to: number
  segs: { from: number; to: number; k: "run" | "wait" }[]
  cost: number
  tokens: number
  mins: number | null
}
const clamp = (v: number) => Math.max(0, Math.min(1, v))

/** Nodes of a task as they stand at `now`, given the requests still waiting for Pedro. */
export function orqNodes(taskId: string, now: number, pending: string[]): DNode[] {
  return DEFS[taskId].nodes.map((x) => {
    const started = now >= x.start
    const over = x.end !== null && now >= x.end
    const waits = !!x.req && started && now >= x.waitFrom! && pending.includes(x.req)
    const state: OState = !started ? "queued" : waits ? "waiting" : over ? (x.fail ? "failed" : "done") : "working"
    const to = over ? x.end! : now
    let segs: DNode["segs"] = []
    if (started) {
      if (x.waitFrom !== undefined && now >= x.waitFrom) {
        const wTo = waits ? now : Math.min(ANSWERED, to)
        segs = [{ from: x.start, to: x.waitFrom, k: "run" as const }, { from: x.waitFrom, to: wTo, k: "wait" as const }, { from: wTo, to, k: "run" as const }]
      } else segs = [{ from: x.start, to, k: "run" }]
      segs = segs.filter((s) => s.to > s.from)
    }
    const p = !started ? 0 : x.end !== null ? clamp((to - x.start) / (x.end - x.start)) : Math.min(0.9, clamp((now - x.start) / 300))
    return { ...x, state, to, segs, cost: x.cost * p, tokens: x.tokens * p, mins: started ? to - x.start : null }
  })
}

export function orqEvents(taskId: string, now: number) {
  return DEFS[taskId].events.filter((e) => e.t <= now).reverse()
}
export function orqArtifacts(taskId: string, now: number) {
  return DEFS[taskId].artifacts.filter((a) => a.t <= now)
}
/** Files generated and time since the orchestrator started, for the Painel rows. */
export function orqMeta(taskId: string, now: number, pending: string[] = []) {
  if (!hasOrq(taskId)) return { files: 0, mins: null as number | null }
  const nodes = orqNodes(taskId, now, pending)
  const files = nodes.reduce((a, x) => a + (x.files ?? 0) * (x.state === "done" || x.state === "failed" ? 1 : x.state === "queued" ? 0 : 0.5), 0)
  return { files: Math.round(files), mins: nodes[0].mins }
}

export const fmtMin = (v: number) => (v < 60 ? `${v} min` : `${Math.floor(v / 60)} h ${String(v % 60).padStart(2, "0")} min`)
export const fmtSec = (s: number) => (s < 60 ? `${s} s` : `${Math.floor(s / 60)} min ${String(s % 60).padStart(2, "0")} s`)
export const fmtMoney = (v: number) => `US$ ${v.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
export const fmtTokens = (v: number) => (v >= 1000 ? `${(v / 1000).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} mil` : String(Math.round(v)))

/** Tool steps behind agent messages that did work, as [tool, detail, seconds]. */
export type Tool = [tool: "Leu" | "Editou" | "Rodou" | "Buscou", detail: string, secs: number]
export const WORK: Record<string, Tool[]> = {
  b2: [["Buscou", "uso de refreshToken no projeto", 38], ["Leu", "auth/session.ts", 12], ["Editou", "auth/session.ts, linhas 38 a 61", 96], ["Rodou", "tsc --noEmit", 72]],
  b6: [["Leu", "auth/login.test.ts", 9], ["Editou", "auth/login.test.ts", 41], ["Rodou", "testes de login", 52]],
  b7: [["Rodou", "testes de login", 64], ["Leu", "relatório da execução", 8], ["Rodou", "testes de login, de novo", 61]],
  r3: [["Leu", "SalesTable.tsx", 14], ["Editou", "SalesTable.tsx", 118], ["Editou", "formatCurrency.ts", 33], ["Rodou", "testes da tabela", 53]],
  r4b: [["Leu", "ChartTheme.ts", 11], ["Editou", "MonthlyChart.tsx", 187], ["Rodou", "tsc --noEmit", 44]],
  r5: [["Editou", "RegionChart.tsx", 142], ["Editou", "MonthlyChart.tsx", 38], ["Rodou", "testes dos gráficos", 66], ["Rodou", "verificador de acessibilidade", 31]],
  r6: [["Leu", "reports.test.tsx", 17], ["Editou", "reports.test.tsx", 129], ["Rodou", "testes da tela", 138], ["Rodou", "testes da tela, de novo", 118]],
  fx1: [["Leu", "SalesTable.tsx", 10], ["Editou", "SalesTable.tsx", 44], ["Rodou", "testes da tabela", 41]],
  f2: [["Leu", "auth/session.ts", 14], ["Editou", "auth/sessionState.ts", 102], ["Rodou", "tsc --noEmit", 58]],
  f4: [["Leu", "auth/session.ts", 8], ["Editou", "auth/sessionState.ts", 47], ["Rodou", "testes de sessão", 63]],
}
