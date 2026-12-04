import { useLayoutEffect, useRef, useState } from "react"
import { Clock, ListTodo, Scale, MapPinned } from "lucide-react"
import { useClock } from "../ui"
import { hlPy } from "../py"

/** A long, generic agent reply in a traditional chat: prose, code, bullets and logs, with the decision buried inside. */
type B = { t: "user" | "h" | "p" | "ul" | "code" | "log"; x: string | string[] }

const CODE_1 = `from __future__ import annotations

import csv
import io
import logging
from dataclasses import dataclass
from datetime import date

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.fila import enfileirar
from app.models import Lancamento
from app.storage import enviar_bytes

logger = logging.getLogger("relatorios.exportacao")

TAMANHO_LOTE = 5_000
MAX_TENTATIVAS = 4
ATRASO_BASE_S = 30


@dataclass(frozen=True)
class PedidoExportacao:
    relatorio_id: int
    mes: date
    formato: str = "csv"
    tentativa: int = 1

    def chave(self) -> str:
        return f"{self.relatorio_id}:{self.mes:%Y-%m}:{self.formato}"

    def proxima(self) -> "PedidoExportacao":
        return PedidoExportacao(self.relatorio_id, self.mes, self.formato, self.tentativa + 1)


def linhas_do_mes(sessao: Session, pedido: PedidoExportacao):
    consulta = (
        select(Lancamento)
        .where(Lancamento.relatorio_id == pedido.relatorio_id)
        .where(Lancamento.mes == pedido.mes)
        .order_by(Lancamento.id)
        .execution_options(yield_per=TAMANHO_LOTE)
    )
    for lancamento in sessao.scalars(consulta):
        yield [lancamento.id, lancamento.conta, f"{lancamento.valor:.2f}", lancamento.data.isoformat()]


def exportar_csv(sessao: Session, pedido: PedidoExportacao) -> str:
    buffer = io.StringIO()
    escritor = csv.writer(buffer, delimiter=";")
    escritor.writerow(["id", "conta", "valor", "data"])
    total = 0
    for linha in linhas_do_mes(sessao, pedido):
        escritor.writerow(linha)
        total += 1
    logger.info("csv gerado", extra={"chave": pedido.chave(), "linhas": total})
    return enviar_bytes(f"relatorios/{pedido.chave()}.csv", buffer.getvalue().encode("utf-8-sig"))


def processar(sessao: Session, pedido: PedidoExportacao) -> str | None:
    try:
        return exportar_csv(sessao, pedido)
    except TimeoutError:
        if pedido.tentativa >= MAX_TENTATIVAS:
            logger.error("desistindo", extra={"chave": pedido.chave()})
            return None
        atraso = ATRASO_BASE_S * 2 ** (pedido.tentativa - 1)
        enfileirar(pedido.proxima(), atraso_s=atraso)
        logger.warning("nova tentativa em %ss", atraso, extra={"chave": pedido.chave()})
        return None`

const CODE_2 = `import pytest

from app.exportacao import PedidoExportacao, processar


def test_reenvia_com_atraso_exponencial(sessao, fila_falsa, monkeypatch):
    def estoura(*_args, **_kwargs):
        raise TimeoutError

    monkeypatch.setattr("app.exportacao.exportar_csv", estoura)
    pedido = PedidoExportacao(relatorio_id=7, mes=date(2026, 10, 1))

    assert processar(sessao, pedido) is None
    assert fila_falsa.ultimo.atraso_s == 30
    assert fila_falsa.ultimo.pedido.tentativa == 2


def test_desiste_na_quarta_tentativa(sessao, fila_falsa, monkeypatch):
    monkeypatch.setattr("app.exportacao.exportar_csv", lambda *_: (_ for _ in ()).throw(TimeoutError))
    pedido = PedidoExportacao(relatorio_id=7, mes=date(2026, 10, 1), tentativa=4)

    assert processar(sessao, pedido) is None
    assert fila_falsa.vazia()`

const LOG_1 = `$ pytest tests/exportacao -q
..........F...........
FAILED tests/exportacao/test_csv.py::test_valor_negativo - AssertionError: '-12.50' != '(12.50)'
1 failed, 21 passed in 4.82s
$ pytest tests/exportacao -q --lf
.
1 passed, 21 deselected in 0.31s`
const LOG_2 = `[10:41:02] INFO  csv gerado chave=7:2026-10:csv linhas=48213
[10:41:09] WARN  nova tentativa em 30s chave=9:2026-10:csv
[10:41:41] WARN  nova tentativa em 60s chave=9:2026-10:csv
[10:42:44] ERROR desistindo chave=9:2026-10:csv
[10:42:44] INFO  alerta enviado para #financeiro
$ ruff check app/exportacao.py
All checks passed!`

