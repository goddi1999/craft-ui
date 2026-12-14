import { useReducedMotion } from 'motion/react'
import { useState, type FocusEvent } from 'react'

import { cn } from '@/lib/utils'

import { CarouselCard, CarouselChip } from './chip-carousel-parts'
import { DEFAULT_ITEMS, INTERVAL } from './chip-carousel.constants'
import type { ChipCarouselProps } from './chip-carousel.types'
import { accentVars, shortestOffset, wrap, wrapsAround } from './chip-carousel.utils'
import { useAutoplay } from './use-autoplay'

const fade = 'pointer-events-none absolute inset-x-0 z-40 h-12 @min-[720px]:h-16'

/**
 * A coloured panel of pill chips that scroll on a loop beside a stack of photo cards. It moves
 * to the next item every few seconds and pauses while you hover or focus it; a chip jumps
 * straight to its card, the short way round.
 */
export function ChipCarousel({
  items = DEFAULT_ITEMS,
  accent = 'blue',
  interval = INTERVAL,
  autoPlay = true,
  index,
  defaultIndex = 0,
  onIndexChange,
  className,
  style,
  onPointerEnter,
  onPointerLeave,
  onFocus,
  onBlur,
  ...props
}: ChipCarouselProps) {
  const reduced = useReducedMotion() === true
  const len = items.length
  const [inner, setInner] = useState(defaultIndex)
  const current = wrap(index ?? inner, len)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)

  // the index before the last change, to tell which chips crossed the seam of the loop
  const [seen, setSeen] = useState({ current, previous: current })
  if (seen.current !== current) setSeen({ current, previous: seen.current })
  const previous = seen.current !== current ? seen.current : seen.previous

  const handleChange = (next: number) => {
    const wrapped = wrap(next, len)
    if (wrapped === current) return
    if (index === undefined) setInner(wrapped)
    onIndexChange?.(wrapped)
  }

  useAutoplay(autoPlay && len > 1 && !hovered && !focused, interval, current, () =>
    handleChange(current + 1),
  )

  const handleFocus = (event: FocusEvent<HTMLDivElement>) => {
    setFocused(true)
    onFocus?.(event)
  }

  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false)
    onBlur?.(event)
  }

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      {...props}
      data-slot="chip-carousel"
      data-accent={accent}
      data-paused={hovered || focused || undefined}
      className={cn('@container mx-auto w-full max-w-7xl', className)}
      style={{ ...accentVars(accent), ...style }}
      onPointerEnter={(event) => {
        setHovered(true)
        onPointerEnter?.(event)
      }}
      onPointerLeave={(event) => {
        setHovered(false)
        onPointerLeave?.(event)
      }}
      onFocus={handleFocus}
      onBlur={handleBlur}
    >
      <div className="relative flex min-h-140 flex-col overflow-hidden rounded-[2.5rem] border border-border/40 @min-[720px]:aspect-video @min-[720px]:min-h-0 @min-[720px]:flex-row @min-[720px]:rounded-[4rem]">
        <div className="relative z-30 flex h-70 w-full shrink-0 flex-col items-start justify-center overflow-hidden bg-(--chip-accent) px-8 @min-[720px]:h-auto @min-[720px]:w-[40%] @min-[720px]:px-16">
          <div
            className={cn(
              fade,
              'top-0 bg-linear-to-b from-(--chip-accent) via-(--chip-accent)/80 to-transparent',
            )}
          />
          <div
            className={cn(
              fade,
              'bottom-0 bg-linear-to-t from-(--chip-accent) via-(--chip-accent)/80 to-transparent',
            )}
          />
          <div
            role="group"
            aria-label="Choose an item"
            className="relative z-20 flex size-full items-center justify-center @min-[720px]:justify-start"
          >
            {items.map((item, position) => (
              <CarouselChip
                key={item.id}
                item={item}
                offset={shortestOffset(position, current, len)}
                jumped={wrapsAround(position, current, previous, len)}
                reduced={reduced}
                onSelect={() => handleChange(position)}
              />
            ))}
          </div>
        </div>

        <div className="relative flex min-h-105 flex-1 items-center justify-center overflow-hidden border-t border-border/20 bg-secondary/30 px-6 py-12 @min-[720px]:min-h-0 @min-[720px]:border-t-0 @min-[720px]:border-l @min-[720px]:px-10 @min-[720px]:py-16">
          <div className="relative flex aspect-4/5 w-full max-w-105 items-center justify-center">
            {items.map((item, position) => (
              <CarouselCard
                key={item.id}
                item={item}
                position={position}
                offset={shortestOffset(position, current, len)}
                reduced={reduced}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
