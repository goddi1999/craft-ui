import type { ComponentProps } from 'react'

import type {
  BLUEPRINT_COLORS,
  CLAUDE_COLORS,
  CLAUDE_EXPRESSIONS,
  CLAUDE_EYE_COLORS,
  CLAUDE_VIEWS,
  CLAUDE_WALKS,
} from './claude-buddy.constants'

export type ClaudeColor = keyof typeof CLAUDE_COLORS
export type ClaudeEyeColor = (typeof CLAUDE_EYE_COLORS)[number]
export type ClaudeExpression = (typeof CLAUDE_EXPRESSIONS)[number]
export type ClaudeTheme = keyof typeof BLUEPRINT_COLORS
export type ClaudeView = (typeof CLAUDE_VIEWS)[number]
export type ClaudeWalk = (typeof CLAUDE_WALKS)[number]
export type ClaudeLook = 'solid' | 'blueprint'

export type ClaudeBuddyProps = Omit<ComponentProps<'div'>, 'children' | 'color'> & {
  /** Changes the eyes and how the whole body stands and moves. @default 'neutral' */
  expression?: ClaudeExpression
  /** Walks or runs on the spot, and keeps the face of its mood. @default 'none' */
  walk?: ClaudeWalk
  /** How fast it walks: 1 as drawn, 2 twice as fast. @default 1 */
  pace?: number
  /** Colour of the whole body. @default 'claude' */
  color?: ClaudeColor
  /** `auto` is black on a light body and white on a dark one. @default 'auto' */
  eyeColor?: ClaudeEyeColor
  /** The figure, or the shapes it is built from; a change sweeps across the picture. @default 'solid' */
  look?: ClaudeLook
  /** Paper and ink of the blueprint. @default 'blue' */
  theme?: ClaudeTheme
  /** Names each shape in the blueprint, where there is room. @default true */
  labels?: boolean
  /** Moves the shapes apart. @default false */
  open?: boolean
  /** Where it is seen from; `sheet` shows four sides at once. Dragging turns it too. @default 'angle' */
  view?: ClaudeView
  /** Breathing, blinking, walking and the movement of each mood. @default true */
  animated?: boolean
}
