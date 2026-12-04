# Conceitos de IHC no Maestro

Fonte: os slides da disciplina [P1] IHC - noite (Profa. Priscilla Almeida, Uniesp), aulas 01, 02, 03, 04, 06, 07, 08, 09, 10 e a revisão da unidade 1. A aula 05 não foi publicada no Classroom. Todas as páginas foram lidas em 2026-12-04. As referências usam o formato `IHC-10 p.13`, com o número da página do PDF.

Atenção para o arquivo `IHC03.pdf`: ele está em formato retrato, com os slides girados. As páginas 1 a 8 repetem interface x interação e "Qualidade em IHC", e as páginas 9 a 21 tratam dos estilos de interação.

---

## 1. Orientações da 2ª avaliação (IHC-10 p.12–17)

### O que a professora pede

**Enunciado (IHC-10 p.13)**

> "Em grupos, vocês deverão criar uma proposta de sistema digital utilizando o Google Stitch."
> "Aplicativo Mobile (App) e Sistema Web"

> "O sistema deve: ✓ resolver um problema real ✓ considerar a experiência do usuário ✓ apresentar interface coerente e intuitiva ✓ demonstrar aplicação dos conceitos de IHC vistos em aula"

**Formato e data (IHC-10 p.13; IHC-01 p.11)**

- **Apresentação:** "Apresentação oral", "10 minutos por grupo".
- **Entrega:** "Entrega 04/12/2026". IHC-01 p.11 confirma "Avaliação 02 04/12/2026", com reposição em 11/12/2026 e final em 16/12/2026.

**O que o grupo apresenta (IHC-10 p.13)**

> "O grupo deverá apresentar: ✓ link/protótipo do Google Stitch ✓ nome do sistema ✓ objetivo do sistema ✓ público-alvo ✓ principais telas ✓ justificativa das escolhas de IHC"

**Etapas (IHC-10 p.14)**

1. **Escolha do problema:** "qual problema deseja resolver; quem são os usuários; qual o contexto de uso."
2. **Definição do público-alvo:** "faixa etária; nível de conhecimento; necessidades; dificuldades; modelo mental esperado."
3. **Protótipo com diagrama/UML:** "linguagem de modelagem visual".
4. **Protótipo no Google Stitch:** "Criar telas principais contendo: navegação; menus; botões; feedback visual; organização de informações; interação coerente." E "Aplicação dos conceitos de IHC*".

**Conceitos que o grupo deve explicar (IHC-10 p.15)**

> "(*)O grupo deverá explicar ESSENCIALMENTE:"

- **Engenharia Cognitiva:** "Como a interface facilita: atenção; aprendizado; memorização; redução de erros."
- **Engenharia Semiótica:** "Como a interface 'se comunica' com o usuário: ícones; mensagens; metáforas; feedbacks."
- **Paradigmas de interação:** "Identificar quais paradigmas aparecem: GUI, ubíqua, vestível, tangível."
- **Cultura data-driven:** "quais dados poderiam ser coletados; como melhorariam a experiência; quais cuidados éticos seriam necessários."

**Material de apoio na mesma aula**

- **Heurísticas de Nielsen (IHC-10 p.16–17):** "10 princípios de usabilidade criados por Jakob Nielsen (em 1994, a partir de um trabalho com Rolf Molich em 1990) para avaliar e melhorar a facilidade de uso de interfaces digitais". O slide mostra o pôster do NN/g e o link https://www.nngroup.com/articles/ten-usability-heuristics/.
- **Debate de abertura (IHC-10 p.2–5):** uso de dados de usuários, ferramentas de analytics, "interfaces digitais moldam comportamento humano?" e "Quando uma interface é boa demais em prender atenção, ela ainda é ética?".
- **Ciclo de desenvolvimento (IHC-10 p.6):** Analisar e Projetar → Fazer → Avaliar, "Ocorre em ciclos até a obtenção do produto final (Experiência do Usuário)".
- **MEX (IHC-10 p.8–10):** elementos e "As 4 dimensões de um artefato" (funcionalidades, estética, usabilidade e significado).

### O que pode faltar no Maestro hoje

| Requisito | Situação no projeto | Risco |
|---|---|---|
| Protótipo no **Google Stitch** e o link dele (p.13, p.14 etapa 4) | O protótipo é React + shadcn, com build estático. Não há projeto no Stitch. | **Alto.** É o primeiro item da lista de entrega. Saídas possíveis: importar as telas principais no Stitch (o Stitch aceita design a partir de código ou de imagem) e apresentar esse link junto com o protótipo React, ou confirmar com a professora que outro protótipo navegável vale. |
| "Aplicativo Mobile (App) e Sistema Web" (p.13) | Só há a tela desktop. | **Médio.** A frase não deixa claro se o grupo precisa entregar as duas versões ou escolher uma. Vale perguntar. Se precisar de mobile, uma tela de "Caixa de decisões" no celular é o recorte mais natural. |
| Diagrama/UML (p.14 etapa 3) | O deck da disciplina já tem três fluxos UML de atividade (PRODUCT.md). Os fluxos do Ato 2 do protótipo não são UML. | Baixo, se os diagramas UML entrarem na apresentação. |
| Público-alvo completo, com **modelo mental esperado** (p.14 etapa 2) | A persona Pedro informa idade (29), nível (domina o código), necessidades e dificuldades. O modelo mental não aparece escrito. | Médio. Uma frase resolve, por exemplo: "Pedro espera que a ferramenta funcione como um painel de CI e uma caixa de entrada, não como um chat que ele precisa consultar". |
| **Cultura data-driven** (p.15) | Não há slide. A pesquisa em `docs/pesquisa-workflows.md` já é um caso de análise de dados de uso, mas o deck não usa esse argumento. | **Alto.** O item está na lista "ESSENCIALMENTE". |
| **Paradigmas** GUI, ubíqua, vestível, tangível (p.15) | O Maestro é GUI. O deck não nomeia paradigma nenhum. | **Alto.** O grupo precisa dizer quais aparecem e quais não aparecem. Veja a seção 4. |
| **Aprendizado** (Eng. Cognitiva, p.15) | Não há ajuda nem onboarding. O produto foi pensado para um especialista. | Médio. A justificativa está em IHC-09 p.22–23: o Pedro é um usuário "Maven", e a interface deve "ajudar iniciantes, não atrapalhar especialistas". |
| Heurísticas de Nielsen | O deck já cita #1, #5, #6 e #7. | Ok. Gestalt, Lei de Hick, WCAG, custo de interrupção e limite de WIP não aparecem nos slides da disciplina. Podem ficar, mas cada um deve vir junto de um conceito da aula. |

