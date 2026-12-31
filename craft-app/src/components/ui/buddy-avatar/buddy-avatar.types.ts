import type { VariantProps } from 'class-variance-authority'
import type { ComponentProps } from 'react'

import type {
  BuddyColor,
  BuddyExpression,
  BuddyEyeColor,
  BuddyLook,
  BuddySkin,
} from '@/components/ui/mushroom-buddy'

import type { AVATAR_ANGLES, AVATAR_MOTIONS } from './buddy-avatar.constants'
import type { buddyAvatarVariants } from './buddy-avatar.variants'

export type AvatarMotion = (typeof AVATAR_MOTIONS)[number]
export type AvatarAngle = (typeof AVATAR_ANGLES)[number]

/** The looks of `MushroomBuddy` without the technical one, which needs a whole body. */
export type AvatarLook = Exclude<BuddyLook, 'blueprint'>

/** A place in the window, in px, as in `clientX` and `clientY`. */
export type GazePoint = { x: number; y: number }

export type BuddyAvatarProps = Omit<ComponentProps<'span'>, 'children' | 'color'> &
  Omit<VariantProps<typeof buddyAvatarVariants>, 'background'> & {
    /** A pale tint of the hat's colour. Turned off, only the head shows. @default true */
    background?: boolean
    /** @default 'happy' */
    expression?: BuddyExpression
    /** Colour of the hat and the mouth. @default 'amber' */
    color?: BuddyColor
    /** Colour of the head: a skin colour or a palette colour. @default 'ink' */
    skin?: BuddySkin
    /** `auto` is black on a light head and white on a dark one. @default 'auto' */
    eyeColor?: BuddyEyeColor
    /**
     * `soft-blueprint` shows the head as a shaded chalk drawing on a dark board, in any mood, as in
     * `MushroomBuddy`. A change draws it, or lets the light turn it back. @default 'solid'
     */
    look?: AvatarLook
    /** Seen from the front, half turned, or from the side. @default 'front' */
    angle?: AvatarAngle
    /** Who this is, for screen readers. Pass '' when the name is written next to it. */
    label?: string
    /**
     * `still` only moves over to a new look, `follow` turns to the mouse, and `mood` moves by
     * itself all the time. People who prefer reduced motion always see `still`. @default 'still'
     */
    motion?: AvatarMotion
    /**
     * Draws the head on a dark board each time it changes: helper lines, outlines with their
     * points, then light that turns the drawing into the picture.
     */
    draw?: number
    /** Called when a drawing is finished. */
    onDrawEnd?: () => void
    /** With `follow`: look here instead of at the mouse, e.g. at the field someone types in. */
    lookAt?: GazePoint
  }
