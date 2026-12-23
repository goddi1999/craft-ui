import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from 'motion/react'
import { useEffect, useEffectEvent, useLayoutEffect } from 'react'

import type { AgentCanvas } from '@/components/ui/agent-studio'
import { BuddyAvatar } from '@/components/ui/buddy-avatar'
import { MorphingSpeechBubble } from '@/components/ui/morphing-speech-bubble'
import { BUDDY_COLORS } from '@/components/ui/mushroom-buddy'
import { cn } from '@/lib/utils'

import {
  BUBBLE_LIFT,
  BUBBLE_ROOM,
  BUBBLE_WIDTH,
  EXIT_MS,
  HEAD,
  HEAD_GAP,
  MAX_UPSCALE,
  NAME_FADE,
  NAME_GONE,
  REST_MS,
  STAGGER_MS,
  TRAVEL,
} from './buddy-journey.constants'
import type {
  BuddyTraveler,
  JourneyPhase,
  JourneyPlace,
  JourneyQueue,
  Leg,
} from './buddy-journey.types'
import {
  edgeProgress,
  headPose,
  lerp,
  pointOnLeg,
  splitPosition,
  standOn,
} from './buddy-journey.utils'

type JourneyBuddyProps = {
  traveler: BuddyTraveler
  /** Place in the list; later ones set off later. */
  order: number
  place: JourneyPlace
  canvas: AgentCanvas
  /** Edge id per leg; undefined where two steps are not connected. */
  edgeIds: (string | undefined)[]
  queue: JourneyQueue
  playing: boolean
  loop: boolean
  speed: number
  onPlace: (id: string, step: number, phase: JourneyPhase) => void
}

