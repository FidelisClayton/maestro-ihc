import { useContext } from "react"
import {
  AlignLeft, ArrowDownToLine, ArrowUpFromLine, Bell, Blocks, Bug, Check, ChevronDown, ChevronRight, CircleX, ClipboardPaste, Columns2, Copy, FilePlus, FileCode, FileJson, Files,
  FlaskConical, Folder, FolderOpen, GitBranch, GitCommitHorizontal, Hammer, ListTree, MessageCircle, Pause, Play, Redo2, Replace, RotateCcw, Save, Scissors, Search, Settings, Square, StepForward,
  TriangleAlert, Undo2, Wrench, ClipboardList, type LucideIcon,
} from "lucide-react"
import { FreshCtx, Glyph, useClock } from "./ui"
import { CHAT_CPS, CODE_CPS, hlPy, script, shown, type Ty } from "./py"
import { ordinal as N } from "./steps"

const W = 1360
const H = 654
const FIRST = 31 // renew() starts at line 31 of session.py, so `refresh(...)` sits on line 34

/* ---------- timelines: every typed text and timed event of a sub-step, in ms since the → press ---------- */
const ENDS: number[] = []
const mark = (p: number, k: number, ms: number) => {
  const n = N(p, k)
  ENDS[n] = Math.max(ENDS[n] ?? 0, ms)
}
const T = (p: number, k: number, text: string, start = 300, cps = CODE_CPS) => {
  const s = script(text, start, cps)
  mark(p, k, s.end)
  return { ...s, n: N(p, k) }
}
const E = (p: number, k: number, ms: number) => {
  mark(p, k, ms + 60)
  return { n: N(p, k), ms }
}
type Sc = Ty & { n: number }
type Ev = { n: number; ms: number }
const txt = (s: Sc, n: number, t: number) => (n > s.n ? s.text : n < s.n ? "" : shown(s, t))
const done = (s: Sc, n: number, t: number) => n > s.n || (n === s.n && t >= s.end)
const at = (e: Ev, n: number, t: number) => n > e.n || (n === e.n && t >= e.ms)

const BASE = [
  "def renew(session):",
  "    left = session.expires_at - time.time()",
  "    if left < 0:",
  "        return refresh(session.token)",
  "    return session",
]
const NEWL = "    session.refreshed_at = int(time.time())"
const NEW3 = "        return refresh_token(session)"
const TOKEN_PY = "import time\n\n\ndef refresh_token(session):\n    session.token = new_token(session.user)\n    session.expires_at = int(time.time()) + 3600\n    return session"
const TEST_PY = "import time\n\nfrom auth.session import renew\n\n\ndef test_renova_60s_antes_do_vencimento(session):\n    session.expires_at = int(time.time()) + 30\n    assert renew(session) is not session"
const D1 = "-    if left < 0:\n+    if left < 60:\n-        return refresh(session.token)\n+        return refresh_token(session)"
const D2 = "-def refresh(token):\n+def refresh_token(session):\n+    session.token = new_token(session.user)"
const D3 = "+def test_renova_60s_antes_do_vencimento(session):\n+    session.expires_at = int(time.time()) + 30\n+    assert renew(session) is not session"
const MSG1 = "Corrija a chamada de renovação: refresh não existe."
const R1 = "Pronto. Troquei refresh(session.token) por refresh_token(session) em renew e rodei os testes."
const MSG2 = "Aplique o mesmo nos outros arquivos."
const R2 = "Editei token.py e test_login.py também. Revise cada alteração antes de aceitar."
const RUNMSG = "Corrija o bug de renovação do token e rode os testes."
const STEPS5 = ["Ler auth/session.py e auth/token.py", "Editar a renovação do token", "Atualizar tests/test_login.py", "Rodar o pytest (14 testes)"]
const FINAL = "Pronto: 84 linhas adicionadas em 3 arquivos. 14 testes passaram."
const CMD = "$ python -m pytest"
const ERR = "auth/session.py:34: NameError: o nome 'refresh' não foi definido"
const OK = "14 testes passaram em 0,42 s"

