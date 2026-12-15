import type { PhotoFanItem } from './photo-fan.types'

const photo = (id: string) =>
  `https://images.unsplash.com/photo-${id}?q=80&w=800&auto=format&fit=crop`

export const DEFAULT_PHOTOS: PhotoFanItem[] = [
  {
    id: 'peaks',
    src: photo('1506905925346-21bda4d32df4'),
    alt: 'Mountain peaks above the clouds',
    label: '01 Above the clouds',
  },
  {
    id: 'forest',
    src: photo('1441974231531-c6227db76b6e'),
    alt: 'Sunlight through a green forest',
    label: '02 Morning forest',
  },
  {
    id: 'valley',
    src: photo('1469474968028-56623f02e42e'),
    alt: 'A valley with a river and mountains at sunset',
    label: '03 River valley',
  },
]

export const CARD_WIDTH = 256
/** Height of a photo, as a share of its width. */
export const ASPECT = 0.76
export const TURN = 52
export const SPREAD = 0.31
export const ZOOM = 1.2

/** The rest are shares of the photo width. */
export const PERSPECTIVE = 4.4
/** How far each closed photo peeks out above the one in front. */
export const PEEK = 0.12
export const CLOSED_SCALE = 0.9
/** How deep the open front photo sits, and each one behind it. */
export const OPEN_DEPTH = 0.2
export const DEPTH_STEP = 0.36
export const LIFT = 0.18

export const FAN_SPRING = { type: 'spring', visualDuration: 0.32, bounce: 0 } as const
export const ZOOM_SPRING = { type: 'spring', visualDuration: 0.45, bounce: 0 } as const
export const INSTANT = { duration: 0 } as const