---

## 2. Conceitos por aula

### Aula 01 · Conceitos iniciais (IHC-01, 15 p.)

- **IHC (p.4):** "área do conhecimento que estuda como as pessoas interagem com computadores", para oferecer softwares que resolvam os problemas dos usuários "da melhor forma: eficiente, evitando frustrações, erros e desperdício de tempo".
- **Outros nomes da área (p.5):** interface homem-máquina, interação humano-computador, interação usuário-computador, fatores humanos em computação.
- **Definição de trabalho (p.6):** "Estuda como as pessoas realizam tarefas com o uso de tecnologia computacional e como um influencia o outro."
- **Objetivos de IHC (p.7):**
  - **Usabilidade:** "facilidade com que um sistema pode ser usado por um usuário para atingir seus objetivos de forma eficaz e eficiente". O slide chama a usabilidade de "objetivo central de IHC".
  - **Utilidade:** "capacidade de realizar as tarefas que o usuário precisa fazer".
  - **Satisfação do usuário:** "vai além da funcionalidade e da eficiência, focando na experiência emocional do usuário".
- **Áreas da IHC (p.8–9):** a IHC é multidisciplinar (psicologia cognitiva, ciência da computação, IA, linguística, design, ergonomia e outras). O diagrama de UX design coloca interaction design no centro.
- **Ementa (p.10):** interação x interface, elementos de interface, paradigmas, Engenharia Cognitiva, Engenharia Semiótica, análise e modelagem de usuários e de tarefas, diagramas de caso de uso, especificação x prototipação, e avaliação por usabilidade, comunicabilidade e acessibilidade.

### Aula 02 · Interface x Interação (IHC-02, 36 p.)

- **Interface (p.11):** "Sistema de comunicação usuário-sistema"; "Parte do sistema com a qual o usuário entra em contato físico, perceptivo e cognitivo [Moran 83]"; "Mensagem do designer para o usuário [de Souza 93]"; "Imagem do sistema [Norman 86]"; Alan Kay: "For users, the user interface is the program".
- **Interação (p.12, p.17):** "Processo de comunicação usuário-sistema", que engloba "as ações dos usuários no sistema e interpretações dos resultados". O ciclo é ação do usuário → resposta do sistema → interpretação do usuário.
- **Interface como contato físico x conceitual (p.13–14):** o físico é "o que o usuário pode tocar" (teclado, mouse, tela touch). O conceitual é "o conjunto de representações, símbolos, menus, ícones e estruturas mentais que o usuário interpreta", "o meio cognitivo, onde o usuário entende o que deve fazer e como o sistema funciona".
- **Funções de uso geral da interface (p.15):**
  - **Apoiar as entradas:** copiar e colar, "fornecer valores default ou prévios", desfazer ou refazer.
  - **Apresentar as saídas:** formas de visualização, organização das unidades de apresentação, navegação.
  - **Apoiar o diálogo:** ajuda e personalização.
- **Níveis da interação (p.18):** nível do computador, do usuário e social. O designer projeta o modelo de interação a partir do estudo das capacidades e limitações físicas e cognitivas dos usuários.
- **Evolução das interfaces (p.20–34), em oito fases:**
  1. **Fase 1, ENIAC:** chaves, cabos e mostradores. Só especialistas operavam (p.22–24).
  2. **Fase 2, cartões perfurados e processamento em batch:** "A interação deixou de ser direta entre usuário e máquina. Surgiu uma intermediação humana: o operador." O usuário recebia o resultado "horas depois" (p.25–26).
  3. **Fase 3, terminais de vídeo e time-sharing:** "vários usuários usassem o mesmo computador simultaneamente"; "Começa a surgir o conceito de feedback imediato". O paradigma dominante era a CLI (p.27).
  4. **Fase 4, GUI:** Xerox PARC (1973), Macintosh (1984), Windows. Ícones, janelas, menus e mouse (p.28).
  5. **Fase 5, interfaces multimodais e Web** (p.29).
  6. **Fase 6, móveis e interfaces naturais (NUI):** "Os dispositivos começam a se adaptar ao usuário, e não o contrário" (p.30).
  7. **Fase 7, computação ubíqua e IoT:** sensibilidade ao contexto, isto é, a capacidade de "perceber, interpretar e reagir automaticamente ao contexto". O sistema "ajusta o comportamento sem que o usuário precise pedir explicitamente" (p.31).
  8. **Fase 8, IA, XR e interfaces cognitivas:** "Interfaces preditivas", "Sistemas que aprendem com o usuário", "Personalização extrema" (p.32).
