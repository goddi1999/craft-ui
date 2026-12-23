import type { ComponentProps } from 'react'

import type { ChargeColor } from '@/components/ui/charge-card'
import type { BuddyColor, BuddySkin } from '@/components/ui/mushroom-buddy'

export type VersusPlayer = {
  id: string
  name: string
  /** Hat, and the light of the charge card under it. */
  color: BuddyColor & ChargeColor
  skin?: BuddySkin
}

/** Index of a player: 0 is on the left, 1 on the right. */
export type Side = 0 | 1
export type Outcome = 'open' | 'won' | 'lost'

/** The last hit. `count` tells two hits on the same side apart. */
export type Hit = { count: number; victim: Side }

export type BuddyVersusProps = Omit<ComponentProps<'div'>, 'children'> & {
  players: readonly [VersusPlayer, VersusPlayer]
  /** Percent a hit costs. @default 10 */
  damage?: number
  onHit?: (victim: VersusPlayer, level: number) => void
  onWin?: (winner: VersusPlayer) => void
}
