import { useEffect, useState } from "react"
import { ChevronRight, FileText } from "lucide-react"
import { Button } from "~/components/ui/button"
import { cn } from "~/lib/utils"
import { PARTES, PLANNER_MODEL, PLAN_D5, PLAN_QUESTIONS, REOPEN_TIME, REVIEWER_ARGUMENT, type PlanQuestion } from "./data"
import { agentsFor, chipFor, choice, criteria, planText, when, type Chip } from "./planModel"
import { PlannerLane } from "./Inspector"
import { StatusGlyph } from "./parts"
import { pendingQ, typing, useStore, type Plan } from "./store"
import { useMobile } from "./useMobile"

const SECTIONS: Record<string, string> = { resultado: "Resultado", escopo: "Escopo", fora: "Fora do escopo", decisoes: "Decisões", partes: "Partes", criterio: "Critério de pronto", riscos: "Riscos" }

function ChipView({ chip, d5 }: { chip: Chip; d5?: boolean }) {
  const waiting = chip !== "decidida" && !d5
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-xs ring-1", waiting ? "text-amber-ink ring-amber/40" : "text-fg-2 ring-line-strong")}>
      <StatusGlyph state={chip === "decidida" ? "done" : waiting ? "waiting" : "stopped"} size={8} label="" />
      {chip}
    </span>
  )
}

function QCard({ q, plan, focus, one }: { q: PlanQuestion; plan: Plan; focus: boolean; one: boolean }) {
  const { d } = useStore()
  const reopened = q.id === "D2" && plan.reopen === "open"
  const picked = plan.picks[q.id] ?? (reopened ? plan.answers.D2 : q.options.find((o) => o.rec)!.key)
  const sel = q.options.find((o) => o.key === picked)!
  const before = choice(plan, q.id).opt
  return (
    <article
      aria-labelledby={`q-${q.id}`}
      aria-current={focus ? "true" : undefined}
      onClick={() => d({ type: "plan", a: "sel", id: q.id })}
      className={cn("flex flex-col gap-2.5 rounded-xl px-3.5 py-3 ring-1", focus ? "bg-accent-wash ring-accent/40" : "ring-line", reopened && "ring-amber/40")}
    >
      <div className="flex items-start gap-2">
        <h3 id={`q-${q.id}`} className="flex-1 text-[13px] font-semibold"><span className="mr-1.5 font-mono text-xs font-normal text-fg-3">{q.id}</span>{q.title}</h3>
        {reopened && <ChipView chip="reaberta" />}
      </div>
      {reopened && (
        <div className="space-y-1 rounded-lg bg-amber-wash px-3 py-2 text-xs">
          <p><span className="font-medium">Decisão atual:</span> {before.label} <span className="text-fg-3">·</span> Pedro, {q.time}</p>
          <p className="text-amber-ink">{REVIEWER_ARGUMENT}</p>
        </div>
      )}
      {one && !reopened && <p className="text-fg-2">{q.talk}</p>}
      <div role="group" aria-label="Opções" className="flex flex-col gap-1.5">
        {q.options.map((o) => (
          <Button
            key={o.key}
            variant={o.key === picked ? "primary" : "outline"}
            aria-pressed={o.key === picked}
            aria-keyshortcuts={o.key}
            className="h-8 justify-start gap-2.5 px-2.5"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => d({ type: "plan", a: "pick", id: q.id, key: o.key })}
          >
            <kbd>{o.key}</kbd>
            {o.label}
            {reopened ? o.key === plan.answers.D2 && <span className="ml-auto text-xs font-normal opacity-75">Decisão atual</span> : o.rec && <span className="ml-auto text-xs font-normal opacity-75">Recomendada</span>}
          </Button>
        ))}
      </div>
      <p className="text-xs text-fg-2">{sel.effect}</p>
      <Button variant="outline" className="h-7 gap-2 self-start px-2.5" onClick={(e) => { e.stopPropagation(); d({ type: "plan", a: "answer", id: q.id }) }}>
        {reopened ? "Confirmar decisão" : "Confirmar"} <kbd>Enter</kbd>
      </Button>
    </article>
  )
}

