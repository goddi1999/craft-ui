import { PALETTE, type PaletteColor } from '@/lib/colors'

import { clamp, readColor, toHex, toOklch, type Oklch } from './hill-scene.color'
import { HILL_THEMES } from './hill-scene.constants'
import type { HillAccent, HillTheme, HillThemeName } from './hill-scene.types'

/** Below this a colour has no hue worth naming: ink, grey, charcoal, cream. */
const NEUTRAL = 0.025

type Family = {
  /** Up to which hue it reaches. */
  to: number
  sky: Oklch
  crown: Oklch
  /** How far the patches are from the hills, in degrees. */
  patch: number
}

const PEACH_SKY = { l: 0.89, c: 0.06, h: 68 }
const BLUE_SKY = { l: 0.83, c: 0.075, h: 228 }

/**
 * What goes with a hill of which hue. The sky takes the other side of warm and cool, so that the
 * ridges stand out against it, and the crowns a hue that neither of the two has.
 */
const FAMILIES: readonly Family[] = [
  { to: 14, sky: { l: 0.88, c: 0.055, h: 300 }, crown: { l: 0.5, c: 0.13, h: 335 }, patch: 40 },
  { to: 95, sky: BLUE_SKY, crown: { l: 0.55, c: 0.11, h: 148 }, patch: 32 },
  { to: 164, sky: BLUE_SKY, crown: { l: 0.73, c: 0.15, h: 58 }, patch: -45 },
  { to: 200, sky: PEACH_SKY, crown: { l: 0.7, c: 0.16, h: 34 }, patch: -70 },
  { to: 288, sky: PEACH_SKY, crown: { l: 0.77, c: 0.15, h: 70 }, patch: -45 },
  { to: 325, sky: { l: 0.88, c: 0.05, h: 250 }, crown: { l: 0.78, c: 0.14, h: 72 }, patch: 40 },
  { to: 360, sky: { l: 0.88, c: 0.055, h: 295 }, crown: { l: 0.5, c: 0.13, h: 310 }, patch: 40 },
]

const NEUTRAL_FAMILY = (hill: Oklch): Family => ({
  to: 360,
  sky: { l: hill.l > 0.7 ? 0.76 : 0.9, c: 0.018, h: 245 },
  crown: { l: hill.l > 0.6 ? 0.42 : 0.72, c: 0.012, h: 70 },
  patch: 0,
})

/** A whole theme from one colour, which becomes the hills. */
export function createHillTheme(accent: string): HillTheme {
  const color = toOklch(accent)
  const neutral = color.c < NEUTRAL
  // darker hills would swallow their own shadows, lighter ones their light
  const hill = { ...color, l: clamp(color.l, 0.34, 0.9) }
  const family = neutral
    ? NEUTRAL_FAMILY(hill)
    : (FAMILIES.find(({ to }) => hill.h <= to) ?? FAMILIES[0])
  const { sky } = family
  // a crown as light as its hill would melt into it
  const close = Math.abs(family.crown.l - hill.l) < 0.14 && hill.h <= 95
  const crown = close
    ? { ...family.crown, l: hill.l > 0.62 ? hill.l - 0.24 : hill.l + 0.2 }
    : family.crown
  const pale = hill.l > 0.82

  return {
    sky: toHex(sky),
    horizon: toHex({ l: Math.min(0.96, sky.l + 0.07), c: sky.c * 0.6, h: sky.h }),
    hill: toHex(hill),
    hillTint: toHex({
      l: pale ? hill.l - 0.05 : hill.l + 0.07,
      c: hill.c * 0.95,
      h: hill.h + (neutral ? 0 : -14),
    }),
    band: toHex({
      // on a pale hill without a hue only a darker band can be seen
      l: pale && neutral ? hill.l - 0.15 : Math.min(0.955, hill.l + 0.32),
      c: neutral ? hill.c : 0.045,
      h: hill.h,
    }),
    patch: toHex({
      l: clamp(hill.l + (pale ? -0.12 : 0.12), 0.5, 0.86),
      c: neutral ? 0.012 : 0.12,
      h: (hill.h + family.patch + 360) % 360,
    }),
    crown: toHex(crown),
    trunk: toHex({ l: hill.l < 0.45 ? 0.52 : 0.33, c: neutral ? 0.012 : 0.05, h: 48 }),
    cloud: toHex({ l: 0.985, c: 0.004, h: sky.h }),
    sun: toHex({ l: 0.965, c: 0.018, h: 85 }),
    bounce: toHex({ l: clamp(hill.l + 0.12, 0.6, 0.9), c: hill.c * 0.7, h: hill.h }),
  }
}

