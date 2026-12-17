import { useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from 'react'

import { cn } from '@/lib/utils'

import './card-swap.css'
import { EVERY, MAX_VISIBLE, MIN_EVERY } from './card-swap.constants'
import type { CardSwapProps } from './card-swap.types'
import { toDepth, toLayout, toSlot } from './card-swap.utils'
import { useDragToBack } from './use-drag-to-back'

/**
 * A slanted stack of photo cards in depth. Press the front card, or drag and fling it, and it
 * travels to the back behind the others while they step forward.
 */
export function CardSwap({
  items,
  auto = false,
  every = EVERY,
  maxVisible = MAX_VISIBLE,
  className,
  style,
  ...props
}: CardSwapProps) {
  const reduced = useReducedMotion() === true
  const root = useRef<HTMLDivElement>(null)
  const cards = useRef<(HTMLButtonElement | null)[]>([])
  // a swap only ever moves the front card to the back, so counting them gives the whole order
  const [turns, setTurns] = useState(0)
  const swap = () => setTurns((current) => current + 1)
  const drag = useDragToBack(swap)

  const running = auto && !reduced && items.length > 1
  useEffect(() => {
    if (!running) return
    // `turns` starts the wait again, so a swap by hand is not followed by another at once
    const timer = window.setInterval(
      () => {
        const busy = root.current?.matches(':hover, :focus-within, :active')
        if (!busy && !document.hidden) setTurns((current) => current + 1)
      },
      Math.max(MIN_EVERY, every) * 1000,
    )
    return () => window.clearInterval(timer)
  }, [running, every, turns])

  // a pointer has been handled by the drag; what is left are the keyboard and screen readers
  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (event.detail !== 0) return
    swap()
    cards.current[(turns + 1) % items.length]?.focus({ preventScroll: true })
  }

  const visible = Math.max(1, Math.min(maxVisible, items.length))
  const layout = toLayout(visible)

  return (
    <div
      {...props}
      ref={root}
      role="group"
      data-slot="card-swap"
      className={cn('relative max-w-full select-none', className)}
      style={{ ...layout.root, ...style }}
    >
      <div className="absolute perspective-[900px]" style={layout.stage}>
        {items.map((item, index) => {
          const depth = toDepth(index, turns, items.length)
          const front = depth === 0
          return (
            <button
              key={item.id}
              ref={(element) => {
                cards.current[index] = element
              }}
              type="button"
              data-slot="card-swap-card"
              data-front={front || undefined}
              aria-label={`${item.title}, card ${index + 1} of ${items.length}. Send to the back`}
              aria-hidden={!front || undefined}
              tabIndex={front ? 0 : -1}
              className={cn(
                'absolute inset-0 overflow-hidden rounded-3xl bg-muted shadow-xl ring-1 ring-foreground/10 outline-none focus-visible:ring-3 focus-visible:ring-ring',
                front
                  ? 'cursor-grab touch-none active:cursor-grabbing'
                  : 'pointer-events-none',
              )}
              style={
                {
                  // the paint order changes at once: a card sent back travels behind the others
                  zIndex: items.length - depth,
                  opacity: depth < visible ? 1 : 0,
                  '--card-slot': toSlot(Math.min(depth, visible - 1)),
                } as CSSProperties
              }
              onClick={handleClick}
              {...(front && drag)}
            >
              <img src={item.image} alt="" draggable={false} className="size-full object-cover" />
              <span className="absolute bottom-3 left-3 rounded-full bg-black/40 px-3 py-1 text-sm font-medium text-white backdrop-blur-md">
                {item.title}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