function Deck({ plan, mobile }: { plan: Plan; mobile?: boolean }) {
  const { d } = useStore()
  const pend = pendingQ(plan)
  const cur = pend.includes(plan.sel ?? "") ? plan.sel! : pend[0]
  const one = plan.mode === "um"
  const shown = PLAN_QUESTIONS.filter((q) => pend.includes(q.id) && (!one || q.id === cur))
  return (
    <section aria-label="Deck de perguntas" className={cn("flex flex-col", mobile ? "min-h-0 flex-1" : "w-[340px] shrink-0 border-r border-line")}>
      <div className="space-y-3 border-b border-line px-4 py-3">
        <div role="group" aria-label="Ritmo das perguntas" className="flex gap-1 rounded-lg bg-hover p-0.5">
          {([["lote", "Em lote"], ["um", "Um tópico por vez"]] as const).map(([m, label]) => (
            <button
              key={m}
              aria-pressed={plan.mode === m}
              onClick={() => d({ type: "plan", a: "mode", mode: m })}
              className={cn("h-6 flex-1 cursor-default rounded-md text-xs font-medium", plan.mode === m ? "bg-surface text-fg shadow-[0_0_0_1px_var(--line-strong)]" : "text-fg-3")}
            >
              {label}
            </button>
          ))}
        </div>
        {pend.length > 0 ? (
          <div className="flex items-center gap-2">
            <StatusGlyph state="waiting" />
            <h2 className="flex-1 text-[13px] font-semibold text-amber-ink">{pend.length === 1 ? "1 pergunta espera você" : `${pend.length} perguntas esperam você`}</h2>
            <Button variant="outline" className="h-7 px-2.5" onClick={() => d({ type: "plan", a: "accept" })}>Aceitar recomendadas ({pend.length})</Button>
          </div>
        ) : (
          <div className="flex items-center gap-2"><StatusGlyph state="done" /><h2 className="text-[13px] font-semibold">Nenhuma pergunta aberta</h2></div>
        )}
      </div>
      {mobile && (
        <details className="group border-b border-line">
          <summary className="flex cursor-default list-none items-center gap-1.5 px-4 py-2.5 text-fg-2 marker:hidden [&::-webkit-details-marker]:hidden">
            <ChevronRight className="size-3.5 group-open:rotate-90" aria-hidden />
            Status do planejador
          </summary>
          <div className="px-4 pb-4"><PlannerLane plan={plan} /></div>
        </details>
      )}
      <div className="min-h-0 flex-1 space-y-2.5 overflow-y-auto px-4 py-3">
        {one && pend.length > 0 && <p className="text-xs text-fg-3">Pergunta {pend.indexOf(cur) + 1} de {pend.length}</p>}
        {shown.map((q) => <QCard key={q.id} q={q} plan={plan} focus={q.id === cur} one={one} />)}
        <div className="flex items-start gap-2.5 border-t border-line px-1 pt-3">
          <span className="mt-[5px]"><StatusGlyph state="stopped" label="aberta, sem bloqueio" /></span>
          <p><span className="font-medium"><span className="mr-1.5 font-mono text-xs font-normal text-fg-3">{PLAN_D5.id}</span>{PLAN_D5.title}</span><span className="mt-0.5 block text-xs text-fg-3">{PLAN_D5.note}</span></p>
        </div>
      </div>
      <p className="kbd-hint flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-line px-4 py-2.5 text-xs text-fg-3">
        <span className="inline-flex items-center gap-1.5"><kbd>J</kbd><kbd>K</kbd> mover</span>
        <span className="inline-flex items-center gap-1.5"><kbd>1</kbd>–<kbd>3</kbd> escolher</span>
        <span className="inline-flex items-center gap-1.5"><kbd>Enter</kbd> confirmar</span>
      </p>
    </section>
  )
}

function Section({ id, plan, children, aside }: { id: string; plan: Plan; children: React.ReactNode; aside?: string }) {
  const { d } = useStore()
  const fresh = plan.fresh.includes(id)
  return (
    <section aria-labelledby={`p-${id}`} onMouseEnter={() => fresh && d({ type: "plan", a: "read", section: id })}>
      <div className="mb-2 flex items-center gap-2">
        <h3 id={`p-${id}`} className="text-sm font-semibold">{SECTIONS[id]}</h3>
        {fresh && <span className="rounded-md px-1.5 py-px text-xs text-fg-2 ring-1 ring-line-strong">novo</span>}
        {aside && <span className="text-xs text-fg-3">{aside}</span>}
      </div>
      {children}
    </section>
  )
}

const List = ({ items }: { items: string[] }) => (
  <ul className="divide-y divide-line border-y border-line">
    {items.map((i) => <li key={i} className="py-2.5">{i}</li>)}
  </ul>
)