- **Infográfico das fases (p.33):** rótulos de interação por fase: "apenas especialistas", "interação indireta", "interação direta (GUI)", "internet e multimídia", "adaptação ao usuário", "computação contextual", "interação avançada".
- **Tabela de Nielsen (1993) (p.34):** gerações e paradigmas de interface. Nenhum → programação/batch → linguagens de comando → menus hierárquicos e preenchimento de formulários → WIMP → "interfaces não baseadas em comando".

### Aula 03 · Estilos de interação (IHC03, 23 p.)

- **Qualidade em IHC (p.5–8):** "Qualidade: adequação de uso e requisitos"; "É a medida de quão bem um sistema atende às necessidades do usuário durante a interação".
  - **Dimensões principais:** efetividade, eficiência e satisfação (p.6).
  - **Dimensões adicionais (p.7):** aprendibilidade ("facilidade para aprender a usar o sistema"), memorização ("facilidade de lembrar como usar depois de um tempo sem utilizar"), prevenção de erros, acessibilidade e UX ("qualidade emocional e perceptiva da interação").
- **Estilo de interação (p.9):** "termo genérico que inclui todas as formas como os usuários se comunicam ou interagem com os sistemas computacionais [Preece et al., 1994; Shneiderman, 1998]". Os seis estilos clássicos estão na p.10:
  - **Linha de comando (p.11):** comandos textuais. É eficiente para experientes, mas "exige memorização de comandos" e tem "curva de aprendizado considerável".
  - **Menus (p.12–13):** "listas de opções". "Reduz necessidade de memorização" e é fácil de aprender, mas "pode ser lento se houver muitos níveis".
  - **Manipulação direta (p.14–16):** "diretamente com objetos na tela", com "ações visíveis", "feedback imediato" e metáforas visuais. É o estilo GUI/WIMP.
  - **Formulários (p.17):** campos estruturados. "Estrutura clara", "reduz erros", mas "pode ser repetitivo".
  - **Perguntas e respostas (p.18–19):** "interação totalmente conduzida pelo sistema" (wizards). "Processo estruturado e orientado", "facilita tarefas complexas dividindo em etapas". Desvantagens: "lento para usuários experientes", "usuário precisa seguir ordem fixa de passos".
  - **Linguagem natural (p.20):** "linguagem humana, escrita ou falada"; "sistemas interpretam intenções". Vantagens: natural, "reduz barreiras técnicas". Desvantagens: "ambiguidade da linguagem", "dependência de IA".
- **Atalhos (p.21):** "Combinação de teclas para acionar diretamente uma função do sistema"; "Usuários experientes"; "Agilidade".
- **Atividade (p.23):** comparar um sistema bom com um ruim por facilidade de uso, clareza da interface, organização e elementos de interface.

### Aula 04 · Paradigmas de interação (IHC-04, 34 p.)

- **Níveis de interação de Vogel e Balakrishnan (2004) (p.5–9):** um display público que muda conforme a pessoa se aproxima.
  1. **Painel ambiente:** "neutra e lenta", "categorizada", para o "passante".
  2. **Interação implícita.**
  3. **Interação sutil:** "notificação sutil", "interesse".
  4. **Interação pessoal:** "chega ao nível pessoal", "dica ao sistema", "interação com a tela".
- **Paradigmas (p.10, p.12):** "filosofias do design que auxiliam na criação do modelo mental e conceitual do sistema"; "orienta os projetistas sobre os tipos de perguntas que devem ser realizadas nos diferentes contextos de utilização".
- **Modelo do Processador Humano de Informações (Card et al., 1983) (p.13):** receptores → processador perceptivo, cognitivo e motor, com memória de trabalho e memória de longo prazo.
- **GUI (p.14):** "apresentam diferentes estilos aos seus usuários, fornecendo diferentes modos de interação, acomodando tanto usuários experientes quanto iniciantes e proporcionando eficiência na utilização, flexibilidade e acessibilidade".
- **Computação ubíqua (p.16–20):** Mark Weiser (Xerox, 1987/1991). Componentes "invisíveis" aos usuários, e "o sistema não precisa pedir autorização do usuário". A p.19 resume três ideias: "eu levo o dispositivo" (móvel), "a tecnologia está em todo lugar" e "a tecnologia age por mim". As diferenças entre computação móvel, ubíqua e pervasiva estão na p.18.
- **Computação pervasiva (p.21–22):** "computação ubíqua avançada", com mais envolvimento do usuário e "nível de interesse declarado".
- **Computação vestível (p.23–26):** Steve Mann. Os três modos de Mann (1997) são constância, acréscimo e medição.
- **Computação tangível (TUI) (p.27–31):** objetos físicos funcionam "como dispositivos de entrada e saída de informação" (Ishii).
- **Síntese (p.32–33):** GUI ("janelas, menus e ícones gráficos"), ubíqua ("tecnologia em todo lugar e a todo momento"), vestível ("dispositivos integrados ao corpo") e tangível ("objetos físicos como interfaces interativas"). A tendência descrita é de formatos "simbióticos", com "serviços ao nosso alcance no momento em que precisamos dentro de diferentes níveis de interação".

### Aula 06 · Engenharia Cognitiva e Semiótica (IHC-06, 48 p.)

