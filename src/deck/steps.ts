import { FLOWS, both } from "./flows/data"

export type Scene ="hero" | "evo" | "harness" | "app" | "flow" | "slide" | "close"
export type Step = {
  act: 0 | 1 | 2
  scene: Scene
  era?: string
  title?: string
  line?: string
  /** evolution phase */
  p?: number
  /** app region key */
  region?: string
  flow?: number
  /** Flow step: the Maestro window is open next to the traditional chat. */
  both?: boolean
  k?: number
  slide?: "persona" | "tdah" | "thesis" | "arch" | "uml" | "paradigm" | "data"
}

export const ACTS = ["Evolução da interface", "Maestro", "Fluxos e dados"]

/** Sub-steps per evolution era: each → press adds one part of the layout. */
export const EVO_K = [3, 9, 4, 5, 4, 2, 3, 4]
export const ordinal = (p: number, k: number) => EVO_K.slice(0, p).reduce((a, b) => a + b, 0) + k
const evo = (p: number, era: string, title: string, line: string): Step[] =>
  Array.from({ length: EVO_K[p] }, (_, k) => ({ act: 0, scene: "evo", p, k, era, title, line }))
const reg = (region: string, title: string): Step => ({ act: 1, scene: "app", region, era: "Maestro por dentro", title })
/** First press on an app page: the whole screen, no spotlight, captioned with the page name and purpose. */
const page = (region: string, title: string, line: string): Step => ({ act: 1, scene: "app", region, era: "Maestro por dentro", title, line })
const flow = (f: number, k: number, era: string, title: string, line: string): Step => ({ act: 2, scene: "flow", flow: f, k, era, title, line, both: both(f, k) })

/** Blocks revealed one per press on each standalone slide. */
export const SLIDE_K = { persona: 6, tdah: 6, thesis: 4, arch: 5, uml: 4, paradigm: 5, data: 3 }
export const HARNESS_K = 4
export const CLOSE_K = 4
const slide = (act: 0 | 1 | 2, slide: NonNullable<Step["slide"]>, era: string, title: string, line: string): Step[] =>
  Array.from({ length: SLIDE_K[slide] }, (_, k) => ({ act, scene: "slide", slide, k, era, title, line }))

