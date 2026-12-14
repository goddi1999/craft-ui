import { useReducedMotion } from 'motion/react'
import { useState } from 'react'

import { cn } from '@/lib/utils'

import { FAN, MAX_VISIBLE, SCALE_STEP, SENSITIVITY, TILT } from './card-stack.constants'
import { StackCard } from './card-stack-parts'
import type { CardStackProps } from './card-stack.types'
import { leanOf, sendToBack, toLength } from './card-stack.utils'

/**
 * A fanned stack of photo cards. Drag the top card and it tilts towards the pointer in 3D;
 * let go far enough, or click it, and it slides to the back while the rest move up.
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
  maxVisible = MAX_VISIBLE,
  cardClassName,
  className,
  style,
  onSwipe,
  ...props
}: CardStackProps) {
  const reduced = useReducedMotion() === true
  // the order the user has shuffled to; a new `items` list starts over
  const [shuffle, setShuffle] = useState({ items, deck: items })
  const deck = shuffle.items === items ? shuffle.deck : items
  const visible = deck.slice(-maxVisible)
  const width = toLength(cardWidth)
  const height = toLength(cardHeight) ?? width

  const handleSendToBack = (id: string | number) => {
    const index = items.findIndex((item) => item.id === id)
    if (index >= 0) onSwipe?.(items[index], index)
    setShuffle({ items, deck: sendToBack(deck, id) })
  }

  return (
    <div
      {...props}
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
            reduced={reduced}
            label={`Card ${items.indexOf(item) + 1} of ${items.length}. Send to the back`}
            className={cardClassName}
            onSendToBack={() => handleSendToBack(item.id)}
          />
        )
      })}
    </div>
  )
}