- **Cognição (p.8):** "Processos que ocorrem na nossa cabeça enquanto estamos fazendo alguma atividade": pensar, aprender, decidir, relembrar, perceber.
- **Erros e recompensas (p.16–20):** "Tentativa e erro – natural do humano"; "Nunca culpar, mas sim informar e como corrigir"; "Parabenizar pelos acertos". "Interfaces boas: ajudam o usuário, ensinam durante o uso, não geram frustração."
- **Engenharia Cognitiva (p.21–22):** "estuda como as pessoas pensam, percebem, lembram e tomam decisões ao usar sistemas", com foco em "adaptar a interface ao funcionamento da mente humana" (Don Norman, 1986).
- **Problemas de design, com o exemplo da torneira e da cor (p.23–28):** problemas de mapeamento, dificuldade de controle e dificuldade de avaliação. O exemplo da cor compara componentes RGB com HSL e um preview.
- **Principais conceitos (p.29):**
  - **Carga cognitiva:** "quanto esforço mental o usuário precisa fazer". Exemplo ruim: "sistema que exige memorizar comandos". Exemplo bom: "sistema com menus visíveis".
  - **Memória de curto prazo:** "Humanos lembram poucos itens (≈ 7 ± 2)". Exemplo ruim: "formulário com muitas informações de uma vez". Exemplo bom: "dividir em etapas (passo a passo)".
  - **Atenção:** "Interfaces competem pela atenção do usuário". Exemplo ruim: "tela poluída". Exemplo bom: "design limpo e organizado".
  - **Modelos mentais:** "como o usuário imagina que o sistema funciona".
- **Teoria da Ação de Norman (p.30–32):** o ciclo é formar um objetivo → planejar → executar → perceber o estado → interpretar → avaliar.
  - **Golfo de execução:** "distância entre intenção e ação possível". As perguntas do usuário são "Como isto funciona? O que posso fazer?".
  - **Golfo de avaliação:** "dificuldade de entender o resultado". As perguntas do usuário são "O que aconteceu? É o que eu esperava?".
  - Os golfos "São lacunas que existem entre o usuário e a interface (Norman, 1986)".
- **UX x UI (p.33):** UX reúne interaction design, wireframes, arquitetura de informação, pesquisa com usuários e cenários. UI reúne visual design, cores, design gráfico, layouts e tipografia.
- **Semiótica (p.34–39):** "a técnica dos sinais"; "estudo da construção de significado(s)". "Signo é qualquer coisa com capacidade de representar algo (frase, objeto, ícone, logo, som, cores)". "A leitura de signos utiliza o senso comum." Na p.39 estão o triângulo semiótico de Peirce (signo, objeto, interpretante) e o par significante/significado.
- **Engenharia Semiótica (p.40–45):** "abordagem para IHC na qual o design e a interação fazem parte de um processo comunicativo (Leite, 2010)".
  - **Dois níveis de comunicação (p.42):** a comunicação direta usuário-sistema e a "metacognição do designer para o usuário (mediada pelo sistema, por meio da sua interface)", isto é, a **mensagem de metacomunicação**.
  - **IHC como comunicação (p.43):** a IHC é "caso particular de comunicação humana mediada por sistemas computacionais".
  - **Espaço de design de IHC (p.44–45):** emissor (designer), mensagem, receptor (usuário), contexto, código (a linguagem de interface) e canal.
- **Mapa-resumo (p.48):** a Engenharia Cognitiva cobre processos (atenção, memória, decisão), problemas (sobrecarga, interfaces confusas) e princípios (reduzir esforço, interface clara). A Semiótica cobre tipos de signo (ícone, índice, símbolo), problemas (ícones ambíguos, má interpretação) e comunicação (mensagem clara, feedback visual, ícone + texto). As duas convergem em "interface fácil e clara" e "baixo esforço mental", que levam a usabilidade e UX.

### Aula 07 · UX (IHC-07, 16 p.)

- **Origem do termo (p.10–11):** a UX é anterior à web e nasceu de pesquisas com artefatos físicos. Don Norman popularizou o termo na Apple (User Experience Architect Group). Para ele, a UX resume "o conjunto de fatores que envolvem o usuário quando em contato com um produto, serviço ou ambiente".
- **Onde a UX começa (p.13):** "A experiência do usuário se inicia com uma necessidade ou problema que motiva o uso de um produto"; "é um fenômeno cujas ocorrências podem ser observadas, avaliadas e aprimoradas pelo designer".
- **Design e UX (p.14):** "Não projetamos a experiência, mas para a experiência."
- **Avaliação de interfaces (p.7, infográfico):**
  - **Usabilidade:** "fácil, eficiente e agradável".
  - **Comunicabilidade:** "capacidade da interface de comunicar claramente ao usuário como usar o sistema", ligada à Engenharia Semiótica. A pergunta-chave é "O usuário entende o que o sistema quer dizer?".
  - **Acessibilidade:** uso por pessoas com deficiência visual, auditiva, motora e cognitiva.
  - **Como avaliar:** definir objetivos → escolher métodos → coletar dados → analisar → melhorar e validar de novo.
- **Leitura indicada (p.15–16):** Grilo, *Experiência do usuário em interfaces digitais* (UFRN), com as perguntas "Pensando UX".

### Aula 08 · UI / UX (IHC-08, 28 p.)