export const STEPS: Step[] = [

  { act: 0, scene: "hero" },
  ...evo(0, "Anos 70–90", "Editor de texto", "Texto puro com realce de sintaxe. O desenvolvedor escreve cada linha."),
  ...evo(1, "Anos 90–2000", "IDE", "Árvore de arquivos, terminal, compilador e autocompletar na mesma janela."),
  ...evo(2, "2021", "Autocompletar com IA", "A IA tenta adivinhar o resto da linha enquanto você digita."),
  ...evo(3, "2023", "Chat ao lado do editor", "Você pede em linguagem natural, e o agente muda um arquivo por vez."),
  ...evo(4, "2024", "Agentes em vários arquivos", "O agente mexe em vários arquivos, mas ainda acompanhamos cada alteração."),
  ...evo(5, "2025", "Um agente, uma tarefa inteira", "O agente cuida da tarefa inteira com pouca supervisão."),
  ...evo(6, "Hoje", "Dezenas de agentes em paralelo", "Várias tarefas ao mesmo tempo. O desenvolvedor virou maestro, sem partitura."),
  ...evo(7, "Hoje · problema e contexto de uso", "Pedro está sobrecarregado", "As interrupções chegam uma a uma, e ele perde o fio do que decidiu."),
  ...slide(0, "persona", "Público-alvo", "Pedro, 29 anos", "Persona montada a partir de 305 conversas reais de trabalho com agentes."),
  ...slide(0, "tdah", "Contexto de uso", "As principais limitações do TDAH", "Cada limitação aparece quando Pedro orquestra vários agentes."),
  ...Array.from({ length: HARNESS_K }, (_, k): Step => ({ act: 0, scene: "harness", k, era: "Hoje · harness tradicional", title: "Um harness tradicional", line: "Uma lista longa de tarefas e um chat quase vazio: nada diz o estado." })),
  ...slide(1, "thesis", "A proposta", "A interface diz o estado", ""),
  ...slide(1, "arch", "A proposta · arquitetura", "Dois orquestradores decidem o que chega até Pedro, e quando", "Cada tarefa tem o seu orquestrador. Um principal fica acima de todas."),
  ...slide(1, "uml", "Diagrama UML de atividades · triagem", "Só chega a Pedro o que os orquestradores não resolvem", "Pedro só entra quando nenhuma política ou decisão anterior resolve o pedido."),
  page("full", "Painel", "O estado de todas as tarefas e agentes numa tela só, atualizado sozinho."),
  reg("tasks", "Tarefas em andamento"),
  reg("since", "Desde que você saiu"),
  page("full-plan", "Planejamento", "Os agentes perguntam em lote, e o plano se escreve enquanto Pedro responde."),
  reg("deck", "Deck de perguntas"),
  reg("plan", "Plano ao vivo"),
  reg("planner", "Status do planejador"),
  page("full-caixa", "Caixa de decisões", "Todos os pedidos dos agentes num lugar só, na hora em que Pedro escolhe."),
  reg("inbox", "Lista de pedidos"),
  reg("card", "Contexto no cartão"),
  reg("options", "Opção recomendada"),
  page("full-conv", "Conversa", "Cada tarefa tem a sua conversa, e o agente responde com a conclusão primeiro."),
  reg("visual", "Artefatos visuais"),
  page("full-chat", "Conversa · decisão no chat", "O mesmo pedido pode ser respondido dentro da conversa da tarefa."),
  reg("chat", "Decisão no chat"),
  page("full-orq", "Orquestração", "Quem faz o quê na tarefa: os agentes no grafo e o tempo de cada um."),
  reg("graph", "Grafo de agentes"),
  reg("time", "Linha do tempo"),
  page("full-rev", "Revisão e PR", "Pedro revisa o conjunto e leva a tarefa até o merge."),
  reg("pr", "Linha do PR"),
  reg("comments", "Comentários triados"),
  page("full-ret", "Retomada", "O cartão “Você parou aqui” traz Pedro de volta ao ponto exato."),
  reg("stop", "Onde parou"),
  reg("away", "Linha do tempo da ausência"),
  ...slide(1, "paradigm", "Paradigmas e duas lentes", "GUI, em parte ubíquo", "Engenharia cognitiva olha o que Pedro pensa; engenharia semiótica, o que o designer comunica."),
  ...FLOWS.flatMap((f, i) => f.entries.map((e, k) => flow(i, k, f.era, e.title, e.line))),
  ...slide(2, "data", "Cultura orientada a dados", "Dados que ajudam, sem vigiar", "Proposta: medir para melhorar a experiência, com Pedro no controle."),
  ...Array.from({ length: CLOSE_K }, (_, k): Step => ({ act: 2, scene: "close", k })),
]

export type TourView = "painel" | "plan" | "caixa" | "conv" | "chat" | "orq" | "rev" | "revc" | "ret"
/** `full` regions show the whole screen of a page (no spotlight, no notes); the others zoom into one part of it. */
export type Region = { view: TourView; full?: true; rect: [number, number, number, number]; eng: string; o: string; w: string; c: string; p: string; lim?: number[] }

const whole = (view: TourView): Region => ({ view, full: true, rect: [0, 0, 1440, 900], eng: "", o: "", w: "", c: "", p: "" })