/** The same place by moonlight. It works for every theme, also for one of your own. */
export function atNight(theme: HillTheme): HillTheme {
  const hill = toOklch(theme.hill)
  /** Darker by `share`, inside a range in which it still can be told from the night. */
  const dim = (hex: string, share: number, least: number, most: number, strength = 0.9) => {
    const { l, c, h } = toOklch(hex)
    return toHex({ l: clamp(l * share, least, most), c: c * strength, h })
  }
  const tone = hill.c < NEUTRAL ? 0.012 : 0.05
  return {
    sky: toHex({ l: 0.19, c: tone * 0.8, h: 272 }),
    horizon: toHex({ l: 0.36, c: tone * 1.5, h: hill.c < NEUTRAL ? 272 : hill.h }),
    // a pale colour that keeps its strength in the dark turns to rust
    hill: dim(theme.hill, 0.78, 0.36, 0.64, hill.l > 0.7 ? 0.74 : 0.9),
    hillTint: dim(theme.hillTint, 0.76, 0.4, 0.62),
    band: dim(theme.band, 0.78, 0.5, 0.74),
    patch: dim(theme.patch, 0.78, 0.46, 0.68),
    crown: dim(theme.crown, 0.86, 0.46, 0.68),
    trunk: dim(theme.trunk, 0.9, 0.3, 0.46),
    cloud: toHex({ l: 0.66, c: 0.03, h: 275 }),
    sun: toHex({ l: 0.86, c: 0.045, h: 265 }),
    bounce: dim(theme.bounce, 0.7, 0.36, 0.55),
  }
}

/** The name of the theme each palette colour makes. */
export const COLOR_THEME_TITLES: Record<PaletteColor, string> = {
  ink: 'Inkwell',
  brown: 'Cocoa Ridge',
  red: 'Poppy Field',
  orange: 'Apricot Grove',
  amber: 'Honey Hills',
  green: 'Spring Valley',
  turquoise: 'Lagoon Shore',
  blue: 'Blue Ridge',
  purple: 'Violet Peaks',
  pink: 'Candy Hills',
  grey: 'Misty Moor',
  lime: 'Lime Meadow',
  mint: 'Mint Downs',
  lavender: 'Lavender Field',
  cream: 'Cotton Dunes',
  coral: 'Coral Coast',
  rose: 'Rose Garden',
  orchid: 'Orchid Vale',
  indigo: 'Indigo Range',
  navy: 'Deep Harbour',
  cyan: 'Glacier Bay',
  moss: 'Mossy Glen',
  pine: 'Pine Forest',
  plum: 'Plum Orchard',
  slate: 'Slate Quarry',
  sand: 'Sandy Dunes',
  sky: 'Open Sky',
  royal: 'Royal Heights',
  teal: 'Teal Fjord',
  charcoal: 'Charcoal Hills',
  mustard: 'Mustard Farm',
  tangerine: 'Tangerine Slope',
  cherry: 'Cherry Hill',
  lemon: 'Lemon Terrace',
  avocado: 'Avocado Farm',
  leaf: 'Leafy Hollow',
  peach: 'Peach Orchard',
}

/** Every theme by name: the drawn ones first, then one per palette colour. */
export const HILL_THEME_TITLES: Record<HillThemeName, string> = {
  meadow: 'Meadow',
  blossom: 'Blossom',
  lagoon: 'Lagoon',
  harvest: 'Harvest',
  winter: 'Winter',
  dusk: 'Dusk',
  ...COLOR_THEME_TITLES,
}
export const HILL_THEME_NAMES = Object.keys(HILL_THEME_TITLES) as HillThemeName[]

const isDrawn = (name: HillThemeName): name is keyof typeof HILL_THEMES => name in HILL_THEMES
const isPalette = (name: string): name is PaletteColor => name in PALETTE

type ThemeChoice = { theme: HillThemeName | HillTheme; accent?: HillAccent; night: boolean }

/** The colours to paint with. An accent wins over the theme, unless it is not a colour at all. */
export function resolveTheme({ theme, accent, night }: ThemeChoice): HillTheme {
  const color = accent && (isPalette(accent) ? PALETTE[accent] : readColor(accent))
  const byDay = color
    ? createHillTheme(color)
    : typeof theme !== 'string'
      ? theme
      : isDrawn(theme)
        ? HILL_THEMES[theme]
        : createHillTheme(PALETTE[theme])
  return night ? atNight(byDay) : byDay
}
