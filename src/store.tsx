import { createContext, useContext, useEffect, useReducer, type Dispatch, type ReactNode } from "react"
import type { Msg } from "./thread"
import { COMMENTS, PLAN_QUESTIONS, PR, REOPEN_DONE_TIME, REQUESTS, SCENES, SEED_RECORDS, type DecisionRecord, type PrStage, type Scene, type SceneId, type Task, type TimelineEvent } from "./data"

export type Plan = {
  /** Chosen but not yet confirmed option per question. */
  picks: Record<string, string>
  answers: Record<string, string>
  /** The reviewer contested D2: "open" until Pedro answers again. */
  reopen: "none" | "open" | "done"
  version: number
  /** Plan sections that changed since Pedro last read them. */
  fresh: string[]
  confirm: boolean
}
const DECIDE = ["D1", "D2", "D3", "D4"]
const initPlan = (): Plan => ({ picks: {}, answers: {}, reopen: "none", version: 1, fresh: [], confirm: false })
/** Sections each answer touches. */
const TOUCHES: Record<string, string[]> = {
  D1: ["resultado", "escopo", "fora", "decisoes", "partes"], D2: ["resultado", "escopo", "fora", "decisoes", "riscos"],
  D3: ["decisoes"], D4: ["decisoes", "partes"],
}
export const pendingQ = (p: Plan) => DECIDE.filter((id) => !p.answers[id] || (id === "D2" && p.reopen === "open"))

/** Colleague review of the PR. `live` marks a PR opened in this session, which is the one that gets Marina's simulated replies. */
export type Pr = { rv: PrStage; live: boolean; done: string[]; busy: string[]; auto: boolean }
const ALL = COMMENTS.map((c) => c.id)
const initPr = (rv: PrStage = "none"): Pr => ({ rv, live: false, done: rv === "approved" ? ALL : [], busy: [], auto: false })

export type TaskTab = "conversa" | "orquestracao" | "revisao" | "plano"

const SCENE_FOCUS: Record<string, { view?: State["view"]; task?: string; tab?: TaskTab }> = {
  s0920: { view: "planejamento" },
  s1000: { task: "bug", tab: "conversa" },
  s1055: { view: "painel" },
  s1057: { view: "registro" },
  s1600: { task: "rel", tab: "revisao" },
  s1620: { task: "rel", tab: "revisao" },
  s1645: { task: "rel", tab: "revisao" },
  s1710: { view: "painel" },
}
type State = {
  plan: Plan
  scene: SceneId
  task: string | null
  theme: "dark" | "light"
  sidebar: boolean
  inspector: boolean
  /** Inspector shows everything happening (true) instead of the open task. Remembered for the session. */
  liveAll: boolean
  /** Tab picked in the open task view; null = the default for the task. */
  pick: TaskTab | null
  /** Node the Orquestração tab centers on, when opened from an agent chip. */
  orqFocus: string | null
  pillHidden: boolean
  focusOn: boolean
  view: "painel" | "inbox" | "registro" | "planejamento"
  sel: string | null
  /** Answers in the order given: request id and option key. */
  answers: [string, string][]
  /** Resume card: null = closed; "auto" when the system detected the return, "key" when opened by keyboard. */
  resume: null | "auto" | "click" | "key"
  /** Set when the task was opened from the resume card, to show the reopened file. */
  fileOpen: boolean
  /** Review adjustment: none, Agente 2 working on it, or applied. */
  fix: "none" | "working" | "done"
  /** Finishing steps done after approval, 0 to 3 (merge, deploy, conclude); 3 means delivered. */
  steps: number
  pr: Pr
  /** Messages Pedro sent from the composer, and the replies, per task. They survive leaving the task. */
  sent: Record<string, Msg[]>
}
type Action =
  | { type: "scene"; id: SceneId }
  | { type: "task"; id: string | null; file?: boolean }
  | { type: "resume"; how: State["resume"] }
  | { type: "theme" }
  | { type: "sidebar"; open?: boolean }
  | { type: "inspector"; open?: boolean }
  | { type: "pill" }
  | { type: "liveAll"; on: boolean }
  | { type: "pick"; tab: TaskTab | null; focus?: string }
  | { type: "focus"; on: boolean }
  | { type: "view"; view: State["view"] }
  | { type: "select"; id: string }
  | { type: "answer"; id: string; opt: string }
  | { type: "fix"; v: "working" | "done" }
  | { type: "step" }
  | { type: "say"; task: string; msg: Msg }
  | { type: "pr"; a: "open" | "comments" | "send" | "settle" | "approve" | "auto" }
  | { type: "plan"; a: "pick"; id: string; key: string }
  | { type: "plan"; a: "answer"; id: string }
  | { type: "plan"; a: "read"; section?: string }
  | { type: "plan"; a: "confirm"; on: boolean }

