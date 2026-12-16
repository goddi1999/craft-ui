import type { ModelFinish, ModelView, Pose } from '@/components/ui/controller-blueprint'

import type { Place, StoreProduct, StoreTheme, StorySection } from './controller-store.types'

/** The size a model is rendered at. It only ever shrinks from here, so it stays sharp. */
export const MODEL = { width: 640, height: 470 } as const

export const SPRING = { type: 'spring', duration: 0.6, bounce: 0.12 } as const
export const EASE_OUT = [0.23, 1, 0.32, 1] as const

export const TOKENS: Record<StoreTheme, Record<`--store-${string}`, string>> = {
  light: {
    '--store-page': 'linear-gradient(180deg, #f8faff, #eef2fb)',
    '--store-solid': '#f5f8fe',
    '--store-rim': '#ffffff',
    '--store-card': '#fcfdff',
    '--store-text': '#34363d',
    '--store-muted': '#646b7c',
    '--store-accent': '#3459cf',
    '--store-raised': '0 10px 24px #b9c5de59, -6px -6px 14px #ffffff',
    '--store-lift': '0 18px 40px #b9c5de66',
    '--store-ground': '#5c678552',
    '--store-exposure': '1.13',
  },
  dark: {
    '--store-page': 'linear-gradient(180deg, #1d1e24, #16171b)',
    '--store-solid': '#1b1c21',
    '--store-rim': '#25272d',
    '--store-card': '#202127',
    '--store-text': '#eceef3',
    '--store-muted': '#a3a6b1',
    '--store-accent': '#7593f5',
    '--store-raised': '8px 8px 18px #0c0d10b3, -5px -5px 14px #292b3299',
    '--store-lift': '0 18px 40px #0a0b0e99',
    '--store-ground': '#00000080',
    '--store-exposure': '1',
  },
}

/** Views the dots step through. */
export const VIEWS: readonly { label: string; pose: ModelView | Pose; place: Place }[] = [
  { label: 'Front', pose: 'front', place: { x: -170, y: 264, scale: 1 } },
  {
    label: 'Grip and triggers',
    pose: { target: [0, -3, -6], turn: -90, lift: 30, roll: -90, height: 130, width: 184 },
    place: { x: -96, y: 262, scale: 0.74 },
  },
  { label: 'Sticks', pose: 'sticks', place: { x: 0, y: 262, scale: 0.7 } },
  { label: 'Whole controller', pose: 'hero', place: { x: 0, y: 262, scale: 0.66 } },
]

/** The list: where the first card starts, how tall a card is, and the gap between two. */
export const CARD = { top: 148, height: 288, gap: 24 } as const
export const CARD_MODEL = { y: 136, scale: 0.35 } as const

/** The story: the main model shrinks from `from` to `to` over the first pixels of scrolling. */
export const STORY = {
  distance: 170,
  from: { x: 187, y: 284, scale: 1 },
  to: { x: 38, y: 182, scale: 0.48 },
  /** The second model, which rises at the bottom. */
  second: { x: 0, y: 742, scale: 1.1 },
} as const

export const FINISHES: readonly { value: ModelFinish; label: string; color: string }[] = [
  { value: 'white', label: 'White', color: '#f7f8fb' },
  { value: 'midnight', label: 'Midnight black', color: '#15161a' },
]

const DESCRIPTION =
  'Feel every surface through the grips. Triggers push back when the bow tightens, the touch pad follows your thumb, and a microphone is built in, so there is nothing else to plug in.'

export const PRODUCTS: readonly StoreProduct[] = [
  {
    id: 'white',
    name: 'DualSense White',
    tagline: 'Wireless controller',
    description: DESCRIPTION,
    price: '$69.99',
    finish: 'white',
  },
  {
    id: 'midnight',
    name: 'DualSense Midnight',
    tagline: 'Wireless controller, black',
    description: DESCRIPTION,
    price: '$74.99',
    finish: 'midnight',
  },
]

export const SECTIONS: readonly StorySection[] = [
  {
    text: 'A controller that answers back. It hums with the engine, tightens with the bowstring and goes quiet when you hide.',
  },
  {
    title: 'Adaptive triggers',
    text: 'Both triggers change their resistance while you pull, from a light tap to a heavy brake.',
  },
  {
    title: 'Haptic feedback',
    text: 'Two actuators, one in each grip, place every step and raindrop on the side where it happens.',
  },
  {
    title: 'Made for long evenings',
    text: 'A fine texture covers the back of the grips, and the battery charges over USB-C while you play.',
  },
]
