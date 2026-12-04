import { highlight } from "sugar-high"
import {
  AlignLeft, ArrowDownToLine, ArrowUpFromLine, Bell, Blocks, Bug, Check, ChevronDown, ChevronRight, CircleX, ClipboardPaste, Columns2, Copy, FilePlus, FileCode, FileJson, Files,
  FlaskConical, Folder, FolderOpen, GitBranch, GitCommitHorizontal, Hammer, ListTree, Pause, Play, Redo2, Replace, RotateCcw, Save, Scissors, Search, Settings, Square, StepForward,
  TriangleAlert, Undo2, Wrench, type LucideIcon,
} from "lucide-react"
import { Glyph, Stream, useCount } from "./ui"

const W = 1360
const H = 654
const FIRST = 31 // the function sits at line 31 of session.ts, so the breakpoint reads "34"

type Line = { t: string; ghost?: string; flash?: boolean }
const BASE = [
  "function renew(session) {",
  "  const left = session.expiresAt - Date.now()",
  "  if (left < 0) {",
  "    return refresh(session.token)",
  "  }",
  "  return session",
  "}",
]

function lines(p: number): Line[] {
  const L: Line[] = BASE.map((t) => ({ t }))
  if (p === 2) L[2] = { t: "  if (left <", ghost: " 60_000) {" }
  if (p >= 3) {
    L[2] = { t: "  if (left < 60_000) {", flash: true }
    L[3] = { t: "    return refresh(session)", flash: true }
  }
  return L
}