/** Rects are element boxes measured at 1440x900 with Playwright (getBoundingClientRect), in the iframe's own pixels. */
export const REGIONS: Record<string, Region> = {
  full: whole("painel"),
  "full-plan": whole("plan"),
  "full-caixa": whole("caixa"),
  "full-conv": whole("conv"),
  "full-chat": whole("chat"),
  "full-orq": whole("orq"),
  "full-rev": whole("rev"),
  "full-ret": whole("ret"),
  tasks: {
    view: "painel", rect: [292, 160, 816, 300], eng: "cognitiva e semiótica",
    o: "A tabela de tarefas: partes prontas, agentes, o que acontece agora e o status em ícone, forma e texto.",
    w: "Quem mergulha numa tarefa esquece as outras. Nenhum agente fica escondido atrás de uma conversa.",
    c: "Glifo como signo · Atenção",
    p: "Lê o estado de todas as tarefas de passagem. O triângulo âmbar é a única coisa que espera por ele.",
    lim: [6, 2],
  },
  since: {
    view: "painel", rect: [292, 492, 816, 149], eng: "cognitiva",
    o: "Só o que mudou enquanto Pedro esteve fora: partes concluídas, decisões novas e erros.",
    w: "Voltar não deve custar minutos relendo conversas, e nada interrompe enquanto ele está fora.",
    c: "Golfo de avaliação de Norman",
    p: "Em três linhas sabe o que mudou e se é o que esperava.",
    lim: [4, 3],
  },
  deck: {
    view: "plan", rect: [264, 56, 332, 545], eng: "cognitiva",
    o: "As perguntas do planejador chegam em lote, uma por cartão, com o contexto e a recomendada com o motivo à vista.",
    w: "Perguntas soltas interrompem e esgotam. Em lote, Pedro responde quando quer, de uma vez.",
    c: "Estilo perguntas e respostas (wizard) · Divisão em etapas",
    p: "Responde com uma tecla por pergunta e vê o que cada opção muda, sem abrir outra tela.",
    lim: [7, 3],
  },
  plan: {
    view: "plan", rect: [632, 76, 477, 244], eng: "cognitiva",
    o: "O plano se reescreve enquanto Pedro responde. No topo, “Como fica quando isso entrar”: quem ganha, o que muda e o que fica para depois.",
    w: "O resultado vem antes dos detalhes, para conferir o plano sem ler tudo.",
    c: "Modelo mental · Golfo de avaliação",
    p: "Vê se o agente entendeu o que ele quer antes de aprovar.",
    lim: [8, 0],
  },
  planner: {
    view: "plan", rect: [1161, 66, 260, 396], eng: "cognitiva",
    o: "A etapa em que o planejador está, o modelo, o esforço e o aviso de plano pronto.",
    w: "O planejamento deixa de ser uma caixa-preta: ninguém precisa perguntar “ainda está planejando?”.",
    c: "Feedback · Golfo de avaliação",
    p: "Faz outra coisa enquanto o plano sai e recebe o aviso quando fica pronto.",
    lim: [5, 3],
  },
  inbox: {
    view: "caixa", rect: [260, 60, 300, 255], eng: "cognitiva",
    o: "A fila única dos pedidos dos agentes, por tarefa. Pedidos iguais viram um só, e os resolvidos sem Pedro ficam recolhidos no fim.",
    w: "Os pedidos esperam o fim do bloco de foco e chegam agrupados, sem interromper.",
    c: "Atenção · Carga cognitiva",
    p: "Uma fila no lugar de dezenas de perguntas soltas, e ele vê o que o sistema já resolveu.",
    lim: [3, 7],
  },
  card: {
    view: "caixa", rect: [580, 130, 540, 395], eng: "cognitiva",
    o: "O contexto no próprio cartão: por que o pedido chegou, o que está sendo construído, quem espera, se dá para reverter e o que se relaciona.",
    w: "Para decidir, Pedro não precisa abrir a conversa nem procurar em outro lugar.",
    c: "Redução da carga de memória · Reconhecer em vez de lembrar",
    p: "Tem tudo à vista e decide sem lembrar o que o agente estava fazendo.",
    lim: [2, 7],
  },
  options: {
    view: "caixa", rect: [592, 539, 516, 186], eng: "cognitiva",
    o: "As opções lado a lado, com o que cada uma muda. A recomendada traz o motivo à vista, mas nada vem escolhido.",
    w: "Pedro escolhe de verdade, em vez de aceitar uma opção por inércia.",
    c: "Golfo de execução",
    p: "Com o contexto lido, uma tecla decide e o cartão fecha.",
    lim: [7, 8],
  },
  visual: {
    view: "conv", rect: [340, 339, 720, 415], eng: "semiótica",
    o: "A resposta do agente em componentes: diagrama de sequência e o resumo “O que mudou, Por que, Risco”, com a conclusão primeiro.",
    w: "Parágrafos longos pedem a memória que Pedro já não tem sobrando.",
    c: "Signos visuais · Ambiguidade da linguagem natural",
    p: "Lê a conclusão primeiro e abre o detalhe só se precisar.",
    lim: [8, 2],
  },
  chat: {
    view: "chat", rect: [340, 340, 720, 415], eng: "semiótica",
    o: "O mesmo cartão da Caixa dentro da conversa da tarefa: opções com o que cada uma muda, recomendada com o motivo e atalhos.",
    w: "Pedro responde onde já está lendo a tarefa, e o resultado cai no mesmo registro da Caixa.",
    c: "Canal e código · Golfo de execução",
    p: "Dois caminhos para a mesma decisão, e nenhuma decisão duplicada.",
    lim: [7, 3],
  },
  graph: {
    view: "orq", rect: [284, 217, 832, 380], eng: "cognitiva",
    o: "O grafo de agentes: o orquestrador reparte a tela em partes e cada agente mostra estado, modelo, custo e tempo.",
    w: "Com vários agentes em paralelo, Pedro precisa ver o que cada um faz sem perguntar.",
    c: "Golfo de avaliação · Níveis de interação",
    p: "Vê de relance quem trabalha, quem terminou e quem espera por ele.",
    lim: [6, 2],
  },
  time: {
    view: "orq", rect: [260, 671, 880, 229], eng: "cognitiva",
    o: "A linha do tempo de cada agente, com duração, tokens, custo e eventos.",
    w: "O tempo passa sem Pedro perceber. A linha mostra o que aconteceu e quando.",
    c: "Feedback · Visibilidade do estado",
    p: "Vê onde o tempo foi e se há algum agente parado, sem abrir conversa.",
    lim: [5, 4],
  },
  pr: {
    view: "rev", rect: [284, 770, 832, 130], eng: "cognitiva",
    o: "A linha do PR: número, aprovação, CI, comentários abertos e conflitos, com “Mandar ajustes” e “Levar até o merge”.",
    w: "A tarefa só termina no merge. Estar 90% pronta não conta.",
    c: "Momento de conclusão (MEX) · Ciclo analisar, fazer, avaliar",
    p: "Sabe o que falta para fechar e é conduzido até o merge.",
    lim: [1, 5],
  },
  comments: {
    view: "revc", rect: [292, 429, 816, 208], eng: "cognitiva",
    o: "Os três comentários de Marina, triados: dois ficam com os agentes e só a pergunta que depende de Pedro pede resposta.",
    w: "Responder a cada comentário seria mais uma fila de interrupções.",
    c: "Atenção · Nível social da interação",
    p: "Responde só ao que é dele. Os outros dois já têm dono.",
    lim: [1, 7],
  },
  stop: {
    view: "ret", rect: [410, 32, 620, 156], eng: "cognitiva",
    o: "O ponto exato em que Pedro parou, com arquivo e linha, e o resumo do que mudou enquanto ele esteve fora.",
    w: "Depois de uma reunião o contexto some da cabeça.",
    c: "Memória de trabalho · Reconhecer em vez de lembrar",
    p: "Retoma no ponto marcado com um clique ou com Ctrl+⌫.",
    lim: [4, 2],
  },
  away: {
    view: "ret", rect: [420, 212, 600, 457], eng: "cognitiva",
    o: "A linha do tempo da ausência: saída, pedidos, partes concluídas e volta, com o estado de cada momento.",
    w: "Reconstrói o que aconteceu sem reler conversas.",
    c: "Golfo de avaliação · Memória de trabalho",
    p: "Navega pelas setas e vê o estado em cada momento.",
    lim: [4, 5],
  },
}
