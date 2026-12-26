import type {
  RetroLandingCursor,
  RetroLandingLink,
  RetroLandingTarget,
} from './retro-landing.types'

export const RETRO_LANDING_NAV: readonly RetroLandingTarget[] = [
  { label: 'Work', href: '#work' },
  { label: 'Notes', href: '#notes' },
  { label: 'Contact', href: '#contact' },
]

export const RETRO_LANDING_ACTION: RetroLandingTarget = { label: 'Say hello', href: '#hello' }

export const RETRO_LANDING_HEADLINE = ['Good work', 'starts with play'] as const

export const RETRO_LANDING_PILLS = [
  { label: 'Services', href: '#services' },
  { label: 'About', href: '#about' },
] as const

/** In the order of the row. Each takes the colour of its button. */
export const RETRO_LANDING_LINKS: readonly RetroLandingLink[] = [
  { button: 'y', label: 'Projects', href: '#projects' },
  { button: 'x', label: 'Awards', href: '#awards' },
  { button: 'b', label: 'Reviews', href: '#reviews' },
  { button: 'a', label: 'Questions', href: '#questions' },
]

export const RETRO_LANDING_CURSORS: readonly RetroLandingCursor[] = [
  { name: 'Mira', color: 'purple' },
  { name: 'Jonas', color: 'orange' },
]

/** The token each face button is painted with, for the squares in the link row. */
export const RETRO_LANDING_SQUARES = {
  x: 'bg-(--retro-pad-x)',
  a: 'bg-(--retro-pad-a)',
  b: 'bg-(--retro-pad-b)',
  y: 'bg-(--retro-pad-y)',
} as const

/** Where the two cursors rest: beside the pad's top left, and to the right of the headline. */
export const RETRO_LANDING_CURSOR_SPOTS = [
  { className: 'top-[31%] left-[7%]', tilt: 76 },
  { className: 'top-[13%] right-[13%]', tilt: -14 },
] as const
