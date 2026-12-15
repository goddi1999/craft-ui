import type { ComponentProps } from 'react'

import type { MOOD_COLORS } from './mood-avatar.constants'

export type MoodExpression =
  | 'unamused'
  | 'skeptical'
  | 'smug'
  | 'pleading'
  | 'happy'
  | 'excited'
  | 'angry'
  | 'sad'
  | 'surprised'
  | 'sleepy'
  | 'confused'
  | 'wink'

export type MoodColor = keyof typeof MOOD_COLORS
export type MoodShape = 'full' | '2xl'

/** What the eyes do while the face rests. Every eye also blinks, except while it droops. */
export type EyeMotion = 'glance' | 'roll' | 'shiver' | 'dilate' | 'droop'

/**
 * One eye, in units of a 100 × 100 face. Lids are the share of the eye they cover, 0 to 1.
 * A positive tilt lowers the end next to the nose, on both sides of the face.
 */
export type EyePose = {
  rx: number
  ry: number
  lid: number
  lidTilt: number
  lower: number
  /** How far the lower lid arches up in its middle; a big arch is a smiling eye. */
  lowerBend: number
  pupil: number
  /** Where the pupil rests, from the middle of the eye. */
  look: readonly [x: number, y: number]
}

/** A brow above its eye: how high, how tilted (as a lid), and how arched. */
export type BrowPose = { lift: number; tilt: number; bend: number }

/** Two curves between the same corners: a line when they match, an open mouth when they do not. */
export type MouthPose = {
  x: number
  y: number
  width: number
  top: number
  bottom: number
  tilt: number
}

export type FacePose = {
  /** Distance of each eye from the middle of the face. */
  split: number
  /** Height of the eye line. */
  y: number
  eyes: readonly [left: EyePose, right: EyePose]
  brows: readonly [left: BrowPose, right: BrowPose]
  mouth: MouthPose
  motion: EyeMotion
}

export type MoodAvatarProps = Omit<ComponentProps<'svg'>, 'color' | 'children'> & {
  /** Changing it morphs the eyes into the new look. @default 'happy' */
  expression?: MoodExpression
  /** A palette colour or any CSS colour. Dark ones get light brows and mouth. @default 'blue' */
  color?: MoodColor | (string & {})
  /** A circle (`rounded-full`) or a rounded square (`rounded-2xl`). @default 'full' */
  shape?: MoodShape
  /** Width and height in px. @default 64 */
  size?: number
  /** The eyes blink and look around. Only the eyes ever move on their own. @default true */
  animated?: boolean
  /** Leaves out the brows and the mouth. @default false */
  eyesOnly?: boolean
  /** Accessible name. Without it the avatar is decorative and hidden from screen readers. */
  label?: string
}
