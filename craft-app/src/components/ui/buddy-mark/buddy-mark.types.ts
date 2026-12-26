import type { VariantProps } from 'class-variance-authority'
import type { ComponentProps } from 'react'

import type {
  BuddyColor,
  BuddyExpression,
  BuddyEyeColor,
  BuddySkin,
} from '@/components/ui/mushroom-buddy'

import type { MARK_TONES } from './buddy-mark.constants'
import type { buddyMarkVariants } from './buddy-mark.variants'

export type MarkTone = (typeof MARK_TONES)[number]

/** An eye is a pill, cut by two lids. Lids run from 1, the top of the eye, to -1, the bottom. */
export type MarkEye = {
  width: number
  height: number
  /** How far it has moved from its place, to the right and up. */
  x: number
  y: number
  lid: number
  /** Slope of the upper lid; more than 0 lowers the end next to the bill. */
  lidTilt: number
  lower: number
  /** How far the lower lid arches up, as in a smiling eye. */
  smile: number
}

export type MarkMouth = {
  width: number
  /** More than 0 turns the corners up. */
  curve: number
  /** More than 0 lifts the right corner. */
  skew: number
  open: number
  /** Size of the bill around it. */
  billWidth: number
  billHeight: number
}

export type MarkFace = {
  /** For both eyes, or for the left and the right one of the picture. */
  eyes: Partial<MarkEye> | readonly [Partial<MarkEye>, Partial<MarkEye>]
  mouth: Partial<MarkMouth>
}

export type BuddyMarkProps = Omit<ComponentProps<'span'>, 'children' | 'color'> &
  Omit<VariantProps<typeof buddyMarkVariants>, 'background'> & {
    /** @default 'happy' */
    expression?: BuddyExpression
    /** Colour of the hat and the bill. @default 'amber' */
    color?: BuddyColor
    /** Colour of the head: a skin colour or a palette colour. @default 'ink' */
    skin?: BuddySkin
    /** `auto` is black on a light head and white on a dark one. @default 'auto' */
    eyeColor?: BuddyEyeColor
    /**
     * `color` paints every part in its own flat colour. `mono` cuts the whole mark out of the text
     * colour, so it takes any colour from `className` and works as a logo. @default 'color'
     */
    tone?: MarkTone
    /** A pale tint of the hat's colour behind the head. @default false */
    background?: boolean
    /** Who this is, for screen readers. Pass '' when the name is written next to it. */
    label?: string
  }