const BLOCKS: B[] = [
  { t: "user", x: "Preciso exportar os relatórios mensais em CSV, com reenvio automático quando a geração falhar. Pode implementar e me explicar o que decidiu pelo caminho?" },
  { t: "p", x: "Implementei a exportação mensal em CSV com reenvio automático. Antes de mostrar o código, vale descrever o que encontrei no projeto, porque algumas decisões dependem disso e outras ficaram em aberto para você." },
  { t: "h", x: "1. O que encontrei no projeto" },
  { t: "p", x: "O módulo de relatórios já tinha uma rotina de exportação, mas ela carregava todos os lançamentos do mês na memória antes de escrever o arquivo. Para contas pequenas isso funciona; para as maiores, o processo chegava a mais de 1,2 GB e era encerrado pelo orquestrador de contêineres sem deixar nenhuma mensagem útil no log. Também não havia nenhuma noção de tentativa: se a geração falhava no meio, o usuário via uma tela vazia e precisava pedir de novo." },
  { t: "ul", x: ["A consulta principal não usava índice por mês e relatório, e fazia varredura completa na tabela de lançamentos.", "O arquivo era montado inteiro em memória e só então enviado ao armazenamento de objetos.", "Não havia tempo limite explícito na leitura, então uma consulta lenta travava o trabalhador por completo.", "O separador era vírgula, o que quebra a abertura no Excel configurado em português do Brasil.", "O nome do arquivo não incluía o mês, e dois pedidos seguidos sobrescreviam um ao outro.", "Os valores negativos saíam com sinal, enquanto o financeiro espera parênteses nos relatórios contábeis."] },
  { t: "h", x: "2. Decisões de arquitetura" },
  { t: "p", x: "A decisão principal foi mover a geração para uma fila de trabalhos, em vez de gerar o arquivo dentro da requisição. Isso resolve o tempo limite do servidor web e permite reenviar sem que o usuário precise fazer nada. A contrapartida é que o usuário deixa de receber o arquivo na hora e passa a receber um aviso quando ele estiver pronto, o que muda o fluxo da tela. Considerei também gerar o arquivo sob demanda e guardá-lo em cache, mas isso não ajuda quando a primeira geração já falha, então descartei." },
  { t: "ul", x: ["Leitura em lotes de 5.000 linhas, com cursor no servidor, para manter o consumo de memória constante.", "Separador ponto e vírgula e codificação UTF-8 com BOM, que o Excel brasileiro abre sem ajustes.", "Nome do arquivo com relatório, mês e formato, o que também serve de chave de idempotência.", "Até 4 tentativas, com espera de 30, 60 e 120 segundos entre elas.", "Depois da última tentativa, um alerta vai para o canal do financeiro com o identificador do pedido."] },
  { t: "code", x: CODE_1 },
  { t: "p", x: "Alguns detalhes do código merecem atenção. A chave do pedido é determinística, então um segundo clique no botão enfileira o mesmo trabalho e não cria um arquivo duplicado. A espera cresce de forma exponencial, mas fica limitada pelo número máximo de tentativas, para um erro permanente não ocupar a fila por horas. Por fim, o tempo limite de leitura está configurado fora desta função, no cliente do banco, e vale 20 segundos por lote." },
  { t: "log", x: LOG_1 },
  { t: "p", x: "Um teste falhou na primeira rodada porque os valores negativos saíam com sinal e a regra do financeiro pede parênteses. Corrigi a formatação no ponto onde a linha é escrita, e a suíte passou. Aproveitei para cobrir o reenvio, que antes não tinha nenhum teste, e a desistência na quarta tentativa:" },
  { t: "code", x: CODE_2 },
  { t: "log", x: LOG_2 },
  { t: "h", x: "3. Pontos em aberto" },
  { t: "p", x: "Há três coisas que não consegui decidir sozinho e que mudam o resultado. A primeira é o formato PDF: o pedido original falava só em CSV, mas o relatório mensal impresso hoje é PDF, e a geração de PDF é bem mais pesada. A segunda é o destino do alerta de falha, que deixei no canal do financeiro por falta de informação melhor. A terceira é por quanto tempo guardar os arquivos gerados, já que o armazenamento cobra por volume e ninguém definiu uma regra de expiração. Enquanto isso, mantive o comportamento mais conservador em cada caso." },
  { t: "ul", x: ["Decidir se o PDF entra nesta entrega ou numa entrega separada, com fila própria por causa do tempo de geração.", "Confirmar o canal de alertas e quem responde quando uma exportação desiste.", "Definir a expiração dos arquivos: 30 dias parece razoável, mas depende da política de auditoria.", "Validar com o financeiro a regra de parênteses nos valores negativos, que apliquei só ao CSV.", "Revisar o índice novo em homologação antes de aplicar em produção, porque a criação bloqueia escritas por alguns segundos.", "Atualizar a documentação da tela de relatórios, que ainda descreve o download imediato."] },
  { t: "h", x: "4. Próximos passos" },
  { t: "ul", x: ["Abrir o pull request com as mudanças e a migração do índice em commits separados.", "Rodar a exportação com a base de homologação, que tem cerca de 50 mil lançamentos por mês.", "Ajustar a tela para mostrar o estado do pedido: na fila, gerando, pronto ou com erro.", "Escrever o aviso por e-mail com o link de download e a validade do arquivo.", "Medir o consumo de memória antes e depois, para registrar o ganho na descrição do pull request.", "Remover a rotina antiga assim que a nova estiver em produção por uma semana."] },
  { t: "p", x: "Se preferir, posso começar pelo PDF ou pela tela de estado do pedido. Diga qual dos dois pesa mais para você, e também se a espera de 30 segundos na primeira tentativa é aceitável para o seu caso de uso." },
]

