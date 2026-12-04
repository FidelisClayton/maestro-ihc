export type Scene = "hero" | "evo" | "app" | "flow" | "slide" | "close"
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
  k?: number
  slide?: "persona" | "uml" | "paradigm" | "data"
}

export const ACTS = ["Evolução da interface", "Maestro", "Fluxos e dados"]

const evo = (p: number, era: string, title: string, line: string): Step => ({ act: 0, scene: "evo", p, era, title, line })
const reg = (region: string, title: string): Step => ({ act: 1, scene: "app", region, era: "Maestro por dentro", title })
const flow = (f: number, k: number, era: string, title: string, line: string): Step => ({ act: 2, scene: "flow", flow: f, k, era, title, line })

const slide = (act: 0 | 1 | 2, slide: NonNullable<Step["slide"]>, era: string, title: string, line: string): Step => ({ act, scene: "slide", slide, era, title, line })

export const STEPS: Step[] = [
  { act: 0, scene: "hero" },
  evo(0, "Anos 70–90", "Editor de texto", "Texto puro com syntax highlighting. O desenvolvedor escreve cada linha."),
  evo(1, "Anos 90–2000", "IDE", "Árvore de arquivos, terminal, compilador e autocomplete na mesma janela."),
  evo(2, "2021", "Autocomplete com IA", "A IA tenta adivinhar o resto da linha enquanto você digita."),
  evo(3, "2023", "Chat ao lado do editor", "Você pede em linguagem natural, e o agente muda um arquivo por vez."),
  evo(4, "2024", "Agentes em vários arquivos", "O agente mexe em vários arquivos, mas ainda acompanhamos cada diff."),
  evo(5, "2025", "Um agente, uma tarefa inteira", "O agente cuida da tarefa inteira com pouca supervisão."),
  evo(6, "Hoje", "Dezenas de agentes em paralelo", "Várias tarefas ao mesmo tempo. O desenvolvedor virou maestro, sem partitura."),
  evo(7, "Hoje · problema e contexto de uso", "Pedro está sobrecarregado", "As interrupções chegam uma a uma, e ele perde o fio do que decidiu."),
  slide(0, "persona", "Público-alvo", "Pedro, 29 anos", "Persona montada a partir de 305 conversas reais de trabalho com agentes."),
  { act: 1, scene: "app", region: "full", era: "Maestro · GUI", title: "A interface diz o estado.", line: "Pedro recupera o contexto olhando a tela, sem perguntar a um agente." },
  reg("sidebar", "Tarefas e limite de 3 ativas"),
  reg("resume", "Você parou aqui"),
  reg("status", "Painel: status em cor, forma e texto"),
  reg("live", "Barra lateral focada na tarefa"),
  reg("inbox", "Caixa de decisões"),
  reg("plan", "Planejamento em lote"),
  reg("keys", "Atalhos de teclado"),
  slide(1, "uml", "Diagrama UML de atividades · triagem", "Quem decide o quê", "Pedro só entra quando nenhuma política ou decisão anterior resolve o pedido."),
  slide(1, "paradigm", "Paradigmas e duas lentes", "GUI, em parte ubíquo", "Engenharia cognitiva olha o que Pedro pensa; engenharia semiótica, o que o designer comunica."),
  flow(0, 0, "Fluxo 1 · Como está a tarefa?", "Harness comum: Pedro pergunta", "A resposta chega como um bloco de texto."),
  flow(0, 1, "Fluxo 1 · Como está a tarefa?", "Maestro: o golfo de avaliação fecha", "A resposta já está velha. O painel se atualiza sozinho."),
  flow(1, 0, "Fluxo 2 · Decisão", "Harness comum: uma pergunta em prosa", "As opções vêm escondidas no parágrafo."),
  flow(1, 1, "Fluxo 2 · Decisão", "Outra pergunta interrompe", "Outro agente pergunta antes de Pedro responder a primeira."),
  flow(1, 2, "Fluxo 2 · Decisão", "Maestro: um cartão, duas perguntas", "Pedidos iguais viram uma decisão, com comparação e recomendada."),
  flow(1, 3, "Fluxo 2 · Decisão", "Uma tecla decide", "O cartão fecha e deixa o registro da decisão."),
  flow(2, 0, "Fluxo 3 · Correção do bug", "Harness comum: prosa longa", "Arquivos, linhas e riscos misturados em parágrafos."),
  flow(2, 1, "Fluxo 3 · Correção do bug", "Maestro: conclusão primeiro", "Signos visuais no lugar do parágrafo: menos ambiguidade da linguagem natural."),
  slide(2, "data", "Cultura data-driven", "Dados que ajudam, sem vigiar", "Proposta: medir para melhorar a experiência, com Pedro no controle."),
  { act: 2, scene: "close" },
]