- **Processo de software (p.3–15):** a tirinha do balanço mostra que "O problema não é técnico: é de comunicação, entendimento e foco no usuário" e que "Não adianta construir certo aquilo que foi entendido errado" (p.8). O modelo cascata traz "alto risco de entregar um sistema que ninguém queria" (p.10–11). O modelo espiral "envolve o usuário ao longo do processo" (p.12–13). O ágil é "iterativo, incremental e colaborativo, com foco no usuário" (p.14). E "Quanto mais cedo o usuário participa, menor a chance de construir o produto errado" (p.15).
- **MEX, Modelo Genérico de Experiência do Usuário (Carvalho) (p.19–25):**
  - **Indivíduo:** "fatores internos ao ser humano que interferem em sua maneira de interagir".
  - **Atividades:** "ações ligadas às metas do usuário".
  - **Contexto:** "situações e ambientes nas quais as experiências acontecem".
  - **Artefatos:** os elementos relevantes para a experiência, em que "a usabilidade exerce papel central".
  - **Interação:** "troca de estímulos". O "estímulo é o conceito chave", porque pode "fazer a experiência fluir ou pará-la".
  - **Momentos:** a experiência precisa de "início, meio e fim" (Dewey). Os estágios de Shedroff são atração, engajamento ("onde geralmente ocorre o fenômeno de flow") e conclusão ("sempre deve prover algum tipo de resolução").
- **Ciclo Analisar/Projetar → Fazer → Avaliar (p.27–28):** "pode adequar-se a diversos modelos de trabalho".

### Aula 09 · Elicitação e modelagem (IHC-09, 43 p.)

- **Elicitação (p.4–6):** "processo de descobrir, levantar e compreender as necessidades, expectativas e problemas dos usuários". "Se você não entende o problema do usuário, qualquer solução pode estar errada."
- **Técnicas (p.7–12):** entrevistas, observação, questionários, grupos focais, protótipos. A lista também traz workshops, análise de tarefas, análise de usuários, "análise de estatística de uso", testes de usabilidade, análise competitiva e cenários.
- **Coleta de dados (p.13):** pode ser quantitativa ou qualitativa, "baseada no que os usuários fazem" ou "no que dizem que fazem", e feita "usando o produto naturalmente", "condicionadamente" ou "sem usar o produto".
- **Modelagem de usuários (p.16–27):**
  - **Persona:** "perfil fictício baseado em usuários reais".
  - **Perfis de usuário.**
  - **Modelo mental:** "como o usuário acredita que o sistema funciona. Não é o funcionamento real".
  - **Novato x especialista:** "Uma boa interface deve: ajudar iniciantes, não atrapalhar especialistas" (p.22).
  - **Seis tipos de usuário (p.23):** Newbie, Brand, Smore, B1tch (crítico/frustrado, "problema de IHC!"), Maven ("especialista: rapidez, atalhos, flexibilidade") e Mensch.
- **Modelagem de tarefas (p.29–34):**
  - **Técnicas principais:** fluxo de tarefas, decomposição de tarefas, cenários de uso.
  - **Notações:** TAG, UAN, GOMS e Keystroke-Level.
  - **Procedimento top-down:** pare a decomposição "no limite do design da interface".
- **Modelagem de comunicação (p.37–38):** "o designer tem que definir o que vai dizer, e como". As duas perguntas da Engenharia Semiótica são a interpretação do designer sobre o problema e a forma como o usuário pode interagir para resolvê-lo.
- **UML (p.41):** "linguagem de modelagem visual usada para representar sistemas de software, ajudando a representar usuários, tarefas e interações". "Antes de construir a interface, você precisa entender e representar o sistema."
- **Uso de informações de usuários (p.43):** ferramentas de analytics e cultura data-driven.

### Aula 10 · Uso de dados, UML, MEX e a 2ª avaliação (IHC-10, 17 p.)

- **Debate de abertura (p.2–5):** experiência do usuário, engenharia cognitiva, persuasão digital, design de interação, computação ubíqua, algoritmos, **interfaces viciantes**, engenharia semiótica, coleta de dados, **ética em IHC** e cultura data-driven.
- **Ferramentas de analytics (p.3):** Google Analytics, Hotjar, Mixpanel e Firebase. Elas medem cliques, navegação, tempo de uso, taxa de abandono, dispositivos e páginas mais acessadas.
- **Ciclo, UML e MEX (p.6–10):** veja a seção 1.

### Revisão da unidade 1 (IHC-REVISAO-UNID1, 21 p.)

Questões objetivas com estas respostas:

- **Evolução da IHC (p.2–3):** "passou a incorporar fatores humanos, como usabilidade e experiência do usuário".
- **Elementos de interação (p.4–5):** teclado, mouse e tela touch.
- **Interface (p.6–7):** "ponto de contato entre usuário e sistema".
- **Computação ubíqua (p.8–9):** "integração da tecnologia ao ambiente de forma quase invisível".
- **Computação vestível (p.10–11):** smartwatch.
- **Computação tangível (p.12–13):** "objetos físicos como forma de interação".
- **GUI (p.14–15):** "manipulação direta de elementos como janelas, ícones e menus".
- **Engenharia Cognitiva (p.16–17):** "compreender como os usuários pensam e processam informações".
- **Engenharia Semiótica (p.18–19):** a interface como "canal de comunicação entre designer e usuário".
- **Combinação de paradigmas (p.20–21):** smartwatch + app + casa inteligente ilustra a "integração de múltiplos paradigmas".

---

## 3. Mapa Maestro ↔ conceitos

