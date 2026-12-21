import {
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type MotionValue,
  type PanInfo,
} from 'motion/react'
import { useState, type KeyboardEvent, type ReactNode } from 'react'

import { cn } from '@/lib/utils'

import { GRADES } from './question-tour.constants'
import type { Grade, GradeDirection } from './question-tour.types'

/** Px of drag that counts as a decision; a fast flick decides sooner. */
const THRESHOLD = 90
const FLICK = 600
/** A badge lands like elastic.out(1, 0.3): overshoots, then settles in a few wobbles. */
const ELASTIC = { type: 'spring', duration: 0.6, bounce: 0.55 } as const

/** Every badge lands in the same corner, so the eye knows where to look. */
const BADGE_SPOT = 'top-5 left-5 -rotate-6'

const KEY_DIRECTION: Record<string, GradeDirection> = {
  ArrowLeft: 'left',
  ArrowRight: 'right',
  ArrowUp: 'up',
  ArrowDown: 'down',
}

/** The dominant axis decides; a short flick without travel decides nothing. */
function decide({ offset, velocity }: PanInfo): GradeDirection | null {
  const horizontal = Math.abs(offset.x) >= Math.abs(offset.y)
  const distance = horizontal ? offset.x : offset.y
  const speed = horizontal ? velocity.x : velocity.y
  if (Math.abs(distance) < 24) return null
  if (Math.abs(distance) < THRESHOLD && Math.abs(speed) < FLICK) return null
  if (horizontal) return distance < 0 ? 'left' : 'right'
  return distance < 0 ? 'up' : 'down'
}

function Badge({ grade, className }: { grade: (typeof GRADES)[number]; className?: string }) {
  const Icon = grade.icon
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full bg-foreground px-3 py-1 text-sm font-semibold text-background shadow-lg',
        className,
      )}
    >
      <Icon aria-hidden className="size-4" />
      {grade.label}
    </span>
  )
}

/** Fades in as the card is dragged towards its side. */
function DragBadge({ grade, opacity }: { grade: (typeof GRADES)[number]; opacity: MotionValue }) {
  return (
    <motion.span
      aria-hidden
      style={{ opacity }}
      className={cn('pointer-events-none absolute z-10', BADGE_SPOT)}
    >
      <Badge grade={grade} />
    </motion.span>
  )
}

type FlashCardProps = {
  label: ReactNode
  front: ReactNode
  back: ReactNode
  revealed: boolean
  grade: Grade | null
  onReveal: () => void
  onGrade: (grade: Grade) => void
}

/**
 * Tap to turn the card, then drag it: left Nochmal, down Schwer, up Gut, right Leicht.
 * The card springs back and the chosen grade lands on it as a badge.
 */
export function FlashCard({
  label,
  front,
  back,
  revealed,
  grade,
  onReveal,
  onGrade,
}: FlashCardProps) {
  const reduce = useReducedMotion()
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const rotate = useTransform(x, [-240, 240], reduce ? [0, 0] : [-8, 8])
  const pull: Record<GradeDirection, MotionValue<number>> = {
    left: useTransform(x, [-THRESHOLD, -16], [1, 0]),
    right: useTransform(x, [16, THRESHOLD], [0, 1]),
    up: useTransform(y, [-THRESHOLD, -16], [1, 0]),
    down: useTransform(y, [16, THRESHOLD], [0, 1]),
  }
  const [dragging, setDragging] = useState(false)
  const chosen = GRADES.find((option) => option.label === grade)

  const land = (direction: GradeDirection) => {
    const next = GRADES.find((option) => option.direction === direction)
    if (!next) return
    // a short tick on phones that have a motor; desktops ignore it
    navigator.vibrate?.(8)
    onGrade(next.label)
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!revealed && (event.key === 'Enter' || event.key === ' ')) onReveal()
    else if (revealed && KEY_DIRECTION[event.key]) land(KEY_DIRECTION[event.key])
    else return
    event.preventDefault()
  }

  return (
    <motion.div
      data-slot="flash-card"
      role="button"
      tabIndex={0}
      aria-label={revealed ? 'Karte bewerten: Pfeiltasten' : 'Karte aufdecken'}
      onKeyDown={handleKeyDown}
      onTap={() => !revealed && onReveal()}
      drag={revealed}
      dragSnapToOrigin
      // one axis per drag, so a slightly crooked pull still reads as one grade
      dragDirectionLock
      onDragStart={() => setDragging(true)}
      dragElastic={0.6}
      onDragEnd={(_, info) => {
        setDragging(false)
        const direction = decide(info)
        if (direction) land(direction)
      }}
      style={{ x, y, rotate }}
      className={cn(
        'relative flex h-[26rem] w-full flex-col gap-4 rounded-3xl bg-muted px-8 pt-16 pb-8 text-center outline-none select-none focus-visible:ring-2 focus-visible:ring-ring',
        revealed ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer',
      )}
    >
      {GRADES.map((option) => (
        <DragBadge key={option.label} grade={option} opacity={pull[option.direction]} />
      ))}
      {chosen && !dragging ? (
        <span className={cn('pointer-events-none absolute z-20', BADGE_SPOT)}>
          <motion.span
            key={chosen.label}
            className="block"
            initial={{ opacity: 0, scale: reduce ? 1 : 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={
              reduce ? { duration: 0.15 } : { opacity: { duration: 0.1 }, scale: ELASTIC }
            }
          >
            <Badge grade={chosen} />
          </motion.span>
        </span>
      ) : null}
      {label}
      <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-3 overflow-y-auto">
        {revealed ? back : front}
      </div>
      <span className="text-sm text-muted-foreground">
        {revealed ? 'Ziehen oder unten wählen' : 'Tippen zum Aufdecken'}
      </span>
    </motion.div>
  )
}
