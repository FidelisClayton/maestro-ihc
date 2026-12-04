/** Tiny Python tokenizer: sugar-high only knows JavaScript keywords. Classes map to colors in deck.css. */
const KW = new Set("def return if elif else for while in not and or is import from as class with try except finally raise pass lambda yield assert del global nonlocal".split(" "))
const CONST = new Set(["None", "True", "False"])
const RE = /(#.*)|("""[\s\S]*?(?:"""|$)|[fbr]?"(?:\\.|[^"\\\n])*(?:"|$)|[fbr]?'(?:\\.|[^'\\\n])*(?:'|$))|(@\w[\w.]*)|(\d[\d_]*(?:\.\d+)?)|([A-Za-z_]\w*)|([^\sA-Za-z_\d]+)/g
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")

export function hlPy(src: string): string {
  let out = ""
  let last = 0
  let prev = ""
  for (const m of src.matchAll(RE)) {
    const i = m.index!
    out += esc(src.slice(last, i))
    last = i + m[0].length
    const [x, com, str, deco, num, id, sign] = m
    let c = ""
    if (com) c = "m"
    else if (str) c = "s"
    else if (deco) c = "e"
    else if (num) c = "c"
    else if (id) {
      if (KW.has(id)) c = "k"
      else if (CONST.has(id)) c = "c"
      else if (prev === "def" || prev === "class") c = "e"
      else if (prev === ".") c = src[last] === "(" ? "e" : "p"
      else if (src[last] === "(") c = "e"
    } else if (sign) c = "g"
    out += c ? `<span class="t t-${c}">${esc(x)}</span>` : `<span class="t">${esc(x)}</span>`
    prev = id ?? (sign === "." ? "." : prev === "." && !id ? "" : "")
  }
  return out + esc(src.slice(last))
}

export type Ty = { text: string; at: number[]; start: number; end: number }

function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Human typing schedule: time (ms) at which each character appears. Short pauses at newlines only; indentation is fast. */
/** Typing speed knobs: characters per second for code, and for what the user types into a chat. */
export const CODE_CPS = 80
export const CHAT_CPS = 45

export function script(text: string, start = 0, cps = CODE_CPS): Ty {
  const r = rng(text.length * 31 + 7)
  const base = 1000 / cps
  let t = start
  let lead = true
  const at: number[] = []
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    let d: number
    if (c === "\n") {
      d = base + 70 + r() * 90
      lead = true
    } else if (c === " " && lead) d = 14
    else {
      lead = false
      d = base * (0.65 + r() * 0.7)
      if (c === " ") d *= 0.7
    }
    t += d
    at.push(t)
  }
  return { text, at, start, end: t }
}

export function shown(s: Ty, t: number) {
  let n = 0
  while (n < s.at.length && s.at[n] <= t) n++
  return s.text.slice(0, n)
}
