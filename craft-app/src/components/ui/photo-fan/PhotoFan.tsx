import { motion, useReducedMotion } from 'motion/react'
import { useState } from 'react'

import { cn } from '@/lib/utils'

import {
  ASPECT,
  CARD_WIDTH,
  INSTANT,
  PERSPECTIVE,
  SPREAD,
  TURN,
  ZOOM,
  ZOOM_SPRING,
} from './photo-fan.constants'
import { FanPhoto } from './photo-fan-parts'
import type { PhotoFanProps } from './photo-fan.types'
import { closedPose, isMouse, openPose } from './photo-fan.utils'

/**
 * A closed stack of photos on a stage. Bring the pointer onto the stage and the stack grows;
 * reach the stack and it turns side-on and deals out in 3D; reach a photo and it lifts with
 * its label. On touch, a tap on a photo opens it.
 */
export function PhotoFan({
  items,
  cardWidth = CARD_WIDTH,
  turn = TURN,
  spread = SPREAD,
  zoom = ZOOM,
  open = false,
  onSelect,
  className,
  onPointerEnter,
  onPointerLeave,
  ...props
}: PhotoFanProps) {
  const reduced = useReducedMotion() === true
  const [near, setNear] = useState(false)
  const [over, setOver] = useState(false)
  const [liftedId, setLiftedId] = useState<string | null>(null)

  const height = cardWidth * ASPECT
  const isOpen = open || over || liftedId !== null

  return (
    <div
      {...props}
      data-slot="photo-fan"
      data-open={isOpen || undefined}
      className={cn('flex items-center justify-center px-6 py-24', className)}
      onPointerEnter={(event) => {
        onPointerEnter?.(event)
        if (isMouse(event)) setNear(true)
      }}
      onPointerLeave={(event) => {
        onPointerLeave?.(event)
        if (isMouse(event)) setNear(false)
      }}
    >
      <motion.div
        initial={false}
        animate={{ transform: `scale(${near || isOpen ? zoom : 1})` }}
        transition={reduced ? INSTANT : ZOOM_SPRING}
        // the padding is the zone that opens the fan, wider than the closed stack
        className="px-8 pt-10 pb-12"
        onPointerEnter={(event) => isMouse(event) && setOver(true)}
        onPointerLeave={(event) => isMouse(event) && setOver(false)}
      >
        <div
          // open photos sit behind this plane, so it must not catch the pointer for them
          className="pointer-events-none relative transform-3d"
          style={{ width: cardWidth, height, perspective: cardWidth * PERSPECTIVE }}
        >
          {items.map((item, index) => {
            const shape = { index, count: items.length, width: cardWidth, turn, spread }
            return (
              <FanPhoto
                key={item.id}
                item={item}
                width={cardWidth}
                height={height}
                transform={isOpen ? openPose(shape) : closedPose(shape)}
                order={items.length - index}
                lifted={liftedId === item.id}
                reduced={reduced}
                onEnter={() => setLiftedId(item.id)}
                onLeave={() => setLiftedId(null)}
                onClick={() => onSelect?.(item, index)}
              />
            )
          })}
        </div>
      </motion.div>
    </div>
  )
}