function Plano({ plan }: { plan: Plan }) {
  const { d } = useStore()
  const pend = pendingQ(plan)
  const txt = planText(plan)
  const ag = agentsFor(plan)
  return (
    <section aria-label="Plano" className="flex min-w-0 flex-1 flex-col">
      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-[720px] space-y-7 px-4 py-4 shell:px-8 shell:py-6">
          <div className="flex items-baseline gap-2">
            <h2 className="text-xl font-semibold outline-none" tabIndex={-1} data-main-heading>Plano</h2>
            <span className="font-mono text-xs text-fg-3">TASK-471</span>
            <Button variant="ghost" className="ml-auto h-7 px-2.5" onClick={() => d({ type: "task", id: "rel" })}>Ver conversa</Button>
          </div>

          <section aria-labelledby="p-resultado" onMouseEnter={() => plan.fresh.includes("resultado") && d({ type: "plan", a: "read", section: "resultado" })} className="rounded-xl px-4 py-3.5 ring-1 ring-line-strong">
            <div className="flex items-center gap-2 text-xs text-fg-3">
              <span id="p-resultado" className="font-medium">Resultado</span>
              {plan.fresh.includes("resultado") && <span className="rounded-md px-1.5 py-px text-fg-2 ring-1 ring-line-strong">novo</span>}
              {pend.length > 0 && <span>provisório até você responder</span>}
            </div>
            <h3 className="mt-1 mb-2.5 text-[15px] font-semibold">Como fica quando isso entrar</h3>
            <dl className="space-y-1.5">
              {txt.resultado.map(([k, v]) => (
                <div key={k} className="flex gap-3"><dt className="w-28 shrink-0 text-fg-3">{k}</dt><dd className="m-0">{v}</dd></div>
              ))}
            </dl>
          </section>

          <Section id="escopo" plan={plan}><List items={txt.escopo} /></Section>
          <Section id="fora" plan={plan}><List items={txt.later} /></Section>

          <Section id="decisoes" plan={plan}>
            <ul className="divide-y divide-line border-y border-line">
              {[...PLAN_QUESTIONS.map((q) => q.id), PLAN_D5.id].map((id) => {
                const d5 = id === PLAN_D5.id
                const c = d5 ? null : choice(plan, id)
                const chip = d5 ? "aberta" : chipFor(plan, id)
                return (
                  <li key={id} className="flex items-center gap-3 py-2.5">
                    <span className="w-6 shrink-0 font-mono text-xs text-fg-3">{id}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block">{d5 ? PLAN_D5.title : c!.q.title}{!d5 && c!.answered && <span className="font-medium"> <span className="text-fg-3">·</span> {c!.opt.label}</span>}</span>
                      <span className="mt-0.5 block text-xs text-fg-3">
                        {d5 ? "Os agentes perguntam quando chegarem lá" : chip === "reaberta" ? `Decidida por Pedro, ${when(plan, id)}. Contestada pelo revisor, ${REOPEN_TIME}` : c!.answered ? `Pedro · ${when(plan, id)}` : "Planejador espera sua resposta"}
                      </span>
                    </span>
                    <ChipView chip={chip} d5={d5} />
                  </li>
                )
              })}
            </ul>
          </Section>

          <Section id="partes" plan={plan} aside="viram as partes da tarefa">
            <ul className="divide-y divide-line border-y border-line">
              {PARTES.map((p, i) => (
                <li key={p} className="flex items-center gap-3 py-2.5"><span className="flex-1">{p}</span><span className="text-fg-2">Agente {ag.list[i]}</span></li>
              ))}
            </ul>
          </Section>

          <Section id="criterio" plan={plan} aside="a Revisão confere esta lista">
            <ul className="divide-y divide-line border-y border-line">
              {criteria(plan).map((c) => (
                <li key={c} className="flex items-center gap-3 py-2.5"><span aria-hidden className="size-2.5 shrink-0 rounded-full ring-1 ring-line-strong" />{c}</li>
              ))}
            </ul>
          </Section>

          <Section id="riscos" plan={plan}><List items={txt.riscos} /></Section>
        </div>
      </div>
      <footer className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line px-4 py-3 shell:px-8">
        <p className="flex min-w-0 flex-1 items-center gap-1.5 text-xs text-fg-3"><FileText className="size-3.5 shrink-0" aria-hidden />Salvo em docs/plans/TASK-471.md · versão {plan.version}</p>
          {plan.fresh.length > 0 && (
            <p className="order-last basis-full text-xs text-fg-2">
              Mudou desde sua última leitura: {plan.fresh.map((f) => SECTIONS[f]).join(", ")}
              <button className="ml-2 rounded text-accent-ink underline underline-offset-4" onClick={() => d({ type: "plan", a: "read" })}>Marcar como lido</button>
            </p>
          )}
        <Button variant="primary" className="h-8 shrink-0 gap-2 px-3" disabled={pend.length > 0} aria-keyshortcuts="Control+Enter" onClick={() => d({ type: "plan", a: "confirm", on: true })}>
          {pend.length > 0 ? `Responda ${pend.length === 1 ? "1 pergunta" : `${pend.length} perguntas`}` : "Aprovar plano e disparar"}
          {pend.length === 0 && <><kbd>Ctrl</kbd><kbd>Enter</kbd></>}
        </Button>
      </footer>
    </section>
  )
}

