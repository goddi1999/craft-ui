import { ChargeCard, type ChargeOrientation } from '@/components/ui/charge-card'
import { cn } from '@/lib/utils'

import type { VersusSideProps } from './buddy-versus.types'
import { toClickLabel } from './buddy-versus.utils'
import { PointsPop } from './PointsPop'
import { RoundPips } from './RoundPips'
import { VersusHead } from './VersusHead'
import { VersusLiquid } from './VersusLiquid'

type VersusCornerProps = VersusSideProps & { orientation: ChargeOrientation }

/** One player, large: the head, and the charge card it stands on. Clicking either counts. */
export function VersusCorner({
  player,
  side,
  level,
  meter,
  points,
  orientation,
  expression,
  outcome,
  rounds,
  change,
  interactive,
  disabled,
  reduced,
  onSelect,
}: VersusCornerProps) {
  const lost = outcome === 'lost'
  const upright = orientation === 'vertical'

  return (
    <div
      data-slot="versus-corner"
      data-outcome={outcome}
      className={cn(
        'relative flex min-w-0 flex-1 flex-col items-center',
        // as wide as its card, so the points stay beside the head
        upright && 'max-w-52',
      )}
    >
      <VersusHead
        player={player}
        side={side}
        expression={expression}
        outcome={outcome}
        change={change}
        reduced={reduced}
        className="relative z-10 -mb-3 size-28 @lg:size-40"
      />

      {/* beside the head, never across the face */}
      <div
        className={cn(
          'absolute -top-6 z-20 @lg:top-6',
          side === 0 ? 'left-0' : 'right-0',
          // a standing card is hardly wider than the head, but there is room next to it
          upright && (side === 0 ? '@lg:-left-12' : '@lg:-right-12'),
        )}
      >
        <PointsPop
          change={change}
          side={side}
          align={side === 0 ? 'left' : 'right'}
          reduced={reduced}
          className="px-2.5 py-1 text-sm"
        />
      </div>

      <ChargeCard
        level={level}
        status={player.name}
        color={player.color}
        orientation={orientation}
        charging={!lost}
        fallEase="back.out(1.7)"
        bar={
          meter === 'liquid' ? (
            <VersusLiquid
              key={orientation}
              name={player.name}
              color={player.color}
              level={level}
              upright={upright}
              glowClassName="-inset-1 blur-xl"
              className={upright ? 'min-h-0 flex-1' : 'aspect-[3.2]'}
            />
          ) : undefined
        }
        className={cn(
          'aspect-auto w-full gap-6 rounded-[2rem] p-4 supports-[corner-shape:squircle]:rounded-[3.5rem] @lg:p-8',
          upright ? 'h-84 max-w-52 @lg:h-104' : 'max-w-72 @lg:gap-10',
          'transition-[scale] duration-150 ease-out *:transition-opacity *:duration-300 has-[+button:active]:scale-[0.98] motion-reduce:transition-none',
          // the card itself stays opaque, or it turns grey on a light page
          lost && '*:opacity-50',
        )}
      />
      {rounds ? (
        <RoundPips
          rounds={rounds}
          name={player.name}
          color={player.color}
          mirrored={side === 1}
          className="mt-4"
        />
      ) : null}
      {interactive ? (
        <button
          type="button"
          aria-label={toClickLabel(player.name, points)}
          disabled={disabled}
          onClick={onSelect}
          className="absolute inset-0 z-30 cursor-pointer touch-manipulation rounded-[2rem] outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default"
        />
      ) : null}
    </div>
  )
}