// grey blocks first, then the real parts arrive (up*) and the text types
const up0 = E(0, 0, 600)
const s0 = T(0, 0, BASE.join("\n"), 900)
const up1 = E(1, 1, 900)
const s1 = T(1, 1, BASE.join("\n"), 1200)
const up2 = E(1, 2, 250)
const a4 = T(1, 2, "    session.re", 1000)
const pop4 = E(1, 2, a4.end + 150)
const sel4 = [pop4.ms + 450, pop4.ms + 650, pop4.ms + 850]
const acc4 = E(1, 2, pop4.ms + 1100)
const b4 = T(1, 2, " = int(time.time())", acc4.ms + 250)
const up3 = E(1, 3, 250)
const cmd1 = T(1, 3, CMD, 700)
const err1 = E(1, 3, cmd1.end + 350)
const s2 = T(2, 0, "left <", 300)
const think2 = E(2, 0, s2.end + 250)
const ghost2 = E(2, 1, 500)
const acc2 = E(2, 2, 250)
const out2 = E(2, 2, 1250) // zoom back out after the Tab
const m1 = T(3, 0, MSG1, 900, CHAT_CPS) // the chat pane slides in first
const send3 = E(3, 0, m1.end + 450)
const r1 = T(3, 1, R1, 300, 55)
const edit3 = E(3, 2, 250)
const cmd3 = T(3, 2, CMD, 800)
const ok3 = E(3, 2, cmd3.end + 300)
const m2 = T(4, 0, MSG2, 350, CHAT_CPS)
const send4 = E(4, 0, m2.end + 450)
const r2 = T(4, 0, R2, send4.ms + 300, 55)
// the agent edits two more files while its reply streams
const tokS = T(4, 0, TOKEN_PY, send4.ms + 500, 110)
const testS = T(4, 0, TEST_PY, tokS.end + 300, 110)
const d1 = T(4, 1, D1, 450, 110)
const d2 = T(4, 1, D2, d1.end + 250, 110)
const d3 = T(4, 1, D3, d2.end + 250, 110)
const run0 = T(5, 0, RUNMSG, 700, CHAT_CPS)
const st0 = run0.end + 400
const st5 = STEPS5.map((s, i) => T(5, 0, s, st0 + i * 1150, 55))
const fin5 = T(5, 0, FINAL, st0 + STEPS5.length * 1150, 60)

const NAMES = ["Relatórios", "Login", "Refatoração", "PR #512", "Relatórios"]
const QS: [number, string][] = [
  [2, "Qual biblioteca?"], [7, "Posso instalar?"], [11, "Qual branch?"], [0, "Apagar o cache?"],
  [9, "Reabrir D2?"], [13, "Rodar migração?"], [5, "Qual versão?"], [8, "Qual padrão?"],
]
const ERRS: [number, string][] = [
  [4, "Testes falharam · 3 de 14"], [1, "Build quebrado: ModuleNotFoundError"], [14, "Timeout na API"],
  [3, "Conflito de merge em auth/session.py"], [6, "Sem memória (exit 137)"], [12, "Lint: 12 erros"],
]
const QSC = QS.map(([tile, s], i) => ({ tile, ...T(6, 0, s, 600 + i * 200, 60) }))
const ERC = ERRS.map(([tile, s], i) => ({ tile, ...T(6, 0, s, 600 + QS.length * 200 + 300 + i * 220, 60) }))

// facts (step 7): one per press; counters run linearly, visuals pop in
for (let c = 0; c < 4; c++) mark(7, c, 2000)
const prog = (k: number, n: number, t: number, dur: number, delay = 150) => {
  const m = N(7, k)
  return n > m ? 1 : n < m ? 0 : Math.min(1, Math.max(0, (t - delay) / dur))
}

/* ---------- code view ---------- */
type Ln = { t: string; ghost?: string; flash?: boolean; caret?: boolean; think?: boolean; hint?: boolean }
type View = { L: Ln[]; first: number; file: "session" | "token" | "test"; popup: number | null; squig: boolean }

const tokOn = (n: number, t: number) => at({ n: N(4, 0), ms: tokS.start }, n, t)
const testOn = (n: number, t: number) => at({ n: N(4, 0), ms: testS.start }, n, t)

