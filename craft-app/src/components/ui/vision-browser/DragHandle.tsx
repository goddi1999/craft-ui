import type { ComponentProps } from 'react'

import { cn } from '@/lib/utils'

type DragHandleProps = ComponentProps<'button'> & { isShown: boolean; isHeld: boolean }

/** The bar under the window. It says that the browser can be moved; the area around it counts too. */
export const DragHandle = ({ isShown, isHeld, className, ...props }: DragHandleProps) => (
  <button
    type="button"
    aria-label="Move the browser"
    data-slot="vision-browser-handle"
    inert={!isShown}
    className={cn(
      'group/handle absolute top-full left-1/2 grid h-16 w-64 -translate-x-1/2 cursor-grab touch-none place-items-center rounded-full outline-none transition-opacity duration-300 ease-out active:cursor-grabbing',
      !isShown && 'opacity-0',
      className,
    )}
    {...props}
  >
    <span
      className={cn(
        'h-2.5 w-36 rounded-full bg-background/70 shadow-md ring-foreground/10 transition-[scale,background-color] duration-200 ease-out group-focus-visible/handle:ring-4 group-focus-visible/handle:ring-ring group-hover/handle:scale-x-115 group-hover/handle:bg-background motion-reduce:transition-none',
        isHeld && 'scale-x-90 bg-background',
      )}
    />
  </button>
)
