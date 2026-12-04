export type Glyph = "working" | "stopped" | "waiting" | "done"
export type EventKind = "decision" | "review" | "done" | "ok"
export type SceneId = "s0920" | "s1000" | "s1055" | "s1057" | "s1600" | "s1620" | "s1645" | "s1710"

export type TimelineKind = "decided" | "start" | "done" | "decision" | "review" | "left" | "back"
/** Snapshot of the work at that moment; "back" points use the scene's own tasks instead. */
export type Snapshot = { bug: number; rel: number; working: number; waiting: number }
export type TimelineEvent = { t: number; kind: TimelineKind; text: string; task: "bug" | "rel" | null; snap?: Snapshot }

export type Agent = { n: number; label: string; state: Glyph; /** Model and effort the agent runs with. */ model: string }
export type Task = {
  id: string
  /** Identifier used in citations. */
  code: string
  title: string
  note: string
  done: number
  total: number
  agents: Agent[]
  now: string
  status: Glyph
  statusText: string
  /** Ready for Pedro to review the whole set. */
  review?: boolean
  /** Still being planned: opens the Planning view instead of the task view. */
  planning?: boolean
  /** Delivery time; the task has left the active list. */
  delivered?: string
  /** Indexes of the finished parts when they are not the first `done` ones. */
  partDone?: number[]
}
export type Scene = {
  id: SceneId
  label: string
  clock: string
  now: number
  /** Intervals when Pedro was away, in minutes since midnight. */
  gaps: [number, number][]
  timeline: TimelineEvent[]
  decisions: number
  focus: string | null
  resume: { taskId: string; away: boolean; what: string; file: string; line: number }
  since: { title: string; items: { time: string; kind: EventKind; text: string }[] } | null
  tasks: Task[]
  /** Request ids that exist in this scene, and the answers already given (request id -> option key). */
  requests: string[]
  answered: Record<string, string>
  /** Review flow already played when the scene opens. */
  fix?: "done"
  /** Finishing steps done after approval: merge, deploy, conclude (3 = delivered). */
  steps?: number
  /** Where the colleague review of the PR stands when the scene opens. */
  pr?: PrStage
}
export type PrStage = "none" | "waiting" | "commented" | "rereview" | "approved"

export const PR = { n: 518, title: "feat(reports): tela de relatórios com gráficos e exportação", reviewer: "Marina (colega)" }
/** Marina's comments on the PR; `agent` is who answers, `pedro` marks the one that needs a decision first. */
export const COMMENTS = [
  { id: "c1", file: "SalesTable.tsx:42", text: "Extrair a formatação de moeda para o util existente", agent: 2, label: "formatação de moeda", pedro: false },
  { id: "c2", file: "MonthlyChart.tsx:18", text: "Faltou rótulo acessível no gráfico", agent: 1, label: "rótulo acessível do gráfico", pedro: false },
  { id: "c3", file: "reports.test.tsx", text: "Por que o CSV não tem teste de arquivo vazio? É requisito?", agent: 4, label: "teste de CSV vazio", pedro: true },
]

/** `reason` goes in the decision record; `effect` is what the choice makes the agents do. */
export type Option = { key: string; hint: string; label: string; rec?: boolean; reason: string; effect: string; after: string; /** What the choice changes, one row per fact. */ facts?: [string, string][]; /** Mini thumbnail of how the option looks. */ preview?: "recharts" | "visx" }
/** Everything Pedro needs to decide without opening anything else. */
export type Ctx = { building: string; waiting: string; undo: string; related: string[]; why: string }
export type Request = {
  id: string
  taskId: string
  agent: number
  title: string
  from: string
  ago: number
  context: string
  merged?: string
  note?: string
  /** Where the request came from, when it is not an agent question. */
  kind?: string
  time?: string
  artifact: "chart" | "pkg" | "comment"
  ctx: Ctx
  options: Option[]
}
export type DecisionRecord = { decision: string; question: string; reason: string; who: string; time: string; taskId: string }

