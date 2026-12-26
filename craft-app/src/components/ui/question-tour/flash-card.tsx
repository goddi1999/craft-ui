import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type MotionValue,
  type PanInfo,
} from 'motion/react'
import {
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
} from 'react'

import { cn } from '@/lib/utils'

import { GRADES, SOFT_TEXT } from './question-tour.constants'
import type { Grade, GradeDirection } from './question-tour.types'

type GradeOption = (typeof GRADES)[number]

/** Px of drag that counts as a decision; a fast flick decides sooner. */
const THRESHOLD = 90
const FLICK = 600
/** A badge starts to show once the card has left the middle by this much. */
const DEAD_ZONE = 16
/** A badge lands like elastic.out(1, 0.3): overshoots, then settles in a few wobbles. */
const ELASTIC = { type: 'spring', duration: 0.6, bounce: 0.55 } as const
// let go short of a decision: back to the middle, with a little of the throw left in it
const RETURN = { type: 'spring', duration: 0.4, bounce: 0.2 } as const
// a graded card leaves the way it was graded: launched, so it speeds up, and fades on the way
const FLY_PX = 360
const FLY = { duration: 0.28, ease: [0.5, 0, 0.75, 0] } as const
// from a button the badge lands first, then the card goes
const BADGE_BEAT_S = 0.16

/** Every badge lands in the same corner, so the eye knows where to look. */
const BADGE_SPOT = 'top-5 left-5 -rotate-6'

const KEY_DIRECTION: Record<string, GradeDirection> = {
  ArrowLeft: 'left',
  ArrowRight: 'right',
  ArrowUp: 'up',
  ArrowDown: 'down',
}

const UNIT: Record<GradeDirection, readonly [number, number]> = {
  left: [-1, 0],
  right: [1, 0],
  up: [0, -1],
  down: [0, 1],
}

const isHorizontal = (direction: GradeDirection) => direction === 'left' || direction === 'right'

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

/** 0 to 1: how far the card is pulled towards a side. Only the dominant axis counts. */
function usePull(x: MotionValue<number>, y: MotionValue<number>, direction: GradeDirection) {
  return useTransform([x, y], ([dx, dy]: number[]) => {
    if (Math.abs(dx) >= Math.abs(dy) !== isHorizontal(direction)) return 0
    const [ux, uy] = UNIT[direction]
    const along = dx * ux + dy * uy
    return Math.min(1, Math.max(0, (along - DEAD_ZONE) / (THRESHOLD - DEAD_ZONE)))
  })
}

function Badge({ grade, style }: { grade: GradeOption; style?: CSSProperties }) {
  const Icon = grade.icon
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full bg-foreground px-3 py-1 text-sm font-semibold text-background shadow-lg"
      style={style}
    >
      <Icon aria-hidden className="size-4" />
      {grade.label}
    </span>
  )
}

type FlashCardProps = {
  label: ReactNode
  front: ReactNode
  back: ReactNode
  revealed: boolean
  grade: Grade | null
  /** Background and text of a grade's badge; none keeps it neutral. */
  badgeStyle: (grade: Grade) => CSSProperties | undefined
  onReveal: () => void
  onGrade: (grade: Grade) => void
  /** The graded card has left. */
  onGone: () => void
}

/**
 * Tap to turn the card, then drag it any way you like: left Nochmal, down Schwer, up Gut, right
 * Leicht. The grade lands on it as a badge and the card leaves towards that side.
 */
export function FlashCard({
  label,
  front,
  back,
  revealed,
  grade,
  badgeStyle,
  onReveal,
  onGrade,
  onGone,
}: FlashCardProps) {
  const reduce = useReducedMotion() ?? false
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const opacity = useMotionValue(1)
  const rotate = useTransform(x, [-240, 240], reduce ? [0, 0] : [-8, 8])
  const pull: Record<GradeDirection, MotionValue<number>> = {
    left: usePull(x, y, 'left'),
    right: usePull(x, y, 'right'),
    up: usePull(x, y, 'up'),
    down: usePull(x, y, 'down'),
  }
  const [dragging, setDragging] = useState(false)
  // a thrown card is already moving, so it leaves at once; a tapped grade shows its badge first
  const thrown = useRef(false)
  const chosen = GRADES.find((option) => option.label === grade)
  const gone = useEffectEvent(onGone)

  useEffect(() => {
    if (!chosen) return
    const [ux, uy] = UNIT[chosen.direction]
    const delay = thrown.current ? 0 : BADGE_BEAT_S
    const moves = reduce
      ? [animate(opacity, 0, { duration: 0.2, delay })]
      : [
          animate(x, x.get() + ux * FLY_PX, { ...FLY, delay }),
          animate(y, y.get() + uy * FLY_PX, { ...FLY, delay }),
          animate(opacity, 0, { duration: FLY.duration * 0.6, delay: delay + FLY.duration * 0.4 }),
        ]
    let live = true
    Promise.all(moves).then(() => live && gone())
    return () => {
      live = false
      moves.forEach((move) => move.stop())
    }
  }, [chosen, reduce, x, y, opacity])

  const land = (direction: GradeDirection) => {
    const next = GRADES.find((option) => option.direction === direction)
    if (!next || grade) return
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
      // free in both axes: the card goes where the pointer goes, the dominant axis grades
      drag={revealed && !grade}
      dragMomentum={false}
      onDragStart={() => setDragging(true)}
      onDragEnd={(_, info) => {
        setDragging(false)
        const direction = decide(info)
        if (direction) {
          thrown.current = true
          land(direction)
          return
        }
        animate(x, 0, { ...RETURN, velocity: info.velocity.x })
        animate(y, 0, { ...RETURN, velocity: info.velocity.y })
      }}
      style={{ x, y, rotate, opacity }}
      className={cn(
        'relative flex size-full flex-col gap-4 rounded-3xl bg-muted px-8 pt-16 pb-8 text-center outline-none select-none focus-visible:ring-2 focus-visible:ring-ring',
        revealed ? 'cursor-grab touch-none active:cursor-grabbing' : 'cursor-pointer',
      )}
    >
      {GRADES.map((option) => (
        <motion.span
          key={option.label}
          aria-hidden
          style={{ opacity: pull[option.direction] }}
          className={cn('pointer-events-none absolute z-10', BADGE_SPOT)}
        >
          <Badge grade={option} style={badgeStyle(option.label)} />
        </motion.span>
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
            <Badge grade={chosen} style={badgeStyle(chosen.label)} />
          </motion.span>
        </span>
      ) : null}
      {label}
      <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-3 overflow-y-auto overscroll-contain">
        {revealed ? back : front}
      </div>
      <span className={cn('text-sm', SOFT_TEXT)}>
        {revealed ? 'Ziehen oder unten wählen' : 'Tippen zum Aufdecken'}
      </span>
    </motion.div>
  )
}
