import { animate, AnimatePresence, motion, useMotionValue, useTransform } from 'motion/react'
import { useEffect, useEffectEvent, useRef } from 'react'

import { BuddyAvatar } from '@/components/ui/buddy-avatar'
import { ChargeCard } from '@/components/ui/charge-card'
import type { BuddyExpression } from '@/components/ui/mushroom-buddy'
import { cn } from '@/lib/utils'

import {
  ATTACKER_KICK,
  DEFEAT,
  PUSH,
  SQUASH,
  TILT,
  VICTIM_KICK,
  VICTORY_JUMP,
} from './buddy-versus.constants'
import type { Hit, Outcome, Side, VersusPlayer } from './buddy-versus.types'

type VersusCornerProps = {
  player: VersusPlayer
  side: Side
  level: number
  damage: number
  expression: BuddyExpression
  outcome: Outcome
  hit: Hit
  /** Someone has won. */
  over: boolean
  reduced: boolean
  onHit: () => void
}

/** One player: the head, and the charge card it stands on. Clicking either is a hit. */
export function VersusCorner({
  player,
  side,
  level,
  damage,
  expression,
  outcome,
  hit,
  over,
  reduced,
  onHit,
}: VersusCornerProps) {
  const head = useRef<HTMLDivElement>(null)
  const x = useMotionValue(0)
  const tilt = useMotionValue(0)
  const sink = useMotionValue(0)
  const squash = useMotionValue(1)
  const transform = useTransform(
    () =>
      `translate(${x.get()}px, ${sink.get()}px) rotate(${tilt.get()}deg) scale(${1 / squash.get()}, ${squash.get()})`,
  )

  const lost = outcome === 'lost'
  const outwards = side === 0 ? -1 : 1
  const isVictim = hit.victim === side

  const react = useEffectEvent(() => {
    const restTilt = lost ? DEFEAT.tilt * outwards : 0
    const restSink = lost ? DEFEAT.sink : 0
    if (reduced || hit.count === 0) {
      x.jump(0)
      squash.jump(1)
      tilt.jump(restTilt)
      sink.jump(restSink)
      return
    }
    const kick = isVictim ? VICTIM_KICK : ATTACKER_KICK
    const width = head.current?.offsetWidth ?? 0
    // both heads move the same way: one lunges, the other is knocked back
    const direction = hit.victim === 0 ? -1 : 1
    animate(x, 0, { ...PUSH, velocity: x.getVelocity() + kick.x * width * direction })
    animate(tilt, restTilt, { ...TILT, velocity: kick.tilt * direction })
    animate(squash, 1, { ...SQUASH, velocity: kick.squash })
    animate(sink, restSink, { type: 'spring', duration: 0.7, bounce: 0.3 })
  })
  useEffect(() => react(), [hit.count, reduced])

  return (
    <div
      data-slot="versus-corner"
      data-outcome={outcome}
      className="relative flex min-w-0 flex-1 flex-col items-center"
    >
      <motion.div
        key={outcome === 'won' ? 'won' : 'open'}
        className="relative z-10 -mb-3 size-28 origin-bottom @lg:size-40"
        animate={outcome === 'won' && !reduced ? { transform: [...VICTORY_JUMP.poses] } : undefined}
        transition={{
          ...VICTORY_JUMP.timing,
          times: [...VICTORY_JUMP.timing.times],
          ease: [...VICTORY_JUMP.timing.ease],
        }}
      >
        <motion.div ref={head} className="size-full origin-bottom" style={{ transform }}>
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

      {/* beside the head, never across the face */}
      <div
        aria-hidden
        className={cn('absolute -top-6 z-20 @lg:top-6', side === 0 ? 'left-0' : 'right-0')}
      >
        <AnimatePresence>
          {isVictim && hit.count > 0 ? (
            <motion.span
              key={hit.count}
              className="absolute top-0 rounded-full bg-foreground px-2.5 py-1 text-sm font-semibold whitespace-nowrap text-background tabular-nums"
              style={{ [side === 0 ? 'left' : 'right']: 0 }}
              initial={{ opacity: 0, transform: 'translateY(8px) scale(0.9)' }}
              animate={{
                opacity: [0, 1, 1, 0],
                transform: reduced
                  ? 'translateY(0px) scale(1)'
                  : [
                      'translateY(8px) scale(0.9)',
                      'translateY(0px) scale(1)',
                      'translateY(-6px) scale(1)',
                      'translateY(-14px) scale(1)',
                    ],
              }}
              exit={{ opacity: 0, transition: { duration: 0.1 } }}
              transition={{ duration: 0.9, times: [0, 0.15, 0.7, 1], ease: 'easeOut' }}
            >
              −{damage} %
            </motion.span>
          ) : null}
        </AnimatePresence>
      </div>

      <ChargeCard
        level={level}
        status={player.name}
        color={player.color}
        charging={!lost}
        fallEase="back.out(1.7)"
        className={cn(
          'aspect-auto w-full max-w-72 gap-6 rounded-[2rem] p-4 supports-[corner-shape:squircle]:rounded-[3.5rem] @lg:gap-10 @lg:p-8',
          'transition-[scale] duration-150 ease-out *:transition-opacity *:duration-300 has-[+button:active]:scale-[0.98] motion-reduce:transition-none',
          // the card itself stays opaque, or it turns grey on a light page
          lost && '*:opacity-50',
        )}
      />
      <button
        type="button"
        aria-label={`Hit ${player.name}, minus ${damage} percent`}
        disabled={over}
        onClick={onHit}
        className="absolute inset-0 z-30 cursor-pointer touch-manipulation rounded-[2rem] outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default"
      />
    </div>
  )
}