export const REQUESTS: Request[] = [
  {
    id: "chart", taskId: "rel", agent: 3, title: "Qual biblioteca de gráficos usar?", from: "Agente 1 e Agente 3", ago: 17,
    context: "O Agente 1 montava os gráficos da tela e precisa fixar a biblioteca antes de seguir.",
    merged: "Agente 1 e Agente 3 pediram a mesma coisa · juntei em uma decisão",
    artifact: "chart",
    ctx: {
      building: "Tela de relatórios · gráficos mensal e por região, exportados para o financeiro",
      waiting: "Agente 1 e Agente 3 · parados há 17 min. Depois da resposta montam os dois gráficos.",
      undo: "Trocar depois custa ~2 h de retrabalho: os dois gráficos são refeitos.",
      related: ["Ícones: Lucide · 09:40", "Paleta dos gráficos existentes · TASK-455"],
      why: "Menos código e já usada no projeto; Visx só compensa com gráficos fora do padrão.",
    },
    options: [
      { key: "1", hint: "1", label: "Recharts", rec: true, reason: "Menos código, já usada no projeto", effect: "Agente 1 e Agente 3 seguem com Recharts, que já está no projeto", after: "gráficos com Recharts", preview: "recharts", facts: [["Código e tempo", "~40 linhas por gráfico · ~1 h"], ["Bundle", "~95 kB"], ["Consistência", "Já usada na tela de Vendas"], ["Acessibilidade", "Camada de teclado e leitor de tela pronta"], ["Manutenção", "API estável, muitos exemplos"]] },
      { key: "2", hint: "2", label: "Visx", reason: "Mais flexível, escolhida por Pedro", effect: "Agente 1 e Agente 3 refazem a base com Visx e escrevem mais código", after: "gráficos com Visx", preview: "visx", facts: [["Código e tempo", "~120 linhas por gráfico · ~3 h"], ["Bundle", "~30 kB, só os módulos usados"], ["Consistência", "Nenhuma tela usa"], ["Acessibilidade", "Rótulos e foco feitos à mão"], ["Manutenção", "Mais peças para manter"]] },
    ],
  },
  {
    id: "pkg", taskId: "rel", agent: 4, title: "Autorizar instalação de `date-fns`?", from: "Agente 4", ago: 8,
    context: "O Agente 4 rodava os testes e precisa formatar datas no eixo dos gráficos.",
    note: "Fora da política: dependência nova pede você",
    artifact: "pkg",
    ctx: {
      building: "Tela de relatórios · datas dos eixos dos gráficos e da tabela, nos testes do Agente 4",
      waiting: "Agente 4 · parado há 8 min. Depois da resposta termina os testes de formatação.",
      undo: "Reversível em ~20 min: remover o pacote e trocar as chamadas.",
      related: ["Ícones: Lucide · 09:40", "Biblioteca de gráficos · pendente na Caixa"],
      why: "Já é dependência indireta e tem licença MIT, então não traz risco novo.",
    },
    options: [
      { key: "a", hint: "A", label: "Autorizar", rec: true, reason: "Já é dependência indireta, licença MIT", effect: "Agente 4 formata as datas com date-fns (~20 kB)", after: "testes com date-fns", facts: [["Código e tempo", "Um import por tela · ~10 min"], ["Bundle", "+20 kB"], ["Consistência", "Mesmo formato de data em toda a tela"], ["Manutenção", "Pacote mantido pela comunidade"]] },
      { key: "n", hint: "N", label: "Negar", reason: "Dependência nova fora da política", effect: "Agente 4 formata as datas sem a biblioteca, com função própria", after: "testes sem date-fns", facts: [["Código e tempo", "Função própria de ~25 linhas e testes · ~40 min"], ["Bundle", "+0 kB"], ["Consistência", "Formato só vale onde a função for usada"], ["Manutenção", "O time mantém fusos e locais"]] },
    ],
  },
]

