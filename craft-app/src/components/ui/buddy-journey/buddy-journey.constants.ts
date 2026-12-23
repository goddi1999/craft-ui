import type { TravelStyle } from './buddy-journey.types'

/** How a head gets from one card to the next. */
export const TRAVEL_STYLES = ['glide', 'hop', 'dash', 'roll'] as const

/** Seconds for one leg, and how the speed is spread over it. */
export const TRAVEL: Record<
  TravelStyle,
  { duration: number; ease: 'linear' | [number, number, number, number] }
> = {
  glide: { duration: 2, ease: [0.65, 0, 0.35, 1] },
  // the hops carry the rhythm, so the way forward is even
  hop: { duration: 2.2, ease: 'linear' },
  dash: { duration: 1.1, ease: [0.77, 0, 0.175, 1] },
  roll: { duration: 1.7, ease: [0.65, 0, 0.35, 1] },
}

export const HOPS = 4
export const HOP_HEIGHT = 18

/** Long enough on a card to read one sentence. */
export const REST_MS = 2400
/** Between two buddies setting off, so they do not leave Start as one clump. */
export const STAGGER_MS = 1300
/** Fading out at the end, before the next round begins at the start. */
export const EXIT_MS = 500

/** Head size on screen in px, at any zoom. */
export const HEAD = 44
/** Between two heads on the same card, in px on screen. */
export const HEAD_GAP = 4
/** The zoomed-out canvas would shrink the text, so buddies are scaled back up, to a point. */
export const MAX_UPSCALE = 2.4

/** Longest line in a bubble, and the room it needs beside the head before it turns around. */
export const BUBBLE_WIDTH = 180
export const BUBBLE_ROOM = 230

/** How far a lifted bubble sits above its usual place, clear of the heads, and back over its own. */
export const BUBBLE_LIFT = { x: 40, y: HEAD + 4 }

/** Below this width the view follows one buddy, because the whole graph would be too small. */
export const COMPACT_WIDTH = 720
export const FOLLOW_ZOOM = 0.85

/** Share of the way at which a trailing name is gone, and how long before that it starts to fade. */
export const NAME_GONE = 0.6
export const NAME_FADE = 0.2
