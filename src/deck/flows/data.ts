/** Act 3 content: five comparisons, each a list of presses. "l" presses add to the traditional chat, "r" presses add to Maestro. */
export type Ev =
  | { t: "u"; text: string }
  | { t: "a"; who: string; text: string; dim?: number; tag?: string }
  | { t: "code"; file: string; src: string }
  | { t: "log"; src: string }
  | { t: "md"; src: string }
  | { t: "note"; text: string }
  | { t: "wait"; ms: number }

export type Entry = { side: "l"; title: string; line: string; ev: Ev[] } | { side: "r"; title: string; line: string }
export type FlowDef = { era: string; entries: Entry[] }

const STATUS =
  "O Agente 2 está executando a suíte de testes de login neste momento. Até agora 12 dos 14 testes passaram e 2 ainda estão falhando: o que verifica a renovação do token com a aba em segundo plano e o que verifica se o logout encerra a sessão em todas as abas.\n\nEstou acompanhando a execução e, assim que ela terminar, volto a te atualizar com o resultado final. Eu poderia pedir ao Agente 1 que investigasse as duas falhas enquanto isso, mas prefiro aguardar o fim da execução para não duplicar trabalho."

const ASK1 =
  "Preciso de uma decisão sua para seguir com a tela de relatórios. Antes de montar os gráficos mensal e por região, tenho que fixar qual biblioteca de gráficos vamos usar, porque isso muda a estrutura dos componentes. Olhando o que existe no projeto, vejo duas saídas: a Recharts, que exige bem menos código, já está nas dependências e cobre barras e linhas sem configuração extra, e a Visx, que é mais flexível e dá controle fino sobre cada eixo, mas pede bastante código a mais e ainda não é usada aqui. Pesando prazo e manutenção, eu iria de Recharts, mas a escolha é sua. Pode responder com o nome da biblioteca que eu repasso aos outros agentes."
const ASK3 =
  "Pedro, outra dúvida para a tela de relatórios: qual biblioteca de gráficos eu uso no gráfico por região? Se for a Recharts, escrevo um BarChart simples e termino hoje. Se for a Visx, preciso montar escalas e eixos na mão, o que leva mais tempo, mas deixa o gráfico mais customizável. Me diz qual você prefere para eu não ficar bloqueado aqui. Só aviso que o Agente 1 pode ter perguntado a mesma coisa."

const FIX =
  "Corrigi o problema de renovação do token. O que acontecia é que a renovação só era disparada depois que o token já tinha expirado, então qualquer requisição feita nesse intervalo falhava e o usuário era levado para fora da sessão sem nenhum aviso. Agora a renovação roda 60 segundos antes do vencimento, usando o horário de expiração que vem no próprio token.\n\nPara isso, alterei auth/session.py (42 linhas adicionadas e 18 removidas), auth/token.py (12 adicionadas e 3 removidas) e tests/test_login.py (30 linhas novas com os casos de teste), ou seja, 84 linhas adicionadas e 21 removidas em três arquivos.\n\nO principal risco é a renovação concorrente quando o usuário tem mais de uma aba aberta, e ainda não validei esse cenário por completo. Segue o auth/session.py completo para você conferir:"

export const SESSION_PY = `import threading
import time
from dataclasses import dataclass
from typing import Callable, Optional

from auth.errors import SessionExpired
from auth.token import Token, refresh_token

REFRESH_MARGIN_S = 60
MAX_RETRIES = 3

_timer: Optional[threading.Timer] = None
_lock = threading.Lock()


@dataclass
class Session:
    user_id: str
    token: Token
    started_at: float

    def is_expired(self) -> bool:
        return self.token.expires_at <= time.time()


def _cancel_timer() -> None:
    global _timer
    if _timer is not None:
        _timer.cancel()
        _timer = None


def schedule_refresh(token: Token) -> None:
    """Agenda a renovação do token."""
    global _timer
    # Renova antes do vencimento, para a sessão nunca cair sem aviso.
    wait = token.expires_at - time.time() - REFRESH_MARGIN_S
    with _lock:
        _cancel_timer()
        _timer = threading.Timer(max(wait, 0), _refresh, args=(token,))
        _timer.daemon = True
        _timer.start()


def _refresh(token: Token, attempt: int = 1) -> None:
    try:
        new_token = refresh_token(token)
    except SessionExpired:
        _notify(None)
        return
    except ConnectionError:
        if attempt < MAX_RETRIES:
            time.sleep(2 ** attempt)
            return _refresh(token, attempt + 1)
        raise
    schedule_refresh(new_token)
    _notify(new_token)


_listeners: list[Callable[[Optional[Token]], None]] = []


def on_refresh(listener: Callable[[Optional[Token]], None]) -> None:
    _listeners.append(listener)


def _notify(token: Optional[Token]) -> None:
    for listener in list(_listeners):
        listener(token)
`