const narrow = () => typeof window !== "undefined" && window.matchMedia("(max-width: 1099px)").matches

/** Phone and small-tablet shell: drawer sidebar, bottom sheet inspector, bottom tab bar. Same query as `useMobile`. */
const phone = () => typeof window !== "undefined" && window.matchMedia("(max-width: 831.98px)").matches

const init: State = {
  scene: "s1055", task: null, theme: "dark", sidebar: !phone(),
  inspector: !narrow(), liveAll: false, pick: null, orqFocus: null, pillHidden: false, focusOn: true,
  view: "painel", sel: null, answers: [],
  resume: null, fileOpen: false, fix: "none", steps: 0, pr: initPr(), plan: initPlan(), sent: {},
}

/** Starting state, optionally set by the query string: ?scene=<id>&demo=1&view=<painel|caixa|registro|planejamento>&task=<id>&tab=<conversa|orquestracao|revisao|plano>. */
function fromUrl(): State {
  const q = new URLSearchParams(window.location.search)
  const given = SCENES.find((x) => x.id === q.get("scene"))?.id
  const scene = given ?? init.scene
  const demo = q.get("demo") === "1"
  const base: State = { ...init, answers: seeded(scene) }
  let st = given ? reduce(base, { type: "scene", id: given }) : base
  if (demo) st = { ...st, resume: null, pillHidden: true }
  const view = ({ painel: "painel", caixa: "inbox", registro: "registro", planejamento: "planejamento" } as const)[q.get("view") as "painel"]
  if (view) st = reduce(st, { type: "view", view })
  const task = q.get("task")
  if (task && SCENES.find((x) => x.id === scene)!.tasks.some((x) => x.id === task)) {
    st = reduce(st, { type: "task", id: task })
    const tab = q.get("tab")
    if (tab === "conversa" || tab === "orquestracao" || tab === "revisao" || tab === "plano") st = reduce(st, { type: "pick", tab })
  }
  return st
}

const seeded = (id: SceneId): [string, string][] => Object.entries(SCENES.find((x) => x.id === id)!.answered)
/** Marina's question joins the requests once she has commented. */
const pendingIds = (id: SceneId, answers: State["answers"], rv: PrStage) =>
  [...SCENES.find((x) => x.id === id)!.requests, ...(rv === "none" || rv === "waiting" ? [] : ["csv"])].filter((r) => !answers.some(([a]) => a === r))

