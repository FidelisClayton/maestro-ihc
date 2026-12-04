import type { Glyph, PrStage } from "./data"

export type Who = "pedro" | "orq" | "plan" | "rev" | 1 | 2 | 3 | 4
export type StepState = "feito" | "em andamento" | "planejado" | "bloqueado"
export type Part =
  | { k: "diff"; files: { path: string; add: number; del: number }[] }
  | { k: "facts"; items: { label: string; text: string; tone?: Glyph | "fail"; detail?: string }[] }
  | { k: "steps"; items: { text: string; owner: string; state: StepState; /** PR comment id: the state then follows the review of the PR. */ comment?: string }[] }
  | { k: "status"; glyph: Glyph; word: string; line: string; notes?: string[] }
  | { k: "compare"; attrs: string[]; options: { name: string; values: string[]; rec?: boolean }[]; reason: string }
  | { k: "metrics"; items: { label: string; value: string; of?: string; note: string }[] }
  | { k: "next"; text: string; actions: { label: string; go: "inbox" | "review" | "say"; say?: string }[] }
  | { k: "checklist"; title: string; ok: string; fail: { text: string }[] }
  | { k: "live" }
  /** Added lines start with "+", removed with "-", context with " ". `from` is the first line number. */
  | { k: "code"; file: string; from: number; lines: string[]; note?: string }
  | { k: "chart"; kind: "bar" | "line" | "bars"; title: string; x: string; y: string; unit: string; data: { name: string; value: number }[]; note?: string }
  | { k: "sequence"; title: string; actors: string[]; msgs: [from: number, to: number, text: string, reply?: boolean][] }
  /** Boxes in layers: columns when dir is "right", rows when "down". `now` marks the current box, `done` the finished ones. */
  | { k: "graph"; title: string; dir: "right" | "down"; layers: string[][]; edges: [string, string][]; now?: string; done?: string[] }
  | { k: "beforeafter"; title: string; before: Panel; after: Panel }
  /** Inline decision card for an agent request (REQUESTS id). */
  | { k: "decision"; id: string }
  /** Planning artifact tied to the plan state: D1 to D5, reopen, result, parts, metrics or link. */
  | { k: "plan"; item: string }
/** One side of a before/after: a small table, an empty message or both. */
export type Panel = { label: string; caption: string; head?: string[]; rows?: string[][]; empty?: string; changed?: number[] }
export type Msg = {
  id: string
  task: string
  who: Who
  /** Minutes since midnight. */
  at: number
  /** Conclusion in one bold sentence. `[TASK-482]` style tokens render as citation chips. */
  lead?: string
  /** At most one short line. */
  text?: string
  parts?: Part[]
  /** For the slide deck, not rendered in the app. What a plain harness would send: Markdown paragraphs separated by blank lines, bare IDs, no components. */
  plain?: string
  /** Shown once the review adjustment (empty state of the table) has been applied. */
  fixed?: true
  /** Shown once this request has been answered, whatever the scene clock says. */
  after?: string
  /** Planning message: in the 09:20 scene it follows the plan state instead of the clock. */
  stage?: "brief" | "read" | "ask" | "written" | "reopen" | "approved"
  /** Shown once the PR review has reached this stage, whatever the scene clock says. */
  needs?: Exclude<PrStage, "none" | "rereview">
  /** Who Pedro addressed, for messages sent from the composer. */
  to?: string
}

const m = (h: number, min: number) => h * 60 + min
export const DECISION = { code: "TASK-455", title: "Biblioteca de gráficos", decision: "Recharts", reason: "Menos código, já usada no projeto", who: "Pedro", request: "chart" }

