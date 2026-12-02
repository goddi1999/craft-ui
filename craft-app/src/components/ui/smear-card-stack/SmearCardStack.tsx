import { animate, AnimatePresence, useMotionValue, useReducedMotion } from 'motion/react'
import { useCallback, useId, useRef, useState, type KeyboardEvent } from 'react'

import { cn } from '@/lib/utils'

import { PULSE_PULL, PULSE_SPRING, RETURN_SPRING } from './smear-card-stack.constants'
import { SmearCard, type CardHandle, type ExitCustom } from './smear-card-stack-parts'
import type { SmearCardStackProps } from './smear-card-stack.types'
import { backColor } from './smear-card-stack.utils'

/** Cards drawn at once: the top one, the one that flips up next, and one more behind. */
const VISIBLE = 3

/**
 * A looping stack of cards. Swipe or tap the top card to send it off; the next one turns
 * over. Pull up or down to stretch it into a rainbow smear. Arrow keys work too: left and
 * right send the card off, up and down smear it.
 */
export function SmearCardStack({
  items,
  onSwipe,
  threshold = 90,
  smear = true,
  trailStretch = 0.7,
  label = 'Card stack',
  className,
  style,
  ...props
}: SmearCardStackProps) {
  const reduced = useReducedMotion() ?? false
  const hintId = useId()
  const [state, setState] = useState<{ n: number; exit: ExitCustom }>({
    n: 0,
    exit: { dir: 1, distance: 600, reduced },
  })
  const rootRef = useRef<HTMLDivElement>(null)
  const pull = useMotionValue(0)
  const handles = useRef(new Map<number, CardHandle>())

  const register = useCallback((n: number, handle: CardHandle) => {
    const map = handles.current
    map.set(n, handle)
    return () => {
      if (map.get(n) === handle) map.delete(n)
    }
  }, [])

  const count = items.length
  const top = state.n

  const throwTop = (dir: 1 | -1) => {
    if (!count) return
    const rect = rootRef.current?.getBoundingClientRect()
    const distance = rect ? Math.max(window.innerWidth - rect.left, rect.right) + 40 : 800
    onSwipe?.(items[top % count], dir === 1 ? 'right' : 'left')
    pull.set(0)
    setState({ n: top + 1, exit: { dir, distance, reduced } })
  }

  const pulse = (dir: 1 | -1) => {
    const handle = handles.current.get(top)
    if (!handle || reduced || !smear) return
    const pull = animate(handle.y, dir * handle.height() * PULSE_PULL, PULSE_SPRING)
    pull.then(() => animate(handle.y, 0, RETURN_SPRING))
  }

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const keys: Record<string, () => void> = {
      ArrowRight: () => throwTop(1),
      ArrowLeft: () => throwTop(-1),
      Enter: () => throwTop(1),
      ' ': () => throwTop(1),
      ArrowDown: () => pulse(1),
      ArrowUp: () => pulse(-1),
    }
    const run = keys[event.key]
    if (!run) return
    event.preventDefault()
    run()
  }

  if (!count) return null

  const cards = Array.from({ length: VISIBLE }, (_, offset) => top + VISIBLE - 1 - offset)
  const current = items[top % count]

  return (
    <div
      ref={rootRef}
      data-slot="smear-card-stack"
      role="group"
      aria-roledescription="card stack"
      aria-label={label}
      aria-describedby={hintId}
      tabIndex={0}
      onKeyDown={onKeyDown}
      className={cn(
        'relative aspect-[3/4] w-56 select-none rounded-[7cqw] outline-none [container-type:inline-size] focus-visible:ring-2 focus-visible:ring-black/30 focus-visible:ring-offset-8 focus-visible:ring-offset-transparent',
        className,
      )}
      style={style}
      {...props}
    >
      <AnimatePresence custom={state.exit} initial={false}>
        {cards.map((n) => (
          <SmearCard
            key={n}
            n={n}
            item={items[n % count]}
            color={items[n % count].color ?? backColor(n)}
            faceUp={n === top}
            interactive={n === top}
            reduced={reduced}
            smear={smear}
            trailStretch={trailStretch}
            threshold={threshold}
            pull={pull}
            onThrow={throwTop}
            register={register}
          />
        ))}
      </AnimatePresence>

      <p id={hintId} className="sr-only">
        Left or right arrow sends the top card off. Up or down arrow stretches it.
      </p>
      <p className="sr-only" aria-live="polite">
        {current.label ?? `Card ${(top % count) + 1} of ${count}`}
      </p>
    </div>
  )
}