function reduce(s: State, a: Action): State {
  switch (a.type) {
    case "scene": {
      const sc = SCENES.find((x) => x.id === a.id)!
      const next: State = { ...s, scene: a.id, task: null, view: a.id === "s0920" ? "planejamento" : "painel", plan: a.id === "s0920" ? initPlan() : s.plan, sel: null, answers: seeded(a.id), resume: a.id === "s1055" ? "auto" : null, fileOpen: false, fix: sc.fix ?? "none", steps: sc.steps ?? 0, pr: initPr(sc.pr), focusOn: sc.focus !== null, sent: {} }
      // Each scene opens on the page its moment is about.
      const f = SCENE_FOCUS[a.id]
      if (!f?.task) return f?.view ? { ...next, view: f.view } : next
      const opened = reduce(next, { type: "task", id: f.task })
      return f.tab ? reduce(opened, { type: "pick", tab: f.tab }) : opened
    }
    case "task":
      return { ...s, task: a.id, pick: null, orqFocus: null, view: "painel", resume: null, fileOpen: !!a.file }
    case "resume": return { ...s, resume: a.how }
    case "view": return { ...s, view: a.view, task: null, resume: null }
    case "select": return { ...s, sel: a.id }
    case "answer": {
      const before = pendingIds(s.scene, s.answers, s.pr.rv)
      const answers: State["answers"] = [...s.answers, [a.id, a.opt]]
      const left = before.filter((r) => r !== a.id)
      // Selection moves to the request that followed the answered one, or wraps to the first.
      const next = left[before.indexOf(a.id)] ?? left[0] ?? null
      // Once the agents' round is on, the answer sends Agente 4 to the comment too.
      const sent = s.pr.done.length + s.pr.busy.length > 0
      const pr = a.id === "csv" && sent && !s.pr.done.includes("c3") ? { ...s.pr, busy: [...new Set([...s.pr.busy, "c3"])] } : s.pr
      return { ...s, answers, sel: next, pr }
    }
    case "plan": return { ...s, plan: reducePlan(s.plan, a) }
    case "say": return { ...s, sent: { ...s.sent, [a.task]: [...(s.sent[a.task] ?? []), a.msg] } }
    case "fix": return { ...s, fix: a.v }
    case "step": return { ...s, steps: s.steps + 1, task: s.steps + 1 === 3 ? null : s.task }
    case "pr": return { ...s, pr: reducePr(s.pr, a.a, s.answers.some(([id]) => id === "csv")) }
    case "theme": return { ...s, theme: s.theme === "dark" ? "light" : "dark" }
    case "sidebar": return { ...s, sidebar: a.open ?? !s.sidebar }
    case "inspector": return { ...s, inspector: a.open ?? !s.inspector }
    case "liveAll": return { ...s, liveAll: a.on }
    case "pick": return { ...s, pick: a.tab, orqFocus: a.focus ?? null }
    case "pill": return { ...s, pillHidden: !s.pillHidden }
    case "focus": return { ...s, focusOn: a.on }
  }
}

function reducePr(p: Pr, a: Extract<Action, { type: "pr" }>["a"], csvAnswered: boolean): Pr {
  switch (a) {
    case "open": return { ...p, rv: "waiting", live: true }
    case "comments": return { ...p, rv: "commented" }
    case "send": return p.done.length + p.busy.length ? p : { ...p, busy: csvAnswered ? ALL : ["c1", "c2"] }
    case "settle": {
      const done = [...p.done, ...p.busy]
      return { ...p, done, busy: [], rv: done.length === ALL.length ? "rereview" : p.rv }
    }
    case "approve": return { ...p, rv: "approved" }
    case "auto": return { ...p, auto: true }
  }
}

function reducePlan(p: Plan, a: Extract<Action, { type: "plan" }>): Plan {
  const answer = (q: Plan, ids: string[]): Plan => {
    let n = { ...q, answers: { ...q.answers }, picks: { ...q.picks }, fresh: [...q.fresh] }
    for (const id of ids) {
      const reopened = id === "D2" && n.reopen === "open"
      n.answers[id] = n.picks[id] ?? (reopened ? n.answers.D2 : PLAN_QUESTIONS.find((x) => x.id === id)!.options.find((o) => o.rec)!.key)
      delete n.picks[id]
      n.version++
      n.fresh.push(...TOUCHES[id])
      if (reopened) n.reopen = "done"
    }
    if (n.reopen === "none" && DECIDE.every((id) => n.answers[id])) { n.reopen = "open"; n.fresh.push("decisoes", "riscos") }
    n.fresh = [...new Set(n.fresh)]
    return n
  }
  switch (a.a) {
    case "pick": return { ...p, picks: { ...p.picks, [a.id]: a.key } }
    case "answer": return answer(p, [a.id])
    case "read": return { ...p, fresh: a.section ? p.fresh.filter((x) => x !== a.section) : [] }
    case "confirm": return { ...p, confirm: a.on }
  }
}

const DELIVERED = "17:10"

/** Applies the answers on top of the scene's base data: counts, statuses and agent lines all follow from them. */
function finish(t: Task, fix: State["fix"], steps: number): Task {
  if (!t.review) return t
  if (steps === 3) return { ...t, review: false, delivered: DELIVERED, agents: [], note: "entregue", status: "done", statusText: "Entregue", now: `Entregue às ${DELIVERED}` }
  if (fix !== "working") return t
  return {
    ...t, review: false, done: 4, note: "4 de 5", now: "Estado vazio da tabela", status: "working", statusText: "Trabalhando",
    agents: t.agents.map((a) => (a.n === 2 ? { ...a, state: "working" as const, label: "estado vazio da tabela" } : a)),
  }
}