function Confirm({ plan }: { plan: Plan }) {
  const { d } = useStore()
  const ag = agentsFor(plan)
  const go = () => { d({ type: "scene", id: "s1000" }); d({ type: "task", id: "rel" }) }
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4">
      <div role="dialog" aria-modal="true" aria-labelledby="conf-t" className="w-[440px] max-w-full space-y-4 rounded-xl bg-popover p-5 ring-1 ring-line-strong">
        <h2 id="conf-t" className="text-[15px] font-semibold">Disparar a Tela de relatórios?</h2>
        <ul className="divide-y divide-line border-y border-line">
          {["5 partes", `${ag.count} agentes`, PLANNER_MODEL, `Critério de pronto: ${criteria(plan).length} itens`].map((i) => <li key={i} className="py-2">{i}</li>)}
        </ul>
        <p className="text-xs text-fg-3">Os agentes começam agora. Perguntas novas vão para a Caixa de decisões.</p>
        <div className="flex justify-end gap-2">
          <Button variant="outline" className="h-8 gap-2 px-3" onClick={() => d({ type: "plan", a: "confirm", on: false })}>Voltar <kbd>Esc</kbd></Button>
          <Button variant="primary" className="h-8 gap-2 px-3" autoFocus onClick={go}>Disparar <kbd>Enter</kbd></Button>
        </div>
      </div>
    </div>
  )
}

export function Planning() {
  const { s, d } = useStore()
  const plan = s.plan
  const pend = pendingQ(plan)
  const cur = pend.includes(plan.sel ?? "") ? plan.sel! : pend[0]

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (typing(e.target)) return
      if (plan.confirm) {
        if (e.key === "Escape") d({ type: "plan", a: "confirm", on: false })
        return
      }
      if (e.ctrlKey && e.key === "Enter") {
        if (!pend.length) { e.preventDefault(); d({ type: "plan", a: "confirm", on: true }) }
        return
      }
      if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || !cur) return
      const k = e.key.toLowerCase()
      const i = pend.indexOf(cur)
      if (k === "j" || k === "arrowdown" || k === "k" || k === "arrowup") {
        e.preventDefault()
        d({ type: "plan", a: "sel", id: pend[(i + (k === "j" || k === "arrowdown" ? 1 : -1) + pend.length) % pend.length] })
        return
      }
      const q = PLAN_QUESTIONS.find((x) => x.id === cur)!
      // Enter on a focused button activates that button natively.
      if (k === "enter" && !(e.target instanceof HTMLButtonElement && e.target.closest("[data-planning]"))) { e.preventDefault(); d({ type: "plan", a: "answer", id: cur }) }
      else if (q.options.some((o) => o.key === k)) d({ type: "plan", a: "pick", id: cur, key: k })
    }
    window.addEventListener("keydown", key)
    return () => window.removeEventListener("keydown", key)
  }, [plan.confirm, pend.join(), cur, d]) // eslint-disable-line react-hooks/exhaustive-deps

  const m = useMobile()
  const [seg, setSeg] = useState<"perguntas" | "plano">("perguntas")
  if (m)
    return (
      <div className="flex h-full flex-col" data-planning>
        <div role="tablist" aria-label="Planejamento" className="flex shrink-0 border-b border-line">
          {([["perguntas", pend.length ? `Perguntas · ${pend.length}` : "Perguntas"], ["plano", "Plano"]] as const).map(([id, label]) => (
            <button
              key={id}
              role="tab"
              aria-selected={seg === id}
              onClick={() => setSeg(id)}
              className={cn("-mb-px flex-1 cursor-default border-b-2 py-2.5 font-medium", seg === id ? "border-accent text-fg" : "border-transparent text-fg-3")}
            >
              {label}
            </button>
          ))}
        </div>
        {seg === "perguntas" ? <Deck plan={plan} mobile /> : <Plano plan={plan} />}
        {plan.confirm && <Confirm plan={plan} />}
      </div>
    )
  return (
    <div className="flex h-full" data-planning>
      <Deck plan={plan} />
      <Plano plan={plan} />
      {plan.confirm && <Confirm plan={plan} />}
    </div>
  )
}
