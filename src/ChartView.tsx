import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import type { Part } from "./thread"

const tick = { fill: "var(--fg-3)", fontSize: 11 }
const axis = { stroke: "var(--line-strong)" }
const label = (value: string, position: "insideBottom" | "insideLeft") => ({
  value, position, fill: "var(--fg-3)", fontSize: 11, ...(position === "insideLeft" ? { angle: -90, offset: 12, style: { textAnchor: "middle" as const } } : { offset: -2 }),
})
const tip = {
  contentStyle: { background: "var(--popover)", border: "1px solid var(--line-strong)", borderRadius: 8, fontSize: 12, boxShadow: "var(--shadow-tip)" },
  labelStyle: { color: "var(--fg-2)", marginBottom: 2 },
  itemStyle: { color: "var(--fg)", padding: 0 },
}

/** Recharts, colored by the chart palette tokens. Single series, so no legend; the axes carry the labels. */
export default function ChartView({ part }: { part: Extract<Part, { k: "chart" }> }) {
  const animate = !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  const fmt = (v: unknown) => [`${Number(v).toLocaleString("pt-BR")} ${part.unit}`, part.y] as [string, string]
  const common = { data: part.data, margin: { top: 8, right: 12, bottom: 22, left: 4 } }
  const axes = (
    <>
      <CartesianGrid vertical={false} stroke="var(--line)" />
      <XAxis dataKey="name" tick={tick} axisLine={axis} tickLine={false} height={40} label={label(part.x, "insideBottom")} />
      <YAxis tick={tick} axisLine={false} tickLine={false} width={48} label={label(part.y, "insideLeft")} />
      <Tooltip {...tip} formatter={fmt} cursor={{ fill: "var(--hover)", stroke: "none" }} />
    </>
  )
  return (
    <ResponsiveContainer width="100%" height={210}>
      {part.kind === "line" ? (
        <LineChart {...common}>
          {axes}
          <Line dataKey="value" stroke="var(--c1)" strokeWidth={2} dot={{ r: 3, fill: "var(--c1)", stroke: "var(--surface)", strokeWidth: 1.5 }} isAnimationActive={animate} animationDuration={500} />
        </LineChart>
      ) : (
        <BarChart {...common}>
          {axes}
          <Bar dataKey="value" fill="var(--c1)" radius={[3, 3, 0, 0]} maxBarSize={44} isAnimationActive={animate} animationDuration={500}>
            {part.kind === "bars" && part.data.map((d, i) => <Cell key={d.name} fill={`var(--c${i + 1})`} />)}
          </Bar>
        </BarChart>
      )}
    </ResponsiveContainer>
  )
}
