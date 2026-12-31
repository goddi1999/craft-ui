import type { ComponentProps } from 'react'

import type {
  BLUEPRINT_COLORS,
  BUDDY_COLORS,
  BUDDY_EXPRESSIONS,
  BUDDY_EYE_COLORS,
  BUDDY_LOOKS,
  BUDDY_PRESETS,
  BUDDY_SKINS,
  BUDDY_VIEWS,
  BUDDY_WALKS,
} from './mushroom-buddy.constants'

export type BuddyColor = keyof typeof BUDDY_COLORS
export type BuddySkin = keyof typeof BUDDY_SKINS
export type BuddyEyeColor = (typeof BUDDY_EYE_COLORS)[number]
export type BuddyExpression = (typeof BUDDY_EXPRESSIONS)[number]
export type BuddyPreset = keyof typeof BUDDY_PRESETS
export type BuddyTheme = keyof typeof BLUEPRINT_COLORS
export type BuddyView = (typeof BUDDY_VIEWS)[number]
export type BuddyWalk = (typeof BUDDY_WALKS)[number]
export type BuddyLook = (typeof BUDDY_LOOKS)[number]

export type MushroomBuddyProps = Omit<ComponentProps<'div'>, 'children' | 'color'> & {
  /** Changes the eyes, the bill and how the whole body stands and moves. @default 'happy' */
  expression?: BuddyExpression
  /** Plays the movement of the mood again when it changes: a `shocked` buddy takes its shock again. */
  replay?: number
  /** Called when a shock take has played to its end, not when it is cut short. */
  onShockEnd?: () => void
  /**
   * Draws the buddy on a dark board each time it changes: helper lines, outlines with their points,
   * then light that turns the drawing into the toy.
   */
  draw?: number
  /** Called when a drawing that `draw` asked for is finished, not when it is cut short. */
  onDrawEnd?: () => void
  /**
   * Draws what changes: a new hat, skin or eyes on the toy itself, and a whole new character on a
   * dark board. Turned off, the colours fade. With reduced motion they change at once. @default false
   */
  drawChanges?: boolean
  /** Walks or runs on the spot, sits down or lies on its back, and keeps the face of its mood. @default 'none' */
  walk?: BuddyWalk
  /** How fast it walks or stirs: 1 as drawn, 2 twice as fast. @default 1 */
  pace?: number
  /** Colour of the hat and the bill. @default 'amber' */
  color?: BuddyColor
  /** Colour of the head and the body: a skin colour or a palette colour. @default 'ink' */
  skin?: BuddySkin
  /** `auto` is black on a light body and white on a dark one. @default 'auto' */
  eyeColor?: BuddyEyeColor
  /**
   * The toy, the shapes it is built from on paper, or `soft-blueprint`: the buddy as a shaded chalk
   * drawing on a dark board, alive and in any mood. @default 'solid'
   */
  look?: BuddyLook
  /** Paper and ink of the blueprint. @default 'blue' */
  theme?: BuddyTheme
  /** Names each shape in the blueprint, where there is room. @default true */
  labels?: boolean
  /** Moves the shapes apart. @default false */
  open?: boolean
  /** Where it is seen from; `sheet` shows four sides at once. Dragging turns it too. @default 'angle' */
  view?: BuddyView
  /** Breathing, blinking, walking and the movement of each mood. @default true */
  animated?: boolean
}
