import { ChevronLeft, ChevronRight } from 'lucide-react'

import type { StepsWeekSwitcherProps } from './steps-card.types'

const ARROW =
  'grid size-7 place-items-center rounded-lg text-muted-foreground outline-none transition-[transform,color,background-color] duration-150 hover:bg-foreground/6 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.97] disabled:pointer-events-none disabled:opacity-35'

/** The white "‹ 29 Jun – 5 Jul ›" pill. */
export function StepsWeekSwitcher({
  label,
  canPrevious,
  canNext,
  onPrevious,
  onNext,
}: StepsWeekSwitcherProps) {
  return (
    <div
      data-slot="steps-card-week"
      className="inline-flex h-9 items-center gap-1 rounded-xl bg-background px-1 shadow-xs ring-1 ring-border/60"
    >
      <button
        type="button"
        aria-label="Previous week"
        disabled={!canPrevious}
        onClick={onPrevious}
        className={ARROW}
      >
        <ChevronLeft aria-hidden className="size-4" />
      </button>
      <span aria-live="polite" className="px-1 text-sm font-medium whitespace-nowrap tabular-nums">
        {label}
      </span>
      <button
        type="button"
        aria-label="Next week"
        disabled={!canNext}
        onClick={onNext}
        className={ARROW}
      >
        <ChevronRight aria-hidden className="size-4" />
      </button>
    </div>
  )
}