export const PYTEST = `============================ sessão de testes iniciada ============================
plataforma linux -- Python 3.12.4, pytest-8.2.0, pluggy-1.5.0 -- /usr/bin/python3
diretório raiz: /home/pedro/projeto, arquivo de configuração: pyproject.toml
plugins: asyncio-0.23.6, cov-5.0.0, mock-3.14.0
coletados 14 itens

tests/test_login.py::test_login_valid_password PASSOU                      [  7%]
tests/test_login.py::test_login_wrong_password PASSOU                      [ 14%]
tests/test_login.py::test_login_locked_user PASSOU                         [ 21%]
tests/test_login.py::test_session_created PASSOU                           [ 28%]
tests/test_login.py::test_session_expires PASSOU                           [ 35%]
tests/test_login.py::test_refresh_before_expiry PASSOU                     [ 42%]
tests/test_login.py::test_refresh_after_expiry PASSOU                      [ 50%]
tests/test_login.py::test_refresh_keeps_user PASSOU                        [ 57%]
tests/test_login.py::test_refresh_retries_on_error PASSOU                  [ 64%]
tests/test_login.py::test_refresh_background_tab PASSOU                    [ 71%]
tests/test_login.py::test_logout_clears_token PASSOU                       [ 78%]
tests/test_login.py::test_logout_all_tabs PASSOU                           [ 85%]
tests/test_login.py::test_logout_twice PASSOU                              [ 92%]
tests/test_login.py::test_listeners_called PASSOU                          [100%]

=============================== resumo de avisos ===============================
tests/test_login.py::test_refresh_background_tab
  /home/pedro/projeto/auth/session.py:48: DeprecationWarning: o uso de
  threading.Timer sem daemon será removido em versões futuras
    _timer = threading.Timer(max(wait, 0), _refresh, args=(token,))

-- Documentação dos avisos: https://docs.pytest.org/en/stable/how-to/capture-warnings.html
===================== 14 testes passaram, 1 aviso em 3,42s =====================`

export const PLAN_MD = `# Plano: tela de relatórios (TASK-471)

## Contexto
O time financeiro pede a planilha de vendas toda semana e monta os gráficos à mão. A tela de Relatórios passa a entregar isso sem pedido.

## Escopo
- Tabela de vendas com filtro por período
- Gráficos: mensal e por região
- Exportação CSV da tabela
- Datas no formato brasileiro, na tabela e nos eixos
- Ícones com Lucide

## Fora do escopo
- Gráfico por produto, que exige uma agregação nova
- Exportação para PDF

## Partes
### 1. Tabela de vendas (Agente 2)
- Componente base com colunas data, região e valor
- Filtro por período, com validação das datas
- Estado vazio com mensagem e atalho para trocar o período
### 2. Gráfico mensal (Agente 1)
- Total de vendas por mês, em barras
- Rótulos e legenda acessíveis
### 3. Gráfico por região (Agente 3)
- Total por região, mesma biblioteca do gráfico mensal
- Cores iguais às do restante do produto
### 4. Datas formatadas (Agente 4)
- Formato dd/mm/aaaa na tabela e nos eixos
- Possível uso do date-fns, que pede autorização
### 5. Testes da tela (Agente 4)
- Tabela, filtro, gráficos e exportação CSV
- Caso de tabela vazia

## Decisões em aberto
- Biblioteca de gráficos (Recharts ou Visx)

## Riscos
- Dependência nova (date-fns) pede autorização
- O CSV dobra os testes da tabela

## Critérios de pronto
1. A tabela filtra por período e mostra o estado vazio
2. Os dois gráficos batem com os totais da tabela
3. O CSV baixa com as mesmas linhas da tabela
4. Todos os testes da tela passam`

