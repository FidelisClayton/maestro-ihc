import { useEffect, useRef, useState } from "react"
import { ChevronRight } from "lucide-react"
import { Button } from "~/components/ui/button"
import { cn } from "~/lib/utils"
import { CodeLines } from "./artifacts"
import { COMMENTS, EMPTY_CRITERION, partsOf, PR, type Task } from "./data"
import { DiffStat, PendingGlyph, Segments, StatusGlyph } from "./parts"
import { criteria, effectivePlan } from "./planModel"
import { typing, useStore, type Pr } from "./store"

const PARTS = [
  ["Tabela de vendas", 2],
  ["Gráfico mensal com Recharts", 1],
  ["Gráfico por região", 3],
  ["Formatação de datas com date-fns", 4],
  ["Testes da tela", 4],
] as const

// Lines start with " " (context), "+" or "-"; numbers count up from the given start.
const FILES = [
  { path: "src/reports/SalesTable.tsx", add: 88, del: 12, from: 14, diff: [
    " export function SalesTable({ rows }: Props) {",
    "-  const total = rows.reduce((s, r) => s + r.value, 0)",
    "+  const total = sum(rows.map((r) => r.value))",
    "+  if (rows.length === 0) return <EmptyState />",
    "   return (",
    "     <table>",
    "-      <thead>{HEADERS}</thead>",
    "+      <thead><Headers sortable /></thead>",
    "       <tbody>{rows.map(renderRow)}</tbody>",
    "     </table>",
    "   )",
    " }",
  ] },
  { path: "src/reports/MonthlyChart.tsx", add: 64, del: 0, from: 1, diff: [
    "+import { Bar, BarChart, XAxis, YAxis } from \"recharts\"",
    "+import { formatMonth } from \"../lib/formatDate\"",
    "+",
    "+export function MonthlyChart({ data }: { data: Point[] }) {",
    "+  return (",
    "+    <BarChart width={560} height={240} data={data}>",
    "+      <XAxis dataKey=\"month\" tickFormatter={formatMonth} />",
    "+      <YAxis />",
    "+      <Bar dataKey=\"total\" />",
    "+    </BarChart>",
    "+  )",
    "+}",
  ] },
  { path: "src/reports/RegionChart.tsx", add: 51, del: 0, from: 1, diff: [
    "+import { Cell, Pie, PieChart } from \"recharts\"",
    "+",
    "+export function RegionChart({ data }: { data: Slice[] }) {",
    "+  return (",
    "+    <PieChart width={320} height={240}>",
    "+      <Pie data={data} dataKey=\"total\" nameKey=\"region\">",
    "+        {data.map((s) => <Cell key={s.region} />)}",
    "+      </Pie>",
    "+    </PieChart>",
    "+  )",
    "+}",
  ] },
  { path: "src/lib/formatDate.ts", add: 14, del: 2, from: 1, diff: [
    "-export const formatDate = (d: Date) => d.toLocaleDateString()",
    "+import { format } from \"date-fns\"",
    "+import { ptBR } from \"date-fns/locale\"",
    "+",
    "+export const formatDate = (d: Date) => format(d, \"dd/MM/yyyy\", { locale: ptBR })",
    "+export const formatMonth = (d: Date) => format(d, \"MMM\", { locale: ptBR })",
    " ",
    " export const isSameDay = (a: Date, b: Date) =>",
    "   a.toDateString() === b.toDateString()",
  ] },
  { path: "src/reports/reports.test.tsx", add: 120, del: 0, from: 1, diff: [
    "+describe(\"SalesTable\", () => {",
    "+  it(\"renderiza uma linha por venda\", () => {",
    "+    render(<SalesTable rows={ROWS} />)",
    "+    expect(screen.getAllByRole(\"row\")).toHaveLength(ROWS.length + 1)",
    "+  })",
    "+",
    "+  it(\"exporta CSV com cabeçalho\", () => {",
    "+    expect(toCsv(ROWS).split(\"\\n\")[0]).toBe(\"data,região,valor\")",
    "+  })",
    "+})",
  ] },
  { path: "package.json", add: 1, del: 0, from: 18, diff: [
    "   \"dependencies\": {",
    "     \"react\": \"^19.0.0\",",
    "     \"recharts\": \"^2.15.0\",",
    "+    \"date-fns\": \"^4.1.0\",",
    "     \"zod\": \"^3.24.0\"",
    "   }",
  ] },
]
const MAX = Math.max(...FILES.map((f) => f.add + f.del))
const SUM = FILES.reduce((a, f) => [a[0] + f.add, a[1] + f.del], [0, 0])