/** Status of the task while its PR is with the colleagues. */
function stage(t: Task, pr: Pr, steps: number, csvAnswered: boolean): Task {
  if (!t.review || pr.rv === "none") return t
  const open = ALL.length - pr.done.length
  const by = (state: Task["status"], statusText: string, note: string, now: string): Task => ({ ...t, status: state, statusText, note, now })
  if (pr.busy.length) {
    const mine = COMMENTS.filter((c) => pr.busy.includes(c.id))
    return {
      ...by("working", "Trabalhando", "ajustes no PR", "Respondendo comentários de Marina"),
      agents: t.agents.map((a) => { const c = mine.find((x) => x.agent === a.n); return c ? { ...a, state: "working" as const, label: c.label } : a }),
    }
  }
  if (pr.rv === "waiting") return by("stopped", "Aguardando colegas", `PR #${PR.n} aberto`, `${PR.reviewer} revisa o PR #${PR.n}`)
  if (pr.rv === "rereview") return by("stopped", "Aguardando colegas", "ajustes enviados", `${PR.reviewer} revisa de novo`)
  if (pr.rv === "commented") return by("waiting", "Espera Pedro", `${open} ${open === 1 ? "comentário" : "comentários"}`, csvAnswered || pr.done.length < 2 ? "Marina pediu 3 alterações" : "Falta sua decisão sobre o teste de CSV")
  return steps ? by("working", "Integrando", "PR aprovado", "Deploy e conclusão em andamento") : by("waiting", "Pronta para merge", "PR aprovado", `PR #${PR.n} aprovado por Marina`)
}

const ev = (t: number, kind: TimelineEvent["kind"], text: string, waiting = 0): TimelineEvent => ({ t, kind, text, task: "rel", snap: { bug: 3, rel: 5, working: 2, waiting } })

function derive(base: Scene, answers: State["answers"], fix: State["fix"], steps: number, pr: Pr): Scene {
  const pending = pendingIds(base.id, answers, pr.rv)
  const csvAnswered = answers.some(([id]) => id === "csv")
  const reqs = REQUESTS.filter((r) => base.requests.includes(r.id))
  const out = {
    ...base,
    decisions: pending.length,
    since: base.since && {
      ...base.since,
      items: base.since.items.map((i) => (i.kind === "decision" && !pending.length ? { ...i, text: "Decisões respondidas por você" } : i)),
    },
    tasks: base.tasks.map((t) => {
      const mine = reqs.filter((r) => r.taskId === t.id)
      if (!mine.length) return t
      const open = mine.filter((r) => pending.includes(r.id)).length
      const agents = t.agents.map((ag) => {
        const r = mine.find((x) => x.agent === ag.n)
        const hit = r && answers.find(([id]) => id === r.id)
        return hit ? { ...ag, state: "working" as const, label: r!.options.find((o) => o.key === hit[1])!.after } : ag
      })
      return open
        ? { ...t, agents, note: open === 1 ? "1 decisão" : `${open} decisões` }
        : { ...t, agents, note: "3 de 5", now: "Gráficos, filtros e testes", status: "working" as const, statusText: "Trabalhando" }
    }).map((t) => stage(finish(t, fix, steps), pr, steps, csvAnswered)),
    timeline: [
      ...base.timeline,
      ...(pr.rv !== "none" ? [ev(16 * 60 + 5, "done", `PR #${PR.n} aberto`)] : []),
      ...(["commented", "rereview", "approved"].includes(pr.rv) ? [ev(16 * 60 + 30, "review", "Marina pediu alterações", 1)] : []),
      ...(pr.rv === "approved" ? [ev(16 * 60 + 58, "done", "PR aprovado por Marina")] : []),
    ],
  }
  if (steps < 3 || !base.tasks.some((t) => t.review)) return out
  // Delivered: the resume point moves on to the next task and the timeline records the merge.
  return {
    ...out,
    since: null,
    resume: { taskId: "bug", away: false, what: "rodando os testes de login", file: "auth/session.ts", line: 42 },
    timeline: [...out.timeline, ev(17 * 60 + 5, "done", "Merge do PR #518 · tela de relatórios entregue")],
  }
}