const typed = (s: Sc, n: number, t: number): Ln[] => {
  const L: Ln[] = txt(s, n, t).split("\n").map((x) => ({ t: x }))
  L[L.length - 1].caret = true
  return L
}

function view(n: number, t: number): View {
  const v: View = { L: [], first: FIRST, file: "session", popup: null, squig: false }
  if (tokOn(n, t)) {
    const s = testOn(n, t) ? testS : tokS
    v.file = s === testS ? "test" : "token"
    v.first = 1
    v.L = typed(s, n, t)
    if (done(s, n, t)) v.L[v.L.length - 1].caret = false
    return v
  }
  if (n <= N(0, 1)) {
    v.L = typed(s0, N(0, 0), n === N(0, 0) ? t : Infinity)
    return v
  }
  if (n === N(1, 0)) {
    v.L = BASE.map((x) => ({ t: x }))
    return v
  }
  if (n === N(1, 1)) {
    v.L = typed(s1, n, t)
    return v
  }
  const L: Ln[] = BASE.map((x) => ({ t: x }))
  // new line 4 (refreshed_at), typed with the autocomplete popup
  let l4: Ln
  if (n === N(1, 2)) {
    if (t < acc4.ms) {
      l4 = { t: shown(a4, t), caret: true }
      if (t >= pop4.ms) v.popup = sel4.filter((x) => t >= x).length
    } else l4 = { t: "    session.refreshed_at" + shown(b4, t), caret: !done(b4, n, t) }
  } else l4 = { t: NEWL }
  L.splice(4, 0, l4)
  // line 2: the AI suggestion
  if (n === N(2, 0)) L[2] = { t: "    if " + shown(s2, t), caret: t < think2.ms, think: t >= think2.ms }
  else if (n === N(2, 1) || (n === N(2, 2) && t < acc2.ms))
    L[2] = { t: "    if left <", ghost: at(ghost2, n, t) || n === N(2, 2) ? " 60:" : undefined, caret: true, hint: at(ghost2, n, t) || n === N(2, 2) }
  else if (n >= N(2, 2)) L[2] = { t: "    if left < 60:" }
  // line 3: the chat edit
  if (n === N(3, 2)) L[3] = t < edit3.ms ? L[3] : { t: NEW3, flash: isFinite(t) }
  else if (n > N(3, 2)) L[3] = { t: NEW3 }
  if (n === N(2, 1) && t < ghost2.ms) L[2].caret = true
  v.L = L
  v.squig = at(err1, n, t) && !at(edit3, n, t)
  return v
}

const ZOOM = { s: 2, cx: 404, cy: 115 }
const camera = (on: boolean) => {
  if (!on) return undefined
  const tx = Math.min(0, Math.max(W - ZOOM.s * W, W / 2 - ZOOM.s * ZOOM.cx))
  const ty = Math.min(0, Math.max(H - ZOOM.s * H, H / 2 - ZOOM.s * ZOOM.cy))
  return `translate(${tx}px, ${ty}px) scale(${ZOOM.s})`
}

