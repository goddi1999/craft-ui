import type { Transition } from 'motion/react'

import { BUDDY_PRESETS, type BuddyExpression } from '@/components/ui/mushroom-buddy'

import type { CrowdMood, LoginBuddy } from './buddy-login.types'

/** Back to front. The card hides the inner half of the front row, so that they peek past its edge. */
export const DEFAULT_CROWD: readonly LoginBuddy[] = [
  // second row, from the top left around the card
  { id: 'snowcap', ...BUDDY_PRESETS.snowcap, x: 9, y: -21, size: 92, far: true },
  { id: 'rosso', ...BUDDY_PRESETS.rosso, x: 37, y: -25, size: 96, far: true },
  { id: 'bumblebee', ...BUDDY_PRESETS.bumblebee, x: 65, y: -24, size: 92, far: true },
  { id: 'violet', ...BUDDY_PRESETS.violet, x: 92, y: -20, size: 94, far: true },
  { id: 'clover', ...BUDDY_PRESETS.clover, x: 131, y: 10, size: 96, far: true },
  { id: 'maple', ...BUDDY_PRESETS.maple, x: 135, y: 41, size: 92, far: true },
  { id: 'captain', ...BUDDY_PRESETS.captain, x: 133, y: 72, size: 96, far: true },
  { id: 'raspberry', ...BUDDY_PRESETS.raspberry, x: -32, y: 12, size: 94, far: true },
  { id: 'minty', ...BUDDY_PRESETS.minty, x: -35, y: 43, size: 96, far: true },
  { id: 'clementine', ...BUDDY_PRESETS.clementine, x: -32, y: 74, size: 92, far: true },
  // front row
  { id: 'classic', ...BUDDY_PRESETS.classic, x: -5, y: -4, size: 118, lean: -14 },
  { id: 'bubblegum', ...BUDDY_PRESETS.bubblegum, x: 23, y: -7, size: 112, lean: -4 },
  { id: 'mochi', ...BUDDY_PRESETS.mochi, x: 51, y: -6, size: 116, peeks: true },
  { id: 'terra', ...BUDDY_PRESETS.terra, x: 78, y: -7, size: 110, lean: 5 },
  { id: 'bluebell', ...BUDDY_PRESETS.bluebell, x: 105, y: -3, size: 118, lean: 14 },
  { id: 'ember', ...BUDDY_PRESETS.ember, x: 109, y: 27, size: 112, lean: 10, peeks: true },
  { id: 'lilac', ...BUDDY_PRESETS.lilac, x: 111, y: 56, size: 116, lean: 8 },
  { id: 'olive', ...BUDDY_PRESETS.olive, x: 108, y: 86, size: 112, lean: 12 },
  { id: 'lagoon', ...BUDDY_PRESETS.lagoon, x: -9, y: 25, size: 112, lean: -10 },
  { id: 'biscuit', ...BUDDY_PRESETS.biscuit, x: -11, y: 55, size: 116, lean: -8 },
  { id: 'iris', ...BUDDY_PRESETS.iris, x: -8, y: 85, size: 112, lean: -12, peeks: true },
  { id: 'orchid', ...BUDDY_PRESETS.orchid, x: 14, y: 106, size: 108, lean: -5 },
  { id: 'peachy', ...BUDDY_PRESETS.peachy, x: 43, y: 108, size: 112 },
  { id: 'splash', ...BUDDY_PRESETS.splash, x: 71, y: 107, size: 108, lean: 4 },
  { id: 'limelight', ...BUDDY_PRESETS.limelight, x: 98, y: 105, size: 112, lean: 10 },
]

/** The faces of each mood, dealt out in turn. While they only watch, everyone keeps their own. */
export const MOOD_FACES: Record<Exclude<CrowdMood, 'watching'>, readonly BuddyExpression[]> = {
  // shut eyes, and a smile to show that it is meant kindly
  polite: ['happy'],
  startled: ['surprised', 'excited', 'surprised', 'confused'],
  sorry: ['sad', 'pleading', 'teary', 'sad', 'confused'],
  cheering: ['excited', 'laugh', 'happy', 'excited', 'wink'],
}

/** How far from the middle of the card each one stands: 1 is its own place. */
export const REACH = { hidden: 0.5, out: 1, ducked: 0.92, leap: 1.1 } as const

/** Seconds between two of them coming out, and ms until the last one has noticed something. */
export const STAGGER = 0.03
export const NOTICE_MS = 260

export const OUT_SPRING = { type: 'spring', visualDuration: 0.5, bounce: 0.3 } as const
export const LEAP = {
  duration: 0.6,
  ease: [0.23, 1, 0.32, 1],
  times: [0, 0.35, 1],
} satisfies Transition
export const SWAP = { duration: 0.2, ease: [0.23, 1, 0.32, 1] } as const