const PR_TITLE = `PR #${PR.n} · ${PR.title}`
const prBody = (csv: boolean) => [
  `Tabela de vendas ${csv ? "com exportação CSV e " : "com "}estado vazio.`,
  "Gráficos mensal e por região com Recharts, datas com date-fns.",
  "42 testes passando e nenhuma dependência além do date-fns autorizado.",
]
const BTN: Record<string, string> = { P: "Abrir PR", J: "Mandar ajustes para os agentes", M: "Integrar", D: "Fazer deploy", C: "Concluir" }
/** The agents' round is waiting on Pedro when the CSV question is still open. */
const need = (csv: boolean, done: string[]) => !csv && done.length >= 2
const ADJUST = "A tabela precisa de estado vazio quando não há vendas no período."

const H = ({ id, children, aside }: { id: string; children: string; aside?: string }) => (
  <div className="mb-2 flex items-baseline justify-between">
    <h3 id={id} className="text-sm font-semibold">{children}</h3>
    {aside && <span className="text-xs text-fg-3">{aside}</span>}
  </div>
)

/** Approval, CI, open comments and conflicts of the PR; `ok` marks a fact that is settled. */
export function prFacts({ rv, done }: Pr): readonly [string, string, boolean][] {
  const commented = rv !== "none" && rv !== "waiting"
  return [
    ["Aprovação", rv === "approved" ? "1 de 1" : "0 de 1", rv === "approved"],
    ["CI no GitHub", "passando", true],
    ["Comentários abertos", String(commented ? COMMENTS.length - done.length : 0), false],
    ["Conflitos", "nenhum", true],
  ]
}

