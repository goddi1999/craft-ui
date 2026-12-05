import { Crown, Flame } from 'lucide-react'
import { motion } from 'motion/react'
import type { KeyboardEvent, Ref } from 'react'

import { accentMix } from '@/components/ui/chart-card'
import { cn } from '@/lib/utils'

import {
  BAR_GROW,
  BAR_RADIUS,
  BAR_STAGGER,
  EASE_OUT,
  MIN_BAR,
  MIX_FLOOR,
  MIX_RANGE,
} from './most-active-days-card.constants'
import type { ActiveDay } from './most-active-days-card.types'
import { ordinal } from './most-active-days-card.utils'

type DayBarProps = {
  day: ActiveDay
  index: number
  /** Busiest value in view; bars are scaled against it. */
  max: number
  /** 1 = busiest, when among the highlighted days. */
  rank: number | undefined
  selected: boolean
  dimmed: boolean
  tabbable: boolean
  reduceMotion: boolean
  format: (value: number) => string
  buttonRef: Ref<HTMLButtonElement>
  onActiveChange: (id: string | null) => void
  onSelect: (id: string) => void
  onFocusIndex: (index: number) => void
  onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => void
}

/** One day: a rounded bar rising from the baseline, a marker over the busiest, the weekday under it. */
export function DayBar({
  day,
  index,
  max,
  rank,
  selected,
  dimmed,
  tabbable,
  reduceMotion,
  format,
  buttonRef,
  onActiveChange,
  onSelect,
  onFocusIndex,
  onKeyDown,
}: DayBarProps) {
  const share = max > 0 ? day.value / max : 0
  const height = Math.max(MIN_BAR, share) * 100
  const fill =
    rank !== undefined ? 'var(--chart-card-accent)' : accentMix(MIX_FLOOR + MIX_RANGE * share)
  const Marker = rank === 1 ? Crown : Flame
  const name = day.fullLabel ?? day.label

  return (
    <button
      ref={buttonRef}
      type="button"
      tabIndex={tabbable ? 0 : -1}
      aria-pressed={selected}
      aria-label={`${name}: ${format(day.value)}${rank !== undefined ? `, ${ordinal(rank).toLowerCase()}` : ''}`}
      onClick={() => onSelect(day.id)}
      onKeyDown={onKeyDown}
      onPointerEnter={() => onActiveChange(day.id)}
      onPointerLeave={() => onActiveChange(null)}
      onFocus={() => {
        onActiveChange(day.id)
        onFocusIndex(index)
      }}
      onBlur={() => onActiveChange(null)}
      className={cn(
        'group/bar flex h-full min-w-0 flex-1 flex-col items-center gap-2 outline-none transition-opacity duration-200 ease-out',
        dimmed && 'opacity-40',
      )}
    >
      {/* top padding leaves room for the marker over a full-height bar */}
      <span className="flex w-full flex-1 items-end pt-6">
        <span className="relative block w-full" style={{ height: `${height}%` }}>
          {rank !== undefined && (
            <Marker
              aria-hidden
              strokeWidth={2.2}
              className="absolute -top-5 left-1/2 size-3.5 -translate-x-1/2 text-(--chart-card-accent)"
            />
          )}
          <motion.span
            className="block size-full transition-transform duration-150 ease-out group-active/bar:scale-[0.97] motion-reduce:group-active/bar:scale-100"
            style={{ background: fill, borderRadius: BAR_RADIUS }}
            // clip-path rises from the baseline without squashing the rounded corners like scaleY
            initial={
              reduceMotion ? false : { clipPath: `inset(92% 0% 0% 0% round ${BAR_RADIUS}px)` }
            }
            animate={{ clipPath: `inset(0% 0% 0% 0% round ${BAR_RADIUS}px)` }}
            transition={{ duration: BAR_GROW, delay: index * BAR_STAGGER, ease: EASE_OUT }}
          />
          {/* selection outline, and the keyboard focus ring; outside the clipped bar */}
          <span
            aria-hidden
            className={cn(
              'pointer-events-none absolute -inset-[3px] border-2 opacity-0 transition-opacity duration-150',
              selected
                ? 'border-foreground/85 opacity-100 group-focus-visible/bar:border-ring'
                : 'border-ring group-focus-visible/bar:opacity-100',
            )}
            style={{ borderRadius: BAR_RADIUS + 3 }}
          />
        </span>
      </span>
      <span
        className={cn(
          'w-full truncate text-center text-xs',
          rank !== undefined || selected ? 'font-medium text-foreground' : 'text-muted-foreground',
        )}
      >
        {day.label}
      </span>
    </button>
  )
}
