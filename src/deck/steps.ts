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
  slide?: "persona" | "tdah" | "wall" | "thesis" | "arch" | "uml" | "paradigm" | "data"
}

export const ACTS = ["Evolução da interface", "Maestro", "Fluxos e dados"]

/** Sub-steps per evolution era: each → press adds one part of the layout. */
export const EVO_K = [2, 4, 3, 3, 2, 1, 1, 4]
export const ordinal = (p: number, k: number) => EVO_K.slice(0, p).reduce((a, b) => a + b, 0) + k
const evo = (p: number, era: string, title: string, line: string): Step[] =>
  Array.from({ length: EVO_K[p] }, (_, k) => ({ act: 0, scene: "evo", p, k, era, title, line }))
/** Presses on a zoom: the camera lands (k 0), then each press shows one annotation row. */
export const ROWS = 5
const reg = (region: string, title: string): Step[] => Array.from({ length: ROWS + 1 }, (_, k) => ({ act: 1, scene: "app", region, k, era: "Maestro por dentro", title }))
/** First press on an app page: the whole screen, no spotlight, captioned with the page name and purpose. */
const page = (region: string, title: string, line: string): Step => ({ act: 1, scene: "app", region, era: "Maestro por dentro", title, line })
const flow = (f: number, k: number, era: string, title: string, line: string): Step => ({ act: 2, scene: "flow", flow: f, k, era, title, line, both: both(f, k) })

/** Blocks revealed one per press on each standalone slide. */
export const SLIDE_K = { persona: 6, tdah: 6, wall: 3, thesis: 2, arch: 5, uml: 8, paradigm: 1, data: 2 }
export const HARNESS_K = 3
export const CLOSE_K = 3
/** Comparisons shown in Act 3 (indices into FLOWS); the others stay in flows/data.ts but are not in the deck. */
const SHOWN = [1, 2, 3]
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
  ...evo(6, "Hoje", "Dezenas de agentes em paralelo", "Várias tarefas ao mesmo tempo. O desenvolvedor virou [[maestro]], sem partitura."),
  ...evo(7, "Hoje · problema e contexto de uso", "Pedro está [[!sobrecarregado]]", "As interrupções chegam uma a uma, e ele perde o fio do que decidiu."),
  ...slide(0, "persona", "Público-alvo", "Pedro, 29 anos", "Persona montada a partir de 305 conversas reais de trabalho com agentes."),
  ...slide(0, "tdah", "Contexto de uso", "As principais limitações do [[TDAH]]", "Cada limitação aparece quando Pedro orquestra vários agentes."),
  ...Array.from({ length: HARNESS_K }, (_, k): Step => ({ act: 0, scene: "harness", k, era: "Hoje · harness tradicional", title: "Um harness tradicional", line: "Uma lista longa de tarefas e um chat quase vazio: [[!nada diz o estado]]." })),
  ...slide(0, "wall", "Hoje · harness tradicional", "Uma resposta [[!longa demais]]", "Para quem tem TDAH, um muro de texto no chat faz perder o fio e dificulta retomar."),
  ...slide(1, "thesis", "A proposta", "A interface [[diz o estado]]", ""),
  ...slide(1, "arch", "A proposta · arquitetura", "Dois [[orquestradores]] decidem o que chega até Pedro, e quando", "Cada tarefa tem o seu orquestrador. Um principal fica acima de todas."),
  ...slide(1, "uml", "Diagrama UML de atividades · triagem", "Só chega a Pedro o que os orquestradores [[não resolvem]]", "Pedro só entra quando nenhuma política ou decisão anterior resolve o pedido."),
  page("full", "Painel", "O estado de todas as tarefas e agentes numa tela só, atualizado sozinho."),
  ...reg("tasks", "Tarefas em andamento"),
  ...reg("since", "Desde que você saiu"),
  ...reg("side", "Tarefas e bloco de foco"),
  page("full-plan", "Planejamento", "O agente pergunta tudo de uma vez; a tela mostra [[uma decisão por vez]], e o plano se escreve junto."),
  ...reg("deck", "Uma decisão por vez e plano ao vivo"),
  page("full-caixa", "Caixa de decisões", "Todos os pedidos dos agentes [[num lugar só]], na hora em que Pedro escolhe."),
  ...reg("card", "Contexto e opção recomendada"),
  page("full-conv", "Conversa", "Cada tarefa tem a sua conversa, e o agente responde com a conclusão primeiro."),
  ...reg("visual", "Artefatos visuais"),
  ...reg("task", "Painel da tarefa aberta"),
  page("full-orq", "Orquestração", "Quem faz o quê na tarefa: os agentes no grafo e o tempo de cada um."),
  ...reg("graph", "Grafo de agentes"),
  page("full-rev", "Revisão e PR", "Pedro revisa o conjunto e leva a tarefa até o [[+merge]]."),
  ...reg("pr", "Linha do PR"),
  page("full-ret", "Retomada", "O cartão “[[Você parou aqui]]” traz Pedro de volta ao ponto exato."),
  ...reg("ret", "Onde parou e o que mudou"),
  ...slide(1, "paradigm", "Paradigmas e duas lentes", "GUI, em parte ubíquo", "Engenharia cognitiva olha o que Pedro pensa; engenharia semiótica, o que o designer comunica."),
  ...SHOWN.flatMap((i) => FLOWS[i].entries.map((e, k) => flow(i, k, FLOWS[i].era, e.title, e.line))),
  ...slide(2, "data", "Cultura orientada a dados", "Dados que ajudam, [[sem vigiar]]", "Proposta: medir para melhorar a experiência, com Pedro no controle."),
  ...Array.from({ length: CLOSE_K }, (_, k): Step => ({ act: 2, scene: "close", k })),
]

