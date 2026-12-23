import type { ComponentProps } from 'react'

import type { VersusPlayer } from '@/components/ui/buddy-versus'
import type { BuddyExpression, BuddyWalk } from '@/components/ui/mushroom-buddy'

import type { SELECT_STATS } from './buddy-versus-select.constants'

export type SelectStat = (typeof SELECT_STATS)[number]
export type SelectStatKey = SelectStat['key']

/** Index of a player: 0 is on the left, 1 on the right. */
export type Side = 0 | 1
export type SelectPhase = 'choosing' | 'versus'

/** Somebody to choose: a player of the match, with a face and up to three ratings. */
export type SelectFighter = VersusPlayer & {
  /** The face it makes while it waits. @default 'happy' */
  expression?: BuddyExpression
  /** Play time in hours, competence in percent, and the level. One that is left out shows "?". */
  stats?: Partial<Record<SelectStatKey, number>>
}

/** The ids each player has chosen: the first is the character, the rest are partners. */
export type SelectPicks = readonly [readonly string[], readonly string[]]

/** What a player goes into the match with. */
export type SelectTeam = {
  fighter: SelectFighter
  partners: SelectFighter[]
  pose: BuddyWalk
}

/** A team while it is still being put together. */
export type SelectDraft = Omit<SelectTeam, 'fighter'> & { fighter: SelectFighter | null }

/** Everything the parts need to draw one player. */
export type SelectSide = SelectDraft & {
  side: Side
  label: string
  /** It is this player's turn to choose. */
  active: boolean
  /** The character is chosen; before that, `fighter` is only the one under the cursor. */
  locked: boolean
  /** The colour of the chosen character's hat, as a CSS colour. */
  color: string | null
}

export type BuddyVersusSelectProps = Omit<ComponentProps<'div'>, 'children'> & {
  /** Everybody who can be chosen. */
  roster: readonly SelectFighter[]
  /** Who is chosen at the start, by id: the character first, then the partners. */
  defaultPicks?: SelectPicks
  /** How many partners a player may add to the character; 0 leaves them out. @default 2 */
  maxPartners?: number
  /** The poses a player can give the character; the first is the one it starts in. */
  poses?: readonly BuddyWalk[]
  /** @default ['Player 1', 'Player 2'] */
  playerLabels?: readonly [string, string]
  /** Puts the focus on the roster at once, so the arrow keys work without a click. @default false */
  autoFocus?: boolean
  onPicksChange?: (picks: SelectPicks) => void
  /** Called once the VS has landed, with both teams. */
  onStart?: (teams: readonly [SelectTeam, SelectTeam]) => void
}
