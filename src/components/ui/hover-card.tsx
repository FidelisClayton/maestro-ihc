import { PreviewCard as P } from "@base-ui/react/preview-card"
import type { ComponentProps, ReactNode } from "react"
import { cn } from "~/lib/utils"

const HoverCard = P.Root

/** Opens on hover or keyboard focus after 150 ms; the popup scales from the trigger. */
function HoverCardTrigger(props: ComponentProps<typeof P.Trigger>) {
  return <P.Trigger delay={150} closeDelay={100} {...props} />
}

function HoverCardContent({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <P.Portal>
      <P.Positioner side="top" align="start" sideOffset={6} className="z-[60]">
        <P.Popup
          className={cn(
            "w-72 origin-(--transform-origin) rounded-xl bg-popover p-3 text-[13px] text-fg shadow-[var(--shadow-pop)] ring-1 ring-line-strong outline-none data-ending-style:scale-[0.97] data-ending-style:opacity-0 data-starting-style:scale-[0.97] data-starting-style:opacity-0 motion-safe:transition-[opacity,transform] motion-safe:duration-150 motion-safe:ease-out",
            className
          )}
        >
          {children}
        </P.Popup>
      </P.Positioner>
    </P.Portal>
  )
}

export { HoverCard, HoverCardContent, HoverCardTrigger }