export type TourView = "painel" | "plan" | "caixa" | "conv" | "orq" | "rev" | "ret"
/** `full` regions show the whole screen of a page (no spotlight, no notes); the others zoom into one part of it. */
export type Region = { view: TourView; full?: true; rect: [number, number, number, number]; eng: string; o: string; w: string; c: string; p: string; lim: number[] }

const whole = (view: TourView): Region => ({ view, full: true, rect: [0, 0, 1440, 900], eng: "", o: "", w: "", c: "", p: "", lim: [] })

/** Rects are element boxes measured at 1440x900 with Playwright (getBoundingClientRect), in the iframe's own pixels. */
export const REGIONS: Record<string, Region> = {
  full: whole("painel"),
  "full-plan": whole("plan"),
  "full-caixa": whole("caixa"),
  "full-conv": whole("conv"),
  "full-orq": whole("orq"),
  "full-rev": whole("rev"),
  "full-ret": whole("ret"),
  tasks: {
    view: "painel", rect: [292, 160, 816, 300], eng: "cognitiva e semiótica",
    o: "Tabela de tarefas: partes prontas, agentes, o que acontece agora e status.",
    w: "Quem mergulha numa tarefa esquece as outras. Nenhum agente fica escondido.",
    c: "Glifo como signo · Atenção",
    p: "Lê o estado de todas de passagem. Só o triângulo âmbar espera por ele.",
    lim: [6, 2],
  },
  since: {
    view: "painel", rect: [292, 492, 816, 149], eng: "cognitiva",
    o: "Só o que mudou enquanto Pedro esteve fora: partes, decisões novas e erros.",
    w: "Voltar não deve custar minutos relendo conversas.",
    c: "Golfo de avaliação de Norman",
    p: "Em três linhas sabe o que mudou e se é o que esperava.",
    lim: [4, 3],
  },
  side: {
    view: "painel", rect: [0, 205, 260, 695], eng: "cognitiva",
    o: "A lista de tarefas com status, o limite de 3 ativas e o bloco de foco com contagem.",
    w: "O limite de 3 ativas leva a terminar antes de abrir outra, e o foco marca o tempo.",
    c: "Memória de curto prazo (7±2) · Carga cognitiva",
    p: "Vê onde cada tarefa está sem lembrar, e quanto falta do foco.",
    lim: [1, 2],
  },
  deck: {
    view: "plan", rect: [264, 56, 845, 640], eng: "cognitiva",
    o: "O agente pergunta tudo de uma vez; a tela mostra uma decisão por vez, com a recomendada e o motivo.",
    w: "Várias perguntas juntas paralisam. A próxima só aparece depois da anterior.",
    c: "Estilo perguntas e respostas (wizard) · Modelo mental",
    p: "Responde com uma tecla e vê o plano se reescrever antes de aprovar.",
    lim: [7, 3],
  },
  card: {
    view: "caixa", rect: [580, 130, 540, 595], eng: "cognitiva",
    o: "Contexto e opções lado a lado. A recomendada traz o motivo; nada vem escolhido.",
    w: "Pedro decide sem abrir a conversa, e escolhe de verdade, não por inércia.",
    c: "Reduzir carga de memória · Reconhecer em vez de lembrar",
    p: "Tem tudo à vista e decide com uma tecla.",
    lim: [2, 7],
  },
  visual: {
    view: "conv", rect: [340, 339, 720, 415], eng: "semiótica",
    o: "A resposta do agente em componentes: diagrama e resumo “O que mudou, Por que, Risco”.",
    w: "Parágrafos longos pedem a memória que Pedro já não tem sobrando.",
    c: "Signos visuais · Ambiguidade da linguagem natural",
    p: "Lê a conclusão primeiro e abre o detalhe só se precisar.",
    lim: [8, 2],
  },
  task: {
    view: "conv", rect: [1140, 52, 300, 720], eng: "cognitiva",
    o: "A tarefa aberta: partes, agentes, o que espera Pedro, o que aconteceu e o decidido.",
    w: "Ao voltar à tarefa, o contexto está ali, sem reler a conversa.",
    c: "Níveis de interação (detalhe sob demanda) · Golfo de avaliação",
    p: "Retoma de relance e abre o detalhe só quando precisa.",
    lim: [4, 6],
  },
  graph: {
    view: "orq", rect: [284, 217, 832, 380], eng: "cognitiva",
    o: "O grafo de agentes: estado, modelo, custo e tempo de cada um.",
    w: "Com vários agentes em paralelo, Pedro vê o que cada um faz sem perguntar.",
    c: "Golfo de avaliação · Níveis de interação",
    p: "Vê de relance quem trabalha, quem terminou e quem espera por ele.",
    lim: [6, 2],
  },
  pr: {
    view: "rev", rect: [284, 770, 832, 130], eng: "cognitiva",
    o: "Linha do PR: aprovação, CI, comentários, conflitos e o botão “Levar até o merge”.",
    w: "A tarefa só termina no merge. Estar 90% pronta não conta.",
    c: "Momento de conclusão (MEX) · Ciclo analisar, fazer, avaliar",
    p: "Sabe o que falta para fechar e é conduzido até o merge.",
    lim: [1, 5],
  },
  ret: {
    view: "ret", rect: [400, 32, 640, 484], eng: "cognitiva",
    o: "Onde Pedro parou, o que mudou e a linha do tempo, com o período fora marcado.",
    w: "Voltar de uma reunião custa minutos relendo conversas. Aqui custa uma olhada.",
    c: "Reconhecer em vez de lembrar · Golfo de avaliação",
    p: "Vê onde estava e o que aconteceu, e retoma com Enter.",
    lim: [4, 5],
  },
}