export function Review({ task }: { task: Task }) {
  const { s, d, scene } = useStore()
  const plan = effectivePlan(s.plan, scene.id)
  const planCsv = criteria(plan).length === 5
  const [form, setForm] = useState(false)
  const [text, setText] = useState(ADJUST)
  const [openFile, setOpenFile] = useState<string | null>(null)
  const [running, setRunning] = useState<string | null>(null)
  const timer = useRef<number>(undefined)
  const top = useRef<HTMLDivElement>(null)
  const met = s.fix === "done"
  const steps = s.steps
  const { rv, done, busy, auto } = s.pr
  const opened = rv !== "none", commented = opened && rv !== "waiting", approved = rv === "approved"
  const left = COMMENTS.length - done.length
  const sent = done.length + busy.length > 0
  const csv = s.answers.some(([id]) => id === "csv")
  const canMerge = approved && left === 0 // CI passes and there are no conflicts in this mock
  const can: Record<string, boolean> = { P: met && !opened, J: commented && !sent, M: canMerge && steps === 0, D: canMerge && steps === 1, C: canMerge && steps === 2 }

  const next = "PJMDC".split("").find((k) => can[k])

  const run = (k: string) => {
    if (!can[k] || running !== null) return
    setRunning(k)
    timer.current = window.setTimeout(() => { setRunning(null); d(k === "P" ? { type: "pr", a: "open" } : { type: "step" }) }, 700)
  }
  useEffect(() => () => clearTimeout(timer.current), [])
  // "Levar até o merge": runs merge, deploy and conclude as soon as each one is unblocked.
  useEffect(() => { if (auto && running === null && steps < 3) run("MDC"[steps]) })

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || s.resume !== null || typing(e.target)) return
      const k = e.key.toLowerCase()
      if (k === "j") {
        e.preventDefault()
        if (!opened) setForm(true)
        else if (can.J) d({ type: "pr", a: "send" })
      } else if (k.length === 1 && "pmdc".includes(k)) run(k.toUpperCase())
    }
    window.addEventListener("keydown", key)
    return () => window.removeEventListener("keydown", key)
  })

  const submit = () => {
    if (!text.trim()) return
    d({ type: "fix", v: "working" })
  }

  type Row = [key: string | null, name: string, state: "done" | "working" | "stopped" | "waiting" | null, result: string]
  const g = (k: string, i: number, idle: Row[2] = null): Row[2] => (steps > i ? "done" : running === k ? "working" : idle)
  const rows: Row[] = [
    ["P", "Abrir PR", opened ? "done" : running === "P" ? "working" : null, ""],
    ["R", "Revisão dos colegas", !opened ? null : approved ? "done" : rv === "rereview" ? "working" : "stopped",
      !opened ? "" : approved ? "Marina aprovou" : rv === "waiting" ? "Marina está revisando" : rv === "rereview" ? "Marina revisa de novo" : `Marina pediu ${COMMENTS.length} alterações`],
    ...(commented ? [["J", "Ajustes dos agentes", left === 0 ? "done" : busy.length ? "working" : need(csv, done) ? "waiting" : null, left === 0 ? `${COMMENTS.length} de ${COMMENTS.length} respondidos no PR` : busy.length ? "Agentes trabalhando" : sent ? "falta sua decisão" : ""] as Row] : []),
    ["M", "Integrar na main", g("M", 0), steps > 0 ? "sem conflitos" : opened && !canMerge ? (approved ? `${left} comentários abertos` : "espera a aprovação") : ""],
    ["D", "Deploy de preview", g("D", 1), steps > 1 ? "preview no ar" : ""],
    ["C", "Marcar como concluída", g("C", 2), ""],
  ]

  return (
    <div className="mx-auto w-full max-w-[1000px] space-y-8">
      <div className="space-y-3" ref={top}>
        <div className="flex items-start gap-4">
          <div className="min-w-0 flex-1 space-y-2">
            <h3 className="text-sm font-semibold">Revisão do conjunto</h3>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-fg-2">
              <Segments parts={partsOf(task)} />
              <span>{task.done} de {task.total} partes prontas</span>
              <span className="text-fg-3">·</span>
              <span className="text-fg-3">consolidado pelo orquestrador da tarefa · 15:58</span>
            </div>
            {met && <p className="text-fg-2">Ajuste aplicado pelo Agente 2 · estado vazio da tabela</p>}
          </div>
        </div>
        {form && (
          <form
            className="space-y-2"
            onSubmit={(e) => { e.preventDefault(); submit() }}
          >
            <label htmlFor="ajuste" className="text-xs font-medium text-fg-3">O que o orquestrador deve ajustar</label>
            <textarea
              id="ajuste"
              autoFocus
              rows={2}
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape") { e.stopPropagation(); setForm(false) }
                else if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); submit() }
              }}
              className="field-sizing-content block w-full resize-none rounded-md border border-line-strong bg-transparent px-2.5 py-2 text-fg outline-offset-0 focus-visible:outline-2 focus-visible:outline-ring"
            />
            <div className="flex gap-2">
              <Button type="submit" variant="primary" className="h-8 gap-2 px-3">Enviar ajuste <kbd>Ctrl ↵</kbd></Button>
              <Button type="button" className="h-8 gap-2 px-3" onClick={() => setForm(false)}>Cancelar <kbd>Esc</kbd></Button>
            </div>
          </form>
        )}
      </div>

      <section aria-labelledby="r-feito">
        <H id="r-feito">O que foi feito</H>
        <ul className="divide-y divide-line border-y border-line">
          {PARTS.map(([name, n]) => (
            <li key={name} className="flex items-center gap-3 py-2.5">
              <StatusGlyph state="done" />
              <span className="flex-1">{name}</span>
              <span className="text-fg-2">Agente {n}</span>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="r-crit">
        <H id="r-crit" aside="definido quando a tarefa foi planejada">Critério de pronto</H>
        <ul className="divide-y divide-line border-y border-line">
          {criteria(plan).filter((c) => c !== EMPTY_CRITERION).map((c) => (
            <li key={c} className="flex items-center gap-3 py-2.5">
              <StatusGlyph state="done" label="atendido" />
              <span className="flex-1">{c}</span>
            </li>
          ))}
          <li className="flex items-center gap-3 py-2.5">
            <StatusGlyph state={met ? "done" : "waiting"} label={met ? "atendido" : "falta"} />
            <span className={cn("flex-1", !met && "text-amber-ink")}>{EMPTY_CRITERION}</span>
            {!met && <span className="text-amber-ink">falta</span>}
          </li>
        </ul>
      </section>

      <section aria-labelledby="r-diff">
        <H id="r-diff" aside={`${FILES.length} arquivos · +${SUM[0]} −${SUM[1]}`}>Diff único</H>
        <ul className="divide-y divide-line border-y border-line">
          {FILES.map((f) => {
            const on = openFile === f.path
            return (
              <li key={f.path}>
                <button
                  aria-expanded={on}
                  onClick={() => setOpenFile(on ? null : f.path)}
                  className="flex w-full cursor-default items-center gap-3 py-2.5 text-left [@media(hover:hover)_and_(pointer:fine)]:hover:bg-hover"
                >
                  <ChevronRight className={cn("size-3.5 shrink-0 text-fg-3", on && "rotate-90")} aria-hidden />
                  <span className="flex-1 font-mono text-xs">{f.path}</span>
                  <DiffStat add={f.add} del={f.del} max={MAX} />
                </button>
                {on && <div className="border-t border-line"><CodeLines lines={f.diff} from={f.from} /></div>}
              </li>
            )
          })}
        </ul>
      </section>

      <section aria-labelledby="r-test">
        <H id="r-test">Testes</H>
        <p className="flex items-center gap-3 border-y border-line py-2.5">
          <StatusGlyph state="done" />
          42 passando · 0 falhando · 3,1 s
        </p>
      </section>

      {met && (
        <section aria-labelledby="r-fin" className="space-y-3">
          <H id="r-fin">Finalizar</H>
          <ol className="divide-y divide-line border-y border-line">
            {rows.map(([k, name, state, result], i) => (
              <li key={name} className="py-3">
                <div className="flex items-center gap-3">
                  <span className="grid w-4 shrink-0 place-items-center text-fg-3">
                    {state ? <StatusGlyph state={state} label={name} /> : <span aria-hidden>{i + 1}</span>}
                  </span>
                  <span className={cn("flex-1", !state && "text-fg-2")}>{name}</span>
                  {result && <span className="text-fg-2">{result}</span>}
                  {k && k in BTN && state !== "done" && state !== "working" && !(k === "J" && sent) && (
                    <Button variant={can[k] ? "primary" : "outline"} className="h-7 gap-2 px-2.5" disabled={!can[k] || running !== null} onClick={() => (k === "J" ? d({ type: "pr", a: "send" }) : run(k))}>
                      {BTN[k]} <kbd>{k}</kbd>
                    </Button>
                  )}
                  {k && state === "working" && running === k && <span className="text-fg-2">Em andamento</span>}
                </div>
                {k === "P" && opened && (
                  <div className="mt-2 ml-7 space-y-1 text-fg-2">
                    <p className="font-medium text-fg">{PR_TITLE}</p>
                    <ul className="space-y-0.5">{prBody(planCsv).map((l) => <li key={l}>{l}</li>)}</ul>
                  </div>
                )}
                {k === "R" && commented && (
                  <ul className="mt-2 ml-7 divide-y divide-line border-y border-line">
                    {COMMENTS.map((c) => {
                      const ok = done.includes(c.id), work = busy.includes(c.id), need = c.pedro && !csv
                      return (
                        <li key={c.id} className="flex items-start gap-3 py-2">
                          <span className="mt-[3px]">{ok || work || need ? <StatusGlyph state={ok ? "done" : work ? "working" : "waiting"} label={ok ? "respondido" : work ? "em andamento" : "precisa de você"} /> : <PendingGlyph label="ainda não enviado" />}</span>
                          <span className="min-w-0 flex-1">
                            <span className="block font-mono text-xs text-fg-3">{c.file}</span>
                            <span className="block">{c.text}</span>
                          </span>
                          {need ? (
                            <Button variant="outline" className="h-7 px-2.5" onClick={() => d({ type: "view", view: "inbox" })}>Precisa de você · responder</Button>
                          ) : (
                            <span className="text-fg-2">{ok ? "respondido no PR" : work ? `Agente ${c.agent} trabalhando` : `agentes resolvem · Agente ${c.agent}`}</span>
                          )}
                        </li>
                      )
                    })}
                  </ul>
                )}
              </li>
            ))}
          </ol>
        </section>
      )}

      <div className="sticky bottom-0 z-10 -mx-4 -mb-4 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-line bg-surface px-4 py-3 shell:mx-0 shell:-mb-6 shell:px-0" role="region" aria-label="Próximo passo">
        {opened ? (
          <dl className="m-0 flex flex-wrap items-center gap-x-6 gap-y-1">
            <div><dt className="text-xs text-fg-3">Pull request</dt><dd className="m-0 font-medium">#{PR.n}</dd></div>
            {prFacts(s.pr).map(([k, v, ok]) => (
              <div key={k}>
                <dt className="text-xs text-fg-3">{k}</dt>
                <dd className={cn("m-0 flex items-center gap-1.5 font-medium", k === "Comentários abertos" && left > 0 && commented && !csv && "text-amber-ink")}>
                  {ok && <StatusGlyph state="done" />}{v}
                </dd>
              </div>
            ))}
          </dl>
        ) : (
          <p className="m-0 flex-1 text-fg-2">{met ? "Ajuste aplicado. O PR ainda não foi aberto." : "Falta o estado vazio da tabela antes de abrir o PR."}</p>
        )}
        <div className="ml-auto flex items-center gap-2">
          {!met ? (
            <Button variant="primary" className="h-8 gap-2 px-3" onClick={() => { setForm(true); top.current?.scrollIntoView({ block: "start" }) }}>Pedir ajustes <kbd>J</kbd></Button>
          ) : steps === 3 ? (
            <span className="text-fg-2">Entregue</span>
          ) : next ? (
            <Button variant="primary" className="h-8 gap-2 px-3" disabled={running !== null} onClick={() => (next === "J" ? d({ type: "pr", a: "send" }) : run(next))}>{BTN[next]} <kbd>{next}</kbd></Button>
          ) : (
            <span className="text-fg-2">{running || busy.length ? "Em andamento" : rv === "waiting" || rv === "rereview" ? "Espera Marina" : need(csv, done) ? "Falta sua decisão sobre o CSV" : ""}</span>
          )}
          {met && opened && steps < 3 && (
            <Button variant="outline" className="h-8 px-3" disabled={auto} onClick={() => d({ type: "pr", a: "auto" })}>
              {auto ? (canMerge ? "Levando até o merge" : "Espera a aprovação") : "Levar até o merge"}
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
