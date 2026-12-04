import { createContext, Fragment, useContext, useLayoutEffect, useRef, useState, type ReactNode } from "react"
import { ArrowUp, ChevronRight, X } from "lucide-react"
import { Button } from "~/components/ui/button"
import { HoverCard, HoverCardContent, HoverCardTrigger } from "~/components/ui/hover-card"
import { cn } from "~/lib/utils"
import { hhmm, PLANNER_MODEL, PARTES, PLAN_D5, PLAN_QUESTIONS, partsOf, REOPEN_DONE_TIME, REQUESTS, type Glyph, type Task } from "./data"
import { Answered, PlanCard, RequestCard } from "./Decision"
import { OMark } from "./Orquestracao"
import { fmtSec, hasOrq, orqNodes, WORK, type DNode, type Tool } from "./orq"
import { agentsFor, choice, criteria, effectivePlan, planText } from "./planModel"
import { BeforeAfter, Block, ChartBlock, CodeBlock, Graph, Sequence } from "./artifacts"
import { DiffStat, PendingGlyph, Segments, StatusGlyph } from "./parts"
import { pendingQ, useStore } from "./store"
import { DECISION, THREAD, type Msg, type Part, type StepState, type Who } from "./thread"


/** Chip state derived from the task as the store has it, so it follows the scene and the answers. */
function chipState(t: Task): { glyph: Glyph; word: string } {
  const text = t.statusText
  if (t.status === "waiting") return { glyph: "waiting", word: text === "Revisar agora" ? "para revisar" : text === "Espera Pedro" ? "espera Pedro" : text.toLowerCase() }
  return { glyph: t.status, word: text.toLowerCase() }
}

const RANK = { none: 0, waiting: 1, commented: 2, rereview: 3, approved: 4 } as const

/** TASK-455 is decided once Pedro answers it, or in any scene after 10:57. */
const useDecided = () => {
  const { s, scene } = useStore()
  return s.answers.some(([id]) => id === DECISION.request) || scene.now >= 657
}

const Row = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="flex items-baseline gap-3 py-1.5">
    <dt className="w-24 shrink-0 text-[11px] font-medium text-fg-3">{label}</dt>
    <dd className="m-0 min-w-0 flex-1 text-fg-2">{children}</dd>
  </div>
)

/** Citation chip: code in a small mono tag, title, status; the hover card carries the detail. */
function Cite({ code }: { code: string }) {
  const { d, scene } = useStore()
  const decided = useDecided()
  const task = scene.tasks.find((t) => t.code === code)
  const isDecision = code === DECISION.code
  if (!task && !isDecision) return <span>{code}</span>
  const title = isDecision ? DECISION.title : task!.title
  const st = isDecision ? { glyph: (decided ? "done" : "waiting") as Glyph, word: decided ? "decidida" : "pendente" } : chipState(task!)
  const open = () => (isDecision ? d({ type: "view", view: "registro" }) : d({ type: "task", id: task!.id }))
  return (
    <HoverCard>
      <HoverCardTrigger
        render={<button type="button" />}
        onClick={open}
        className="mx-0.5 inline-flex max-w-full cursor-default items-center gap-1.5 rounded-md px-1 py-px align-baseline text-[13px] font-normal ring-1 ring-line-strong outline-offset-2 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-hover"
      >
        <span className="rounded bg-hover px-1 font-mono text-[11px] text-fg-2">{code}</span>
        <span className="truncate">{title}</span>
        <span className="inline-flex shrink-0 items-center gap-1 text-xs text-fg-2">
          <StatusGlyph state={st.glyph} size={9} label={st.word} />
          {st.word}
        </span>
      </HoverCardTrigger>
      <HoverCardContent>
        <p className="flex items-center gap-2 font-medium">
          <span className="truncate">{title}</span>
          <span className="inline-flex shrink-0 items-center gap-1.5 text-xs font-normal text-fg-2">
            <StatusGlyph state={st.glyph} size={9} label={st.word} />
            {st.word}
          </span>
        </p>
        <dl className="m-0 mt-1.5 divide-y divide-line border-t border-line">
          {isDecision ? (
            decided ? (
              <>
                <Row label="DECISÃO">{DECISION.decision}</Row>
                <Row label="MOTIVO">{DECISION.reason}</Row>
                <Row label="QUEM">{DECISION.who}, no registro de decisões da tarefa</Row>
              </>
            ) : (
              <>
                <Row label="DECISÃO">Aguardando você</Row>
                <Row label="QUEM">{DECISION.who}, na Caixa de decisões</Row>
              </>
            )
          ) : (
            <>
              <Row label="PARTES PRONTAS">
                <span className="inline-flex items-center gap-2"><Segments parts={partsOf(task!)} small />{task!.done} de {task!.total}</span>
              </Row>
              <Row label="AGENTES">
                {task!.agents.length ? (
                  <span className="inline-flex gap-1.5">{task!.agents.map((a) => <StatusGlyph key={a.n} state={a.state} label={`Agente ${a.n}, ${a.label}`} />)}</span>
                ) : "Nenhum"}
              </Row>
              <Row label="AGORA">{task!.now}</Row>
            </>
          )}
        </dl>
      </HoverCardContent>
    </HoverCard>
  )
}

