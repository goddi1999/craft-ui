import { motion } from 'motion/react'
import type { CSSProperties } from 'react'

import { cn } from '@/lib/utils'

import { EASE_OUT, HIT_S, MARK_REST } from './buddy-versus-select.constants'
import type { SelectPhase } from './buddy-versus-select.types'

const NEUTRAL = 'color-mix(in oklab, var(--muted-foreground) 45%, transparent)'

type VersusMarkProps = {
  /** The colour of each player, once the character is chosen. */
  colors: readonly [string | null, string | null]
  phase: SelectPhase
  reduced: boolean
}

/**
 * The VS over the seam: a letter for each player, drawn as a tube of light in the colour of the
 * character's hat. It waits grey and small, and lands when the match begins.
 */
export function VersusMark({ colors, phase, reduced }: VersusMarkProps) {
  const landing = phase === 'versus' && !reduced
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-10 grid place-items-center">
      <motion.span
        className="absolute size-[38cqw] rounded-full"
        style={{
          background: `radial-gradient(closest-side, color-mix(in oklab, ${colors[0] ?? NEUTRAL} 55%, ${colors[1] ?? NEUTRAL}), transparent)`,
        }}
        initial={false}
        animate={
          landing
            ? { opacity: [0, 0.85, 0], transform: ['scale(0.5)', 'scale(1)', 'scale(1.7)'] }
            : { opacity: 0, transform: 'scale(0.5)' }
        }
        transition={landing ? { duration: 0.7, delay: HIT_S, ease: 'easeOut' } : { duration: 0 }}
      />
      <motion.div
        className="flex text-[clamp(2.75rem,15cqw,6.5rem)] leading-none font-black italic"
        initial={false}
        animate={
          landing
            ? {
                opacity: [0, 1],
                transform: ['scale(2.2)', 'scale(1)'],
                filter: ['blur(8px)', 'blur(0px)'],
              }
            : {
                opacity: 1,
                transform: phase === 'versus' ? 'scale(1)' : MARK_REST,
                filter: 'blur(0px)',
              }
        }
        transition={
          landing
            ? { duration: 0.38, delay: HIT_S, ease: EASE_OUT }
            : { duration: reduced ? 0 : 0.25, ease: EASE_OUT }
        }
      >
        {(['V', 'S'] as const).map((letter, side) => (
          <motion.span
            // a new colour is a new choice: the letter answers it
            key={`${letter}-${colors[side]}`}
            initial={colors[side] && !reduced ? { transform: 'scale(1.3)' } : false}
            animate={{ transform: 'scale(1)' }}
            transition={{ type: 'spring', duration: 0.5, bounce: 0.3 }}
            style={{ '--side': colors[side] ?? NEUTRAL } as CSSProperties}
            className={cn(
              'inline-block text-[color-mix(in_oklab,var(--side)_22%,var(--background))]',
              '[-webkit-text-stroke:0.055em_var(--side)] [paint-order:stroke_fill]',
              colors[side] &&
                '[filter:drop-shadow(0_0_0.16em_color-mix(in_oklab,var(--side)_75%,transparent))]',
              side === 1 && '-ml-[0.06em] translate-y-[22%]',
            )}
          >
            {letter}
          </motion.span>
        ))}
      </motion.div>
    </div>
  )
}
