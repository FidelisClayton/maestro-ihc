# Maestro

Protótipo de um harness para desenvolvedores neurodivergentes (TDAH, autismo, altas habilidades) que orquestram dezenas de agentes de IA. Trabalho da disciplina de Interação Humano-Computador.

**Tese:** a interface diz o estado. O desenvolvedor retoma o contexto olhando a tela, sem precisar perguntar a um agente o que aconteceu.

- **Protótipo:** https://fidelisclayton.github.io/maestro-ihc/
- **Apresentação:** https://fidelisclayton.github.io/maestro-ihc/deck.html (setas ou espaço avançam, ← volta)

Tudo é simulado: não há agentes reais, API nem dados salvos fora do navegador.

## Como usar o protótipo

- O botão **Cenas**, no canto inferior direito, leva a qualquer momento do dia da persona Pedro: planejamento às 09:20, retorno da reunião às 10:55, revisão às 16:00, PR com colegas, entrega às 17:10.
- **Ctrl+Backspace** abre "Onde eu estava?".
- **Shift+S** esconde o botão de cenas (útil em teste de usabilidade).
- Parâmetros de URL: `?scene=s1055`, `?demo=1`, `?view=caixa|planejamento|registro`, `&task=<id>&tab=conversa|orquestracao|revisao|plano`.

## Telas

- **Painel:** estado de todas as tarefas, "Você parou aqui" e "Desde que você saiu".
- **Planejamento:** perguntas em lote, plano montado ao vivo, decisão reaberta pelo revisor.
- **Caixa de decisões:** pedidos dos agentes agrupados, com a opção recomendada; também respondíveis no chat.
- **Conversa da tarefa:** respostas com componentes visuais (código, gráficos, diagramas, diff) em vez de paredes de texto.
- **Orquestração:** grafo de agentes e linha do tempo da tarefa.
- **Revisão e PR:** critério de pronto, revisão dos colegas e merge guiado.
- **Cartão de retomada:** onde parou, o que mudou e a linha do tempo.

## Documentos

- [`PRODUCT.md`](PRODUCT.md): persona, propósito e princípios.
- [`DESIGN.md`](DESIGN.md): sistema visual.
- [`docs/pesquisa-workflows.md`](docs/pesquisa-workflows.md): evidências de uso real de um harness de agentes (anonimizadas).
- [`docs/conceitos-ihc.md`](docs/conceitos-ihc.md): ligação entre as telas e os conceitos da disciplina.

## Rodar localmente

Requer Node 22 ou mais novo.

```sh
npm install
npm run dev     # protótipo em /, apresentação em /deck.html
npm run build   # saída em dist/
```

Stack: Vite, React, TypeScript, Tailwind 4, shadcn/ui, Recharts. Em desenvolvimento, o React Grab carrega para comentar elementos da tela; ele não entra no build.