function Code({ p }: { p: number }) {
  const L = lines(p)
  return (
    <div className="code">
      {L.map((l, i) => (
        <div className={`ln${l.flash ? " flash" : ""}`} data-cur={i === 3} key={i + (l.flash ? "n" : "")}>
          <span className="no">
            {i === 3 && <b className="bp x" aria-hidden />}
            {i + FIRST}
          </span>
          <span className="tx">
            <span dangerouslySetInnerHTML={{ __html: highlight(l.t) || " " }} />
            {l.ghost && (
              <span className="ghost">
                <Stream text={l.ghost} cps={22} delay={500} />
              </span>
            )}
            {((p === 0 && i === 2) || (p === 1 && i === 5)) && <span className="blink" aria-hidden />}
          </span>
        </div>
      ))}
      {p === 1 && (
        <>
          <span className="squiggle" style={{ insetBlockStart: 16 + 26 * 3 + 20 }} />
          <div className="pop" style={{ insetBlockStart: 16 + 26 * 2 }}>
            {["expiresAt", "token", "user", "refreshedAt"].map((x, i) => (
              <div key={x} data-on={i === 0}>
                <span>{x}</span>
                <em>{i === 0 ? "number" : "string"}</em>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

const TREE = [
  ["src", 0],
  ["auth", 1],
  ["session.ts", 2],
  ["token.ts", 2],
  ["tests", 1],
  ["login.test.ts", 2],
  ["package.json", 0],
] as const

function Diffs() {
  return (
    <div className="diffs" data-on>
      <h3>Revisão · 3 arquivos alterados</h3>
      {[
        ["auth/session.ts", "+42 −18"],
        ["auth/token.ts", "+12 −3"],
        ["tests/login.test.ts", "+30 −0"],
      ].map(([f, n]) => (
        <div className="drow" key={f}>
          <span>{f}</span>
          <span className="num">{n}</span>
        </div>
      ))}
      <pre>
        <span className="del">{"-  if (left < 0) {"}</span>
        {"\n"}
        <span className="add">{"+  if (left < 60_000) {"}</span>
        {"\n"}
        <span className="del">{"-    return refresh(session.token)"}</span>
        {"\n"}
        <span className="add">{"+    return refresh(session)"}</span>
      </pre>
      <p>Um diff por vez. Nada entra sem você ler.</p>
    </div>
  )
}

function Chat({ p }: { p: number }) {
  return (
    <div className="chatcol">
      <div className="u">Renove o token 60 s antes do vencimento.</div>
      <div className="a">
        <Stream text="Pronto. Mudei a condição em renew para renovar quando faltar menos de 60 s." />
      </div>
      {p >= 4 && (
        <>
          <div className="u">Aplique o mesmo nos outros arquivos.</div>
          <div className="a">
            <Stream text="Editei token.ts e login.test.ts também. Revise cada diff antes de aceitar." />
          </div>
        </>
      )}
    </div>
  )
}

const STEPS5 = ["Ler auth/session.ts e auth/token.ts", "Editar a renovação do token", "Atualizar login.test.ts", "Rodar os 14 testes"]

function AgentRun() {
  const n = useCount(STEPS5.length + 1, 900, 500)
  return (
    <div className="run">
      <div className="u">Corrija o bug de renovação do token e rode os testes.</div>
      <ul>
        {STEPS5.map((s, i) => (
          <li key={s} data-on={n > i}>
            <Glyph s={n > i + 1 ? "done" : "working"} />
            {s}
          </li>
        ))}
      </ul>
      {n > STEPS5.length && <div className="a done">Pronto: 84 linhas adicionadas em 3 arquivos. 14 de 14 testes passam.</div>}
      <div className="tag">Supervisão: pouca</div>
    </div>
  )
}

const NAMES = ["Relatórios", "Login", "Refatoração", "PR #512", "Relatórios"]
const QS: [number, string][] = [
  [2, "Qual biblioteca?"],
  [7, "Posso instalar?"],
  [4, "Testes falharam"],
  [11, "Qual branch?"],
  [0, "Apagar o cache?"],
  [9, "Reabrir D2?"],
  [13, "Rodar migração?"],
  [5, "Qual versão?"],
  [1, "Sobrescrever?"],
  [14, "Testes falharam"],
  [8, "Qual padrão?"],
]

function Grid({ dim }: { dim: boolean }) {
  const n = useCount(QS.length, 420, 900)
  const asked = new Map(QS.slice(0, n))
  return (
    <div className="grid15" data-dim={dim}>
      <div className="count" data-n={n}>
        <Glyph s="waiting" size={16} />
        <b>{n}</b> esperando você
      </div>
      {Array.from({ length: 15 }, (_, i) => (
        <div className="tile" style={{ ["--i" as string]: i }} key={i} data-wait={asked.has(i)}>
          <div className="th">
            <Glyph s={asked.has(i) ? "waiting" : i % 4 === 3 ? "stopped" : "working"} size={9} />
            Agente {i + 1}
            <span>{NAMES[i % 5]}</span>
          </div>
          <i style={{ inlineSize: `${70 - ((i * 13) % 30)}%` }} />
          <i style={{ inlineSize: `${50 + ((i * 7) % 35)}%` }} />
          <i style={{ inlineSize: `${35 + ((i * 11) % 40)}%` }} />
          {asked.has(i) && <div className="q">{asked.get(i)}</div>}
        </div>
      ))}
    </div>
  )
}

const FACTS: [string, string][] = [
  ["~40", "perguntas de status: “how is it going”, “Are they really running?”"],
  ["79%", "das perguntas dos agentes chegam uma a uma. Numa thread, 21 interrupções em 30 minutos."],
  ["48%", "das mensagens de Pedro vão para o planejamento, em 24% das threads."],
  ["40+", "decisões em cartões, muitas respondidas segundos depois. Decisões antigas voltam sem aviso."],
]


const D = (ms: number) => ({ ["--d" as string]: `${ms}ms` })

const MENUS = ["Arquivo", "Editar", "Exibir", "Navegar", "Código", "Refatorar", "Executar", "Ferramentas", "Git", "Janela", "Ajuda"]
type Tb = LucideIcon | [LucideIcon, string] | string
const TOOLBAR: Tb[][] = [
  [FilePlus, FolderOpen, Save],
  [Undo2, Redo2],
  [Scissors, Copy, ClipboardPaste],
  ["Debug", "Any CPU"],
  [[Play, "ok"], [Bug, "acc"], Pause, StepForward, ArrowDownToLine, ArrowUpFromLine, [Square, "bad"], RotateCcw],
  [Hammer, Wrench],
  [GitBranch, GitCommitHorizontal],
  [Search, Replace, AlignLeft, Columns2, ListTree],
  [Settings, Bell],
]
const ACTIVITY = [Files, Search, GitBranch, Bug, Blocks, FlaskConical]

function Menubar() {
  return (
    <div className="menubar x" style={{ ...D(0), ["--ty" as string]: "-6px" }}>
      {MENUS.map((m) => (
        <span key={m}>{m}</span>
      ))}
    </div>
  )
}

function Toolbar() {
  return (
    <div className="toolbar x" style={{ ...D(30), ["--ty" as string]: "-6px" }}>
      {TOOLBAR.map((g, gi) => (
        <div className="tgrp x" key={gi} style={D(50 + gi * 18)}>
          {g.map((b, i) => {
            if (typeof b === "string")
              return (
                <button className="ddown" key={b} tabIndex={-1}>
                  {b}
                  <ChevronDown size={11} />
                </button>
              )
            const [Ico, tone] = Array.isArray(b) ? b : [b, ""]
            return (
              <button className={`tbtn ${tone}`} key={i} tabIndex={-1}>
                <Ico size={15} strokeWidth={1.75} />
              </button>
            )
          })}
        </div>
      ))}
    </div>
  )
}

function Activity() {
  return (
    <div className="actbar x" style={{ ...D(60), ["--tx" as string]: "-10px" }}>
      {ACTIVITY.map((Ico, i) => (
        <span key={i} data-on={i === 0}>
          <Ico size={18} strokeWidth={1.6} />
        </span>
      ))}
      <span className="end">
        <Settings size={18} strokeWidth={1.6} />
      </span>
    </div>
  )
}

const MAP: [number, number, string][] = [
  [0, 9, "k"], [0, 14, "f"], [1, 20, "s"], [1, 12, "f"], [1, 8, ""], [0, 3, ""], [0, 7, "k"], [1, 18, "f"], [1, 22, "s"], [2, 16, ""],
  [2, 10, "f"], [1, 4, ""], [0, 3, ""], [0, 11, "k"], [1, 24, "s"], [1, 15, "f"], [2, 19, ""], [2, 9, "k"], [1, 3, ""], [0, 3, ""],
  [0, 12, "k"], [1, 17, "f"], [1, 21, "s"], [2, 13, ""], [1, 3, ""], [0, 3, ""], [0, 10, "k"], [1, 16, "f"], [1, 20, "s"], [2, 12, "f"],
  [1, 14, ""], [1, 8, "k"], [0, 3, ""], [0, 3, ""], [0, 15, "f"], [1, 19, "s"], [2, 11, ""], [1, 3, ""], [0, 3, ""], [0, 9, "k"],
  [1, 22, "f"], [1, 14, "s"], [0, 3, ""], [0, 3, ""], [0, 12, "k"], [1, 18, ""], [1, 10, "f"], [0, 3, ""], [0, 3, ""], [0, 6, ""],
]

function Minimap() {
  return (
    <div className="minimap x x-keep" style={{ ...D(120), ["--tx" as string]: "8px" }} aria-hidden>
      <div className="mview" />
      {MAP.map(([ind, w, c], i) => (
        <i key={i} className={c} style={{ marginInlineStart: ind * 4, inlineSize: w * 1.6 }} />
      ))}
    </div>
  )
}

function Debugger() {
  const row = (k: string, v: string, d = 0) => (
    <div className="vrow" style={{ paddingInlineStart: 12 + d * 14 }}>
      <span>{k}</span>
      <em>{v}</em>
    </div>
  )
  return (
    <div className="dbgin x" style={{ ...D(80), ["--tx" as string]: "14px" }}>
      <div className="dctl">
        <Play size={14} className="ok" />
        <StepForward size={14} />
        <ArrowDownToLine size={14} />
        <ArrowUpFromLine size={14} />
        <RotateCcw size={14} />
        <Square size={13} className="bad" />
      </div>
      <h4>Variáveis</h4>
      <div className="vrow" style={{ paddingInlineStart: 6 }}>
        <ChevronDown size={12} />
        <span>session</span>
      </div>
      {row("token", "{…}", 1)}
      {row("expiresAt", "1733…", 1)}
      {row("left", "-4210", 1)}
      <h4>Inspeção</h4>
      {row("left < 60_000", "true")}
      <h4>Pilha de chamadas</h4>
      {[["scheduleRefresh", "session.ts:34"], ["refreshToken", "token.ts:12"], ["onLogin", "login.ts:58"]].map(([f, w], i) => (
        <div className="vrow" key={f} data-on={i === 0} style={{ paddingInlineStart: 12 }}>
          <span>{f}</span>
          <em>{w}</em>
        </div>
      ))}
      <h4>Pontos de parada</h4>
      <div className="vrow" style={{ paddingInlineStart: 12 }}>
        <Check size={12} className="ok" />
        <b className="bp" />
        <span>session.ts:34</span>
      </div>
    </div>
  )
}

function Statusbar() {
  return (
    <div className="status x x-keep" style={{ ...D(100), ["--ty" as string]: "6px" }}>
      <span><GitBranch size={12} /> main</span>
      <span className="cnt"><CircleX size={12} /> 2</span>
      <span className="cnt"><TriangleAlert size={12} /> 1</span>
      <span className="gap" />
      <span>Ln 34, Col 12</span>
      <span>Espaços: 2</span>
      <span>UTF-8</span>
      <span>LF</span>
      <span>TypeScript</span>
    </div>
  )
}

export function Evolution({ p }: { p: number }) {
  const ide = p === 1 ? "full" : p >= 2 && p <= 4 ? "lite" : "off"
  const full = ide === "full"
  const act = full ? 44 : 0
  const dbg = full ? 260 : 0
  const tree = p >= 1 && p <= 4 ? 220 : 0
  const chat = p === 3 || p === 4 ? 400 : p === 5 ? W : 0
  const edW = p >= 5 ? 0 : W - act - tree - chat - dbg
  const term = p >= 1 && p <= 4 ? (full ? 176 : 150) : 0
  return (
    <div className="evo" data-ide={ide} style={{ inlineSize: W, blockSize: H }}>
      <Menubar />
      <Toolbar />
      <Activity />
      <div className="pane tree" style={{ insetInlineStart: act, inlineSize: tree }}>
        <div className="tin">
          <div className="thead x" style={D(40)}>
            <span>Explorador</span>
            <ListTree size={13} />
            <RotateCcw size={13} />
          </div>
          {TREE.map(([f, d]) => {
            const dir = !f.includes(".")
            const Ico = dir ? (f === "tests" ? Folder : FolderOpen) : f.endsWith("json") ? FileJson : FileCode
            return (
              <div className="trow" key={f} style={{ paddingInlineStart: 10 + d * 14 }} data-on={f === "session.ts"}>
                {dir ? <ChevronDown size={12} className="chev" /> : <i className="chev" />}
                <Ico size={14} className={dir ? "ico dir" : "ico"} />
                {f}
              </div>
            )
          })}
        </div>
      </div>
      <div className="pane ed" style={{ insetInlineStart: act + tree, inlineSize: edW, opacity: p >= 5 ? 0 : 1 }}>
        <div className="edin">
          <div className="tabs">
            <span data-on>session.ts</span>
            {p >= 4 && <><span>token.ts</span><span>login.test.ts</span></>}
          </div>
          <div className="crumb" aria-hidden>
            <span className="x" style={D(110)}>
              src <ChevronRight size={11} /> auth <ChevronRight size={11} /> session.ts <ChevronRight size={11} /> renew
            </span>
          </div>
          <div className="codewrap">
            <Code p={p} />
            <Minimap />
            {p === 4 && <Diffs />}
          </div>
          <div className="term" style={{ blockSize: term }}>
            <div className="tstrip" aria-hidden>
              <span className="x" style={D(140)} data-on>Terminal</span>
              <span className="x" style={D(150)}>Problemas <b>2</b></span>
              <span className="x" style={D(160)}>Saída</span>
              <span className="x" style={D(170)}>Console de depuração</span>
            </div>
            <div className="tin">
              <div>$ verificar</div>
              {p === 1 && <div className="err">session.ts, linha 34: “refresh” não foi definido</div>}
              {p >= 2 && <div>sem erros</div>}
            </div>
          </div>
        </div>
      </div>
      <div className="pane chat" style={{ insetInlineStart: W - chat, inlineSize: chat, opacity: p >= 6 ? 0 : 1 }}>
        <div className="chin">{p >= 5 ? <AgentRun /> : p >= 3 && <Chat p={p} />}</div>
      </div>
      <div className="pane dbg" style={{ insetInlineStart: W - dbg, inlineSize: dbg }}>
        <Debugger />
      </div>
      <Statusbar />
      {p >= 6 && <Grid dim={p === 7} />}
      {p === 7 && (
        <div className="facts">
          {FACTS.map(([n, t], i) => (
            <div key={n} style={{ ["--i" as string]: i }}>
              <b>{n}</b>
              <span>{t}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
