import { hl } from "./hl"
import { Glyph } from "./ui"

const ITEMS = [
  ["Planejar sem ser interrompido", "As perguntas esperam em lote até Pedro chamar."],
  ["Decidir uma vez", "Pedidos iguais viram um cartão, com recomendada e registro."],
  ["Entregar o que começou", "O limite de 3 tarefas ativas e o “Você parou aqui” levam cada uma até o fim."],
]

/** Keys pressed inside the prototype go to the deck, as in AppTour. */
const route = (f: HTMLIFrameElement) =>
  f.contentWindow?.addEventListener(
    "keydown",
    (e) => {
      e.preventDefault()
      e.stopImmediatePropagation()
      window.dispatchEvent(new KeyboardEvent("keydown", { key: e.key, code: e.code, shiftKey: e.shiftKey }))
    },
    true,
  )

/** k0 title, k1 the three takeaways, k2 the takeaways give way to a window with the real Painel. */
export function Close({ k }: { k: number }) {
  const app = k >= 2
  return (
    <>
      <h1 className="rv" data-off={app}>A interface {hl("[[diz o estado]]")}.</h1>
      <ul>
        {ITEMS.map(([t, d], i) => (
          <li key={t} className="rv" data-off={k < 1 || app} style={{ transitionDelay: app ? "0ms" : `${i * 160}ms` }}><Glyph s="done" size={12} /><b>{t}</b><span>{d}</span></li>
        ))}
      </ul>
      <a className="rv" data-off={k < 1 || app} style={{ transitionDelay: app ? "0ms" : "480ms" }} href="./index.html" onClick={(e) => e.stopPropagation()}>Abrir o protótipo</a>
      <div className="cwin" data-on={app} aria-hidden={!app}>
        <div className="cshot"><iframe src="./index.html?scene=s1055&demo=1" title="Protótipo Maestro · Painel" tabIndex={-1} onLoad={(e) => route(e.currentTarget)} /></div>
        <a href="https://fidelisclayton.github.io/maestro-ihc" onClick={(e) => e.stopPropagation()}>fidelisclayton.github.io/maestro-ihc</a>
      </div>
    </>
  )
}
