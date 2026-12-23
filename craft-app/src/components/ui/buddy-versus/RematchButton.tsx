import { RotateCcw } from 'lucide-react'

import { cn } from '@/lib/utils'

type RematchButtonProps = {
  /** Round, for the small variants; it can be hit a little outside its edge as well. */
  iconOnly?: boolean
  onClick: () => void
}

export function RematchButton({ iconOnly = false, onClick }: RematchButtonProps) {
  return (
    <button
      type="button"
      aria-label="Rematch"
      onClick={onClick}
      className={cn(
        'relative z-20 inline-flex items-center justify-center gap-2 rounded-full bg-foreground text-sm font-medium text-background',
        'transition-[opacity,scale] duration-150 ease-out outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 active:scale-[0.97] starting:scale-95 starting:opacity-0',
        iconOnly ? 'size-9 ring-1 ring-background/20 after:absolute after:-inset-1' : 'h-10 px-4',
      )}
    >
      <RotateCcw aria-hidden className="size-4" />
      {iconOnly ? null : 'Rematch'}
    </button>
  )
}