function Code({ v, hl, cur, bp, off }: { v: View; hl: boolean; cur: boolean; bp: boolean; off: boolean }) {
  return (
    <div className="code rv" data-hl={hl} data-off={off}>
      {v.L.map((l, i) => (
        <div className={`ln${l.flash ? " flash" : ""}`} data-cur={cur && v.file === "session" && i === 3} key={i + (l.flash ? "n" : "")}>
          <span className="no">
            {bp && v.file === "session" && i === 3 && <b className="bp x rv" data-off={!cur} aria-hidden />}
            {i + v.first}
          </span>
          <span className="tx">
            <span dangerouslySetInnerHTML={{ __html: hlPy(l.t) || " " }} />
            {l.caret && <span className="blink" aria-hidden />}
            {l.think && <span className="think" aria-label="A IA está pensando" />}
            {l.ghost && <span className="ghost fx">{l.ghost}</span>}
            {l.hint && <kbd className="tabkey fx">Tab</kbd>}
          </span>
        </div>
      ))}
      {v.squig && <span className="squiggle" style={{ insetInlineStart: "calc(48px + 15ch)", insetBlockStart: 16 + 26 * 3 + 20 }} />}
      {v.popup !== null && (
        <div className="pop fx" style={{ insetBlockStart: 16 + 26 * 5, insetInlineStart: 48 + 12 * 9.03 }}>
          {[["token", "str"], ["user", "str"], ["expires_at", "int"], ["refreshed_at", "int"]].map(([x, ty], i) => (
            <div key={x} data-on={i === v.popup}>
              <span>{x}</span>
              <em>{ty}</em>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

const TREE = [["src", 0], ["auth", 1], ["session.py", 2], ["token.py", 2], ["tests", 1], ["test_login.py", 2], ["pyproject.toml", 0]] as const

function DiffBlock({ s, n, t }: { s: Sc; n: number; t: number }) {
  return (
    <pre>
      {txt(s, n, t).split("\n").map((x, i) => (
        <div key={i} className={x[0] === "-" ? "del" : "add"}>{x}</div>
      ))}
    </pre>
  )
}

function Diffs({ n, t }: { n: number; t: number }) {
  const rows: [string, string, Sc][] = [["auth/session.py", "+42 −18", d1], ["auth/token.py", "+12 −3", d2], ["tests/test_login.py", "+30 −0", d3]]
  return (
    <div className="diffs" data-on>
      <h3>Revisão · 3 arquivos alterados</h3>
      {rows.map(([f, st, s]) =>
        n > s.n || t >= s.start - 200 ? (
          <div className="drow-wrap fx" key={f}>
            <div className="drow">
              <span>{f}</span>
              <span className="num">{st}</span>
            </div>
            <DiffBlock s={s} n={n} t={t} />
          </div>
        ) : null
      )}
      {at({ n: N(4, 1), ms: d3.end }, n, t) && <p className="fx">Uma alteração por vez. Nada entra sem você ler.</p>}
    </div>
  )
}

function Chat({ n, t }: { n: number; t: number }) {
  const sent1 = at(send3, n, t)
  const sent2 = at(send4, n, t)
  const composing = (n === N(3, 0) && !sent1) || (n === N(4, 0) && !sent2)
  const comp = n === N(3, 0) ? txt(m1, n, t) : n === N(4, 0) ? txt(m2, n, t) : ""
  const reply = (s: Sc) => {
    const x = txt(s, n, t)
    return x ? <div className="a fx">{x}{!done(s, n, t) && <span className="caret" aria-hidden />}</div> : null
  }
  return (
    <div className="chin">
      <div className="chatcol">
        {sent1 && <div className="u fx">{MSG1}</div>}
        {reply(r1)}
        {sent2 && <div className="u fx">{MSG2}</div>}
        {reply(r2)}
      </div>
      <div className="compose">
        {comp || !composing ? comp : null}
        {!comp && !composing && <span className="ph">Peça algo ao agente…</span>}
        {composing && <span className="caret" aria-hidden />}
      </div>
    </div>
  )
}

function AgentRun({ n, t }: { n: number; t: number }) {
  const k1 = N(5, 0)
  const started = (i: number) => n > k1 || (n === k1 && t >= st5[i].start)
  const finStarted = n > k1 || (n === k1 && t >= fin5.start)
  return (
    <div className="run">
      {n >= N(5, 0) && txt(run0, n, t) && (
        <div className="u fx">{txt(run0, n, t)}{!done(run0, n, t) && <span className="caret" aria-hidden />}</div>
      )}
      <ul>
        {STEPS5.map((s, i) => (
          <li key={s} data-on={started(i)} className="rv" data-off={!started(i)}>
            <Glyph s={(i + 1 < STEPS5.length ? started(i + 1) : finStarted) ? "done" : "working"} />
            {txt(st5[i], n, t)}
            {started(i) && !done(st5[i], n, t) && <span className="caret" aria-hidden />}
          </li>
        ))}
      </ul>
      {finStarted && <div className="a done fx">{txt(fin5, n, t)}{!done(fin5, n, t) && <span className="caret" aria-hidden />}</div>}
      <div className="tag">Supervisão: pouca</div>
    </div>
  )
}

function Grid({ n, t, dim }: { n: number; t: number; dim: boolean }) {
  const go = (s: Sc & { tile: number }) => n > s.n || (n === s.n && t >= s.start)
  const qs = QSC.filter(go)
  const es = ERC.filter(go)
  const q = new Map(QSC.map((s) => [s.tile, s]))
  const e = new Map(ERC.map((s) => [s.tile, s]))
  return (
    <div className="grid15" data-dim={dim}>
      <div className="counts">
        <div className="count rv" data-off={!go(QSC[0])} data-n={qs.length}>
          <Glyph s="waiting" size={16} />
          <b>{qs.length}</b> esperando você
        </div>
        <div className="count err rv" data-off={!go(ERC[0])}>
          <Glyph s="error" size={16} />
          <b>{es.length}</b> com erro
        </div>
      </div>
      {Array.from({ length: 15 }, (_, i) => {
        const a = q.get(i)
        const b = e.get(i)
        const asked = a && go(a)
        const bad = b && go(b)
        return (
          <div className="tile" style={{ ["--i" as string]: i }} key={i} data-wait={!!asked} data-err={!!bad}>
            <div className="th">
              <Glyph s={bad ? "error" : asked ? "waiting" : i % 4 === 3 ? "stopped" : "working"} size={9} />
              Agente {i + 1}
              <span>{NAMES[i % 5]}</span>
            </div>
            <i style={{ inlineSize: `${70 - ((i * 13) % 30)}%` }} />
            <i style={{ inlineSize: `${50 + ((i * 7) % 35)}%` }} />
            <i style={{ inlineSize: `${35 + ((i * 11) % 40)}%` }} />
            {asked && <div className="q fx">{txt(a, n, t)}{!done(a, n, t) && <span className="caret" aria-hidden />}</div>}
            {bad && <div className="q err fx">{txt(b, n, t)}{!done(b, n, t) && <span className="caret" aria-hidden />}</div>}
          </div>
        )
      })}
    </div>
  )
}

/* ---------- step 7: four facts, one per press, each with its own visual ---------- */
const TICKS = Array.from({ length: 21 }, (_, i) => ((i * 1.43 + ((i * 7) % 5) * 0.11) / 30) * 100)
const CARDS = ["D1", "D2", "D3", "D4"]

function Facts({ n, t }: { n: number; t: number }) {
  const fresh = useContext(FreshCtx)
  const u0 = prog(0, n, t, 1100)
  const u1 = prog(1, n, t, 1200)
  const off = (i: number) => n < N(7, i) // fact i arrives on press i; earlier ones stay put
  return (
    <div className="facts" data-still={!fresh}>
      <div className="cell rv" data-off={off(0)}>
        <div className="fh"><MessageCircle size={30} strokeWidth={1.6} /><b>~{Math.round(40 * u0)}</b></div>
        <span>perguntas de status: “como está indo?”, “eles estão rodando mesmo?”</span>
        <div className="bubbles">
          {Array.from({ length: Math.floor(40 * u0) }, (_, i) => <MessageCircle key={i} size={17} strokeWidth={1.5} className="fx" />)}
        </div>
      </div>
      <div className="cell rv" data-off={off(1)}>
        <div className="fh"><Bell size={30} strokeWidth={1.6} /><b>{Math.round(79 * u1)}%</b></div>
        <span>das perguntas dos agentes chegam uma a uma. Numa conversa, 21 interrupções em 30 minutos.</span>
        <div className="vis">
          <div className="waffle" role="img" aria-label="79 de 100 perguntas chegam uma a uma">
            {Array.from({ length: 100 }, (_, i) => <i key={i} data-on={i < Math.round(79 * u1)} />)}
          </div>
          <div className="tl">
            <div className="line">
              <i className="axis" />
              {TICKS.slice(0, Math.floor(21 * u1)).map((x, i) => <i key={i} className="tick fx" style={{ insetInlineStart: `${x}%` }} />)}
            </div>
            <small>21 interrupções em 30 min</small>
          </div>
        </div>
      </div>
      <div className="cell rv" data-off={off(2)}>
        <div className="fh"><ClipboardList size={30} strokeWidth={1.6} /><b>48%</b></div>
        <span>das mensagens de Pedro vão para o planejamento, em 24% das conversas.</span>
        <div className="vis col">
          <div className="split"><i className="plan"><em>planejamento</em></i><i className="build"><em>construção e revisão</em></i></div>
          <div className="mini"><div className="track"><i /></div><small>em 24% das conversas</small></div>
        </div>
      </div>
      <div className="cell rv" data-off={off(3)}>
        <div className="fh"><RotateCcw size={30} strokeWidth={1.6} /><b>40+</b></div>
        <span>decisões em cartões, muitas respondidas segundos depois. Decisões antigas voltam sem aviso.</span>
        <div className="vis">
          <div className="deck-cards">
            {CARDS.map((c, i) => (
              <div className="dcard" key={c} style={{ ["--i" as string]: i }}><Glyph s="done" size={9} />{c}</div>
            ))}
            <div className="dcard back"><RotateCcw size={13} />D2<em>reaberta</em></div>
          </div>
        </div>
      </div>
    </div>
  )
}
const D = (ms: number) => ({ ["--d" as string]: `${ms}ms` })

const MENUS = ["Arquivo", "Editar", "Exibir", "Navegar", "Código", "Refatorar", "Executar", "Ferramentas", "Git", "Janela", "Ajuda"]
type Tb = LucideIcon | [LucideIcon, string] | string
const TOOLBAR: Tb[][] = [
  [FilePlus, FolderOpen, Save],
  [Undo2, Redo2],
  [Scissors, Copy, ClipboardPaste],
  ["Depurar", "Qualquer CPU"],
  [[Play, "ok"], [Bug, "acc"], Pause, StepForward, ArrowDownToLine, ArrowUpFromLine, [Square, "bad"], RotateCcw],
  [Hammer, Wrench],
  [GitBranch, GitCommitHorizontal],
  [Search, Replace, AlignLeft, Columns2, ListTree],
  [Settings, Bell],
]
const ACTIVITY = [Files, Search, GitBranch, Bug, Blocks, FlaskConical]

function Menubar({ off }: { off: boolean }) {
  return (
    <div className="menubar x rv" data-off={off} style={{ ...D(0), ["--ty" as string]: "-6px" }}>
      {MENUS.map((m) => (
        <span key={m}>{m}</span>
      ))}
    </div>
  )
}

function Toolbar({ off }: { off: boolean }) {
  return (
    <div className="toolbar x rv" data-off={off} style={{ ...D(30), ["--ty" as string]: "-6px" }}>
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

function Activity({ off }: { off: boolean }) {
  return (
    <div className="actbar x rv" data-off={off} style={{ ...D(60), ["--tx" as string]: "-10px" }}>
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

function Minimap({ off }: { off: boolean }) {
  return (
    <div className="minimap x x-keep rv" data-off={off} style={{ ...D(120), ["--tx" as string]: "8px" }} aria-hidden>
      <div className="mview" />
      {MAP.map(([ind, w, c], i) => (
        <i key={i} className={c} style={{ marginInlineStart: ind * 4, inlineSize: w * 1.6 }} />
      ))}
    </div>
  )
}

function Debugger({ off }: { off: boolean }) {
  const row = (k: string, v: string, d = 0) => (
    <div className="vrow" style={{ paddingInlineStart: 12 + d * 14 }}>
      <span>{k}</span>
      <em>{v}</em>
    </div>
  )
  return (
    <div className="dbgin x rv" data-off={off} style={{ ...D(80), ["--tx" as string]: "14px" }}>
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
      {row("token", "'a91f…'", 1)}
      {row("expires_at", "1733…", 1)}
      {row("left", "-4210", 1)}
      <h4>Inspeção</h4>
      {row("left < 60", "True")}
      <h4>Pilha de chamadas</h4>
      {[["schedule_refresh", "session.py:34"], ["refresh_token", "token.py:12"], ["on_login", "session.py:58"]].map(([f, w], i) => (
        <div className="vrow" key={f} data-on={i === 0} style={{ paddingInlineStart: 12 }}>
          <span>{f}</span>
          <em>{w}</em>
        </div>
      ))}
      <h4>Pontos de parada</h4>
      <div className="vrow" style={{ paddingInlineStart: 12 }}>
        <Check size={12} className="ok" />
        <b className="bp" />
        <span>session.py:34</span>
      </div>
    </div>
  )
}

function Statusbar({ off, errs }: { off: boolean; errs: number }) {
  return (
    <div className="status x x-keep rv" data-off={off} style={{ ...D(100), ["--ty" as string]: "6px" }}>
      <span><GitBranch size={12} /> main</span>
      <span className="cnt"><CircleX size={12} /> {errs}</span>
      <span className="cnt"><TriangleAlert size={12} /> 0</span>
      <span className="gap" />
      <span>Lin 34, Col 12</span>
      <span>Espaços: 4</span>
      <span>UTF-8</span>
      <span>LF</span>
      <span>Python</span>
    </div>
  )
}

/** Grey placeholder blocks that crossfade into the real part when it arrives: z the editor of era 0, a/b/c the IDE parts still to come. */
function Skel({ z, a, b: bb, c }: { z: boolean; a: boolean; b: boolean; c: boolean }) {
  const b = (key: string, x: number, y: number, w: number, h: number, on: boolean, cls = "") => (
    <i key={key} className={`sk ${cls}`} data-on={on} style={{ insetInlineStart: x, insetBlockStart: y, inlineSize: w, blockSize: h }} />
  )
  const q = (a: number, c: number) => Array.from({ length: c }, (_, i) => a + i)
  return (
    <>
      {b("t", 12, 9, 110, 16, z)}
      {q(0, 7).map((i) => b("l" + i, 64, 50 + 26 * i + 8, 220 + ((i * 97) % 380), 10, z))}
      {q(0, 8).map((i) => b("m" + i, 14 + i * 76, 9, 46 + (i % 3) * 8, 8, a))}
      {q(0, 9).map((i) => b("tb" + i, 14 + i * 34 + (i > 4 ? 40 : 0), 38, 24, 14, a))}
      {q(0, 6).map((i) => b("a" + i, 12, 76 + i * 44, 20, 20, a))}
      {q(0, 8).map((i) => b("tr" + i, 60 + (i % 3) * 14, 84 + i * 24, 70 + ((i * 37) % 90), 10, a))}
      {b("tab", 274, 70, 110, 18, a)}
      {q(0, 6).map((i) => b("cl" + i, 324, 144 + i * 26, 160 + ((i * 97) % 380), 10, a))}
      {q(0, 10).map((i) => b("mm" + i, 1034, 150 + i * 8, 20 + ((i * 17) % 32), 3, bb))}
      {q(0, 7).map((i) => b("d" + i, 1116, 80 + i * 30, 90 + ((i * 41) % 110), 10, bb))}
      {b("ts", 280, 466, 220, 12, c)}
      {q(0, 3).map((i) => b("tl" + i, 280, 500 + i * 22, 180 + i * 60, 9, c))}
      {b("sb", 0, H - 22, W, 22, c, "bg")}
      {q(0, 4).map((i) => b("s" + i, 14 + i * 90, H - 15, 60, 8, c))}
    </>
  )
}

export function Evolution({ p, k }: { p: number; k: number }) {
  const n = N(p, k)
  const t = useClock(n, ENDS[n] ?? 0)
  const fresh = useContext(FreshCtx)
  const full = p === 1
  const ide = full ? "full" : p >= 2 && p <= 4 ? "lite" : "off"
  const gate = (e: Ev) => full && !at(e, n, t) // parts of the IDE that arrive during its press
  const act = full ? 44 : 0
  const dbg = full ? 360 : 0
  const tree = p >= 1 && p <= 4 ? 220 : 0
  const chat = p === 3 || p === 4 ? 400 : p === 5 ? W : 0
  const edW = p >= 5 ? 0 : W - act - tree - chat - dbg
  const term = p >= 1 && p <= 4 ? (full ? 176 : 150) : 0
  const v = view(n, t)
  const edOff = (p === 0 && !at(up0, n, t)) || gate(up1)
  const fileName = { session: "session.py", token: "token.py", test: "test_login.py" }[v.file]
  const broken = n >= N(1, 3) && n < N(3, 2)
  const fixedNow = n === N(3, 2)
  const termErr = n >= N(1, 3) && !(n >= N(3, 2))
  const termOk = n >= N(3, 2)
  const zoom = p === 2 && (k === 1 || (k === 2 && !at(out2, n, t)))
  return (
    <div
      className="evo"
      data-ide={ide}
      data-still={!fresh}
      style={{ inlineSize: W, blockSize: H, transform: camera(zoom) }}
    >
      <Menubar off={gate(up1)} />
      <Toolbar off={gate(up1)} />
      <Activity off={gate(up1)} />
      <div className="pane tree" style={{ insetInlineStart: act, inlineSize: tree }}>
        <div className="tin rv" data-off={gate(up1)}>
          <div className="thead x" style={D(40)}>
            <span>Explorador</span>
            <ListTree size={13} />
            <RotateCcw size={13} />
          </div>
          {TREE.map(([f, d]) => {
            const dir = !f.includes(".")
            const Ico = dir ? (f === "tests" ? Folder : FolderOpen) : f.endsWith("toml") ? FileJson : FileCode
            return (
              <div className="trow" key={f} style={{ paddingInlineStart: 10 + d * 14 }} data-on={f === fileName}>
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
          <div className="tabs rv" data-off={edOff}>
            <span data-on={v.file === "session"}>session.py</span>
            {p === 4 && tokOn(n, t) && <span data-on={v.file === "token"}>token.py</span>}
            {p === 4 && testOn(n, t) && <span data-on={v.file === "test"}>test_login.py</span>}
          </div>
          <div className="crumb rv" aria-hidden data-off={edOff}>
            <span className="x" style={D(110)}>
              src <ChevronRight size={11} /> auth <ChevronRight size={11} /> {fileName} {v.file === "session" && <><ChevronRight size={11} /> renew</>}
            </span>
          </div>
          <div className="codewrap">
            <Code v={v} hl={!(p === 0 && k < 1)} cur={full && at(up2, n, t)} bp={full} off={edOff} />
            <Minimap off={gate(up2)} />
            {p === 4 && k >= 1 && <Diffs n={n} t={t} />}
          </div>
          <div className="term" style={{ blockSize: term }}>
            <div className="tstrip rv" aria-hidden data-off={gate(up3)}>
              <span className="x" style={D(140)} data-on>Terminal</span>
              <span className="x" style={D(150)}>Problemas {broken && <b>1</b>}</span>
              <span className="x" style={D(160)}>Saída</span>
              <span className="x" style={D(170)}>Console de depuração</span>
            </div>
            <div className="tin rv" data-off={gate(up3)}>
              {termErr && (
                <>
                  <div>{n === N(1, 3) ? txt(cmd1, n, t) : CMD}</div>
                  {at(err1, n, t) && <div className="err fx">{ERR}</div>}
                </>
              )}
              {termOk && (
                <>
                  <div>{fixedNow ? txt(cmd3, n, t) : CMD}</div>
                  {at(ok3, n, t) && <div className="ok-line fx">{OK}</div>}
                </>
              )}
            </div>
          </div>
        </div>
      </div>
      <div className="pane chat" style={{ insetInlineStart: W - chat, inlineSize: chat, opacity: p >= 6 ? 0 : 1 }}>
        {p >= 5 ? <div className="chin"><AgentRun n={n} t={t} /></div> : p >= 3 && <Chat n={n} t={t} />}
      </div>
      <div className="pane dbg" style={{ insetInlineStart: W - dbg, inlineSize: dbg }}>
        <Debugger off={gate(up2)} />
      </div>
      <Statusbar off={gate(err1)} errs={broken ? 1 : 0} />
      <Skel z={p === 0 && !at(up0, n, t)} a={full && !at(up1, n, t)} b={full && !at(up2, n, t)} c={full && !at(up3, n, t)} />
      {p >= 6 && <Grid n={n} t={t} dim={p === 7} />}
      {p === 7 && <Facts n={n} t={t} />}
    </div>
  )
}