/** One head on its way through the graph, with its bubble and the trail behind it. */
export function JourneyBuddy({
  traveler,
  order,
  place,
  canvas,
  edgeIds,
  queue,
  playing,
  loop,
  speed,
  onPlace,
}: JourneyBuddyProps) {
  const { id, name, steps, color, skin, expression = 'happy', tone, travel = 'glide' } = traveler
  const { step, phase } = place
  const reduced = useReducedMotion() === true
  const rate = speed * (traveler.pace ?? 1)
  // 2.4 is 40 % of the way from the third card to the fourth
  const position = useMotionValue(0)
  const go = useEffectEvent((nextStep: number, next: JourneyPhase) => onPlace(id, nextStep, next))

  useEffect(() => {
    // buddies show up even when paused, so a paused graph is not an empty one
    if (!playing && phase !== 'hidden') return
    const last = step >= steps.length - 1

    if (phase === 'move') {
      const { duration, ease } = TRAVEL[travel]
      const left = step + 1 - position.get()
      const controls = animate(position, step + 1, {
        duration: reduced ? 0 : (duration * left) / rate,
        ease,
        onComplete: () => go(step + 1, 'rest'),
      })
      return () => controls.stop()
    }

    if (phase === 'rest' && last && !loop) return
    const wait = phase === 'rest' ? REST_MS / rate : step === 0 ? order * STAGGER_MS : EXIT_MS
    const timer = window.setTimeout(() => {
      if (phase === 'hidden') {
        position.set(0)
        go(0, 'rest')
      } else {
        go(step, last ? 'hidden' : 'move')
      }
    }, wait)
    return () => window.clearTimeout(timer)
  }, [phase, step, steps.length, playing, loop, rate, travel, reduced, order, position])

  const { view, stage, cards, curves } = canvas
  const upscale = Math.min(MAX_UPSCALE, 1 / view.zoom)
  const route = steps.map((item) => cards.get(item.nodeId))
  const legs = route.slice(1).map((to, index): Leg | null => {
    const from = route[index]
    const edge = edgeIds[index]
    return from && to ? { from, to, curve: edge ? curves.get(edge) : undefined } : null
  })

  const shift = useSpring(0, { duration: 400, bounce: 0 })
  const target = (queue.slot - (queue.size - 1) / 2) * (HEAD + HEAD_GAP) * upscale
  useEffect(() => {
    if (reduced) shift.jump(target)
    else shift.set(target)
  }, [shift, target, reduced])

  const moving = phase === 'move'
  // on the way it slides from its old place in the queue to the new one, not all at once
  const shiftAtStart = useMotionValue(0)
  useLayoutEffect(() => {
    if (moving) shiftAtStart.set(shift.get())
  }, [moving, shift, shiftAtStart])

  const transform = useTransform(() => {
    const { leg, t } = splitPosition(position.get(), legs.length)
    const way = legs[leg]
    const point = way ? pointOnLeg(way, t) : route[0] ? standOn(route[0]) : { x: 0, y: 0 }
    const done = Math.min(1, Math.max(0, position.get() - step))
    const aside = moving ? lerp(shiftAtStart.get(), shift.get(), done) : shift.get()
    return `translate(${point.x + aside}px, ${point.y}px) scale(${upscale})`
  })
  // a name trailing behind is gone before it reaches the heads that wait on the card
  const arriving = moving && queue.size > 1
  const nameOpacity = useTransform(() =>
    arriving ? Math.min(1, Math.max(0, (NAME_GONE - (position.get() - step)) / NAME_FADE)) : 1,
  )
  const pose = useTransform(() =>
    legs.length > 0 ? headPose(travel, splitPosition(position.get(), legs.length).t) : 'none',
  )

  const heading = route[moving ? step + 1 : step]
  // a card someone deleted: nobody can stand there
  if (!heading || !route[step]) return null

  const x = standOn(heading).x * view.zoom + view.x
  const roomAhead = x < stage.width - BUBBLE_ROOM
  const roomBehind = x > BUBBLE_ROOM
  // on the way to a card with others on it the name trails behind instead of covering them
  const behind = arriving
  const talks = moving ? !(behind && queue.leavesOthers) : queue.speaks
  const side = roomBehind && (behind || !roomAhead) ? 'right' : 'left'
  const crowded = !moving && queue.size > 1
  const narrow = !roomAhead && !roomBehind
  const lifted = crowded || narrow
  const back = (narrow ? HEAD + 20 : BUBBLE_LIFT.x) * (side === 'left' ? -1 : 1)
  const shown = phase !== 'hidden'

  return (
    <motion.div
      data-slot="journey-buddy"
      data-phase={phase}
      initial={{ opacity: 0 }}
      animate={{ opacity: shown ? 1 : 0 }}
      transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
      className="absolute top-0 left-0"
    >
      <svg aria-hidden className="absolute size-px overflow-visible">
        {legs.map((leg, index) =>
          leg?.curve && index <= step ? (
            <Trail
              key={index}
              leg={leg}
              index={index}
              position={position}
              color={BUDDY_COLORS[color]}
            />
          ) : null,
        )}
      </svg>

      <motion.div className="absolute top-0 left-0 size-0" style={{ transform }}>
        <motion.span
          className={cn('absolute block', travel === 'roll' ? 'origin-center' : 'origin-bottom')}
          style={{ transform: pose, width: HEAD, height: HEAD, left: -HEAD / 2, bottom: 0 }}
        >
          <BuddyAvatar
            label=""
            color={color}
            skin={skin}
            expression={moving ? 'excited' : expression}
            motion="mood"
            className="size-full ring-2 ring-white dark:ring-[#222225]"
          />
        </motion.span>
        <div
          // turning around at the edge of the stage is a new bubble that fades in
          key={side}
          className={cn(
            'absolute bottom-1 transition-[opacity,transform] duration-200 ease-out starting:opacity-0 motion-reduce:transition-[opacity]',
            !talks && 'opacity-0',
          )}
          style={{
            [side]: -HEAD / 2,
            transform: lifted ? `translate(${back}px, ${-BUBBLE_LIFT.y}px)` : undefined,
          }}
        >
          <motion.div style={{ opacity: nameOpacity }}>
            <MorphingSpeechBubble
              size="sm"
              showName
              name={name}
              message={phase === 'rest' ? (steps[step].message ?? '') : ''}
              tone={tone}
              side={side}
              maxWidth={BUBBLE_WIDTH}
              avatar={<span className="shrink-0" style={{ width: HEAD }} />}
            />
          </motion.div>
        </div>
      </motion.div>
    </motion.div>
  )
}

type TrailProps = { leg: Leg; index: number; position: MotionValue<number>; color: string }

/** The edge in the buddy's colour, as far as it has come. */
function Trail({ leg, index, position, color }: TrailProps) {
  const pathLength = useTransform(() =>
    edgeProgress(leg, Math.min(1, Math.max(0, position.get() - index))),
  )
  // a round cap would leave a dot at the start of a trail with no length yet
  const opacity = useTransform(pathLength, (length) => (length > 0 ? 1 : 0))
  const [a, b, c, d] = leg.curve!
  return (
    <motion.path
      d={`M ${a.x} ${a.y} C ${b.x} ${b.y}, ${c.x} ${c.y}, ${d.x} ${d.y}`}
      fill="none"
      stroke={color}
      strokeWidth={3}
      strokeLinecap="round"
      style={{ pathLength, opacity }}
    />
  )
}