export function recordsFor(answers: State["answers"], plan?: Plan): DecisionRecord[] {
  const mine = answers.map(([id, key]) => {
    const r = REQUESTS.find((x) => x.id === id)!
    const o = r.options.find((x) => x.key === key)!
    return { decision: o.label, question: r.title, reason: o.reason, who: "Pedro", time: r.time ?? "10:57", taskId: r.taskId }
  })
  const fromPlan: DecisionRecord[] = !plan ? [] : PLAN_QUESTIONS.filter((q) => plan.answers[q.id]).map((q) => {
    const o = q.options.find((x) => x.key === plan.answers[q.id])!
    const again = q.id === "D2" && plan.reopen === "done"
    return { decision: o.label, question: q.title, reason: again ? `${o.reason} · reconfirmada depois do revisor` : o.reason, who: "Pedro", time: again ? REOPEN_DONE_TIME : q.time, taskId: "rel" }
  })
  // The plan's own record replaces the seed with the same question.
  return [...mine.reverse(), ...fromPlan.reverse(), ...SEED_RECORDS.filter((r) => !fromPlan.some((f) => f.question === r.question))]
}

const Ctx = createContext<{ s: State; d: Dispatch<Action>; scene: Scene; pending: typeof REQUESTS } | null>(null)

export const typing = (t: EventTarget | null) => t instanceof HTMLElement && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [s, d] = useReducer(reduce, undefined, fromUrl)
  const scene = derive(SCENES.find((x) => x.id === s.scene)!, s.answers, s.fix, s.steps, s.pr)
  const pending = REQUESTS.filter((r) => pendingIds(s.scene, s.answers, s.pr.rv).includes(r.id))

  // The theme class is set by hand, with no transition, so the toggle is instant.
  useEffect(() => {
    document.documentElement.classList.toggle("dark", s.theme === "dark")
  }, [s.theme])

  // Simulated: Agente 2 finishes the adjustment about 4 s after it was requested.
  useEffect(() => {
    if (s.fix !== "working") return
    const id = window.setTimeout(() => d({ type: "fix", v: "done" }), 4000)
    return () => clearTimeout(id)
  }, [s.fix])

  // Simulated colleague review: Marina comments about 3 s after the PR opens, the agents answer in about 4 s, she approves about 2 s after that.
  const { live, rv } = s.pr, busy = s.pr.busy.join()
  useEffect(() => {
    if (!live || rv !== "waiting") return
    const id = window.setTimeout(() => d({ type: "pr", a: "comments" }), 3000)
    return () => clearTimeout(id)
  }, [live, rv])
  useEffect(() => {
    if (!busy) return
    const id = window.setTimeout(() => d({ type: "pr", a: "settle" }), 4000)
    return () => clearTimeout(id)
  }, [busy])
  useEffect(() => {
    if (rv !== "rereview") return
    const id = window.setTimeout(() => d({ type: "pr", a: "approve" }), 2000)
    return () => clearTimeout(id)
  }, [rv])

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 1099px)")
    const on = () => mq.matches && d({ type: "inspector", open: false })
    mq.addEventListener("change", on)
    const ph = window.matchMedia("(max-width: 831.98px)")
    const onPhone = () => ph.matches && d({ type: "sidebar", open: false })
    ph.addEventListener("change", onPhone)
    return () => { mq.removeEventListener("change", on); ph.removeEventListener("change", onPhone) }
  }, [])

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (typing(e.target)) return
      if (e.ctrlKey && e.key === "Backspace") {
        e.preventDefault()
        d({ type: "resume", how: "key" })
      } else if (e.shiftKey && !e.ctrlKey && !e.metaKey && e.key.toLowerCase() === "s") {
        d({ type: "pill" })
      }
    }
    window.addEventListener("keydown", key)
    return () => window.removeEventListener("keydown", key)
  }, [])

  return <Ctx.Provider value={{ s, d, scene, pending }}>{children}</Ctx.Provider>
}

export function useStore() {
  const v = useContext(Ctx)
  if (!v) throw new Error("StoreProvider ausente")
  return v
}