REQUESTS.push({
  id: "csv", taskId: "rel", agent: 4, kind: "comentário de colega", time: "16:50", title: "Marina pergunta: o CSV precisa de teste de arquivo vazio?", from: "Marina (colega)", ago: 4,
  context: "Marina comentou no PR #518. O plano não diz se o CSV vazio é requisito, então a resposta é sua.",
  artifact: "comment",
  ctx: {
    building: "Exportação CSV da tabela de vendas · PR #518 em revisão",
    waiting: "Agente 4 · parado há 4 min no comentário. Marina espera a resposta no PR #518.",
    undo: "Reversível: o teste entra ou sai quando quiser; a resposta já enviada a Marina fica no PR.",
    related: ["CSV entra nesta entrega (D2) · 09:33", "Critério de pronto: exportação CSV"],
    why: "O critério de pronto já inclui o estado vazio do CSV.",
  },
  options: [
    { key: "1", hint: "1", label: "Sim, adicionar teste", rec: true, reason: "Critério de pronto inclui estado vazio", effect: "Agente 4 escreve o teste de CSV vazio e depois responde no PR", after: "teste de CSV vazio", facts: [["Código e tempo", "~15 linhas de teste · ~20 min"], ["PR", "Marina recebe o teste e a resposta juntos"], ["Risco", "CSV vazio coberto"]] },
    { key: "2", hint: "2", label: "Responder que fica para depois", reason: "CSV vazio fica para depois", effect: "Agente 4 só responde no PR que o CSV vazio fica para depois", after: "resposta no PR", facts: [["Código e tempo", "Nenhum · responde na hora"], ["PR", "Marina pode insistir e reabrir o comentário"], ["Risco", "CSV vazio sem cobertura"]] },
  ],
})

export const AUTO_RESOLVED = [
  { title: "Rodar lint antes do commit", reason: "política do projeto" },
  { title: "Usar a mesma paleta dos gráficos existentes", reason: "decisão anterior de Pedro (TASK-455)" },
  { title: "Repetir teste instável uma vez", reason: "política do projeto" },
]

export const SEED_RECORDS: DecisionRecord[] = [
  { decision: "Lucide", question: "Biblioteca de ícones", reason: "Já usada no projeto", who: "Pedro", time: "09:40", taskId: "rel" },
]