const WORDS_N = BLOCKS.reduce((n, b) => n + (Array.isArray(b.x) ? b.x.join(" ") : b.x).split(/\s+/).length, 0)
const MINUTES = Math.max(1, Math.round(WORDS_N / 230))

const VIEW = 560
const END = [3800, 2300, 1300]
const clamp = (x: number) => Math.min(1, Math.max(0, x))
const io = (x: number) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2 }
const lerp = (a: number, b: number, e: number) => a + (b - a) * e

const CALLOUTS: [typeof MapPinned, string, number, number][] = [
  [MapPinned, "Onde eu parei?", 0, 0],
  [Scale, "Qual era a decisão?", 150, 270],
  [ListTodo, "O que falta?", 430, 360],
]

export function Wall({ k }: { k: number }) {
  const t = useClock(k, END[k] ?? 0)
  const ref = useRef<HTMLDivElement>(null)
  const [H, setH] = useState(3200)
  useLayoutEffect(() => { if (ref.current) setH(ref.current.scrollHeight) }, [])
  const max = Math.max(1, H - VIEW)
  const mid = max * 0.46

  // k0: the reply streams in at a steady pace while the view follows the newest line.
  const live = k === 0 && t < Infinity
  const R = k > 0 ? H : H * clamp((t - 250) / 3300)
  let s = Math.max(0, Math.min(max, R - VIEW + 40))
  // k1: Pedro scrolls back looking for his place, overshoots, and ends in the middle.
  if (k > 0) s = k === 1 && t < Infinity ? (t < 900 ? lerp(max, max * 0.14, io(t / 900)) : lerp(max * 0.14, mid, io((t - 900) / 600))) : mid
  const dim = k > 1 || (k === 1 && t >= 1100)
  const shown = k === 2 ? Math.round(WORDS_N * io(t / 900)) : WORDS_N
  const trackH = VIEW - 24
  const thumbH = Math.max(36, (VIEW / H) * trackH)
  const thumbY = (s / max) * (trackH - thumbH)

  return (
    <div className="wall">
      <div className="wbar"><i /><i /><i /><span>Chat com o agente</span></div>
      <div className="wbody" style={{ blockSize: VIEW }}>
        <div className="wtrack" style={{ transform: `translateY(${-s}px)` }}>
          <div ref={ref} className="wtext" data-live={live} style={{ ["--r" as string]: `${R}px` }}>
            {BLOCKS.map((b, i) => {
              if (b.t === "user") return <div key={i} className="wu">{b.x}</div>
              if (b.t === "h") return <h4 key={i}>{b.x}</h4>
              if (b.t === "p") return <p key={i}>{b.x}</p>
              if (b.t === "ul") return <ul key={i}>{(b.x as string[]).map((li) => <li key={li}>{li}</li>)}</ul>
              if (b.t === "log") return <pre key={i} className="wlog">{b.x}</pre>
              return <pre key={i} className="code wcode" data-hl="true" dangerouslySetInnerHTML={{ __html: hlPy(b.x as string) }} />
            })}
          </div>
        </div>
        <div className="wveil" data-on={dim} />
        <div className="wscroll" data-lost={k > 0}>
          <i style={{ blockSize: thumbH, transform: `translateY(${thumbY}px)` }} />
        </div>
        {CALLOUTS.map(([Ico, text, x, y], i) => (
          <div key={text} className="wcall rv" data-off={k < 1 || (k === 1 && t < 1300 + i * 180)} style={i === 0 ? { insetInlineEnd: 44, insetBlockStart: 12 + thumbY + thumbH / 2 - 30 } : { insetInlineStart: x, insetBlockStart: y }}>
            <Ico size={24} strokeWidth={1.7} />{text}
          </div>
        ))}
      </div>
      <div className="wcount rv" data-off={k < 2}><Clock size={26} strokeWidth={1.7} /><b>{shown.toLocaleString("pt-BR")} palavras</b> · ~{MINUTES} min de leitura</div>
    </div>
  )
}
