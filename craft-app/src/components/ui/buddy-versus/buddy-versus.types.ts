import type { ComponentProps, ReactNode, Ref } from 'react'

import type { ChargeColor, ChargeOrientation } from '@/components/ui/charge-card'
import type { BuddyColor, BuddyExpression, BuddySkin } from '@/components/ui/mushroom-buddy'

import type { VERSUS_LABELS, VERSUS_METERS, VERSUS_VARIANTS } from './buddy-versus.constants'

export type VersusVariant = (typeof VERSUS_VARIANTS)[number]
export type VersusMeterKind = (typeof VERSUS_METERS)[number]
export type VersusLabels = (typeof VERSUS_LABELS)[number]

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

/** Percent of the left and the right player, 0 to 100. */
export type VersusLevels = readonly [number, number]

/**
 * What the last change did to each side: the points it won or lost, 0 when it was full already,
 * null when it was not meant. `count` tells two equal changes apart.
 */
export type VersusChange = {
  count: number
  points: readonly [number | null, number | null]
}

/** What every variant needs to draw one player. */
export type VersusSideProps = {
  player: VersusPlayer
  side: Side
  level: number
  meter: VersusMeterKind
  /** What a click is worth. */
  points: number
  expression: BuddyExpression
  outcome: Outcome
  change: VersusChange
  /** Whether the player can be clicked at all. */
  interactive: boolean
  disabled: boolean
  reduced: boolean
  onSelect: () => void
}

/** Plays the match from outside, with the same animation as a click. */
export type BuddyVersusActions = {
  /** Gives a player points, or takes them with a minus. Once it is over, only a plus counts. */
  change: (playerId: string, points: number) => void
  /** Back to the levels it started with. */
  rematch: () => void
}

export type BuddyVersusProps = Omit<ComponentProps<'div'>, 'children'> & {
  players: readonly [VersusPlayer, VersusPlayer]
  /** Percent a click is worth: minus is a hit, plus a gain. @default -10 */
  points?: number
  /** The levels, when they are kept outside. Every change plays its animation. */
  levels?: VersusLevels
  /** The levels at the start and after a rematch. @default [100, 100] */
  defaultLevels?: VersusLevels
  onLevelsChange?: (levels: VersusLevels) => void
  onWin?: (winner: VersusPlayer) => void
  /** `change` and `rematch`, to call from a button, a timer or an answer. */
  actionsRef?: Ref<BuddyVersusActions>
  /** Off, a click on a buddy does nothing: only `levels` or `actionsRef` play. @default true */
  interactive?: boolean
  /**
   * `card` is the big one with a card each, `single` puts both on one card, `compact` fits a sidebar or a list, `bar` a navigation bar.
   * @default 'card'
   */
  variant?: VersusVariant
  /** The block of light of the charge card, or liquid that pours and sways. @default 'battery' */
  meter?: VersusMeterKind
  /** What stands next to a head, in every variant but `card`. @default 'all' */
  labels?: VersusLabels
  /**
   * Whether the batteries of `card` lie down or stand up, and whether the two players of `single`
   * and `compact` sit side by side or one above the other. `bar` is always one line. @default 'horizontal'
   */
  orientation?: ChargeOrientation
  /** The line under the cards, in `card` only. Left out, it says what a click does. */
  hint?: ReactNode
}
