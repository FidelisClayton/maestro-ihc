import { CRITERIA_PLAN, CSV_CRITERION, PARTE_AGENTS, PLAN_QUESTIONS, REOPEN_DONE_TIME } from "./data"
import type { Plan } from "./store"

export type Chip = "decidida" | "aberta" | "reaberta"

/** The option chosen for a question; falls back to the recommended one while it is still unanswered. */
export function choice(plan: Plan, id: string) {
  const q = PLAN_QUESTIONS.find((x) => x.id === id)!
  const key = plan.answers[id]
  return { q, opt: q.options.find((o) => o.key === key) ?? q.options.find((o) => o.rec)!, answered: !!key }
}

export function chipFor(plan: Plan, id: string): Chip {
  if (id === "D2" && plan.reopen === "open") return "reaberta"
  return plan.answers[id] ? "decidida" : "aberta"
}

export function when(plan: Plan, id: string) {
  const q = PLAN_QUESTIONS.find((x) => x.id === id)!
  return id === "D2" && plan.reopen === "done" ? REOPEN_DONE_TIME : q.time
}

/** Criteria of done: without the CSV export in scope (D2 = "Fica para depois") its criterion goes away too. */
export const criteria = (plan: Plan) => CRITERIA_PLAN.filter((c) => c !== CSV_CRITERION || choice(plan, "D2").opt.key === "1")

export function agentsFor(plan: Plan) {
  const n = PARTE_AGENTS[choice(plan, "D4").opt.key]
  return { list: n, count: parseInt(choice(plan, "D4").opt.label) }
}

export function planText(plan: Plan) {
  const g = choice(plan, "D1").opt.key, csv = choice(plan, "D2").opt.key === "1"
  const charts = { "1": "gráfico mensal e gráfico por região", "2": "gráfico mensal", "3": "gráficos mensal, por região e por produto" }[g]!
  const later = [g !== "3" && "Gráfico por produto", !csv && "Exportação CSV", "Exportar para PDF"].filter(Boolean) as string[]
  return {
    charts, csv, later,
    escopo: ["Tabela de vendas com filtro por período", `Gráficos: ${charts}`, "Datas formatadas na tabela e nos eixos", csv ? "Exportação CSV da tabela" : null, `Ícones com ${choice(plan, "D3").opt.label}`].filter(Boolean) as string[],
    resultado: [
      ["Quem ganha", "O financeiro e o time veem as vendas do mês sem pedir planilha."],
      ["O que muda", `Relatórios ganha a tabela de vendas, ${charts}${csv ? " e exportação CSV" : ""}.`],
      ["Fica para depois", `${later.join(", ").replace(/, ([A-Z])/g, (_, c) => `, ${c.toLowerCase()}`).replace(/^./, (c) => c.toLowerCase())}.`],
    ] as [string, string][],
    riscos: [
      "Dependência nova (date-fns) pede sua autorização",
      "Biblioteca de gráficos ainda em aberto (D5)",
      csv ? "CSV dobra os testes da tabela, segundo o revisor" : null,
      g === "3" ? "Gráfico por produto exige agregação nova nos dados" : null,
    ].filter(Boolean) as string[],
  }
}

/** Outside the planning scene the plan is behind Pedro: answers missing from the store count as the recommended ones, and D2 is reconfirmed. */
export function effectivePlan(plan: Plan, sceneId: string): Plan {
  if (sceneId === "s0920") return plan
  const rec = Object.fromEntries(PLAN_QUESTIONS.map((q) => [q.id, q.options.find((o) => o.rec)!.key]))
  return { ...plan, answers: { ...rec, ...plan.answers }, reopen: "done" }
}
