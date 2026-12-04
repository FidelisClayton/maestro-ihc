import { Check, Clapperboard } from "lucide-react"
import { Popover, PopoverContent, PopoverTrigger } from "~/components/ui/popover"
import { cn } from "~/lib/utils"
import { SCENES } from "./data"
import { useStore } from "./store"

export function ScenesPill() {
  const { s, d } = useStore()
  if (s.pillHidden) return null
  return (
    <div data-scenes className="fixed right-4 bottom-4 z-[55] max-shell:right-3 max-shell:bottom-[calc(3.5rem+env(safe-area-inset-bottom)+0.5rem)]">
      <Popover>
        <PopoverTrigger
          className="flex h-8 cursor-default items-center gap-2 rounded-full max-shell:size-11 max-shell:justify-center max-shell:bg-window max-shell:px-0 border border-dashed border-line-strong bg-window px-3.5 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-hover text-xs font-medium text-fg-2 outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring active:scale-[0.97] motion-safe:transition-transform motion-safe:duration-150"
        >
          <Clapperboard className="size-3.5" aria-hidden />
          <span className="max-shell:sr-only">Cenas</span>
        </PopoverTrigger>
        <PopoverContent className="w-80" data-scenes>
          <p className="px-2.5 pt-1.5 pb-1 text-xs text-fg-3">Cenas do protótipo</p>
          <ul>
            {SCENES.map((sc) => (
              <li key={sc.id}>
                <button
                  className={cn(
                    "flex w-full cursor-default items-center gap-2.5 rounded-lg px-2.5 py-2 text-left outline-offset-0 active:scale-[0.98] motion-safe:transition-transform motion-safe:duration-150 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-hover",
                    s.scene === sc.id && "bg-selected"
                  )}
                  aria-current={s.scene === sc.id}
                  onClick={() => d({ type: "scene", id: sc.id })}
                >
                  <span className="w-11 shrink-0 font-medium">{sc.clock}</span>
                  <span className="flex-1">{sc.label}</span>
                  {s.scene === sc.id && <Check className="size-4" aria-hidden />}
                </button>
              </li>
            ))}
          </ul>
          <p className="kbd-hint mt-1 border-t border-line px-2.5 pt-2 pb-1.5 text-xs text-fg-3">
            <kbd>Shift</kbd> <kbd>S</kbd> oculta este botão
          </p>
        </PopoverContent>
      </Popover>
    </div>
  )
}
