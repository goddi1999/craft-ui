import { animate, motion, useMotionValue, useTransform } from 'motion/react'
import { useEffect, useEffectEvent } from 'react'

import { BuddyAvatar } from '@/components/ui/buddy-avatar'
import type { BuddyExpression } from '@/components/ui/mushroom-buddy'
import { cn } from '@/lib/utils'

import { DEFEAT, HOP, KICKS, PUSH, SQUASH, TILT, VICTORY_JUMP } from './buddy-versus.constants'
import type { Outcome, Side, VersusChange, VersusPlayer } from './buddy-versus.types'
import { kickOf, otherSide } from './buddy-versus.utils'

type VersusHeadProps = {
  player: VersusPlayer
  side: Side
  expression: BuddyExpression
  outcome: Outcome
  change: VersusChange
  reduced: boolean
  /** Sets the size; every movement is a share of it. */
  className?: string
}

/** The buddy's head: it answers every change, jumps when it won and tips over when it lost. */
export function VersusHead({
  player,
  side,
  expression,
  outcome,
  change,
  reduced,
  className,
}: VersusHeadProps) {
  // percent of the head's own size, so a small one moves as much as a big one
  const x = useMotionValue(0)
  const sink = useMotionValue(0)
  const tilt = useMotionValue(0)
  const squash = useMotionValue(1)
  const transform = useTransform(
    () =>
      `translate(${x.get()}%, ${sink.get()}%) rotate(${tilt.get()}deg) scale(${1 / squash.get()}, ${squash.get()})`,
  )

  const lost = outcome === 'lost'
  const outwards = side === 0 ? -1 : 1
  const kick = kickOf(change.points[side], change.points[otherSide(side)])

  const react = useEffectEvent(() => {
    const restTilt = lost ? DEFEAT.tilt * outwards : 0
    const restSink = lost ? DEFEAT.sink : 0
    if (reduced || kick === null) {
      x.jump(0)
      squash.jump(1)
      tilt.jump(restTilt)
      sink.jump(restSink)
      return
    }
    const speed = KICKS[kick]
    animate(x, 0, { ...PUSH, velocity: x.getVelocity() + speed.x * outwards })
    animate(tilt, restTilt, { ...TILT, velocity: speed.tilt * outwards })
    animate(squash, 1, { ...SQUASH, velocity: speed.squash })
    animate(sink, restSink, { ...HOP, velocity: -speed.hop })
  })
  useEffect(() => react(), [change.count, reduced])

  return (
    <motion.div
      key={outcome === 'won' ? 'won' : 'open'}
      className={cn('origin-bottom', className)}
      animate={outcome === 'won' && !reduced ? { transform: [...VICTORY_JUMP.poses] } : undefined}
      transition={{
        ...VICTORY_JUMP.timing,
        times: [...VICTORY_JUMP.timing.times],
        ease: [...VICTORY_JUMP.timing.ease],
      }}
    >
      <motion.div className="size-full origin-bottom" style={{ transform }}>
        <BuddyAvatar
          label={player.name}
          color={player.color}
          skin={player.skin}
          expression={expression}
          motion="mood"
          background={false}
          className="size-full"
        />
      </motion.div>
    </motion.div>
  )
}
