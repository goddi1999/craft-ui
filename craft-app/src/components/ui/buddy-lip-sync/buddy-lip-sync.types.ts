import type { MotionValue } from 'motion/react'
import type { ComponentProps } from 'react'

import type {
  BuddyColor,
  BuddyExpression,
  BuddyEyeColor,
  BuddySkin,
} from '@/components/ui/mushroom-buddy'

import type { SpeechBubbleSide, SpeechBubbleTone } from '@/components/ui/speech-bubble'

import type {
  LIP_SYNC_ANGLES,
  LIP_SYNC_BUBBLE_CONTENTS,
  LIP_SYNC_BUBBLE_SIZES,
  LIP_SYNC_BUBBLES,
  LIP_SYNC_PARTS,
  MOUTH_SHAPES,
} from './buddy-lip-sync.constants'

export type MouthShapeName = (typeof MOUTH_SHAPES)[number]['name']
/** How far each slider is pushed: 0 to 1, and -1 to 1 for `leftRight`. */
export type MouthValues = Record<MouthShapeName, number>
export type LipSyncAngle = (typeof LIP_SYNC_ANGLES)[number]
export type LipSyncPart = (typeof LIP_SYNC_PARTS)[number]

export type LipSyncBubbleKind = (typeof LIP_SYNC_BUBBLES)[number]

export type LipSyncBubbleContent = (typeof LIP_SYNC_BUBBLE_CONTENTS)[number]
export type LipSyncBubbleSize = keyof typeof LIP_SYNC_BUBBLE_SIZES

/** Where the mouth is in the picture, in CSS px from its top left corner. */
export type MouthSpot = {
  /** Left and right edge of the bill. */
  left: number
  right: number
  /** Height of the middle of the mouth. */
  y: number
  /** Size of the picture. */
  width: number
  height: number
}

/** `line` counts the lines of the text from 0. */
export type LipSyncWord = { text: string; start: number; end: number; line: number }
/** `closed` is a lip closure (m, b, p), `open` any other sound, `key` one set by hand. */
export type LipSyncFrame = {
  time: number
  values: MouthValues
  kind: 'rest' | 'closed' | 'open' | 'key'
}
/** A spoken text: its words for the timeline, and the mouth at every sound. Times in seconds. */
export type LipSyncTrack = { duration: number; words: LipSyncWord[]; frames: LipSyncFrame[] }
export type LipSyncKey = { time: number; values: MouthValues }

export type BuddyLipSyncProps = Omit<ComponentProps<'div'>, 'children' | 'color'> & {
  /** The mouth, slider by slider. Given, it wins over `track`. Missing sliders are 0. */
  shapes?: Partial<MouthValues>
  /** A spoken text from `textToTrack`, or your own frames. Shown at `time`. */
  track?: LipSyncTrack
  /** Seconds into `track`. A motion value moves the mouth without rendering React again. @default 0 */
  time?: number | MotionValue<number>
  /** @default 'front' */
  angle?: LipSyncAngle
  /** Moves hat, eyes, bill and mouth away from the head. @default false */
  apart?: boolean
  /** The objects on show. @default all five */
  parts?: readonly LipSyncPart[]
  /** The eyes and the bearing of the head. The mouth is the track's. @default 'excited' */
  expression?: BuddyExpression
  /** Colour of the hat and the bill. @default 'amber' */
  color?: BuddyColor
  /** @default 'ink' */
  skin?: BuddySkin
  /** @default 'auto' */
  eyeColor?: BuddyEyeColor
  /** How far the mouth goes: 1 as written, 0.5 mumbles, 1.3 shouts. @default 1 */
  intensity?: number
  /** Head, hat and eyes move along with the mouth, and it breathes and blinks. @default true */
  animated?: boolean
  /** After every drawn picture, with the mouth on show. For meters; do not set state in it. */
  onFrame?: (values: MouthValues) => void
  /** After every drawn picture, with the place of the mouth. For things that follow it. */
  onMouthMove?: (spot: MouthSpot) => void
}

export type LipSyncEditorProps = Omit<ComponentProps<'div'>, 'children' | 'color' | 'onChange'> &
  Pick<
    BuddyLipSyncProps,
    | 'angle'
    | 'apart'
    | 'parts'
    | 'expression'
    | 'color'
    | 'skin'
    | 'eyeColor'
    | 'intensity'
    | 'animated'
  > & {
    /** The words to say, when you keep them yourself. */
    text?: string
    /** @default a tongue twister */
    defaultText?: string
    onTextChange?: (text: string) => void
    /** Sounds a second. Ignored while a sound file sets the length. @default 6.5 */
    speed?: number
    /** Starts again at the end. @default true */
    loop?: boolean
    /** Plays as soon as it is on screen, unless reduced motion is asked for. @default false */
    autoPlay?: boolean
    /** Called when one of the three small heads is chosen. Without it the editor keeps the angle. */
    onAngleChange?: (angle: LipSyncAngle) => void
    /** A speech bubble at the mouth with the words being said, gone while apart. @default 'none' */
    bubble?: LipSyncBubbleKind
    /** The side of the mouth the bubble is on. `auto` takes the side the face looks to. @default 'auto' */
    bubbleSide?: SpeechBubbleSide | 'auto'
    /** Background colour of the bubble. @default 'blue' */
    bubbleTone?: SpeechBubbleTone
    /** @default 'md' */
    bubbleSize?: LipSyncBubbleSize
    /** @default 'line' */
    bubbleContent?: LipSyncBubbleContent
    /** The studio under the stage. Without it, a press on the stage plays and pauses. @default true */
    controls?: boolean
    /** Any CSS colour behind the head. @default the hat's colour */
    stageColor?: string
  }

export type LipSyncBubbleProps = {
  /** The words of a track. */
  words: readonly LipSyncWord[]
  /** Index of the word being said, -1 before the first. */
  current: number
  /** @default 'words' */
  kind?: Exclude<LipSyncBubbleKind, 'none'>
  /** The side of the speaker the bubble is on; its tail points the other way. @default 'right' */
  side?: SpeechBubbleSide
  /** The edge the tail is on: `top` for a bubble under the mouth. @default 'bottom' */
  tail?: 'top' | 'bottom'
  /** @default 'blue' */
  tone?: SpeechBubbleTone
  /** @default 'md' */
  size?: LipSyncBubbleSize
  /** @default 'line' */
  content?: LipSyncBubbleContent
  className?: string
}
