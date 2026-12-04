import type { ReactNode } from "react"

const KIND = { "": "hl-a", "!": "hl-x", "+": "hl-ok" } as const

/** Inline emphasis: [[text]] blue (concept), [[!text]] red (problem), [[+text]] green (delivered). */
export function hl(text: string): ReactNode[] {
  return text.split(/\[\[([!+]?)(.+?)\]\]/g).map((p, i, a) =>
    i % 3 === 2 ? <span key={i} className={`hl ${KIND[a[i - 1] as keyof typeof KIND]}`}>{p}</span> : i % 3 === 1 ? null : p,
  )
}
