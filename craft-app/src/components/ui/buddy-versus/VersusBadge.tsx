import { cn } from '@/lib/utils'

import type { VersusPhase } from './buddy-versus.types'
import { RoundButton } from './RoundButton'

type VersusBadgeProps = {
  /** Off, there is no "VS", and the button floats over the middle once a round is over. */
  shown: boolean
  phase: VersusPhase
  onContinue: () => void
  /** The field between the players. */
  className?: string
  textClassName?: string
}

/**
 * What stands between the two players: "VS" while they play, then the button for the next round or
 * a rematch. Its field keeps its size, so nothing moves. The parent has to be positioned.
 */
export function VersusBadge({
  shown,
  phase,
  onContinue,
  className,
  textClassName = 'text-muted-foreground',
}: VersusBadgeProps) {
  const button =
    phase === 'running' ? null : (
      <RoundButton
        kind={phase === 'round-over' ? 'next' : 'rematch'}
        iconOnly
        onClick={onContinue}
      />
    )

  if (!shown) {
    return button ? (
      <div className="pointer-events-none absolute inset-0 z-30 grid place-items-center *:pointer-events-auto">
        {button}
      </div>
    ) : null
  }

  return (
    <div className={cn('grid shrink-0 place-items-center', className)}>
      {button ?? (
        <span aria-hidden className={cn('text-xs font-semibold tracking-wide', textClassName)}>
          VS
        </span>
      )}
    </div>
  )
}
