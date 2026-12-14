import type { WheelCarouselItem } from './wheel-carousel.types'

export const PHOTO_WIDTH = 36
export const PHOTO_ASPECT = '3/4'
export const PHOTO_RADIUS = 16
export const CROSSFADE = 0.45
export const RADIUS = 330
export const SPACING = 14
export const VISIBLE_ITEMS = 7
export const APEX_INSET = 20
export const SCROLL_SPEED = 0.007
export const DRAG_SPEED = 0.016
export const EDGE_FADE_SIZE = 30

/** The chevron's size and its gap to the labels, in px. */
export const MARKER_SIZE = 18
export const MARKER_GAP = 18

/** How far each label shrinks per step from the middle, and the most it shrinks. */
export const SCALE_STEP = 0.038
export const SCALE_MAX = 0.42
/** Labels further than visibleItems + this from the middle are hidden. */
export const HIDE_MARGIN = 1.2

/** Physics, per second or per 60 fps frame. */
export const PHYSICS = {
  /** Spring towards a target index, per second. */
  spring: 15,
  /** Settle onto the nearest item, per second. */
  snap: 18,
  /** Velocity kept each frame with momentum on, and with it off. */
  decay: 0.955,
  decayNoMomentum: 0.75,
  /** Share of a wheel tick carried on as velocity. */
  wheelCarry: 0.26,
  /** Boost on the release velocity of a drag. */
  flickBoost: 1.15,
  /** Drag moves kept for the release velocity. */
  samples: 4,
  /** Below this the wheel counts as still. */
  rest: 0.0003,
  /** One frame at 60 fps, in ms. */
  frame: 16.667,
  /** Px of movement that turns a press into a drag, so it is not a click. */
  dragSlop: 4,
  /** With reduced motion, ms after the last input before snapping. */
  reducedSettle: 140,
} as const

/** Neighbours on each side whose photos load ahead of time. */
export const PRELOAD_RANGE = 3

/** The photo's cross-fade curve. */
export const EASE = 'cubic-bezier(0.16, 1, 0.3, 1)'

const photo = (id: string) =>
  `https://images.unsplash.com/photo-${id}?q=80&w=1200&auto=format&fit=crop`

/** Twelve sample places, for demos and as a starting point. */
export const DEFAULT_ITEMS: WheelCarouselItem[] = [
  { id: 1, label: 'Aethel Sanctuary', image: photo('1600585154340-be6161a56a0c') },
  { id: 2, label: 'Kanso Courtyard', image: photo('1600596542815-ffad4c1539a9') },
  { id: 3, label: 'Vesper Mono', image: photo('1513694203232-719a280e022f') },
  { id: 4, label: 'Sora Atrium', image: photo('1600607687939-ce8a6c25118c') },
  { id: 5, label: 'Elysian Void', image: photo('1509316975850-ff9c5deb0cd9') },
  { id: 6, label: 'Solstice Villa', image: photo('1600566753376-12c8ab7fb75b') },
  { id: 7, label: 'Nox Gallery', image: photo('1600585154526-990dced4db0d') },
  { id: 8, label: 'Aura Sanctum', image: photo('1600210492486-724fe5c67fb0') },
  { id: 9, label: 'Terraza Brut', image: photo('1600607687644-c7171b42498f') },
  { id: 10, label: 'Calma House', image: photo('1600566753190-17f0baa2a6c3') },
  { id: 11, label: 'Zenith Rotunda', image: photo('1600585152220-90363fe7e115') },
  { id: 12, label: 'Kyoto Basin', image: photo('1503899036084-c55cdd92da26') },
]
