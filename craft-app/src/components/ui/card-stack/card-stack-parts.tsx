import { animate, motion, useMotionValue, useTransform, type PanInfo } from 'motion/react'
import { useEffect, type KeyboardEvent, type ReactNode } from 'react'

import { cn } from '@/lib/utils'

import {
  DRAG_ELASTIC,
  NUDGE,
  NUDGE_TIME,
  REDUCED,
  SPRING,
  TILT_REACH,
} from './card-stack.constants'
import type { CardStackItem } from './card-stack.types'

/** Which way a card swings out on its way through the stack: -1, 0 or 1 on each axis. */
export type Nudge = { x: number; y: number }

type StackCardProps = {
  item: CardStackItem
  /** 0 is the top card. */
  depth: number
  rotate: number
  scale: number
  tilt: number
  sensitivity: number
  clickable: boolean
  arrowKeys: boolean
  nudge?: Nudge
  reduced: boolean
  label: string
  className?: string
  onSendToBack: () => void
}

/**
 * One card. Only the top one can be grabbed: it tilts towards the pointer as it moves and
 * springs home on release, unless it went far enough to go to the back.
 */
export function StackCard({
  item,
  depth,
  rotate,
  scale,
  tilt,
  sensitivity,
  clickable,
  arrowKeys,
  nudge,
  reduced,
  label,
  className,
  onSendToBack,
}: StackCardProps) {
  const top = depth === 0
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const reach = reduced ? 0 : tilt
  const rotateX = useTransform(y, [-TILT_REACH, TILT_REACH], [reach, -reach])
  const rotateY = useTransform(x, [-TILT_REACH, TILT_REACH], [-reach, reach])

  // a new nudge object is a new key press, and it goes on from wherever the card is
  useEffect(() => {
    if (!nudge || reduced) return
    // never stopped here: a card that is no longer the last one moved still has to swing home
    animate(x, [x.get(), nudge.x * NUDGE, 0], NUDGE_TIME)
    animate(y, [y.get(), nudge.y * NUDGE, 0], NUDGE_TIME)
  }, [nudge, reduced, x, y])

  const handleDragEnd = (_event: unknown, info: PanInfo) => {
    if (Math.abs(info.offset.x) > sensitivity || Math.abs(info.offset.y) > sensitivity) {
      onSendToBack()
    }
  }
  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'Enter' && event.key !== ' ') return
    event.preventDefault()
    onSendToBack()
  }
  const interactive = top && clickable
  const focusable = top && (clickable || arrowKeys)

  return (
    <motion.div
      data-slot="card-stack-handle"
      data-top={top || undefined}
      className={cn(
        'absolute inset-0 select-none',
        top ? 'cursor-grab touch-none active:cursor-grabbing' : 'pointer-events-none',
      )}
      style={{ x, y, rotateX, rotateY }}
      drag={top}
      dragConstraints={{ top: 0, right: 0, bottom: 0, left: 0 }}
      dragElastic={DRAG_ELASTIC}
      onDragEnd={handleDragEnd}
    >
      <motion.div
        data-slot="card-stack-card"
        data-depth={depth}
        role={interactive ? 'button' : focusable ? 'group' : undefined}
        tabIndex={focusable ? 0 : -1}
        aria-label={focusable ? label : undefined}
        aria-keyshortcuts={top && arrowKeys ? 'ArrowRight ArrowDown ArrowLeft ArrowUp' : undefined}
        aria-hidden={top ? undefined : true}
        onClick={interactive ? onSendToBack : undefined}
        onKeyDown={interactive ? handleKeyDown : undefined}
        initial={false}
        animate={{ rotateZ: rotate, scale }}
        transition={reduced ? REDUCED : SPRING}
        className={cn(
          'relative size-full origin-[90%_90%] overflow-hidden rounded-[20px] border-4 border-card bg-muted shadow-2xl outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 max-sm:rounded-2xl max-sm:border-2',
          className,
          item.className,
        )}
      >
        <CardFace item={item} />
      </motion.div>
    </motion.div>
  )
}

function CardFace({ item }: { item: CardStackItem }): ReactNode {
  if (item.image)
    return (
      <img
        data-slot="card-stack-image"
        src={item.image}
        alt={item.alt ?? ''}
        draggable={false}
        className="pointer-events-none size-full object-cover"
      />
    )
  return item.content ?? null
}
