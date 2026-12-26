import type { ComponentProps, ReactNode, Ref } from 'react'

import type { ChargeColor, ChargeOrientation } from '@/components/ui/charge-card'
import type { BuddyColor, BuddyExpression, BuddySkin } from '@/components/ui/mushroom-buddy'

import type {
  VERSUS_BOARDS,
  VERSUS_LABELS,
  VERSUS_METERS,
  VERSUS_VARIANTS,
} from './buddy-versus.constants'

export type VersusVariant = (typeof VERSUS_VARIANTS)[number]
export type VersusBoardVariant = (typeof VERSUS_BOARDS)[number]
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

/** How a round ended: the side that won it or a draw, null while it runs. */
export type RoundResult = Side | 'draw' | null
/** A round is played, it is over but the match goes on, or the match is over. */
export type VersusPhase = 'running' | 'round-over' | 'over'
/** What a player has won, and what it needs for the match. */
export type VersusRounds = { won: number; needed: number }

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
  /** Null when the match is a single round. */
  rounds: VersusRounds | null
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
  /** On to the next round, once one is over. */
  nextRound: () => void
  /** The whole match again: back to the levels it started with, and no rounds won. */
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
  /** Called when the match is won, after the last round. */
  onWin?: (winner: VersusPlayer) => void
  /**
   * Best of this many rounds: 3 needs two wins. Each player shows a dot per win it needs.
   * @default 1
   */
  rounds?: number
  /**
   * Seconds a round lasts. The clock starts with the first point and shows in the scoreboards;
   * at 0 the one that is ahead wins, in every variant. Left out, a round only ends at 0 %.
   */
  duration?: number
  /**
   * The tab of the scoreboards with the round and the time. Off, `duration` still counts, but
   * unseen. @default true
   */
  clock?: boolean
  /**
   * "VS" between the players, in every variant but `card`. Off, the button for the next round
   * floats over the middle. @default true
   */
  badge?: boolean
  /** `change`, `nextRound` and `rematch`, to call from a button, a timer or an answer. */
  actionsRef?: Ref<BuddyVersusActions>
  /** Off, a click on a buddy does nothing: only `levels` or `actionsRef` play. @default true */
  interactive?: boolean
  /**
   * `card` is the big one with a card each, `single` puts both on one card, `compact` fits a sidebar or a list, `bar` a navigation bar.
   * `scorebug`, `scoreboard` and `scorecard` are scoreboards on one soft card, with the clock in a tab.
   * @default 'card'
   */
  variant?: VersusVariant
  /** The block of light of the charge card, or liquid that pours and sways. @default 'battery' */
  meter?: VersusMeterKind
  /** What stands next to a head, in every variant but `card`: name and level, the level, or nothing. @default 'all' */
  labels?: VersusLabels
  /**
   * Whether the batteries of `card` lie down or stand up, and whether the two players of `single`
   * and `compact` sit side by side or one above the other. `bar` and the scoreboards have one layout each. @default 'horizontal'
   */
  orientation?: ChargeOrientation
  /** The line under the cards, in `card` only. Left out, it says what a click does. */
  hint?: ReactNode
}
