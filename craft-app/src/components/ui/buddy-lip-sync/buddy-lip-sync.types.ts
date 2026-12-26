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
    /** A speech bubble next to the head with the line being said. @default 'none' */
    bubble?: LipSyncBubbleKind
    /** The side of the head the bubble is on. @default 'right' */
    bubbleSide?: SpeechBubbleSide
    /** @default 'default' */
    bubbleTone?: SpeechBubbleTone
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
  /** @default 'default' */
  tone?: SpeechBubbleTone
  className?: string
}