const ASK_PLAN =
  "Antes de escrever o plano, preciso entender o escopo da tela de relatórios. Primeira pergunta: quais gráficos devem entrar nesta entrega? O time financeiro pediu a visão mensal e a por região, mas também dá para incluir uma visão por produto, que exigiria uma agregação nova nos dados. Me diga qual você prefere."
const ASK_PLAN2 =
  "Anotado, mensal e por região. Segunda pergunta: a exportação em CSV entra nesta entrega ou fica para depois? O financeiro pediu de forma explícita, mas ela dobra os testes da tabela."
const ASK_PLAN3 =
  "Certo, o CSV entra. Faltam duas coisas e eu escrevo o plano: qual biblioteca de ícones usamos, e quantos agentes você quer em paralelo, 2, 4 ou 6? Sugiro Lucide, que o projeto já usa, e 4 agentes."

const COMMENTS =
  "A Marina deixou 3 comentários no PR #518. Colei o texto de cada um abaixo, na ordem em que aparecem.\n\n1. sales_table.py, linha 42: \"Essa formatação de moeda está duplicada aqui. Já existe um util para isso em utils/format.py. Dá para extrair e reaproveitar? Do jeito que está, qualquer ajuste de formato precisa ser feito em dois lugares.\"\n\n2. monthly_chart.py, linha 18: \"O gráfico não tem rótulo acessível. Leitor de tela só anuncia 'imagem'. Pode incluir um título e uma descrição com os totais?\"\n\n3. tests/test_reports.py: \"Por que o CSV não tem teste de arquivo vazio? Isso é requisito ou ficou de fora sem querer? Se for requisito, falta o teste.\""

export const CI_LOG = `Executando o fluxo "CI" no commit 4f2a9c1 (feat/reports)
Job: tests · ubuntu-22.04 · python 3.12

##[grupo] Preparar o ambiente
Baixando actions/checkout@v4 ... ok
Baixando actions/setup-python@v5 ... ok
Python 3.12.4 instalado em /opt/hostedtoolcache/Python/3.12.4
Restaurando cache de pip: chave pip-linux-8e1b7c ... encontrada
##[fim do grupo]

##[grupo] Instalar dependências
$ pip install -r requirements.txt
Requirement already satisfied: pytest==8.2.0
Requirement already satisfied: pytest-cov==5.0.0
Requirement already satisfied: pandas==2.2.2
Requirement already satisfied: python-dateutil==2.9.0
Instalando pacotes coletados: reports-app
##[fim do grupo]

##[grupo] Lint
$ ruff check .
aviso: reports/sales_table.py:42:80: E501 linha muito longa (96 > 88)
Encontrados 1 aviso, 0 erros.
##[fim do grupo]

##[grupo] Testes
$ pytest --cov=reports tests/
coletados 61 itens
tests/test_reports.py ...........................................   [ 70%]
tests/test_login.py ..............                                  [ 93%]
tests/test_export.py ....                                           [100%]
---------- cobertura: plataforma linux, python 3.12.4 ----------
Nome                         Instr.   Falhas   Cobertura
reports/sales_table.py          88        4       95%
reports/monthly_chart.py        64        2       97%
reports/export_csv.py           41        0      100%
---------------------------------------------------------
TOTAL                          193        6       97%
61 testes passaram em 8,17s
##[fim do grupo]

Fluxo concluído com sucesso (2 min 41 s)`