export const THREAD: Msg[] = [
  // Bug de login
  { id: "b1", task: "bug", who: "pedro", at: m(9, 20), text: "Usuários caem da sessão depois de uns 15 minutos, sem aviso. Corrige a renovação do token." },
  { id: "b2", task: "bug", who: 1, at: m(9, 58), lead: "Corrigi a renovação do token antes de expirar.",
    parts: [
      { k: "diff", files: [{ path: "auth/session.ts", add: 42, del: 18 }, { path: "auth/token.ts", add: 12, del: 3 }, { path: "tests/login.test.ts", add: 30, del: 0 }] },
      { k: "code", file: "auth/session.ts", from: 31, lines: [
        " const REFRESH_MARGIN_MS = 60_000",
        " let timer: ReturnType<typeof setTimeout> | undefined",
        " ",
        "-export function scheduleRefresh(token: Token) {",
        "-  setTimeout(() => refreshToken(token), token.expiresAt - Date.now())",
        "+export function scheduleRefresh(token: Token) {",
        "+  // Renova antes do vencimento, para a sessão nunca cair sem aviso.",
        "+  const wait = token.expiresAt - Date.now() - REFRESH_MARGIN_MS",
        "+  clearTimeout(timer)",
        "+  timer = setTimeout(() => refreshToken(token), Math.max(wait, 0))",
        " }",
      ] },
      { k: "sequence", title: "Como a renovação roda agora", actors: ["Aba ativa", "session.ts", "API de login", "Outras abas"], msgs: [
        [0, 1, "faltam 60 s para vencer"],
        [1, 2, "POST /auth/refresh"],
        [2, 1, "token novo", true],
        [1, 3, "BroadcastChannel: token novo"],
      ] },
      { k: "facts", items: [
        { label: "O que mudou", text: "A renovação agora roda 60 s antes do vencimento." },
        { label: "Por que", text: "Antes a sessão caía quando o token vencia, sem aviso." },
        { label: "Risco", text: "Aba em segundo plano ainda sem teste.", tone: "waiting", detail: "Com mais de uma aba aberta, duas renovações podem disparar juntas. O Agente 2 cobre esse caso nos testes de login." },
      ] },
    ],
    plain: "Corrigi o problema de renovação do token. O que acontecia é que a renovação só era disparada depois que o token já tinha expirado, então qualquer requisição feita nesse intervalo falhava e o usuário era levado para fora da sessão sem nenhum aviso. Agora a renovação roda 60 segundos antes do vencimento, usando o horário de expiração que vem no próprio token.\n\nPara isso, alterei `auth/session.ts` (42 linhas adicionadas e 18 removidas), `auth/token.ts` (12 adicionadas e 3 removidas) e `tests/login.test.ts` (30 linhas novas com os casos de teste), ou seja, 84 linhas adicionadas e 21 removidas em três arquivos.\n\nO principal risco é a renovação concorrente quando o usuário tem mais de uma aba aberta, e ainda não validei esse cenário por completo. Se quiser, posso revisar esse ponto em seguida ou preparar o diff completo para você conferir." },
  { id: "b4", task: "bug", who: "orq", at: m(10, 20), lead: "Agente 2 está rodando os testes de login.",
    parts: [
      { k: "metrics", items: [{ label: "Testes de login", value: "12", of: "14", note: "2 falhando" }] },
      { k: "steps", items: [
        { text: "Corrigir a renovação do token", owner: "Agente 1", state: "feito" },
        { text: "Rodar os testes de login", owner: "Agente 2", state: "em andamento" },
        { text: "Passar: renova o token com a aba em segundo plano", owner: "Agente 2", state: "planejado" },
        { text: "Passar: logout encerra a sessão em todas as abas", owner: "Agente 2", state: "planejado" },
      ] },
    ],
    plain: "O Agente 2 está executando a suíte de testes de login neste momento. Até agora 12 dos 14 testes passaram e 2 ainda estão falhando: o que verifica a renovação do token com a aba em segundo plano e o que verifica se o logout encerra a sessão em todas as abas.\n\nEstou acompanhando a execução e, assim que ela terminar, volto a te atualizar com o resultado final. Eu poderia pedir ao Agente 1 que investigasse as duas falhas enquanto isso, mas prefiro aguardar o fim da execução para não duplicar trabalho." },
  { id: "b5", task: "bug", who: "pedro", at: m(10, 28), text: "Revisa também o logout" },
  { id: "b6", task: "bug", who: 2, at: m(10, 29), lead: "Incluí o logout nos testes de login.",
    parts: [{ k: "status", glyph: "working", word: "Em andamento", line: "Rodando a suíte de login com o logout incluído", notes: ["O resultado aparece aqui quando terminar"] }],
    plain: "Incluí o logout nos testes de login, como você pediu. Adicionei casos para verificar que o logout encerra a sessão em todas as abas e que o token deixa de valer depois dele.\n\nVou rodar a suíte completa de novo agora e te aviso aqui na conversa quando ela terminar." },
  { id: "b7", task: "bug", who: 2, at: m(15, 59), lead: "Testes de login: 14 de 14.",
    parts: [
      { k: "metrics", items: [{ label: "Testes de login", value: "14", of: "14", note: "todos passando" }] },
      { k: "checklist", title: "Testes de login", ok: "14 de 14 passando", fail: [] },
    ],
    plain: "Os testes de login terminaram e todos os 14 passaram, incluindo os dois que falhavam antes: a renovação do token com a aba em segundo plano e o logout em todas as abas. Com isso a correção do TASK-482 está validada pela suíte.\n\nSe quiser, posso preparar o resumo das mudanças para a revisão." },

  // Tela de relatórios
  { id: "r1", task: "rel", who: "pedro", at: m(9, 20), stage: "brief",
    text: "Preciso de uma tela de relatórios para o time financeiro. Hoje eles pedem a planilha de vendas toda semana e montam os gráficos à mão.\n\nO que eles pedem: a tabela de vendas com filtro por período, o gráfico do total por mês, o gráfico por região e a opção de baixar a tabela em CSV.\n\nRestrições: usar o que já existe no projeto (tabela base, Lucide), datas no formato brasileiro, nenhuma dependência nova sem a minha autorização e testes na tela. Se tiver dúvida de escopo, me pergunta antes de escrever o plano.",
    plain: "Preciso de uma tela de relatórios para o time financeiro. Hoje eles pedem a planilha de vendas toda semana e montam os gráficos à mão.\n\nO que eles pedem: a tabela de vendas com filtro por período, o gráfico do total por mês, o gráfico por região e a opção de baixar a tabela em CSV.\n\nRestrições: usar o que já existe no projeto (tabela base, Lucide), datas no formato brasileiro, nenhuma dependência nova sem a minha autorização e testes na tela. Se tiver dúvida de escopo, me pergunta antes de escrever o plano." },
  { id: "pl1", task: "rel", who: "plan", at: m(9, 24), stage: "read", lead: "Li o código e os pedidos.",
    parts: [{ k: "facts", items: [
      { label: "O que já existe", text: "Tabela base de vendas e Lucide, usada em outras telas.", tone: "done" },
      { label: "O que falta", text: "Gráficos mensal e por região, exportação CSV, datas formatadas e testes da tela." },
      { label: "Pedidos lidos", text: "Time financeiro: visão mensal, visão por região e CSV." },
    ] }],
    plain: "Li o código e os pedidos do time financeiro. Já existem a tabela base de vendas e a biblioteca de ícones Lucide, usada em outras telas. Faltam os gráficos mensal e por região, a exportação em CSV, a formatação das datas e os testes da tela.\n\nAntes de escrever o plano preciso de algumas decisões suas." },
  { id: "pl2", task: "rel", who: "plan", at: m(9, 28), stage: "ask", lead: "Tenho 4 perguntas antes de escrever o plano.", text: "Responda aqui ou no Planejamento: as respostas valem nos dois lugares.",
    parts: [{ k: "plan", item: "D1" }, { k: "plan", item: "D2" }, { k: "plan", item: "D3" }, { k: "plan", item: "D4" }, { k: "plan", item: "D5" }],
    plain: "Tenho 4 perguntas antes de escrever o plano.\n\nD1: quais gráficos entram (mensal e por região, só mensal, ou também por produto). D2: a exportação CSV entra nesta entrega? D3: biblioteca de ícones, onde sugiro Lucide, que o projeto já usa. D4: quantos agentes em paralelo, e sugiro 4.\n\nHá também a D5, a biblioteca de gráficos, que deixo em aberto: os agentes perguntam quando chegarem lá. Pode responder por aqui mesmo." },
  { id: "pl3", task: "rel", who: "plan", at: m(9, 41), stage: "written", lead: "Plano escrito.",
    parts: [
      { k: "plan", item: "result" },
      { k: "beforeafter", title: "Como o financeiro trabalha",
        before: { label: "Hoje", caption: "Planilha pedida toda semana, gráficos à mão", head: ["Etapa", "Quem"], rows: [["Pedir a planilha", "Financeiro"], ["Montar os gráficos", "Financeiro"], ["Enviar ao time", "Financeiro"]] },
        after: { label: "Depois", caption: "Tela única, sempre atualizada", head: ["Etapa", "Quem"], rows: [["Abrir Relatórios", "Financeiro"], ["Filtrar o período", "Financeiro"], ["Baixar o CSV", "Financeiro"]], changed: [0, 1, 2] } },
      { k: "plan", item: "parts" },
      { k: "graph", title: "O caminho até a entrega", dir: "right", layers: [["Planejamento"], ["Construção"], ["Revisão"], ["Pull request"], ["Merge"]], edges: [["Planejamento", "Construção"], ["Construção", "Revisão"], ["Revisão", "Pull request"], ["Pull request", "Merge"]], now: "Planejamento" },
      { k: "plan", item: "link" },
    ],
    plain: "O plano está escrito e salvo em docs/plans/TASK-471.md. Quando a tela entrar, o financeiro vê as vendas do mês sem pedir planilha: tabela de vendas, gráfico mensal, gráfico por região e exportação CSV. Ficam para depois o gráfico por produto e a exportação para PDF.\n\nSão 5 partes: tabela de vendas (Agente 2), gráfico mensal (Agente 1), gráfico por região (Agente 3), formatação de datas e testes da tela (Agente 4)." },
  { id: "pl4", task: "rel", who: "rev", at: m(9, 46), stage: "reopen", lead: "Contesto a decisão D2.", text: "O CSV dobra os testes da tabela. Vale manter na entrega?",
    parts: [{ k: "plan", item: "reopen" }],
    plain: "Contesto a decisão D2, que manteve a exportação CSV nesta entrega. O CSV dobra os testes da tabela, então vale confirmar se ele precisa mesmo entrar agora. A decisão fica reaberta até você responder." },
  { id: "pl5", task: "rel", who: "plan", at: m(9, 52), stage: "approved", lead: "Plano aprovado · disparando {n} agentes.",
    parts: [{ k: "plan", item: "metrics" }],
    plain: "Plano aprovado. Estou disparando 4 agentes: são 5 partes, com Opus em esforço alto, e o critério de pronto tem 5 itens. Perguntas novas chegam à Caixa de decisões." },
  { id: "r2", task: "rel", who: "orq", at: m(10, 38), lead: "Preciso de uma decisão sua: qual biblioteca de gráficos usar.",
    parts: [{ k: "decision", id: "chart" }],
    plain: "Preciso de uma decisão sua para seguir com a tela de relatórios: qual biblioteca de gráficos devemos usar. O Agente 1 e o Agente 3 perguntaram a mesma coisa, então juntei os dois pedidos em um só.\n\nAs opções são Recharts, que exige menos código e já é usada no projeto, e Visx, que é mais flexível mas dá mais trabalho. Você prefere Recharts ou Visx? Pode responder aqui mesmo ou pela Caixa de decisões, e eu repasso a resposta para os agentes." },
  { id: "r3", task: "rel", who: 2, at: m(10, 42), lead: "Tabela de vendas pronta.",
    parts: [{ k: "facts", items: [
      { label: "Inclui", text: "Ordenação, linha de totais e exportação CSV." },
      { label: "Testes", text: "Os da tabela passam.", tone: "done" },
    ] }],
    plain: "A tabela de vendas está pronta. Ela tem ordenação por coluna, linha de totais no final e exportação para CSV, e os testes da tabela passam.\n\nSe aparecer qualquer ajuste necessário nas próximas etapas, eu volto a te avisar por aqui." },
  { id: "r3b", task: "rel", who: 4, at: m(10, 47), lead: "Preciso instalar date-fns para formatar as datas dos eixos.",
    parts: [{ k: "decision", id: "pkg" }],
    plain: "Preciso instalar o date-fns para formatar as datas nos eixos dos gráficos. Ele não está nas dependências diretas do projeto, então a política pede a sua autorização. Já é dependência indireta, tem licença MIT e uso cerca de 20 kB.\n\nPosso instalar? Pode responder aqui ou pela Caixa de decisões." },
  { id: "r4", task: "rel", who: "orq", at: m(10, 57), after: "chart", lead: "Você decidiu Recharts às 10:57.", text: "Agente 1 e Agente 3 seguem com Recharts em [TASK-455].",
    parts: [{ k: "compare", attrs: ["Código", "Já no projeto", "Flexibilidade"], reason: "Menos código, já usada no projeto",
      options: [{ name: "Recharts", rec: true, values: ["Menos", "Sim", "Média"] }, { name: "Visx", values: ["Mais", "Não", "Alta"] }] }],
    plain: "Registrei sua decisão: vamos usar Recharts para os gráficos. Os dois agentes seguem com essa biblioteca no TASK-455.\n\nNa comparação, Recharts levou vantagem por exigir menos código e já estar presente no projeto, enquanto Visx oferece mais flexibilidade, mas com mais trabalho de implementação. Se mudar de ideia, é só me avisar que eu peço aos agentes para ajustarem." },
  { id: "r4b", task: "rel", who: 1, at: m(11, 5), after: "chart", lead: "Comecei o gráfico mensal seguindo o que ficou decidido em [TASK-455].",
    parts: [{ k: "facts", items: [
      { label: "Depende de", text: "A exportação usa o login de [TASK-482]." },
      { label: "Parada", text: "Em [TASK-490], o Agente 2 espera a correção do login.", tone: "stopped" },
    ] }],
    plain: "Comecei o gráfico mensal seguindo o que ficou decidido no TASK-455, com Recharts. Um ponto de atenção é que a exportação depende do login do TASK-482, que ainda está em andamento, e o TASK-490 continua parado.\n\nVou seguir com o que não depende deles e te aviso se algum desses bloqueios afetar o prazo." },
  { id: "r5", task: "rel", who: 3, at: m(13, 10), lead: "Gráficos mensal e por região prontos.",
    parts: [
      { k: "chart", kind: "bar", title: "Prévia · vendas por mês", x: "Mês", y: "Vendas (R$ mil)", unit: "mil", note: "Dados de exemplo do ambiente de testes.",
        data: [{ name: "Jan", value: 182 }, { name: "Fev", value: 164 }, { name: "Mar", value: 207 }, { name: "Abr", value: 231 }, { name: "Mai", value: 219 }, { name: "Jun", value: 258 }] },
      { k: "chart", kind: "bars", title: "Prévia · vendas por região", x: "Região", y: "Vendas (R$ mil)", unit: "mil",
        data: [{ name: "Sudeste", value: 540 }, { name: "Sul", value: 312 }, { name: "Nordeste", value: 258 }, { name: "Outras", value: 151 }] },
      { k: "facts", items: [
      { label: "Biblioteca", text: "Recharts, como decidido." },
      { label: "Datas", text: "Formatadas com date-fns." },
    ] }],
    plain: "Os gráficos mensal e por região estão prontos. Ambos usam Recharts, conforme a decisão anterior, e as datas estão formatadas com date-fns.\n\nPosso seguir para os testes da tela quando você quiser, ou esperar a próxima orientação." },
  { id: "r6", task: "rel", who: 4, at: m(15, 20), lead: "Testes da tela passando.",
    parts: [
      { k: "metrics", items: [{ label: "Testes da tela", value: "42", of: "42", note: "sem dependência fora da política" }] },
      { k: "chart", kind: "line", title: "Testes passando ao longo do dia", x: "Hora", y: "Testes passando", unit: "testes",
        data: [{ name: "10:42", value: 8 }, { name: "11:30", value: 14 }, { name: "13:10", value: 23 }, { name: "14:20", value: 31 }, { name: "15:20", value: 42 }] },
    ],
    plain: "Os testes da tela de relatórios passaram: 42 de 42. Também conferi que nenhuma dependência fora da política do projeto foi adicionada, então a parte de testes está concluída." },
  { id: "r7", task: "rel", who: "orq", at: m(15, 58), lead: "Tela de relatórios pronta para revisar.",
    parts: [
      { k: "metrics", items: [{ label: "Partes prontas", value: "5", of: "5", note: "todas concluídas" }] },
      { k: "next", text: "A revisão do conjunto espera você.", actions: [{ label: "Revisar agora", go: "review" }] },
    ],
    plain: "A tela de relatórios está pronta para revisão. As 5 partes foram concluídas e a revisão do conjunto está disponível na aba Revisão.\n\nQuer que eu comece pela revisão dos gráficos ou pela tabela de vendas?" },
  { id: "fx1", task: "rel", who: 2, at: m(16, 2), fixed: true, lead: "Estado vazio da tabela pronto.",
    parts: [
      { k: "beforeafter", title: "Tabela sem vendas no período",
        before: { label: "Antes", caption: "A tabela aparece vazia, sem explicação", head: ["Data", "Região", "Valor"], rows: [] },
        after: { label: "Depois", caption: "Mensagem e atalho para trocar o período", head: ["Data", "Região", "Valor"], empty: "Nenhuma venda neste período. Escolha outro período." } },
      { k: "facts", items: [{ label: "Testes", text: "Os 42 testes seguem passando, com um caso novo para a tabela vazia.", tone: "done" }] },
    ],
    plain: "Apliquei o ajuste que você pediu: quando não há vendas no período, a tabela agora mostra a mensagem \"Nenhuma venda neste período\" em vez de ficar em branco. Os 42 testes seguem passando e adicionei um caso de teste para a tabela vazia.\n\nO critério de pronto sobre o estado vazio está atendido." },
  { id: "r8", task: "rel", who: "orq", at: m(16, 5), needs: "waiting", lead: "PR #518 aberto. Marina (colega) revisa.",
    parts: [{ k: "facts", items: [
      { label: "PR", text: "feat(reports): tela de relatórios com gráficos e exportação" },
      { label: "CI no GitHub", text: "Passando.", tone: "done" },
      { label: "Aprovação", text: "0 de 1. Espero Marina." },
    ] }],
    plain: "Abri o PR #518 com o título feat(reports): tela de relatórios com gráficos e exportação. O CI no GitHub está passando e a aprovação está em 0 de 1, porque a Marina ainda vai revisar.\n\nAviso aqui assim que ela comentar." },
  { id: "r9", task: "rel", who: "orq", at: m(16, 30), needs: "commented", lead: "Marina pediu 3 alterações no PR #518.",
    parts: [
      { k: "steps", items: [
        { text: "SalesTable.tsx:42 · extrair a formatação de moeda para o util existente", owner: "Agente 2", state: "planejado", comment: "c1" },
        { text: "MonthlyChart.tsx:18 · rótulo acessível no gráfico", owner: "Agente 1", state: "planejado", comment: "c2" },
        { text: "reports.test.tsx · teste de CSV vazio é requisito?", owner: "Pedro", state: "bloqueado", comment: "c3" },
      ] },
      { k: "decision", id: "csv" },
      { k: "next", text: "Mandar os ajustes dos agentes e responder à pergunta sobre o CSV vazio.", actions: [{ label: "Abrir revisão", go: "review" }] },
    ],
    plain: "A Marina pediu 3 alterações no PR #518. Dois comentários os agentes resolvem sozinhos: no `SalesTable.tsx` linha 42, extrair a formatação de moeda para o util existente (Agente 2), e no `MonthlyChart.tsx` linha 18, incluir um rótulo acessível no gráfico (Agente 1).\n\nO terceiro precisa de você: ela perguntou por que o CSV não tem teste de arquivo vazio e se isso é requisito. A pergunta está na Caixa de decisões. Quando você aprovar os ajustes e responder, os agentes começam." },
  { id: "r10", task: "rel", who: "orq", at: m(16, 58), needs: "approved", lead: "PR #518 aprovado · pronto para merge.",
    parts: [
      { k: "metrics", items: [
        { label: "Aprovação", value: "1", of: "1", note: "Marina (colega)" },
        { label: "Comentários resolvidos", value: "3", of: "3", note: "respondidos no PR" },
        { label: "CI no GitHub", value: "passando", note: "sem conflitos com a main" },
      ] },
      { k: "next", text: "Falta só o merge.", actions: [{ label: "Abrir revisão", go: "review" }] },
    ],
    plain: "O PR #518 foi aprovado pela Marina e está pronto para merge. Os 3 comentários foram respondidos no PR, o CI no GitHub está passando e não há conflitos com a main.\n\nFalta só o merge. Posso levar o PR até o merge quando você mandar." },

  // Refatoração
  { id: "f1", task: "ref", who: "orq", at: m(9, 40), lead: "Agrupei esta tarefa com [TASK-482].",
    parts: [{ k: "facts", items: [
      { label: "Motivo", text: "As duas mexem em auth/session.ts." },
      { label: "Efeito", text: "Os agentes não editam o mesmo arquivo ao mesmo tempo." },
    ] }],
    plain: "Agrupei esta tarefa com o TASK-482. As duas mexem no mesmo arquivo, `auth/session.ts`, e agrupá-las evita que dois agentes editem o arquivo ao mesmo tempo e gerem conflitos.\n\nSe você preferir que continuem separadas, me avise e eu desfaço o agrupamento." },
  { id: "f2", task: "ref", who: 1, at: m(10, 15), lead: "Estou separando as funções de sessão.",
    parts: [{ k: "steps", items: [
      { text: "Extrair refreshToken", owner: "Agente 1", state: "feito" },
      { text: "Extrair clearSession", owner: "Agente 1", state: "feito" },
      { text: "Restante das funções de sessão", owner: "Agente 1", state: "em andamento" },
    ] },
    { k: "code", file: "auth/refresh.ts", from: 1, note: "Arquivo novo, extraído de auth/session.ts", lines: [
      "+import { api } from \"../lib/api\"",
      "+import type { Token } from \"./token\"",
      "+",
      "+export async function refreshToken(token: Token): Promise<Token> {",
      "+  const next = await api.post(\"/auth/refresh\", { refresh: token.refresh })",
      "+  return { ...next, expiresAt: Date.now() + next.ttl * 1000 }",
      "+}",
    ] },
    { k: "graph", title: "Como auth/session.ts se divide", dir: "down", layers: [["auth/session.ts"], ["auth/refresh.ts", "auth/clear.ts", "auth/store.ts"]], edges: [["auth/session.ts", "auth/refresh.ts"], ["auth/session.ts", "auth/clear.ts"], ["auth/session.ts", "auth/store.ts"]], now: "auth/session.ts", done: ["auth/refresh.ts", "auth/clear.ts"] }],
    plain: "Estou separando as funções de sessão em módulos menores. Até agora já extraí `refreshToken` e `clearSession`, e o restante ainda está em andamento. Aviso por aqui quando terminar." },
  { id: "f3", task: "ref", who: 2, at: m(10, 16), lead: "Aguardo a correção de [TASK-482].",
    parts: [{ k: "status", glyph: "stopped", word: "Parada", line: "Espera o Agente 1 fechar o bug", notes: ["Aplico o novo fluxo assim que ele fechar"] }],
    plain: "Estou aguardando a correção do TASK-482 antes de seguir. Assim que o Agente 1 fechar o bug, aplico o novo fluxo na refatoração. Até lá não consigo avançar sem risco de conflito em `auth/session.ts`." },
  { id: "f4", task: "ref", who: 2, at: m(15, 45), lead: "Apliquei a correção de [TASK-482] na refatoração.",
    parts: [{ k: "steps", items: [
      { text: "Aplicar a correção de [TASK-482]", owner: "Agente 2", state: "feito" },
      { text: "Separar o restante das funções", owner: "Agente 2", state: "planejado" },
    ] }],
    plain: "Apliquei a correção do TASK-482 na refatoração. Ainda falta separar o restante das funções de sessão, que é a próxima etapa. Aviso por aqui quando terminar." },

  // PR da colega
  { id: "p1", task: "pr", who: "orq", at: m(9, 50), lead: "PR #512 está na fila de code review.",
    parts: [{ k: "status", glyph: "stopped", word: "Na fila", line: "Começa depois que a correção do login for revisada", notes: ["Aviso quando começar"] }],
    plain: "O PR #512 está na fila de code review. Vou começar a revisão depois que a correção do login for revisada, para não mexer em dois pontos ao mesmo tempo. Te aviso quando começar." },
  { id: "p2", task: "pr", who: "orq", at: m(9, 55), lead: "Resumo visual do diff já preparado.",
    parts: [
      { k: "facts", items: [
        { label: "Tamanho", text: "3 arquivos, +134 −25." },
        { label: "Onde", text: "Cobrança: fatura e imposto." },
        { label: "Testes", text: "48 linhas novas em tests/invoice.test.ts." },
      ] },
      { k: "diff", files: [{ path: "billing/invoice.ts", add: 64, del: 20 }, { path: "billing/tax.ts", add: 22, del: 5 }, { path: "tests/invoice.test.ts", add: 48, del: 0 }] },
      { k: "code", file: "billing/tax.ts", from: 12, lines: [
        " export function tax(amount: number, rate: number) {",
        "-  return amount * rate",
        "+  return Math.round(amount * rate * 100) / 100",
        " }",
      ] },
      { k: "beforeafter", title: "Fatura de R$ 100,00 com imposto de 8,3333%",
        before: { label: "Antes", caption: "Centavos quebrados", head: ["Linha", "Valor"], rows: [["Subtotal", "R$ 100,00"], ["Imposto", "R$ 8,3333"], ["Total", "R$ 108,3333"]] },
        after: { label: "Depois", caption: "Arredondado em centavos", head: ["Linha", "Valor"], rows: [["Subtotal", "R$ 100,00"], ["Imposto", "R$ 8,33"], ["Total", "R$ 108,33"]], changed: [1, 2] } },
      { k: "next", text: "A revisão de código espera você.", actions: [{ label: "Revisar agora", go: "say", say: "Revisar agora" }] },
    ],
    plain: "Já deixei um resumo do diff do PR #512 preparado, mas a revisão de código ainda está pendente. A mudança altera `billing/invoice.ts` (64 linhas adicionadas, 20 removidas) e `billing/tax.ts` (22 adicionadas, 5 removidas), e adiciona 48 linhas de testes em `tests/invoice.test.ts`.\n\nPosso começar a revisão agora ou aguardar a revisão do login. O que você prefere?" },
]