export const hhmm = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`

/** Quiet mock facts: the model and effort each agent runs with. */
const MODEL = ["Sonnet · médio", "Sonnet · médio", "Sonnet · alto", "Haiku · baixo"]
export const PLANNER_MODEL = "Opus · esforço alto"
const A = (n: number, label: string, state: Glyph): Agent => ({ n, label, state, model: MODEL[n - 1] })

const bug = (over: Partial<Task> = {}): Task => ({
  id: "bug", code: "TASK-482", title: "Bug de login", note: "em foco", done: 1, total: 4,
  agents: [A(1, "correção pronta", "done"), A(2, "roda os testes de login", "working")],
  now: "Rodando os testes de login", status: "working", statusText: "Em foco", ...over,
})
const queue: Task = {
  id: "pr", code: "PR #512", title: "PR da colega", note: "code review, na fila", done: 0, total: 1, agents: [],
  now: "Aguardando sua vez", status: "stopped", statusText: "Na fila",
}

const m = (h: number, min: number) => h * 60 + min
const MORNING: TimelineEvent[] = [
  { t: m(9, 40), kind: "decided", text: "Pedro decidiu: Lucide", task: "rel", snap: { bug: 0, rel: 0, working: 1, waiting: 0 } },
  { t: m(10, 5), kind: "start", text: "Agente 2 começou a tabela", task: "rel", snap: { bug: 1, rel: 0, working: 5, waiting: 0 } },
  { t: m(10, 30), kind: "left", text: "Você saiu (reunião)", task: null, snap: { bug: 1, rel: 0, working: 6, waiting: 0 } },
  { t: m(10, 38), kind: "decision", text: "Agentes 1 e 3 pediram a biblioteca de gráficos", task: "rel", snap: { bug: 1, rel: 0, working: 5, waiting: 1 } },
  { t: m(10, 42), kind: "done", text: "Agente 2 concluiu a tabela", task: "rel", snap: { bug: 1, rel: 1, working: 4, waiting: 1 } },
  { t: m(10, 47), kind: "decision", text: "Agente 4 pediu para instalar date-fns", task: "rel", snap: { bug: 1, rel: 1, working: 3, waiting: 2 } },
  { t: m(10, 55), kind: "back", text: "Você voltou", task: null },
]
const AFTERNOON: TimelineEvent[] = [
  { t: m(13, 10), kind: "done", text: "Agente 3 concluiu os gráficos", task: "rel", snap: { bug: 1, rel: 4, working: 3, waiting: 0 } },
  { t: m(15, 15), kind: "left", text: "Você saiu (pausa)", task: null, snap: { bug: 1, rel: 4, working: 3, waiting: 0 } },
  { t: m(15, 20), kind: "done", text: "Testes da tela passando", task: "rel", snap: { bug: 1, rel: 5, working: 2, waiting: 0 } },
  { t: m(15, 58), kind: "review", text: "Tela de relatórios pronta para revisar", task: "rel", snap: { bug: 1, rel: 5, working: 3, waiting: 1 } },
  { t: m(15, 59), kind: "done", text: "Testes de login passando", task: "bug", snap: { bug: 3, rel: 5, working: 2, waiting: 1 } },
  { t: m(16, 0), kind: "back", text: "Você voltou", task: null },
]

export const SCENES: Scene[] = [
  {
    id: "s1000", label: "Em foco no bug de login", clock: "10:00", now: 600, gaps: [],
    timeline: [MORNING[0], { t: m(10, 0), kind: "back", text: "Você está aqui", task: null }],
    decisions: 0, focus: "73 min restantes",
    resume: { taskId: "bug", away: false, what: "escrevendo o teste de login", file: "auth/session.ts", line: 42 },
    since: null,
    requests: [], answered: {},
    tasks: [
      bug(),
      {
        id: "rel", code: "TASK-471", title: "Tela de relatórios", note: "0 de 5", done: 0, total: 5,
        agents: [A(1, "gráfico mensal", "working"), A(2, "tabela de vendas", "working"), A(3, "gráfico por região", "working"), A(4, "formatação de datas", "working")],
        now: "Tabela, gráficos e datas", status: "working", statusText: "Trabalhando",
      },
      {
        id: "ref", code: "TASK-490", title: "Refatoração", note: "agrupada", done: 0, total: 3,
        agents: [A(1, "separa funções", "working"), A(2, "aguarda a correção do login", "stopped")],
        now: "Separando funções", status: "working", statusText: "Agrupada",
      },
      queue,
    ],
  },
  {
    id: "s1055", label: "Pedro volta da reunião", clock: "10:55", now: 655, gaps: [[630, 655]],
    timeline: MORNING,
    decisions: 2, focus: "18 min restantes",
    resume: { taskId: "bug", away: true, what: "revisando o diff da correção", file: "auth/session.ts", line: 42 },
    since: {
      title: "Desde que você saiu · 25 min",
      items: [
        { time: "10:42", kind: "done", text: "1 parte concluída na Tela de relatórios" },
        { time: "10:38, 10:47", kind: "decision", text: "2 decisões novas guardadas até o fim do bloco de foco" },
        { time: "", kind: "ok", text: "Nenhum erro" },
      ],
    },
    requests: ["chart", "pkg"], answered: {},
    tasks: [
      bug(),
      {
        id: "rel", code: "TASK-471", title: "Tela de relatórios", note: "2 decisões", done: 1, total: 5,
        agents: [A(1, "gráfico mensal", "working"), A(2, "tabela pronta", "done"), A(3, "espera você", "waiting"), A(4, "espera você", "waiting")],
        now: "Gráfico mensal em andamento", status: "waiting", statusText: "Espera Pedro",
      },
      {
        id: "ref", code: "TASK-490", title: "Refatoração", note: "agrupada", done: 0, total: 3,
        agents: [A(1, "separa funções", "working"), A(2, "aguarda a correção do login", "stopped")],
        now: "Separando funções", status: "working", statusText: "Agrupada",
      },
      queue,
    ],
  },
  {
    id: "s1600", label: "Tela de relatórios pronta para revisar", clock: "16:00", now: 960, gaps: [[630, 655], [915, 960]],
    timeline: [...MORNING, ...AFTERNOON],
    decisions: 0, focus: null,
    resume: { taskId: "rel", away: true, what: "revisar o conjunto", file: "reports/ReportsPage.tsx", line: 1 },
    since: {
      title: "Desde que você saiu · 45 min",
      items: [
        { time: "15:20, 15:59", kind: "done", text: "2 partes concluídas: testes da tela e testes de login" },
        { time: "15:58", kind: "review", text: "Tela de relatórios pronta para revisar" },
        { time: "", kind: "ok", text: "Nenhum erro" },
      ],
    },
    requests: [], answered: {},
    tasks: [
      bug({ done: 3, agents: [A(1, "correção pronta", "done"), A(2, "testes passando", "done")], now: "Testes passando, falta sua revisão" }),
      {
        id: "rel", code: "TASK-471", title: "Tela de relatórios", note: "pronta", done: 5, total: 5,
        agents: [A(1, "gráfico mensal pronto", "done"), A(2, "tabela pronta", "done"), A(3, "gráfico por região pronto", "done"), A(4, "datas e testes prontos", "done")],
        now: "Todas as partes prontas", status: "waiting", statusText: "Revisar agora", review: true,
      },
      {
        id: "ref", code: "TASK-490", title: "Refatoração", note: "agrupada", done: 1, total: 3, partDone: [1],
        agents: [A(1, "separa funções", "working"), A(2, "aplica a correção do login", "working")],
        now: "Separando funções", status: "working", statusText: "Agrupada",
      },
      queue,
    ],
  },
]

// Same moment as 10:55, with both requests answered; the store derives statuses from the answers.
const s1055 = SCENES.find((x) => x.id === "s1055")!
SCENES.splice(2, 0, { ...s1055, id: "s1057", label: "Decisões respondidas", clock: "10:57", answered: { chart: "1", pkg: "a" } })

const s1600 = SCENES.find((x) => x.id === "s1600")!
const later = { ...s1600, since: null, fix: "done" as const, resume: { ...s1600.resume, away: false, what: "acompanhando o PR #518" } }
SCENES.push(
  { ...later, id: "s1620", label: "PR aberto, aguardando colegas", clock: "16:20", now: 980, pr: "waiting" },
  { ...later, id: "s1645", label: "Colegas pediram alterações", clock: "16:45", now: 1005, pr: "commented" },
  { ...later, id: "s1710", label: "Tela de relatórios entregue", clock: "17:10", now: 1030, pr: "approved", steps: 3, answered: { csv: "1" } },
)

// ---- Planning (HTA task 1) ----
export type PlanOption = { key: string; label: string; rec?: boolean; reason: string; effect: string; facts?: [string, string][] }
export type PlanQuestion = { id: string; title: string; options: PlanOption[]; talk: string; time: string; ctx: Ctx }

export const PLAN_QUESTIONS: PlanQuestion[] = [
  {
    id: "D1", title: "Quais gráficos entram?", time: "09:31",
    ctx: { building: "Tela de relatórios · quais gráficos o financeiro vê", waiting: "Planejador · fecha o escopo. Agente 1 e Agente 3 só começam depois do plano aprovado.", undo: "Reversível até aprovar o plano; depois custa ~1 h por gráfico a mais ou a menos.", related: ["Biblioteca de gráficos (D5) · aberta", "Quantos agentes (D4) depende desta escolha"], why: "Cobre exatamente o pedido do time, sem agregação nova." },
    talk: "O time pediu a visão mensal e a por região. Por produto exigiria uma agregação nova nos dados.",
    options: [
      { key: "1", label: "Mensal + por região", rec: true, reason: "Cobre o pedido do time", effect: "Agente 3 monta o gráfico por região junto com o mensal", facts: [["Tempo", "~3 h no total"], ["Dados", "Duas consultas que já existem"], ["Fica fora", "Gráfico por produto"]] },
      { key: "2", label: "Só mensal", reason: "Entrega menor e mais rápida", effect: "O gráfico por região sai desta entrega e o Agente 3 fica livre", facts: [["Tempo", "~2 h no total"], ["Dados", "Uma consulta"], ["Fica fora", "Gráfico por região, pedido do time"]] },
      { key: "3", label: "Mensal, região e produto", reason: "Mais completo, exige agregação nova", effect: "Os agentes escrevem uma agregação nova por produto antes do gráfico", facts: [["Tempo", "~5 h no total"], ["Dados", "Agregação nova por produto"], ["Fica fora", "Nada dos gráficos pedidos"]] },
    ],
  },
  {
    id: "D2", title: "Exportação CSV entra nesta entrega?", time: "09:33",
    ctx: { building: "Tela de relatórios · exportar a tabela de vendas em CSV para o financeiro", waiting: "Planejador · fecha o escopo. Agente 2 começa a tabela sem saber se ela exporta.", undo: "Adicionar o CSV depois custa ~1 h; tirar agora não custa nada.", related: ["Quais gráficos (D1) · 09:31", "Critério de pronto: exportação CSV"], why: "O financeiro pediu de forma explícita e ela só depende da tabela." },
    talk: "O financeiro pediu a exportação de forma explícita. Ela só depende da tabela.",
    options: [
      { key: "1", label: "Sim", rec: true, reason: "Pedido explícito do financeiro", effect: "Agente 2 entrega o CSV junto da tabela e os testes da tabela dobram", facts: [["Tempo", "+1 h do Agente 2"], ["Testes", "Os da tabela dobram"], ["Critério", "CSV entra no critério de pronto"]] },
      { key: "2", label: "Fica para depois", reason: "Tira trabalho e testes desta entrega", effect: "O CSV sai do escopo, dos testes e do critério de pronto", facts: [["Tempo", "−1 h do Agente 2"], ["Testes", "Sem testes de CSV"], ["Critério", "CSV sai e vai para Fora do escopo"]] },
    ],
  },
  {
    id: "D3", title: "Biblioteca de ícones", time: "09:40",
    ctx: { building: "Tela de relatórios · ícones da tabela, dos filtros e dos botões", waiting: "Planejador · fecha o escopo. Agente 2 usa os ícones na tabela.", undo: "Trocar depois custa ~30 min: só os imports mudam.", related: ["Ícones: Lucide · 09:40 (Registro)", "Paleta dos gráficos existentes · TASK-455"], why: "Já usada no projeto e sem candidata melhor." },
    talk: "O projeto já usa Lucide em outras telas. Não há outra candidata.",
    options: [{ key: "1", label: "Lucide", rec: true, reason: "Já usada no projeto", effect: "Os ícones seguem iguais aos das outras telas", facts: [["Código e tempo", "Nenhum, já instalada"], ["Bundle", "+0 kB, já está no projeto"], ["Consistência", "Iguais às outras telas"]] }],
  },
  {
    id: "D4", title: "Quantos agentes em paralelo?", time: "09:42",
    ctx: { building: "Tela de relatórios · 5 partes a distribuir entre os agentes", waiting: "Planejador · só dispara os agentes depois do plano aprovado.", undo: "Dá para mudar durante a execução: agentes entram e saem sem perder trabalho.", related: ["Quais gráficos (D1) e CSV (D2) mudam o número de partes"], why: "Uma parte por agente, sem fila; mais agentes só criam espera." },
    talk: "Há 5 partes, duas delas dependem da tabela. Mais de 4 agentes passam a esperar uns pelos outros.",
    options: [
      { key: "1", label: "4 agentes", rec: true, reason: "Uma parte por agente, sem fila", effect: "Cada parte começa agora, sem agente esperando outro", facts: [["Tempo", "~4 h até o fim"], ["Fila", "Nenhum agente espera outro"], ["Caixa", "Poucos pedidos"]] },
      { key: "2", label: "2 agentes", reason: "Mais devagar, menos interrupções", effect: "As partes esperam a vez e chegam menos pedidos à Caixa", facts: [["Tempo", "~7 h até o fim"], ["Fila", "Duas partes esperam a tabela"], ["Caixa", "Menos interrupções"]] },
      { key: "3", label: "6 agentes", reason: "Mais rápido, mais pedidos para você", effect: "Todas as partes andam juntas e chegam mais pedidos à Caixa", facts: [["Tempo", "~3,5 h até o fim"], ["Fila", "Dois agentes esperam a tabela, parados"], ["Caixa", "Mais pedidos para você"]] },
    ],
  },
]
export const PLAN_D5 = { id: "D5", title: "Biblioteca de gráficos", note: "Fica aberta: os agentes perguntam quando chegarem lá" }
export const REVIEWER_ARGUMENT = "Revisor: CSV dobra os testes da tabela; manter no escopo?"
export const REOPEN_TIME = "09:47"
export const REOPEN_DONE_TIME = "09:50"

export const PARTES = ["Tabela de vendas", "Gráfico mensal", "Gráfico por região", "Formatação de datas", "Testes da tela"]
/** Agent assigned to each part, by number of agents (D4 option key). */
export const PARTE_AGENTS: Record<string, number[]> = { "1": [2, 1, 3, 4, 4], "2": [1, 2, 1, 2, 1], "3": [1, 2, 3, 4, 5] }
/** The criteria the Review checks; D2 = "Fica para depois" drops the CSV one (see planModel.criteria). */
export const CSV_CRITERION = "Tabela exporta CSV"
export const EMPTY_CRITERION = "Tabela mostra estado vazio"
export const CRITERIA_PLAN = [
  "Gráficos usam Recharts (decisão 10:57)",
  CSV_CRITERION,
  "Testes passando · 42 de 42",
  "Sem dependência nova não autorizada · date-fns autorizado 10:57",
  EMPTY_CRITERION,
]

// Same planning scene, before anything else: Tela de relatórios is being planned.
SCENES.unshift({
  id: "s0920", label: "Planejando a tela de relatórios", clock: "09:20", now: 560, gaps: [],
  timeline: [{ t: m(9, 20), kind: "back", text: "Você está aqui", task: null }],
  decisions: 0, focus: null,
  resume: { taskId: "rel", away: false, what: "respondendo o planejamento", file: "docs/plans/TASK-471.md", line: 1 },
  since: null, requests: [], answered: {},
  tasks: [
    bug({ done: 0, note: "em foco", agents: [A(1, "corrige a renovação do token", "working")], now: "Corrigindo a renovação do token" }),
    {
      id: "rel", code: "TASK-471", title: "Tela de relatórios", note: "planejando", done: 0, total: 5, agents: [],
      now: "Planejando a tela", status: "working", statusText: "Planejando", planning: true,
    },
    queue,
  ],
})

// ---- Task parts (the rectangles of the Segments bar) ----
export type PartInfo = { name: string; agent: string; state: Glyph }
/** Part name and owner per task, in the order the bar fills. */
const PART_DEFS: Record<string, [string, string][]> = {
  rel: PARTES.map((p, i) => [p, `Agente ${PARTE_AGENTS["1"][i]}`]),
  bug: [["Corrigir renovação do token", "Agente 1"], ["Logout em todas as abas", "Agente 2"], ["Testes de login", "Agente 2"], ["Revisão", "Pedro"]],
  ref: [["Separar funções de sessão", "Agente 1"], ["Aplicar correção do login", "Agente 2"], ["Remover código morto", "Agente 1"]],
  pr: [["Revisão de código", "Orquestrador"]],
}
/** The parts of a task in the current scene: finished ones are done, the rest follow their agent (one active part per agent, Pedro's part waits once the others are done). */
export function partsOf(t: Task, done?: number): PartInfo[] {
  const defs = PART_DEFS[t.id] ?? []
  const finished = new Set(done === undefined && t.partDone ? t.partDone : defs.map((_, i) => i).slice(0, done ?? t.done))
  const busy = new Set<string>()
  return defs.map(([name, agent], i) => {
    if (finished.has(i)) return { name, agent, state: "done" as const }
    if (agent === "Pedro") return { name, agent, state: finished.size === defs.length - 1 ? ("waiting" as const) : ("stopped" as const) }
    const a = t.agents.find((x) => `Agente ${x.n}` === agent)
    let state: Glyph = a && a.state !== "done" ? a.state : "stopped"
    if (state === "working") {
      if (busy.has(agent)) state = "stopped"
      else busy.add(agent)
    }
    return { name, agent, state }
  })
}
