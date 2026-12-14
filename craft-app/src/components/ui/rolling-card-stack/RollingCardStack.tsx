import { useReducedMotion } from 'motion/react'
import { useState, type FocusEvent, type KeyboardEvent, type PointerEvent } from 'react'

import { cn } from '@/lib/utils'

import { AUTO_PLAY_INTERVAL, STAGE, TIERS } from './rolling-card-stack.constants'
import { Pagination, StackCard } from './rolling-card-stack-parts'
import type { RollingCardStackProps } from './rolling-card-stack.types'
import { depthOf, tierOf, wrapIndex } from './rolling-card-stack.utils'
import { useAutoplay } from './use-autoplay'

/**
 * Feature cards stacked upward, each one further back narrower and higher. Drag the top card
 * sideways, click one behind it, use the dots or the arrow keys to roll the stack.
 */
export function RollingCardStack({
  cards,
  layout = 'desktop',
  autoPlay = false,
  autoPlayInterval = AUTO_PLAY_INTERVAL,
  showPagination = true,
  index,
  defaultIndex = 0,
  onIndexChange,
  className,
  style,
  onKeyDown,
  onPointerEnter,
  onPointerLeave,
  onFocus,
  onBlur,
  ...props
}: RollingCardStackProps) {
  const reduced = useReducedMotion() === true
  const count = cards.length
  const [ownIndex, setOwnIndex] = useState(defaultIndex)
  const active = wrapIndex(index ?? ownIndex, count)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const tiers = TIERS[layout]
  const stage = STAGE[layout]

  const goTo = (next: number) => {
    if (count === 0) return
    const wrapped = wrapIndex(next, count)
    if (wrapped === active) return
    if (index === undefined) setOwnIndex(wrapped)
    onIndexChange?.(wrapped, cards[wrapped])
  }

  const handleNext = () => goTo(active + 1)
  const handlePrev = () => goTo(active - 1)

  const playing = autoPlay && !hovered && !focused && count > 1
  useAutoplay(handleNext, autoPlayInterval, playing)

  // on the root, not `window`, so the page and other stacks keep their arrow keys
  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event)
    if (event.defaultPrevented) return
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      event.preventDefault()
      handleNext()
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      event.preventDefault()
      handlePrev()
    }
  }

  const handlePointerEnter = (event: PointerEvent<HTMLDivElement>) => {
    onPointerEnter?.(event)
    setHovered(true)
  }

  const handlePointerLeave = (event: PointerEvent<HTMLDivElement>) => {
    onPointerLeave?.(event)
    setHovered(false)
  }

  const handleFocus = (event: FocusEvent<HTMLDivElement>) => {
    onFocus?.(event)
    setFocused(true)
  }

  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    onBlur?.(event)
    if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false)
  }

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Card stack"
      tabIndex={0}
      {...props}
      data-slot="rolling-card-stack"
      data-layout={layout}
      data-count={count}
      className={cn(
        'relative flex w-full flex-col items-center rounded-2xl outline-none select-none focus-visible:ring-2 focus-visible:ring-ring',
        className,
      )}
      style={style}
      onKeyDown={handleKeyDown}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      onFocus={handleFocus}
      onBlur={handleBlur}
    >
      <div
        aria-live={playing ? 'off' : 'polite'}
        className="relative max-w-full transition-[width] duration-300"
        style={{ width: stage.width, height: stage.height }}
      >
        {cards.map((card, cardIndex) => {
          const depth = depthOf(cardIndex, active, count)
          return (
            <StackCard
              key={card.id}
              card={card}
              index={cardIndex}
              count={count}
              depth={depth}
              tier={tierOf(tiers, depth)}
              hidden={depth >= tiers.length}
              layout={layout}
              reduced={reduced}
              onSelect={() => goTo(cardIndex)}
              onNext={handleNext}
              onPrev={handlePrev}
            />
          )
        })}
      </div>

      {showPagination && count > 0 && (
        <Pagination
          count={count}
          active={active}
          layout={layout}
          titles={cards.map((card) => card.title)}
          onSelect={goTo}
          onPrev={handlePrev}
          onNext={handleNext}
        />
      )}
    </div>
  )
}
