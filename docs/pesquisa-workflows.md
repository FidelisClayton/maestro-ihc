# Pesquisa: como o Clayton usa um harness de agentes hoje

Fonte: threads do T3 Code do Clayton de 2026-10-07 a 2026-12-04, lidas em 2026-12-04 do banco local do T3 (`statev2.sqlite`, só leitura) e pela ferramenta de leitura de threads. Nomes de empresa, produto, colegas e IDs de ticket foram removidos para uso em aula. Contagens são aproximadas onde indicado.

## Amostra

- 291 threads de topo criadas pelo Clayton (~10 mil contando subagentes) em 2 meses; 305 na contagem do banco.
- Por título: tickets de produto ~75, UI/design ~47, ferramentas de agentes/orquestração ~35, PR/review/CI/merge ~35, infra pessoal ~28, jogos/3D ~20, estudo/reuniões ~14, outros ~37.
- 14 threads lidas a fundo para o fluxo de execução; ~25 para o planejamento. Nas threads gigantes (até 9.681 itens), as respostas dos agentes foram amostradas; as mensagens do Clayton foram lidas inteiras.

## O fluxo real (descrito pelo Clayton)

Planejamento (a IA pergunta, ele decide) → agentes implementam, dúvidas viram decisões → verificação manual com feedback → revisão de código e PR → colegas revisam e sugerem mudanças → agentes ajustam → pronto → merge.

## Planejamento: onde vai a maior parte do esforço

- 74 de 305 threads (24%) têm planejamento, mas concentram 2.518 de 5.258 mensagens do Clayton (48%).
- Dentro delas, ~52% das mensagens são de planejamento e ~48% de build/review (heurística: tudo antes do primeiro evento de código).
- 331 prompts de pergunta dos agentes; 79% trazem uma pergunta só. Numa thread, 21 interrupções em 30 minutos.
- ~40 vezes o agente pediu para aumentar o thinking level. Resposta: "It's already high."
- Planner rodando 20 a 70 minutos (mediana dos subagentes de plano: 9 min). "What's going on? Why is it taking so long? Are you still planning?"
- Decisões se perdem: "What's L1 about? I forgot about that. Did I pick already?" Uma revisão do plano derrubou uma regra aprovada uma hora antes.
- 713 trechos citados com comentário (quote-replies) em 114 threads: é assim que ele revisa o plano por seção, e nada disso vira registro.
- Ele pede o resultado, não o plano: "tldr?", "Be more concise", "How the world looks like once this feature lands?"
- Plano frágil: um plano revisado ficou em `/tmp` e foi apagado. No build: "I don't have a way to view where we are."

## Execução, verificação e PR

- ~40 perguntas de status nas threads de orquestração e redesign: "how is it going", "Are they really running? I don't see any thread running".
- ~40+ decisões em cartões e dezenas de escolhas de draft, muitas respondidas segundos depois.
- Contexto partido: `/compact` 16+ vezes e `resume` 5+ vezes nas threads grandes.
- Decisões de design que voltam: um estilo de filtro decidido em 19/out voltou quebrado em 4/dez; o mesmo debate de componente se repetiu nas duas datas.
- Modelo e esforço errados descobertos tarde: "Max is too much", "Use sonnet from now on".
- Infra que cai: servidores de preview morrem no limite de 2 h, sessões de teste expiram, CI local falha por memória ("skip local ci. Push it").
- PRs: "Is any of these approved?", "This one still has unaddressed comments" — o estado só aparece quando ele pergunta.
- Orquestrador em lote: 234 execuções, 24 PRs entregues, só 11 mensagens do Clayton; regras ditadas por ele ficaram enterradas no prompt e os relatórios viraram jargão com hashes.

## Atrito → recurso do Maestro

| Atrito | Recurso no protótipo |
|---|---|
| Perguntas uma a uma | Deck de perguntas em lote, recomendada pré-selecionada, modo "um tópico por vez" |
| Decisões perdidas ou reabertas | Registro de decisões; decisão reaberta mostra a original e o argumento |
| Planejamento caixa-preta | Status do planejador por etapa, modelo e esforço visíveis, aviso quando pronto |
| "tldr?" | Cartão "Como fica quando isso entrar" no topo do plano |
| "Where are we?" | Aba Plano com mapa das partes e alerta de desvio |
| Perguntas de status | Painel e sidebar da tarefa com o estado ao vivo |
| Interrupções durante o foco | Caixa de decisões que consolida pedidos; decisões também respondíveis no chat |
| Perder o fio ao voltar | Cartão de retomada: onde parou, o que mudou, linha do tempo |
| Estado do PR escondido | Linha do PR (aprovação, CI, comentários, conflitos) e "Levar até o merge" |
| Wall of text | Respostas com componentes: facts, steps, métricas, diff, código, gráficos, fluxogramas |
