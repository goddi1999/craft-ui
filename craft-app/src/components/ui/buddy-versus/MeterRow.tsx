import { cn } from '@/lib/utils'

import type { VersusSideProps } from './buddy-versus.types'
import { RoundPips } from './RoundPips'
import { VersusLiquid } from './VersusLiquid'
import { VersusMeter } from './VersusMeter'

type MeterRowProps = Pick<VersusSideProps, 'player' | 'level' | 'meter' | 'rounds'> & {
  mirrored: boolean
  batteryClassName: string
  liquidClassName: string
  className?: string
}

/** The slim meter of a player, with the rounds it has won at the end next to the other player. */
export function MeterRow({
  player,
  level,
  meter,
  rounds,
  mirrored,
  batteryClassName,
  liquidClassName,
  className,
}: MeterRowProps) {
  const { name, color } = player
  const meterProps = { name, color, level, mirrored }

  return (
    <div
      className={cn('flex w-full items-center gap-2', mirrored && 'flex-row-reverse', className)}
    >
      <div className="min-w-0 flex-1">
        {meter === 'liquid' ? (
          <VersusLiquid {...meterProps} className={cn('aspect-[3.2]', liquidClassName)} />
        ) : (
          <VersusMeter {...meterProps} className={batteryClassName} />
        )}
      </div>
      {rounds ? <RoundPips rounds={rounds} name={name} color={color} mirrored={mirrored} /> : null}
    </div>
  )
}