export const FLOWS: FlowDef[] = [
  {
    era: "Fluxo 1 · Como está a tarefa?",
    entries: [
      { side: "l", title: "Harness tradicional: Pedro pergunta", line: "A resposta chega como um bloco de texto.", ev: [{ t: "u", text: "Como está a tarefa do login?" }, { t: "a", who: "Agente · 10:55", text: STATUS, dim: 1, tag: "desatualizada" }] },
      { side: "l", title: "Passam minutos e a resposta já está velha", line: "Pedro pergunta de novo e espera outra resposta.", ev: [{ t: "wait", ms: 700 }, { t: "note", text: "11:02 · Os 14 testes passaram depois desta resposta. Pedro leu um estado que já não existe." }, { t: "u", text: "E agora, já terminou?" }, { t: "a", who: "Agente · 11:03", text: "Vou verificar com o agente que roda os testes e já te respondo…" }] },
      { side: "r", title: "Maestro: ninguém precisa perguntar", line: "O golfo de avaliação fecha: o painel se atualiza sozinho." },
    ],
  },
  {
    era: "Fluxo 2 · Decisão",
    entries: [
      { side: "l", title: "Harness tradicional: uma pergunta em prosa", line: "As opções vêm escondidas no meio do parágrafo.", ev: [{ t: "a", who: "Agente 1", text: ASK1 }] },
      { side: "l", title: "Outro agente pergunta o mesmo", line: "Pedro ainda nem respondeu à primeira.", ev: [{ t: "a", who: "Agente 3 · interrompe", text: ASK3 }] },
      { side: "r", title: "Maestro: um cartão para as duas perguntas", line: "Pedidos iguais viram uma decisão, com todo o contexto no mesmo lugar." },
      { side: "r", title: "Uma tecla decide", line: "A escolha é de Pedro. O cartão fecha e deixa o registro da decisão." },
    ],
  },
  {
    era: "Fluxo 3 · Correção do bug",
    entries: [
      { side: "l", title: "Harness tradicional: prosa e o arquivo inteiro", line: "Para saber o que mudou, Pedro precisa ler tudo.", ev: [{ t: "u", text: "Terminou o bug de login?" }, { t: "a", who: "Agente 1", text: FIX }, { t: "code", file: "auth/session.py", src: SESSION_PY }] },
      { side: "l", title: "E a saída crua dos testes", line: "Para confirmar, mais uma tela de texto.", ev: [{ t: "u", text: "Rodou os testes?" }, { t: "a", who: "Agente 2", text: "Rodei. Segue a saída completa do pytest:" }, { t: "log", src: PYTEST }] },
      { side: "r", title: "Maestro: conclusão primeiro", line: "Só as linhas que mudaram, em diff." },
      { side: "r", title: "O fluxo e o resultado, em desenho", line: "Signos visuais no lugar do parágrafo: menos ambiguidade da linguagem natural." },
    ],
  },
  {
    era: "Fluxo 4 · Planejamento",
    entries: [
      { side: "l", title: "Harness tradicional: uma pergunta de cada vez", line: "Cada pergunta interrompe o que Pedro fazia.", ev: [{ t: "u", text: "Preciso de uma tela de relatórios para o financeiro: tabela de vendas, gráficos e CSV." }, { t: "a", who: "Agente de plano", text: ASK_PLAN }] },
      { side: "l", title: "E mais perguntas, em sequência", line: "Pedro responde de memória, sem ver o que já decidiu.", ev: [{ t: "u", text: "Mensal e por região." }, { t: "a", who: "Agente de plano", text: ASK_PLAN2 }, { t: "u", text: "Entra." }, { t: "a", who: "Agente de plano", text: ASK_PLAN3 }, { t: "u", text: "Lucide e 4 agentes." }] },
      { side: "l", title: "Depois, o plano em páginas de Markdown", line: "Pedro rola e relê para achar o que precisa decidir.", ev: [{ t: "a", who: "Agente de plano", text: "Plano escrito. Segue a versão completa:" }, { t: "md", src: PLAN_MD }] },
      { side: "r", title: "Maestro: perguntas em lote", line: "Nada vem marcado: a recomendada traz o selo e o motivo. Pedro responde quando puder." },
      { side: "r", title: "Pedro decide e vê como fica", line: "As respostas viram o resultado para o usuário e as partes do plano, como passos." },
    ],
  },
  {
    era: "Fluxo 5 · Revisão do PR",
    entries: [
      { side: "l", title: "Harness tradicional: comentários colados", line: "Cada comentário vira um parágrafo, sem dono nem estado.", ev: [{ t: "u", text: "O que a Marina comentou no PR #518?" }, { t: "a", who: "Agente", text: COMMENTS }] },
      { side: "l", title: "E o log do CI despejado no chat", line: "Para saber se passou, Pedro procura a última linha.", ev: [{ t: "u", text: "E o CI, passou?" }, { t: "a", who: "Agente", text: "Passou. Segue o log completo da execução:" }, { t: "log", src: CI_LOG }] },
      { side: "r", title: "Maestro: o PR em uma linha", line: "Aprovação, CI, comentários abertos e conflitos, sem abrir o GitHub." },
      { side: "r", title: "Comentários já triados", line: "Os agentes resolvem dois. Só um espera Pedro." },
    ],
  },
]

/** Whether the Maestro window is open at press k of flow f. */
export const both = (f: number, k: number) => FLOWS[f].entries.slice(0, k + 1).some((e) => e.side === "r")
