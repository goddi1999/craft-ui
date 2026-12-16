import type { ComponentProps, ReactNode } from 'react'

import type { BuddyExpression, BuddyEyeColor, BuddySkin } from '@/components/ui/mushroom-buddy'

import type { CARD_ACCENTS } from './buddy-card.constants'

export type CardAccent = keyof typeof CARD_ACCENTS

export type BuddyCardProps = Omit<ComponentProps<'article'>, 'title' | 'children'> & {
  /** Colours the card, the hat and the bill. Leave it out and the card keeps its own. */
  accent?: CardAccent
  /** The first accent when the card keeps its own. @default 'red' */
  defaultAccent?: CardAccent
  onAccentChange?: (accent: CardAccent) => void
  /** The accents to choose from. An empty list hides the choice. @default all nine */
  accents?: readonly CardAccent[]
  /** Small heading at the top. */
  heading?: string
  title: string
  subtitle?: string
  /** Opens under the subtitle. Without it there is no button. */
  details?: ReactNode
  /** Text of the button that opens the details. @default 'know more' */
  detailsLabel?: string
  /** Shows a back button at the top. */
  onBack?: () => void
  /** How the buddy looks while nothing happens. @default 'happy' */
  expression?: BuddyExpression
  /** Colour of the buddy's head and body. @default 'ink' */
  skin?: BuddySkin
  /** `auto` is black on a light buddy and white on a dark one. @default 'auto' */
  eyeColor?: BuddyEyeColor
}
