import { useReducedMotion } from 'motion/react'
import { useImperativeHandle, useLayoutEffect, useRef, useState } from 'react'

import { cn } from '@/lib/utils'

import { ARROWS, FAN, MAX_VISIBLE, SCALE_STEP, SENSITIVITY, TILT } from './card-stack.constants'
import { StackCard, type Nudge } from './card-stack-parts'
import type { ArrowKey, CardStackItem, CardStackProps } from './card-stack.types'
import { bringToTop, leanOf, sendToBack, toLength } from './card-stack.utils'
import { useArrowKeys } from './use-arrow-keys'

type Shuffle = {
  items: readonly CardStackItem[]
  deck: readonly CardStackItem[]
  /** The card an arrow key moved last. */
  nudge?: Nudge & { id: CardStackItem['id'] }
}

/**
 * A fanned stack of photo cards. Drag the top card and it tilts towards the pointer in 3D;
 * let go far enough, or click it, and it slides to the back while the rest move up. The arrow keys
 * go through the cards in both directions.
 */
export function CardStack({
  items,
  cardWidth,
  cardHeight,
  sensitivity = SENSITIVITY,
  randomRotation = true,
  fan = FAN,
  tilt = TILT,
  sendToBackOnClick = true,
  arrowKeys = true,
  maxVisible = MAX_VISIBLE,
  cardClassName,
  className,
  style,
  ref,
  onSwipe,
  ...props
}: CardStackProps) {
  const reduced = useReducedMotion() === true
  // the order the user has shuffled to; a new `items` list starts over
  const [shuffle, setShuffle] = useState<Shuffle>({ items, deck: items })
  const deck = shuffle.items === items ? shuffle.deck : items
  const visible = deck.slice(-maxVisible)
  const width = toLength(cardWidth)
  const height = toLength(cardHeight) ?? width

  const root = useRef<HTMLDivElement>(null)
  useImperativeHandle(ref, () => root.current as HTMLDivElement, [])

  const handleSendToBack = (id: string | number, nudge?: Nudge) => {
    const index = items.findIndex((item) => item.id === id)
    if (index >= 0) onSwipe?.(items[index], index)
    setShuffle({ items, deck: sendToBack(deck, id), nudge: nudge && { ...nudge, id } })
  }
  const handleArrow = (key: ArrowKey) => {
    if (deck.length < 2) return
    const { x, y, step } = ARROWS[key]
    if (step === 'next') handleSendToBack(deck[deck.length - 1].id, { x, y })
    else setShuffle({ items, deck: bringToTop(deck), nudge: { x, y, id: deck[0].id } })
  }
  useArrowKeys(root, arrowKeys, handleArrow)

  // the focus goes along to the new top card, or the next key would reach a hidden one
  const topId = deck.at(-1)?.id
  useLayoutEffect(() => {
    if (!root.current?.contains(document.activeElement)) return
    const top = root.current.querySelector<HTMLElement>(
      '[data-slot="card-stack-card"][tabindex="0"]',
    )
    top?.focus({ preventScroll: true })
  }, [topId])

  return (
    <div
      {...props}
      ref={root}
      data-slot="card-stack"
      data-count={items.length}
      className={cn('relative aspect-square w-75 max-w-full perspective-[600px]', className)}
      style={{ width, height, ...style }}
    >
      {visible.map((item, index) => {
        const depth = visible.length - 1 - index
        const lean = randomRotation ? leanOf(item.id, items.indexOf(item)) : 0
        return (
          <StackCard
            key={item.id}
            item={item}
            depth={depth}
            rotate={depth * fan + lean}
            scale={1 - depth * SCALE_STEP}
            tilt={tilt}
            sensitivity={sensitivity}
            clickable={sendToBackOnClick}
            arrowKeys={arrowKeys}
            nudge={shuffle.nudge?.id === item.id ? shuffle.nudge : undefined}
            reduced={reduced}
            label={`Card ${items.indexOf(item) + 1} of ${items.length}${sendToBackOnClick ? '. Send to the back' : ''}`}
            className={cardClassName}
            onSendToBack={() => handleSendToBack(item.id)}
          />
        )
      })}
    </div>
  )
}
