import {
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useTransform,
  type MotionValue,
} from 'motion/react'
import { useEffect, useRef, type PointerEvent as ReactPointerEvent } from 'react'

import {
  AXIS_LOCK_PX,
  DRAG_ROTATE,
  DRAG_TURN,
  DRAG_TURN_MAX,
  FLIP_SPRING,
  PULL_MAX,
  PULL_TILT,
  PULL_TILT_MAX,
  RETURN_SPRING,
  TAP_PX,
  THROW_SPRING,
  THROW_VELOCITY,
  TRAIL_LAYERS,
  TRAIL_TAPER,
} from './smear-card-stack.constants'
import type { SmearCardStackItem } from './smear-card-stack.types'
import { clamp, rubberBand, trailColor } from './smear-card-stack.utils'

/** What the stack needs from the top card to smear it from the keyboard. */
export type CardHandle = { y: MotionValue<number>; height: () => number }

/** Passed to the leaving card through AnimatePresence. */
export type ExitCustom = { dir: 1 | -1; distance: number; reduced: boolean }

// lower n sits higher, so a card that is leaving stays above the one turning over
const Z_TOP = 1_000_000

const exitVariants = {
  exit: ({ dir, distance, reduced }: ExitCustom) =>
    reduced
      ? { opacity: 0, transition: { duration: 0.18 } }
      : { x: dir * distance, transition: THROW_SPRING },
}

type Drag = {
  pointer: number
  startX: number
  startY: number
  axis: 'x' | 'y' | null
  height: number
}

type TrailLayerProps = { y: MotionValue<number>; index: number; stretch: number }

/** One slice of the smear. It sits `(1 + stretch)·pull·(1 − t)` behind the card. */
function TrailLayer({ y, index, stretch }: TrailLayerProps) {
  const t = index / TRAIL_LAYERS
  const transform = useTransform(y, (pull) => {
    const offset = -(1 + stretch) * pull * (1 - t)
    const scale = 1 - TRAIL_TAPER * (1 - t)
    return `translateY(${offset}px) scaleX(${scale})`
  })
  return (
    <motion.div
      aria-hidden
      className="absolute inset-0 rounded-[7cqw]"
      style={{ transform, backgroundColor: trailColor(t) }}
    />
  )
}

type CardProps = {
  n: number
  item: SmearCardStackItem
  color: string
  faceUp: boolean
  interactive: boolean
  reduced: boolean
  smear: boolean
  trailStretch: number
  threshold: number
  /** The top card's pull, shared so the cards behind hide while it smears. */
  pull: MotionValue<number>
  onThrow: (dir: 1 | -1) => void
  register: (n: number, handle: CardHandle) => () => void
}

/** One card: a coloured back, a white face, and the smear that only shows while pulled. */
export function SmearCard({
  n,
  item,
  color,
  faceUp,
  interactive,
  reduced,
  smear,
  trailStretch,
  threshold,
  pull,
  onThrow,
  register,
}: CardProps) {
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const rotate = useTransform(x, (value) => value * DRAG_ROTATE)
  const rotateY = useTransform(x, (value) => clamp(-value * DRAG_TURN, -DRAG_TURN_MAX, DRAG_TURN_MAX))
  const rotateX = useTransform(y, (value) => clamp(-value * PULL_TILT, -PULL_TILT_MAX, PULL_TILT_MAX))
  const trailOpacity = useTransform(y, (value) => (Math.abs(value) > 0.5 ? 1 : 0))
  // the cards behind step out of sight while the top one smears, as in the reference
  const hidden = useTransform(pull, (value) => (Math.abs(value) > 0.5 ? 0 : 1))
  useMotionValueEvent(y, 'change', (value) => {
    if (interactive) pull.set(value)
  })

  const ref = useRef<HTMLDivElement>(null)
  const drag = useRef<Drag | null>(null)

  useEffect(
    () => register(n, { y, height: () => ref.current?.offsetHeight ?? 0 }),
    [n, register, y],
  )

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!interactive || drag.current || event.button !== 0) return
    event.currentTarget.setPointerCapture(event.pointerId)
    drag.current = {
      pointer: event.pointerId,
      startX: event.clientX - x.get(),
      startY: event.clientY - y.get(),
      axis: null,
      height: ref.current?.offsetHeight ?? 200,
    }
  }

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const active = drag.current
    if (!active || active.pointer !== event.pointerId) return
    const dx = event.clientX - active.startX
    const dy = event.clientY - active.startY
    if (!active.axis) {
      if (Math.hypot(dx, dy) < AXIS_LOCK_PX) return
      active.axis = Math.abs(dx) >= Math.abs(dy) || !smear || reduced ? 'x' : 'y'
    }
    if (active.axis === 'x') x.set(dx)
    else y.set(rubberBand(dy, active.height * PULL_MAX))
  }

  const onPointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    const active = drag.current
    if (!active || active.pointer !== event.pointerId) return
    drag.current = null
    const moved = Math.hypot(event.clientX - active.startX, event.clientY - active.startY)

    if (!active.axis && moved < TAP_PX) {
      onThrow(1)
      return
    }
    if (active.axis === 'x') {
      const dx = x.get()
      const velocity = x.getVelocity()
      if (Math.abs(dx) > threshold || Math.abs(velocity) > THROW_VELOCITY) {
        onThrow((Math.abs(velocity) > THROW_VELOCITY ? Math.sign(velocity) : Math.sign(dx)) as 1 | -1)
        return
      }
    }
    animate(x, 0, RETURN_SPRING)
    animate(y, 0, RETURN_SPRING)
  }

  return (
    <motion.div
      ref={ref}
      data-slot="smear-card"
      variants={exitVariants}
      exit="exit"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      className={
        interactive
          ? 'absolute inset-0 cursor-grab touch-none active:cursor-grabbing'
          : 'pointer-events-none absolute inset-0'
      }
      style={{ x, y, rotate, rotateX, rotateY, transformPerspective: 520, opacity: interactive ? 1 : hidden, zIndex: Z_TOP - n }}
    >
      {smear ? (
        <motion.div aria-hidden className="absolute inset-0" style={{ opacity: trailOpacity }}>
          {Array.from({ length: TRAIL_LAYERS }, (_, index) => (
            <TrailLayer key={index} y={y} index={index} stretch={trailStretch} />
          ))}
        </motion.div>
      ) : null}

      {/* the card itself: white face up, coloured back down */}
      <motion.div
        initial={false}
        animate={{ rotateY: faceUp ? 0 : 180 }}
        transition={reduced ? { duration: 0 } : faceUp ? FLIP_SPRING : { duration: 0 }}
        className="absolute inset-0 [transform-style:preserve-3d]"
        style={{ transformPerspective: 900 }}
      >
        <div
          aria-hidden={!faceUp}
          className="absolute inset-0 grid place-items-center overflow-hidden rounded-[7cqw] bg-white text-[#111] shadow-[0_0_0_.5px_rgb(0_0_0/.04),0_3cqw_8cqw_-1cqw_rgb(0_0_0/.22)] [backface-visibility:hidden]"
        >
          {item.content}
        </div>
        <div
          aria-hidden
          className="absolute inset-0 rounded-[7cqw] shadow-[0_3cqw_8cqw_-1cqw_rgb(0_0_0/.2)] [backface-visibility:hidden] [transform:rotateY(180deg)]"
          style={{ backgroundColor: color }}
        />
      </motion.div>
    </motion.div>
  )
}
