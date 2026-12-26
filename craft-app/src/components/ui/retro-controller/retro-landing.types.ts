import type { ComponentProps } from 'react'

import type { UserCursorColor, UserCursorLabelColor } from '@/components/ui/user-cursor'

import type {
  RetroControllerBody,
  RetroControllerButton,
  RetroControllerButtonSet,
  RetroControllerView,
} from './retro-controller.types'

/** Somewhere a press can lead. */
export type RetroLandingTarget = { label: string; href: string }

/** A link in the row under the pad, tied to the face button of the same colour. */
export type RetroLandingLink = RetroLandingTarget & { button: 'x' | 'a' | 'b' | 'y' }

/** A named cursor of somebody else on the page. */
export type RetroLandingCursor = {
  name: string
  color: UserCursorColor
  /** @default 'ink', which is readable on every cursor colour */
  labelTextColor?: UserCursorLabelColor
}

export type RetroLandingProps = Omit<ComponentProps<'section'>, 'children'> & {
  /** The name at the top left. @default 'Pad Studio' */
  brand?: string
  /** The links in the pill at the top. */
  nav?: readonly RetroLandingTarget[]
  /** The button at the top right. */
  action?: RetroLandingTarget
  /** The small line over the headline. */
  tagline?: string
  /** The headline, one entry per line. */
  headline?: readonly string[]
  /** Where the pad's two pills lead. Their labels are printed under them. */
  pills?: readonly [RetroLandingTarget, RetroLandingTarget]
  /** The row under the pad. Each link belongs to one face button and wears its colour. */
  links?: readonly RetroLandingLink[]
  /** Two visitors: the first beside the pad, the second beside the headline. Empty hides them. */
  cursors?: readonly RetroLandingCursor[]
  /** The pad's shell colour. @default 'bone' */
  body?: RetroControllerBody
  /** The colours of the face buttons and of the squares in the link row. @default 'classic' */
  buttons?: RetroControllerButtonSet
  /** Where the pad is seen from. @default 'front' */
  view?: RetroControllerView
  /** Buttons of the pad held down from outside. */
  pressed?: readonly RetroControllerButton[]
  /** The words printed on the pad. @default 'Craft Pad' */
  wordmark?: string
  /** Off, nothing moves: no entrance, no lean, changes at once. @default true */
  animated?: boolean
  /**
   * A link, a pill or a face button was chosen. Return `false` to keep the browser from going to
   * the target's `href`.
   */
  onNavigate?: (target: RetroLandingTarget) => boolean | void
}
