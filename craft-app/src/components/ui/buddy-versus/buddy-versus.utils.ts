import type { BuddyExpression } from '@/components/ui/mushroom-buddy'

import type { Outcome, Side } from './buddy-versus.types'

export const otherSide = (side: Side): Side => (side === 0 ? 1 : 0)

export const outcomeOf = (own: number, other: number): Outcome =>
  own === 0 ? 'lost' : other === 0 ? 'won' : 'open'

/** The face between two hits: it knows the score. */
export function moodOf(own: number, other: number): BuddyExpression {
  if (own === 0) return 'teary'
  if (other === 0) return 'laugh'
  if (own <= 30 && own <= other) return 'pleading'
  if (own < other) return 'angry'
  return own > other ? 'smug' : 'happy'
}