/** Turns `[TASK-482]` tokens into citation chips. */
function Rich({ text }: { text: string }) {
  return text.split(/\[((?:TASK-\d+)|(?:PR #\d+))\]/).map((p, i) => (i % 2 ? <Cite key={i} code={p} /> : <Fragment key={i}>{p}</Fragment>))
}

/** Lets artifact buttons post Pedro's choice as a message when there is nowhere else to go. */
const Say = createContext<(text: string) => void>(() => {})

/** Opens the full plan: the Planejamento screen while planning, the Plano tab afterwards. */
const OpenPlan = createContext<() => void>(() => {})

const Fail = () => <X aria-label="falhando" role="img" width={12} height={12} strokeWidth={2.75} className="-mx-px shrink-0 text-del" />

function Fact({ item }: { item: Extract<Part, { k: "facts" }>["items"][number] }) {
  const [open, setOpen] = useState(false)
  const row = (
    <>
      <span className="w-28 shrink-0 font-semibold">{item.label}</span>
      <span className="min-w-0 flex-1 text-fg-2"><Rich text={item.text} /></span>
      {item.tone && <span className="grid w-3 shrink-0 place-items-center self-center">{item.tone === "fail" ? <Fail /> : <StatusGlyph state={item.tone} size={9} />}</span>}
      {item.detail && <ChevronRight aria-hidden className={cn("size-3.5 shrink-0 self-center text-fg-3 motion-safe:transition-transform motion-safe:duration-150", open && "rotate-90")} />}
    </>
  )
  return (
    <li>
      {item.detail ? (
        <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="flex w-full cursor-default items-baseline gap-3 rounded py-2 text-left outline-offset-2">{row}</button>
      ) : (
        <div className="flex items-baseline gap-3 py-2">{row}</div>
      )}
      {item.detail && open && <p className="m-0 pb-2 pl-[7.75rem] text-fg-2">{item.detail}</p>}
    </li>
  )
}

const STEP_GLYPH: Record<StepState, ReactNode> = {
  feito: <StatusGlyph state="done" label="feito" />,
  "em andamento": <StatusGlyph state="working" label="em andamento" />,
  planejado: <PendingGlyph />,
  bloqueado: <StatusGlyph state="stopped" label="bloqueado" />,
}

function Metrics({ items }: { items: Extract<Part, { k: "metrics" }>["items"] }) {
  return (
    <Block>
      <dl className="m-0 flex divide-x divide-line">
        {items.map((i) => (
          <div key={i.label} className="min-w-0 flex-1 px-4 py-1 first:pl-0">
            <dt className="text-xs font-medium text-fg-3">{i.label}</dt>
            <dd className="m-0 text-xl font-semibold tabular-nums">
              {i.value}
              {i.of && <span className="text-sm font-normal text-fg-3"> / {i.of}</span>}
            </dd>
            <dd className="m-0 text-xs text-fg-2">{i.note}</dd>
          </div>
        ))}
      </dl>
    </Block>
  )
}

/** Planning artifacts, all read from the shared plan so the chat and the Planejamento screen agree. */
function PlanItem({ item }: { item: string }) {
  const { s, scene } = useStore()
  const openPlan = useContext(OpenPlan)
  const plan = effectivePlan(s.plan, scene.id)
  const txt = planText(plan)
  const ag = agentsFor(plan)
  if (item === "D5")
    return (
      <Block>
        <p className="m-0 flex items-start gap-2.5 py-1">
          <span className="mt-[5px]"><StatusGlyph state="stopped" label="aberta, sem bloqueio" /></span>
          <span><span className="font-medium"><span className="mr-1.5 font-mono text-xs font-normal text-fg-3">{PLAN_D5.id}</span>{PLAN_D5.title}</span><span className="mt-0.5 block text-xs text-fg-3">Fica aberta: os agentes perguntam quando chegarem lá</span></span>
        </p>
      </Block>
    )
  if (item === "result")
    return (
      <section aria-label="Resultado" className="mt-3 rounded-xl px-4 py-3.5 ring-1 ring-line-strong">
        <p className="m-0 text-xs font-medium text-fg-3">Resultado</p>
        <h4 className="m-0 mt-1 mb-2.5 text-[15px] font-semibold">Como fica quando isso entrar</h4>
        <dl className="m-0 space-y-1.5">
          {txt.resultado.map(([k, v]) => <div key={k} className="flex gap-3"><dt className="w-28 shrink-0 text-fg-3">{k}</dt><dd className="m-0">{v}</dd></div>)}
        </dl>
      </section>
    )
  if (item === "parts")
    return (
      <Block title="Partes" aside={`${ag.count} agentes`}>
        <ol className="m-0 list-none divide-y divide-line p-0">
          {PARTES.map((p, i) => (
            <li key={p} className="flex items-center gap-3 py-2">
              <span className="w-3 shrink-0 text-right font-mono text-[11px] text-fg-3">{i + 1}</span>
              <span className="grid w-3 shrink-0 place-items-center">{STEP_GLYPH.planejado}</span>
              <span className="min-w-0 flex-1">{p}</span>
              <span className="shrink-0 whitespace-nowrap text-xs text-fg-3">Agente {ag.list[i]} · planejado</span>
            </li>
          ))}
        </ol>
      </Block>
    )
  if (item === "link")
    return <Block><Button variant="outline" className="h-8 px-3" onClick={openPlan}>Abrir plano completo</Button></Block>
  if (item === "metrics")
    return (
      <Metrics items={[
        { label: "Partes", value: String(PARTES.length), note: "uma ou mais por agente" },
        { label: "Agentes", value: String(ag.count), note: "em paralelo" },
        { label: "Modelo", value: PLANNER_MODEL.split(" · ")[0], note: PLANNER_MODEL.split(" · ")[1] },
        { label: "Critério de pronto", value: String(criteria(plan).length), note: "itens" },
      ]} />
    )
  const q = PLAN_QUESTIONS.find((x) => x.id === (item === "reopen" ? "D2" : item))!
  const { opt, answered } = choice(plan, q.id)
  if (item === "reopen") {
    if (plan.reopen === "none") return null
    if (plan.reopen === "done") return <Answered verb="confirmou" choice={opt.label} title={`${q.id} · ${q.title}`} reason="reconfirmada depois do revisor" time={REOPEN_DONE_TIME} />
    return <PlanCard q={q} reopened={{ label: opt.label, key: opt.key }} />
  }
  if (answered) return <Answered choice={opt.label} title={`${q.id} · ${q.title}`} reason={opt.reason} time={q.time} />
  // One question at a time: the next one shows only after the one before is decided.
  return pendingQ(plan)[0] === q.id ? <PlanCard q={q} /> : null
}

function Part({ part, m }: { part: Part; m: Msg }) {
  const { s, d, scene, pending } = useStore()
  const say = useContext(Say)
  switch (part.k) {
    case "diff": {
      const max = Math.max(...part.files.map((f) => f.add + f.del))
      const sum = part.files.reduce((a, f) => [a[0] + f.add, a[1] + f.del], [0, 0])
      return (
        <Block title="Arquivos alterados" aside={`${part.files.length} arquivos · +${sum[0]} −${sum[1]}`}>
          <ul className="m-0 list-none divide-y divide-line p-0">
            {part.files.map((f) => (
              <li key={f.path} className="flex items-center gap-3 py-2">
                <span className="min-w-0 flex-1 truncate font-mono text-xs">{f.path}</span>
                <DiffStat add={f.add} del={f.del} max={max} />
              </li>
            ))}
          </ul>
        </Block>
      )
    }
    case "facts":
      return <Block><ul className="m-0 list-none divide-y divide-line p-0">{part.items.map((i) => <Fact key={i.label} item={i} />)}</ul></Block>
    case "steps": {
      // Steps tied to a PR comment follow the review of the PR instead of the written state.
      const items = part.items.map((i) => {
        if (!i.comment) return i
        const state: StepState = s.pr.done.includes(i.comment) ? "feito" : s.pr.busy.includes(i.comment) ? "em andamento" : i.comment === "c3" && !s.answers.some(([id]) => id === "csv") ? "bloqueado" : "planejado"
        return { ...i, state }
      })
      return (
        <Block title="Passos" aside={`${items.filter((i) => i.state === "feito").length} de ${items.length} feitos`}>
          <ol className="m-0 list-none divide-y divide-line p-0">
            {items.map((i, n) => {
              const mine = i.owner === "Pedro" && i.state === "bloqueado"
              return (
                <li key={i.text} className="flex items-center gap-3 py-2">
                  <span className="w-3 shrink-0 text-right font-mono text-[11px] text-fg-3">{n + 1}</span>
                  <span className="grid w-3 shrink-0 place-items-center">{mine ? <StatusGlyph state="waiting" label="espera Pedro" /> : STEP_GLYPH[i.state]}</span>
                  <span className={cn("min-w-0 flex-1", i.state === "feito" && "text-fg-2")}><Rich text={i.text} /></span>
                  <span className="shrink-0 whitespace-nowrap text-xs text-fg-3">{i.owner} · {i.state}</span>
                </li>
              )
            })}
          </ol>
        </Block>
      )
    }
    case "status":
      return (
        <Block>
          <p className="m-0 flex items-center gap-2.5 py-1">
            <StatusGlyph state={part.glyph} label={part.word} />
            <span className="font-semibold">{part.word}</span>
            <span className="min-w-0 flex-1 text-fg-2"><Rich text={part.line} /></span>
          </p>
          {part.notes && <ul className="m-0 mt-0.5 list-none space-y-0.5 p-0 pl-6 text-xs text-fg-3">{part.notes.map((n) => <li key={n}>{n}</li>)}</ul>}
        </Block>
      )
    case "compare": {
      const rec = part.options.find((o) => o.rec)
      return (
        <Block title={part.options.map((o) => o.name).join(" × ")}>
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-line">
                <th scope="col" className="py-1.5 pr-3"><span className="sr-only">Atributo</span></th>
                {part.options.map((o) => (
                  <th key={o.name} scope="col" className="py-1.5 pr-3 font-semibold">
                    {o.name}
                    {o.rec && <span className="block text-xs font-medium text-fg-2">Recomendada</span>}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {part.attrs.map((a, i) => (
                <tr key={a}>
                  <th scope="row" className="py-1.5 pr-3 text-xs font-medium text-fg-3">{a}</th>
                  {part.options.map((o) => <td key={o.name} className={cn("py-1.5 pr-3", o.rec ? "text-fg" : "text-fg-2")}>{o.values[i]}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
          {rec && <p className="m-0 mt-1.5 text-fg-2"><span className="font-medium text-fg">Recomendada:</span> {rec.name}. {part.reason}.</p>}
        </Block>
      )
    }
    case "metrics":
      return <Metrics items={part.items} />
    case "next": {
      const toInbox = part.actions.some((a) => a.go === "inbox")
      if (toInbox && !pending.some((r) => r.taskId === m.task)) return null
      const task = scene.tasks.find((t) => t.id === m.task)
      return (
        <Block>
          <p className="m-0 flex items-center gap-2">
            <StatusGlyph state="waiting" label="espera Pedro" />
            <span className="font-medium text-amber-ink">Só você pode fazer isto</span>
          </p>
          <p className="m-0 mt-0.5 text-fg-2">{part.text}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {part.actions.map((a, i) => (
              <Button
                key={a.label}
                variant={i ? "outline" : "primary"}
                className="h-8 px-3"
                onClick={() => {
                  if (a.go === "inbox") d({ type: "view", view: "inbox" })
                  else if (a.go === "review" && task?.review) d({ type: "task", id: m.task })
                  else say(a.say ?? a.label)
                }}
              >
                {a.label}
              </Button>
            ))}
          </div>
        </Block>
      )
    }
    case "checklist":
      return (
        <Block title={part.title} aside={part.ok}>
          <ul className="m-0 list-none divide-y divide-line p-0">
            <li className="flex items-center gap-3 py-2">
              <StatusGlyph state="done" label="passando" />
              <span className="flex-1">{part.ok}</span>
            </li>
            {part.fail.map((f) => (
              <li key={f.text} className="flex items-center gap-3 py-2">
                <Fail />
                <span className="flex-1">{f.text}</span>
                <span className="text-del">falha</span>
              </li>
            ))}
          </ul>
        </Block>
      )
    case "decision": {
      const r = REQUESTS.find((x) => x.id === part.id)!
      const hit = s.answers.find(([id]) => id === r.id)?.[1] ?? (!pending.some((x) => x.id === r.id) && scene.now >= 657 ? r.options.find((o) => o.rec)!.key : undefined)
      const o = r.options.find((x) => x.key === hit)
      if (o) return <Answered choice={o.label} title={r.title.replace(/`/g, "")} reason={o.reason} time={r.time ?? "10:57"} />
      if (!pending.some((x) => x.id === r.id)) return null
      return <RequestCard r={r} inline toInbox={() => { d({ type: "select", id: r.id }); d({ type: "view", view: "inbox" }) }} />
    }
    case "code": return <CodeBlock part={part} />
    case "chart": return <ChartBlock part={part} />
    case "sequence": return <Sequence part={part} />
    case "graph": return <Graph part={part} />
    case "beforeafter": return <BeforeAfter part={part} />
    case "plan": return <PlanItem item={part.item} />
    case "live":
      return (
        <Block title="Ao vivo" aside={scene.clock}>
          <ul className="m-0 list-none divide-y divide-line p-0">
            {scene.tasks.filter((t) => !t.delivered).map((t) => (
              <li key={t.id} className={cn("py-2", t.id === m.task && "font-medium")}>
                <div className="flex items-center gap-2.5">
                  <span className="rounded bg-hover px-1 font-mono text-[11px] text-fg-2">{t.code}</span>
                  <span className="flex-1 truncate">{t.title}</span>
                  <Segments parts={partsOf(t)} small />
                  <span className="w-12 text-right font-normal text-fg-2">{t.done} de {t.total}</span>
                </div>
                {t.agents.length > 0 && (
                  <ul className="m-0 mt-1 list-none space-y-0.5 p-0 pl-1 font-normal text-fg-2">
                    {t.agents.map((a) => (
                      <li key={a.n} className="flex items-center gap-2">
                        <StatusGlyph state={a.state} size={8} />
                        Agente {a.n} · {a.label}
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        </Block>
      )
  }
}

/** Collapsed record of what an agent did before it answered: tools it used and how long each took. */
function Worked({ tools }: { tools: Tool[] }) {
  const [open, setOpen] = useState(false)
  const total = tools.reduce((a, t) => a + t[2], 0)
  return (
    <div className="mt-0.5 mb-1.5">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="inline-flex cursor-default items-center gap-1 rounded text-xs text-fg-3 outline-offset-2 [@media(hover:hover)_and_(pointer:fine)]:hover:text-fg-2"
      >
        <ChevronRight aria-hidden className={cn("size-3.5 motion-safe:transition-transform motion-safe:duration-150", open && "rotate-90")} />
        Trabalhou por {fmtSec(total)} <span aria-hidden>·</span> usou {tools.length} {tools.length === 1 ? "ferramenta" : "ferramentas"}
      </button>
      {open && (
        <ol className="m-0 mt-1.5 list-none divide-y divide-line border-y border-line p-0 text-xs">
          {tools.map(([tool, detail, secs], i) => (
            <li key={i} className="flex items-center gap-3 py-1.5">
              <StatusGlyph state="done" size={8} label="feito" />
              <span className="w-14 shrink-0 text-fg-2">{tool}</span>
              <code className="min-w-0 flex-1 truncate font-mono text-[11px]">{detail}</code>
              <span className="shrink-0 text-fg-3">{fmtSec(secs)}</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}

const NAME = (w: Who) => (w === "pedro" ? "Pedro" : w === "orq" ? "Orquestrador da tarefa" : w === "plan" ? "Planejador" : w === "rev" ? "Revisor do plano" : `Agente ${w}`)

function Message({ m, chips }: { m: Msg; chips?: DNode[] }) {
  const { s, d, scene } = useStore()
  const time = <time className="text-xs text-fg-3">{hhmm(m.at)}</time>
  if (m.who === "pedro")
    return (
      <div className="flex flex-col items-end gap-1">
        <div className="flex items-baseline gap-2 text-xs">
          <span className="font-medium text-fg-2">Pedro{m.to ? <span className="font-normal text-fg-3"> para {m.to}</span> : null}</span>
          {time}
        </div>
        <p className="m-0 max-w-[85%] rounded-2xl bg-hover px-3.5 py-2 text-[14px] leading-6 whitespace-pre-wrap">{m.text}</p>
      </div>
    )
  return (
    <article className="text-[14px] leading-6">
      <div className="mb-0.5 flex items-baseline gap-2 text-xs">
        <span className="font-medium text-fg-2">{NAME(m.who)}</span>
        {time}
      </div>
      {WORK[m.id] && <Worked tools={WORK[m.id]} />}
      {m.lead && <p className="m-0 font-semibold"><Rich text={m.lead.replace("{n}", String(agentsFor(effectivePlan(s.plan, scene.id)).count))} /></p>}
      {m.text && <p className="m-0 mt-1 text-fg-2"><Rich text={m.text} /></p>}
      {m.parts?.map((p, i) => <Part key={i} part={p} m={m} />)}
      {chips && chips.length > 0 && (
        <div className="mt-3">
          <p className="m-0 mb-1.5 text-xs font-medium text-fg-3">Agentes trabalhando</p>
          <ul className="m-0 flex list-none flex-wrap gap-1.5 p-0">
            {chips.map((n) => (
              <li key={n.id}>
                <button
                  type="button"
                  onClick={() => d({ type: "pick", tab: "orquestracao", focus: n.id })}
                  className={cn(
                    "inline-flex h-7 max-w-full cursor-default items-center gap-1.5 rounded-full px-2.5 text-xs ring-1 outline-offset-2 active:scale-[0.97] motion-safe:transition-transform motion-safe:duration-150 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-hover",
                    n.state === "waiting" ? "bg-amber-wash text-amber-ink ring-amber/40" : "ring-line-strong",
                  )}
                >
                  <OMark state={n.state} size={8} />
                  <span className="truncate">{n.name} <span className="opacity-60">·</span> {n.line}</span>
                  <span className={n.state === "waiting" ? "" : "text-fg-3"}>{n.state === "waiting" ? "espera você" : "trabalhando"}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </article>
  )
}

const ASKS_STATUS = /como est[aá]|status|andamento/i

/** Both renderings of the answer to something Pedro typed or chose. */
function replyTo(body: string, label: string, id: string, task: Task, at: number): Msg {
  const status = ASKS_STATUS.test(body)
  return {
    id, task: task.id, who: "orq", at,
    lead: status ? "Este é o estado agora." : `Repassei sua mensagem para ${label}.`,
    text: status ? "O estado está sempre no Painel e no painel Ao vivo." : "Aviso aqui quando houver resposta.",
    parts: status ? [{ k: "live" }] : undefined,
  }
}

export function Conversa({ task, onPlan }: { task: Task; onPlan: () => void }) {
  const { s, d, scene, pending } = useStore()
  const decided = useDecided()
  const sent = s.sent[task.id] ?? []
  const [to, setTo] = useState("todos")
  const [text, setText] = useState("")
  const list = useRef<HTMLDivElement>(null)

  // While the plan is being made (09:20) planning messages follow the plan state; any later scene has the whole history.
  const planning = scene.id === "s0920"
  const planShown = (st: NonNullable<Msg["stage"]>) =>
    !planning || st === "brief" || st === "read" || st === "ask" || ((st === "written" || st === "reopen") && s.plan.reopen !== "none")
  const shown = THREAD.filter((m) => m.task === task.id && (m.stage ? planShown(m.stage) : m.fixed ? s.fix === "done" : m.after ? decided : m.needs ? RANK[s.pr.rv] >= RANK[m.needs] : m.at <= scene.now))
    .sort((a, b) => a.at - b.at)
  const all = [...shown, ...sent]
  // "Agentes trabalhando" hangs under the orchestrator's latest message.
  const live = hasOrq(task.id) ? orqNodes(task.id, scene.now, pending.map((r) => r.id)).filter((n) => n.agent && (n.state === "working" || n.state === "waiting")) : []
  const lastOrq = [...shown].reverse().find((m) => m.who === "orq")?.id

  useLayoutEffect(() => {
    const el = list.current
    if (el) el.scrollTop = el.scrollHeight
  }, [all.length])

  const post = (body: string, label: string) => {
    const n = sent.length
    d({ type: "say", task: task.id, msg: { id: `p${n}`, task: task.id, who: "pedro", at: scene.now, text: body, to: label } })
    // Not cleared on unmount: the reply lands in the store even if Pedro left the task meanwhile.
    window.setTimeout(() => d({ type: "say", task: task.id, msg: replyTo(body, label, `o${n}`, task, scene.now) }), 1000)
  }
  const send = () => {
    const body = text.trim()
    if (!body) return
    post(body, to === "todos" ? "Todos os agentes" : `Agente ${to}`)
    setText("")
  }

  return (
    <OpenPlan.Provider value={onPlan}>
    <Say.Provider value={(t) => post(t, "Orquestrador da tarefa")}>
      <div className="flex min-h-0 flex-1 flex-col">
        <div ref={list} className="min-h-0 flex-1 overflow-y-auto px-4 py-4 shell:px-8 shell:py-6">
          <div className="mx-auto w-full max-w-[720px] space-y-6">
            {all.map((m) => <Message key={m.id} m={m} chips={m.id === lastOrq ? live : undefined} />)}
          </div>
        </div>
        <form className="px-4 pt-2 pb-3 shell:px-8 shell:pb-5" onSubmit={(e) => { e.preventDefault(); send() }}>
          <p className="m-0 mx-auto mb-1.5 w-full max-w-[720px] px-1 text-xs text-fg-3">Orquestrador da tarefa <span aria-hidden>·</span> encaminha cada pedido</p>
          <div className="mx-auto w-full max-w-[720px] rounded-xl bg-popover px-3 py-2 ring-1 ring-line-strong focus-within:ring-2 focus-within:ring-ring">
            <textarea
              aria-label={`Mensagem para os agentes de ${task.title}`}
              placeholder={`Mensagem para os agentes de ${task.title}`}
              rows={1}
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send() }
              }}
              className="field-sizing-content block max-h-40 min-h-6 w-full resize-none bg-transparent text-[14px] leading-6 text-fg caret-fg outline-none placeholder:text-fg-3"
            />
            <div className="mt-1 flex items-center gap-2">
              <select
                aria-label="Enviar para"
                value={to}
                onChange={(e) => setTo(e.target.value)}
                className="h-7 rounded-md bg-transparent px-1.5 text-xs text-fg-2 outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring [@media(hover:hover)_and_(pointer:fine)]:hover:bg-hover"
              >
                <option value="todos">Todos os agentes</option>
                {task.agents.map((a) => <option key={a.n} value={a.n}>Agente {a.n}</option>)}
              </select>
              <Button type="submit" variant="primary" size="icon" className="ml-auto" aria-label="Enviar mensagem" title="Enviar (Enter). Shift+Enter quebra a linha" disabled={!text.trim()}>
                <ArrowUp />
              </Button>
            </div>
          </div>
        </form>
      </div>
    </Say.Provider>
    </OpenPlan.Provider>
  )
}
