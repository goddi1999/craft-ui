import type { ComponentProps, ReactNode } from 'react'

import type { BuddyColor, BuddyExpression, BuddySkin } from '@/components/ui/mushroom-buddy'

export type LoginEntry = { email: string; password: string }

/** How far the login is. */
export type LoginStatus = 'idle' | 'sending' | 'failed' | 'done'

/** What the crowd makes of what happens on the card. */
export type CrowdMood = 'watching' | 'polite' | 'startled' | 'sorry' | 'cheering'

export type LoginBuddy = {
  id: string
  /** Where its middle rests, in percent of the card: 0,0 is the top left corner. */
  x: number
  y: number
  /** Px width of the head. */
  size: number
  /** Degrees it leans. */
  lean?: number
  color: BuddyColor
  skin: BuddySkin
  /** The face it has while nothing happens. One that sleeps does not watch. */
  expression: BuddyExpression
  /** Stands in the second row: a little out of focus. */
  far?: boolean
  /** Keeps looking while a password is typed. */
  peeks?: boolean
}

export type BuddyLoginProps = Omit<ComponentProps<'section'>, 'children' | 'title'> & {
  title: string
  description?: string
  /** Below the button, e.g. the way to sign up. */
  footer?: ReactNode
  /** Who stands behind the card, back to front. */
  crowd?: readonly LoginBuddy[]
  /** Checks the login. The button waits for the promise; one that rejects counts as a wrong login. */
  onLogin?: (entry: LoginEntry) => void | Promise<void>
}
