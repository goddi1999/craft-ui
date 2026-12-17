import type { FsrsState } from './study-deck.types'

/** FSRS-5 forgetting curve: R = (1 + FACTOR * t / S) ^ DECAY. */
export const FORGETTING = { factor: 19 / 81, decay: -0.5 } as const

export const STATE_LABELS: Record<FsrsState, string> = {
  0: 'New',
  1: 'Learning',
  2: 'Review',
  3: 'Relearn',
}

export const DAY_MS = 24 * 60 * 60 * 1000

/** How the folded topic badges come and go: a short ease-out, from almost their size, never from nothing. */
export const BADGE_MOTION = {
  from: { opacity: 0, scale: 0.9 },
  gone: { opacity: 0, scale: 0.95 },
  duration: 0.18,
  stagger: 0.03,
  ease: [0.23, 1, 0.32, 1],
} as const