| Região ou fluxo do protótipo | Conceito da aula (aula, página) | Como o Maestro aplica | Frase para o slide (≤ 20 palavras) |
|---|---|---|---|
| **Sidebar de tarefas:** limite de 3 tarefas ativas e bloco de foco | Memória de curto prazo ≈ 7 ± 2 e carga cognitiva (IHC-06 p.29); Momentos do MEX: atração → engajamento/flow → conclusão (IHC-08 p.25) | O sistema mostra quantas tarefas estão abertas e impede a quarta. O bloco de foco protege o engajamento, e a tarefa só sai da lista quando chega à conclusão. | "Três tarefas cabem na cabeça. O limite ajuda Pedro a concluir antes de começar outra." |
| **Glifo de status:** cor + forma + texto | Signo e triângulo semiótico (IHC-06 p.34–39); "ícone + texto" e "ícones ambíguos" (IHC-06 p.48); acessibilidade (IHC03 p.7; IHC-07 p.7) | Círculo verde = trabalhando, quadrado cinza = parado, triângulo âmbar = espera Pedro, check = parte pronta. Os três signos dizem a mesma coisa, então a cor nunca é o único canal. | "Cor, forma e texto dizem o mesmo: o signo funciona até para quem não distingue cores." |
| **Barra de partes** na sidebar e no painel | Golfo de avaliação, "O que aconteceu? É o que eu esperava?" (IHC-06 p.30–32); decomposição de tarefas (IHC-09 p.31) | A tarefa aparece dividida em partes, cada uma com seu estado. O progresso é lido sem abrir nada. | "A tarefa dividida em partes mostra o progresso sem perguntar." |
| **"Você parou aqui" + cartão de retomada** (onde parou, desde que saiu, linha do tempo, registro) | Memória de trabalho no Processador Humano (IHC-04 p.13); reconhecer em vez de lembrar, carga cognitiva (IHC-06 p.29; Nielsen #6, IHC-10 p.16); Momentos do MEX (IHC-08 p.25) | A tela guarda o ponto de parada e o que mudou durante a ausência. Ctrl+⌫ volta a esse ponto. | "A tela guarda a memória de trabalho. Pedro reconhece onde estava em vez de lembrar." |
| **Painel:** tabela de tarefas, status, "Desde que você saiu" | Golfo de avaliação (IHC-06 p.30–32); painel ambiente "neutra e lenta, categorizada" (IHC-04 p.5–6); feedback imediato, que surge com o time-sharing (IHC-02 p.27) | O estado de tudo fica visível ao mesmo tempo e se atualiza sozinho. O painel funciona como um display ambiente: dá para ler de passagem, sem interagir. | "Interface diz o estado: o golfo de avaliação fecha sem uma única pergunta ao agente." |
| **Sidebar direita focada na tarefa** (partes, agentes, espera você, plano, PR) | Níveis de interação de Vogel e Balakrishnan: implícita → sutil → pessoal (IHC-04 p.5–9); funções de saída da interface: visualização e organização das unidades de apresentação (IHC-02 p.15) | O detalhe aparece em camadas. O painel dá a visão ambiente, a sidebar mostra a tarefa e "espera você" é a notificação sutil. A decisão é o nível pessoal. | "Cada nível de detalhe aparece quando Pedro se aproxima, como no display de Vogel e Balakrishnan." |
| **Caixa de decisões** (pedidos agrupados, recomendada pré-selecionada, atalhos) | Atenção, "interfaces competem pela atenção" (IHC-06 p.29); ética das interfaces que prendem atenção (IHC-10 p.5); "fornecer valores default" (IHC-02 p.15); golfo de execução (IHC-06 p.30–32) | Os pedidos dos agentes esperam o fim do bloco de foco e chegam agrupados. A opção recomendada já vem marcada, então a ação possível fica a um Enter da intenção. | "Pedidos esperam em lote. A recomendada pré-selecionada encurta o golfo de execução a uma tecla." |
| **Decisões também respondíveis no chat** | Espaço de design semiótico: canal e código (IHC-06 p.44–45); GUI que acomoda "diferentes modos de interação" (IHC-04 p.14) | A mesma decisão pode ser respondida por dois canais, o cartão e a conversa, e o resultado fica no mesmo registro. | "Dois canais, uma decisão: Pedro responde no cartão ou no chat, e o registro é um só." |
| **Planejamento:** deck de perguntas em lote | Estilo perguntas e respostas (wizard): "facilita tarefas complexas dividindo em etapas" (IHC03 p.18); memória, "dividir em etapas" (IHC-06 p.29) | O deck usa a força do wizard. Para não ficar "lento para usuários experientes" nem preso a uma "ordem fixa de passos", ele traz a recomendada pré-selecionada, atalhos e o modo "um tópico por vez". | "Perguntas em lote, divididas em etapas, sem a lentidão do wizard para quem já é especialista." |
| **Plano ao vivo: "Como fica quando isso entrar"** | Modelo mental (IHC-06 p.29; IHC-09 p.19); golfo de avaliação (IHC-06 p.32) | O resultado esperado aparece antes dos detalhes do plano. Pedro confere se o modelo mental dele bate com o do agente. | "Primeiro o resultado, depois o plano: Pedro confere se o agente entendeu o mesmo que ele." |
| **Decisão reaberta + registro de decisões** | Prevenção de erros (IHC03 p.7; Nielsen #5, IHC-10 p.16); "Nunca culpar, mas sim informar e como corrigir" (IHC-06 p.16–20); a tirinha do balanço (IHC-08 p.6–8) | Quando uma decisão volta, o Maestro mostra a decisão original, o motivo e o argumento novo antes de confirmar. Assim o entendimento não se perde entre as etapas. | "Uma decisão reaberta mostra a original e o motivo: decidir uma vez, sem esquecer por quê." |
| **Status do planejador** (etapa, modelo, esforço, aviso de pronto) | Feedback e golfo de avaliação (IHC-06 p.30–32); fase de batch, em que o resultado vinha "horas depois" sem visibilidade (IHC-02 p.26) | O planejamento deixa de ser uma caixa-preta. Pedro vê a etapa atual, o modelo e o esforço, e recebe aviso quando o plano fica pronto. | "O planejador mostra a etapa em que está. Pedro não precisa perguntar 'ainda está planejando?'." |
| **Conversa com componentes visuais** x "wall of text" | Atenção, "tela poluída x design limpo" (IHC-06 p.29); linguagem natural, "ambiguidade da linguagem" (IHC03 p.20); "Uma imagem vale por mil palavras" (IHC-06 p.38); mensagem clara e feedback visual (IHC-06 p.48) | A resposta do agente chega como componentes: facts, steps, métricas, diff, código, gráficos e fluxogramas, com a conclusão primeiro. O texto livre deixa de ser o único código da mensagem. | "Conclusão primeiro, detalhe sob demanda: o agente responde com signos visuais, não com parágrafos." |
| **Citações com hover card** | Signo índice, que aponta para a origem (IHC-06 p.48); comunicabilidade, "O usuário entende o que o sistema quer dizer?" (IHC-07 p.7) | Cada afirmação do agente aponta para o trecho de origem, que aparece ao passar o mouse. | "Cada afirmação aponta a fonte, e Pedro confere sem sair da conversa." |
| **Revisão do conjunto + PR + revisão dos colegas + merge guiado** | Momento de conclusão do MEX, que "deve prover algum tipo de resolução" (IHC-08 p.25); nível social da interação (IHC-02 p.18); ciclo Analisar → Fazer → Avaliar (IHC-10 p.6) | A tarefa só termina depois que Pedro revisa o conjunto. A linha do PR mostra aprovação, CI, comentários e conflitos, e "Levar até o merge" conduz a conclusão. | "Terminar é guiado: a experiência só se completa quando a tarefa chega ao merge." |
| **Atalhos de teclado** (J/K, 1/2, Enter, Ctrl+⌫) | Atalhos para "usuários experientes" e "agilidade" (IHC03 p.21); o usuário Maven precisa de "rapidez, atalhos, flexibilidade" (IHC-09 p.23); flexibilidade e eficiência (Nielsen #7, IHC-10 p.16) | Pedro decide dezenas de vezes por dia sem tirar a mão do teclado. O rodapé lista os atalhos, então ninguém precisa decorá-los (IHC-06 p.29, "menus visíveis"). | "Pedro é Maven: atalhos visíveis no rodapé dão rapidez sem exigir memorização." |
| **Tema escuro/claro** | Personalização como apoio ao diálogo (IHC-02 p.15); dimensão estética do artefato (IHC-10 p.10) | Pedro escolhe o tema. O escuro é o padrão, com visual "calmo, focado". | "Pedro escolhe o ambiente: escuro ou claro, sempre calmo." |
| **O nome "Maestro"** e a metáfora de orquestra | Metáforas como contato conceitual (IHC-02 p.13); metáforas na Eng. Semiótica (IHC-10 p.15); significado como dimensão do artefato (IHC-10 p.10) | O desenvolvedor rege e os agentes tocam. A metáfora explica o papel de Pedro antes de qualquer tela. | "Pedro não toca todos os instrumentos: ele rege. A metáfora explica o papel antes da tela." |
| **Pesquisa de uso + HTA + persona** (base do projeto) | Elicitação por "análise de estatística de uso" e observação (IHC-09 p.12–13); persona (IHC-09 p.17); análise de tarefas (IHC-09 p.29–34) | `docs/pesquisa-workflows.md` analisou 305 threads reais: dados do que o usuário faz, usando o produto naturalmente. A persona e a HTA saíram daí. | "Desenhado a partir de 305 conversas reais: dados do que o usuário faz, não do que diz." |
| **Cenas do protótipo** (menu de cenas) | Protótipo como técnica de elicitação, "mostrar algo inicial e obter feedback" (IHC-09 p.11); avaliação no ciclo (IHC-10 p.6) | O menu de cenas salta para qualquer estado do dia de Pedro e pode ser escondido num teste de usabilidade. | "As cenas levam a qualquer momento do dia de Pedro, prontas para um teste com usuários." |

---

## 4. Ato 1: a evolução das interfaces de desenvolvimento

O Ato 1 se apoia principalmente na IHC-02 (fases da evolução, p.20–34), na IHC03 (estilos de interação) e na IHC-04 (paradigmas). O paralelo mais forte é histórico. Com os agentes, o desenvolvedor volta à situação da fase de batch (IHC-02 p.26): ele entrega um lote de trabalho a um intermediário e recebe o resultado depois, sem ver o processo. O Maestro faz o que os terminais de time-sharing fizeram na fase 3 (p.27): devolve o feedback imediato.

| Etapa do Ato 1 | Conceito da aula | Referência | Ligação |
|---|---|---|---|
| **Editor de texto** (anos 70–90) | Estilo linha de comando; fase 3, terminais de vídeo e time-sharing, com CLI como paradigma dominante | IHC03 p.11; IHC-02 p.27; tabela de Nielsen, IHC-02 p.34 ("linguagens de comando") | Uma janela e um cursor. É eficiente para o especialista, mas "exige memorização de comandos". O feedback imediato surge nessa época. |
| **IDE** (anos 90–2000) | Paradigma GUI/WIMP e estilo manipulação direta, com "ações visíveis" e "feedback imediato" | IHC-02 p.28; IHC03 p.14–15; IHC-04 p.14; IHC-02 p.34 ("WIMP") | A árvore de arquivos, os menus e os painéis tornam o projeto visível. A IDE "acomoda tanto usuários experientes quanto iniciantes". |
| **Autocomplete com IA** (2021) | Fase 8, "interfaces preditivas", "sistemas que aprendem com o usuário"; sensibilidade ao contexto | IHC-02 p.31–32; IHC-02 p.33 ("adaptação ao usuário", "computação contextual") | O editor prevê a próxima linha a partir do contexto, e o desenvolvedor aceita ou ignora. |
| **Chat ao lado do editor** (2023) | Estilo linguagem natural: "reduz barreiras técnicas", com "ambiguidade da linguagem" e "dependência de IA"; perguntas e respostas | IHC03 p.18–20 | O pedido passa a ser feito em prosa. É aqui que nasce o "wall of text" que o Maestro combate. |
| **Agentes em vários arquivos** (2024) | Interação indireta; golfo de avaliação; o nível de abstração sobe, como na tabela de Nielsen ("interfaces não baseadas em comando") | IHC-02 p.33–34; IHC-06 p.30–32 | O agente age sobre muitos arquivos de uma vez. Avaliar o resultado, "É o que eu esperava?", vira o trabalho principal. |
| **Um agente por tarefa** (2025) | Processamento em batch: "A interação deixou de ser direta… Surgiu uma intermediação humana: o operador"; "O usuário recebia o resultado horas depois" | IHC-02 p.25–26 | O agente faz o papel do operador. O desenvolvedor entrega o lote e espera, e a visibilidade some. |
| **Dezenas de agentes** (hoje: orquestração) | Time-sharing ao contrário: um usuário e vários processos simultâneos; ubíqua/pervasiva, "a tecnologia age por mim"; níveis de interação de Vogel e Balakrishnan; formatos "simbióticos" | IHC-02 p.27; IHC-04 p.5–9, p.19, p.33 | O problema deixa de ser executar e passa a ser acompanhar. A resposta do Maestro é um painel ambiente que mostra o estado e libera a atenção em níveis. |
| **Pedro** (fecho do Ato 1) | Persona; usuário Maven; MEX: indivíduo e contexto | IHC-09 p.17, p.22–23; IHC-08 p.20–22 | O especialista não precisa de ajuda com código. Precisa de uma interface que "não atrapalhe" e que segure a memória por ele. |

**Paradigmas que o Maestro usa, para responder à exigência de IHC-10 p.15**

- **GUI:** é o paradigma principal. Janelas, menus, ícones de status e manipulação direta das decisões.
- **Ubíqua/pervasiva, em parte:** a sensibilidade ao contexto (IHC-02 p.31) aparece quando o orquestrador segura pedidos durante o foco e resolve os triviais por política ou por decisão anterior. É a ideia de "a tecnologia age por mim" (IHC-04 p.19). O Maestro não é invisível nem distribuído no ambiente, por isso vale dizer "inspirado em", não "é ubíquo".
- **Vestível e tangível:** não aparecem no protótipo. A apresentação deve dizer isso de forma explícita. Uma extensão plausível, sem implementação, seria um aviso no smartwatch só para pedidos urgentes, usando o modo "acréscimo" de Mann (IHC-04 p.25).

---

## 5. O que a disciplina ensina e o protótipo ainda não cobre

- **Cultura data-driven (IHC-10 p.3, p.15; IHC-09 p.43):** não há slide sobre quais dados coletar, como melhorariam a experiência e quais cuidados éticos tomar. Uma proposta possível: medir tempo até decidir, interrupções durante o bloco de foco, decisões reabertas e tarefas abertas x concluídas. Os cuidados éticos seriam dados locais, opt-in, sem uso para vigiar produtividade e tratamento sensível de informação sobre neurodivergência. A pesquisa das 305 threads já é um exemplo real e pode ser citada.
- **Ética e interfaces viciantes (IHC-10 p.2–5):** o Maestro faz o contrário de prender a atenção, porque segura os pedidos e protege o foco. O deck ainda não usa esse argumento.
- **Paradigmas vestível e tangível (IHC-04 p.23–31):** não se aplicam. É preciso dizer isso na apresentação.
- **Protótipo no Google Stitch e versão mobile (IHC-10 p.13–14):** são exigências de formato que o protótipo React não atende sozinho (veja a seção 1).
- **Aprendizado e o usuário novato (IHC03 p.7; IHC-09 p.22–23):** não há ajuda, onboarding nem dicas para quem usa pela primeira vez.
- **Desfazer/refazer (IHC-02 p.15; Nielsen #3, IHC-10 p.16):** uma decisão tomada com uma tecla não tem desfazer visível. O registro existe, mas não oferece "voltar atrás".
- **Erros e recompensas (IHC-06 p.16–20):** não conferi se o protótipo tem estados de erro que "informam e como corrigir", por exemplo CI falhando ou um agente travado.
- **Avaliação (IHC-07 p.7; IHC-01 p.10):** o teste de usabilidade, comunicabilidade e acessibilidade foi planejado, mas não foi feito. O protótipo não tem resultados de usuários, e nenhum dado deve ser inventado.
- **Modelo mental esperado do público-alvo (IHC-10 p.14; IHC-09 p.19):** falta uma frase explícita na definição do público-alvo.
- **Conceitos citados no deck que não estão nos slides da disciplina:** Gestalt, Lei de Hick, WCAG 1.4.1, custo de interrupção e limite de WIP. Podem ficar, mas cada um deve aparecer ao lado do conceito da aula que ele apoia.