export type Region = { view: "base" | "caixa" | "plan"; rect: [number, number, number, number]; eng: string; o: string; w: string; c: string; p: string }

export const REGIONS: Record<string, Region> = {
  full: { view: "base", rect: [0, 0, 1440, 900], eng: "", o: "", w: "", c: "", p: "" },
  sidebar: {
    view: "base", rect: [0, 200, 260, 610], eng: "engenharia cognitiva",
    o: "Tarefas em andamento e o contador “Limite: 3 de 3 tarefas ativas”.",
    w: "Pedro abre tarefas demais e demora a fechar.",
    c: "Memória de curto prazo 7±2 e carga cognitiva. Limite de trabalho em andamento.",
    p: "Termina antes de começar outra: a mesa diz quando está cheia.",
  },
  resume: {
    view: "base", rect: [280, 60, 840, 84], eng: "engenharia cognitiva",
    o: "Faixa com a tarefa e o ponto em que Pedro parou, e o botão Retomar.",
    w: "Depois de uma reunião, o contexto sumiu da cabeça.",
    c: "Memória de trabalho. Reconhecer em vez de lembrar.",
    p: "Volta ao ponto exato com um clique.",
  },
  status: {
    view: "base", rect: [280, 150, 840, 490], eng: "cognitiva e semiótica",
    o: "Tabela de tarefas com status e a lista “Desde que você saiu”.",
    w: "Mostra o estado de tudo, sem perguntar a nenhum agente.",
    c: "Golfo de avaliação de Norman. Glifo como signo: ícone + texto, com cor, forma e texto iguais.",
    p: "Lê o estado de passagem. O triângulo âmbar é a única coisa que espera por ele.",
  },
  live: {
    view: "base", rect: [1140, 52, 300, 480], eng: "engenharia cognitiva",
    o: "A coluna “Ao vivo”: agentes e o que cada um faz, por tarefa.",
    w: "O detalhe aparece em camadas, sob demanda.",
    c: "Níveis de interação de Vogel e Balakrishnan: ambiente, implícita, sutil, pessoal.",
    p: "O painel é o nível ambiente, “espera você” o aviso sutil, a decisão o nível pessoal.",
  },
  inbox: {
    view: "caixa", rect: [570, 70, 550, 410], eng: "cognitiva e semiótica",
    o: "Fila única dos pedidos dos agentes. A recomendada já vem selecionada.",
    w: "Os pedidos esperam o fim do bloco de foco e chegam agrupados.",
    c: "Valor default, golfo de execução e atenção. Menos escolhas, como na lei de Hick.",
    p: "A ação possível fica a um Enter da intenção.",
  },
  plan: {
    view: "plan", rect: [260, 60, 340, 420], eng: "engenharia cognitiva",
    o: "Perguntas do plano em lote, com o selo “reaberta” quando uma decisão volta.",
    w: "48% do esforço está no planejamento.",
    c: "Estilo perguntas e respostas, o wizard. Dividir em etapas. Prevenção de erros.",
    p: "Vê a decisão anterior e o motivo antes de confirmar de novo.",
  },
  keys: {
    view: "caixa", rect: [260, 800, 880, 100], eng: "engenharia cognitiva",
    o: "Rodapé com J/K, 1/2 e Enter. “Onde eu estava?” tem Ctrl+⌫.",
    w: "Quem decide dezenas de vezes por dia não depende do mouse.",
    c: "Usuário experiente, o tipo Maven. Flexibilidade e eficiência.",
    p: "Rapidez sem decorar: os atalhos estão visíveis.",
  },
}
