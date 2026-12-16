import type { ComponentProps } from 'react'

import type {
  BLUEPRINT_COLORS,
  BUDDY_COLORS,
  BUDDY_EXPRESSIONS,
  BUDDY_EYE_COLORS,
  BUDDY_SKIN_COLORS,
  BUDDY_VIEWS,
} from './mushroom-buddy.constants'

export type BuddyColor = keyof typeof BUDDY_COLORS
export type BuddySkinColor = keyof typeof BUDDY_SKIN_COLORS
export type BuddyBodyColor = BuddyColor | BuddySkinColor
export type BuddyEyeColor = (typeof BUDDY_EYE_COLORS)[number]
export type BuddyExpression = (typeof BUDDY_EXPRESSIONS)[number]
export type BuddyTheme = keyof typeof BLUEPRINT_COLORS
export type BuddyView = (typeof BUDDY_VIEWS)[number]
export type BuddyLook = 'solid' | 'blueprint'

export type MushroomBuddyProps = Omit<ComponentProps<'div'>, 'children' | 'color'> & {
  /** Changes the eyes, the bill and how the whole body stands and moves. @default 'happy' */
  expression?: BuddyExpression
  /** Colour of the hat and the bill. @default 'amber' */
  color?: BuddyColor
  /** Colour of the head and the body: a palette colour or a skin colour. @default 'ink' */
  bodyColor?: BuddyBodyColor
  /** `auto` is black on a light body and white on a dark one. @default 'auto' */
  eyeColor?: BuddyEyeColor
  /** The toy, or the shapes it is built from; a change sweeps across the picture. @default 'solid' */
  look?: BuddyLook
  /** Paper and ink of the blueprint. @default 'blue' */
  theme?: BuddyTheme
  /** Names each shape in the blueprint, where there is room. @default true */
  labels?: boolean
  /** Moves the shapes apart. @default false */
  open?: boolean
  /** Where it is seen from; `sheet` shows four sides at once. Dragging turns it too. @default 'angle' */
  view?: BuddyView
  /** Breathing, blinking and the movement of each mood. @default true */
  animated?: boolean
}
