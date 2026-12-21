import type { AvatarSwirlPhoto } from './avatar-swirl.types'

const portrait = (id: string): AvatarSwirlPhoto => ({
  src: `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&crop=faces&w=240&h=240&q=80`,
  alt: '',
})

export const DEFAULT_CENTER = portrait('1507003211169-0a1dd7228f2d')

export const DEFAULT_PHOTOS = [
  portrait('1534528741775-53994a69daeb'),
  portrait('1500648767791-00dcc994a43e'),
  portrait('1438761681033-6461ffad8d80'),
  portrait('1506794778202-cad84cf45f1d'),
  portrait('1494790108377-be9c29b29330'),
  portrait('1539571696357-5a69c17a67c6'),
] as const

export const SIZE = 72

/** Distance from the middle to each ring photo's centre, in centre-photo widths. */
export const RING_RADIUS = 1.17
/** Ring photos are a little bigger than the centre one. */
export const RING_PHOTO = 1.05

/** The whole group starts closer and pulls back to its resting size. Seconds. */
export const ZOOM = { from: 1.47, duration: 0.9, ease: [0.38, 0.32, 0.22, 1] } as const

/**
 * The ring turns counter-clockwise: it starts at `speed` degrees a second and slows with a
 * half-life of about 0.3 s until only the drift is left. `start` is where the first slot is.
 */
export const SPIN = { start: 222, speed: 879, decay: 0.432 } as const
/** Degrees a second the ring keeps turning once everyone has landed. */
export const DRIFT = 48

/**
 * Each photo flies in from in front of the ring: `depth` is how much bigger than at rest it is
 * at `delay` seconds (plus `stagger` per photo), and it falls back with this `decay`.
 */
export const LANDING = { depth: 2, delay: 0.057, stagger: 0.123, decay: 0.172 } as const
/** Blur while a photo is in front of the ring, as a share of its width per unit of extra size. */
export const DEPTH_BLUR = 0.1
/** Photos fade in between these sizes, where the video's frame edge cut them off. */
export const FADE_IN = { from: 3.5, to: 2.8 } as const
/** Below this extra size a photo counts as landed. */
export const LANDED = 0.004
