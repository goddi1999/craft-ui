const face = (id: string) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&crop=faces&w=64&h=64&q=80`

export const DEFAULT_FACES = [
  face('1507003211169-0a1dd7228f2d'),
  face('1500648767791-00dcc994a43e'),
  face('1438761681033-6461ffad8d80'),
]

export const DRIFT = 18

/** Seconds between two pieces coming out from behind the card. */
export const STAGGER = 0.035
/** How far the pieces jump outward when someone joins, as a share of their distance. */
export const BURST = 1.14
export const BURST_MS = 260

export const OUT_SPRING = { type: 'spring', visualDuration: 0.5, bounce: 0.25 } as const
export const DRIFT_SPRING = { stiffness: 90, damping: 18 } as const
export const SWAP = { duration: 0.2, ease: [0.23, 1, 0.32, 1] } as const
