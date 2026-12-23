import { motion } from 'motion/react'
import type { CSSProperties } from 'react'

import { MushroomBuddy } from '@/components/ui/mushroom-buddy'
import { cn } from '@/lib/utils'

import { CLASH } from './buddy-versus-select.constants'
import type { SelectPhase, SelectSide } from './buddy-versus-select.types'

const GLOW = [
  '0 0 0.375rem color-mix(in oklab, var(--side) 80%, white)',
  '0 0 1.75rem color-mix(in oklab, var(--side) 55%, transparent)',
  'inset 0 0 2rem color-mix(in oklab, var(--side) 26%, transparent)',
].join(', ')

type StagePanelProps = {
  player: SelectSide
  phase: SelectPhase
  reduced: boolean
}

/**
 * One half of the stage: a slanted frame that lights up in the character's colour once it is
 * chosen, open towards the outside, with the buddy standing in it in 3D.
 */
export function StagePanel({ player, phase, reduced }: StagePanelProps) {
  const { side, fighter, locked, color } = player
  const outwards = side === 0 ? -1 : 1
  const versus = phase === 'versus'
  const clash =
    versus && !reduced
      ? { transform: CLASH.offsets.map((offset) => `translateX(${offset * outwards}%)`) }
      : { transform: 'translateX(0%)' }

  return (
    <motion.div
      data-slot="buddy-versus-select-panel"
      data-locked={locked}
      className="relative min-w-0"
      style={{ '--side': color ?? 'var(--border)' } as CSSProperties}
      initial={false}
      animate={clash}
      transition={
        versus && !reduced
          ? { ...CLASH.timing, times: [...CLASH.timing.times], ease: [...CLASH.timing.ease] }
          : { duration: 0 }
      }
    >
      {/* the frame fades out towards the outside, and its glow with it */}
      <div
        aria-hidden
        className="absolute -inset-6 p-6"
        style={{
          maskImage: `linear-gradient(to ${side === 0 ? 'right' : 'left'}, transparent 4%, black 55%)`,
        }}
      >
        <div
          className={cn(
            'size-full -skew-x-6 rounded-[1.75rem] border-2 border-(--side)',
            'bg-[color-mix(in_oklab,var(--side)_16%,transparent)]',
            'transition-[border-color,background-color,box-shadow] duration-300 ease-out',
            !locked && 'border-dashed',
          )}
          style={{ boxShadow: locked ? GLOW : 'none' }}
        />
      </div>

      {fighter ? (
        // only to look at: the keys belong to the roster
        <div inert className={cn('absolute inset-0', side === 1 && '-scale-x-100')}>
          <MushroomBuddy
            color={fighter.color}
            skin={fighter.skin}
            expression={versus ? 'angry' : (fighter.expression ?? 'happy')}
            walk={player.pose}
            className={cn(
              'absolute inset-0 aspect-auto bg-transparent transition-opacity duration-300 dark:bg-transparent',
              !locked && 'opacity-60',
            )}
          />
        </div>
      ) : (
        <p className="absolute inset-0 grid place-items-center text-[clamp(2.5rem,12cqw,5rem)] font-semibold text-muted-foreground/35">
          ?
        </p>
      )}

      <div
        className={cn(
          'absolute top-2 flex max-w-[70%] flex-col gap-0.5 @lg:top-3',
          side === 0 ? 'left-2 items-start @lg:left-3' : 'right-2 items-end @lg:right-3',
        )}
      >
        <p className="max-w-full truncate text-base leading-tight font-semibold @lg:text-xl">
          {fighter?.name ?? 'Nobody yet'}
        </p>
        {fighter && !locked ? (
          <p className="rounded-full bg-background/80 px-2 py-0.5 text-[0.6875rem] text-muted-foreground">
            Enter to choose
          </p>
        ) : null}
      </div>
    </motion.div>
  )
}
