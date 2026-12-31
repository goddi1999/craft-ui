/*
 * The one place for colours that more than one component uses. A component names the colours it
 * offers with `pickColors` and keeps only the colours that are its own: nothing here is copied
 * into a component folder. To move a component to another app, bring this file with it.
 */

/**
 * The studio palette: eleven main colours, the three chart tones, then the rest in the same
 * flat, soft-saturated style. The order is the order pickers show.
 */
export const PALETTE = {
  ink: '#0a0a0c',
  brown: '#8b5e3c',
  red: '#e8483f',
  orange: '#f08a24',
  amber: '#f0b429',
  green: '#3ecf8e',
  turquoise: '#2fbfa0',
  blue: '#3b93f0',
  purple: '#8b5cf6',
  pink: '#e152b0',
  grey: '#a3a3a3',
  lime: '#8ee000',
  mint: '#00d1b2',
  lavender: '#c27aff',
  cream: '#f1efe9',
  coral: '#f47560',
  rose: '#ec4f7a',
  orchid: '#c25ed8',
  indigo: '#5a5cf0',
  navy: '#27408b',
  cyan: '#1fb5d4',
  moss: '#6b8e3a',
  pine: '#2f7d5b',
  plum: '#7c3a73',
  slate: '#5d6b7e',
  sand: '#d6b88a',
  sky: '#1ea2f7',
  royal: '#2f4cf0',
  teal: '#1c5a57',
  charcoal: '#2c2c31',
  mustard: '#c9a227',
  tangerine: '#ef6228',
  cherry: '#d8283f',
  lemon: '#f4d93c',
  avocado: '#c6d870',
  leaf: '#5cb84a',
  peach: '#f6a06a',
} as const

export type PaletteColor = keyof typeof PALETTE

export const PALETTE_NAMES = Object.keys(PALETTE) as PaletteColor[]

/** The eleven main colours, ink to grey. */
export const MAIN_COLOR_NAMES = [
  'ink',
  'brown',
  'red',
  'orange',
  'amber',
  'green',
  'turquoise',
  'blue',
  'purple',
  'pink',
  'grey',
] as const

/** The main colours and the three chart tones: lime, mint and lavender. */
export const CHART_COLOR_NAMES = [...MAIN_COLOR_NAMES, 'lime', 'mint', 'lavender'] as const

/** The main colours and thirteen more, cream to sand: what bubbles, glows and icons offer. */
export const STUDIO_COLOR_NAMES = [
  ...MAIN_COLOR_NAMES,
  'cream',
  'coral',
  'rose',
  'orchid',
  'indigo',
  'navy',
  'cyan',
  'lime',
  'moss',
  'pine',
  'plum',
  'slate',
  'sand',
] as const

/** A part of the palette, in the order of `names`, with every name and hex still typed. */
export function pickColors<const Name extends PaletteColor>(names: readonly Name[]) {
  return Object.fromEntries(names.map((name) => [name, PALETTE[name]])) as {
    readonly [Key in Name]: (typeof PALETTE)[Key]
  }
}

/** Skin colours: six cool, six neutral and six warm, each light to deep. */
export const SKIN_TONES = {
  blush: '#fdd4c6',
  shell: '#f8c5af',
  rosy: '#dda089',
  apricot: '#e49768',
  terracotta: '#c47547',
  russet: '#b15e2c',
  porcelain: '#f7dcca',
  ivory: '#f0c1a3',
  beige: '#e5b68b',
  almond: '#d19769',
  hazel: '#b77a4f',
  chestnut: '#a15c34',
  vanilla: '#f7cda9',
  honey: '#e7ae79',
  golden: '#de9f65',
  caramel: '#c77c43',
  cinnamon: '#a35428',
  cocoa: '#8b4622',
} as const

export type SkinTone = keyof typeof SKIN_TONES

/**
 * True black swallows every shadow. As a lit surface, the two darkest palette colours are these
 * lighter greys, so that eyes and folds still stand out on them.
 */
export const SURFACE_DARKS = { ink: '#3b3b3f', charcoal: '#57575f' } as const

/**
 * The neutral greys, by Tailwind's own steps: `NEUTRALS[500]` is `neutral-500`. In a class name or
 * a stylesheet use that class or `var(--color-neutral-500)`; these are for props, canvas and WebGL.
 * `jet` is the soft black of printed ink, in between two steps, and `--color-jet` in the theme.
 */
export const NEUTRALS = {
  50: '#fafafa',
  100: '#f5f5f5',
  200: '#e5e5e5',
  300: '#d4d4d4',
  400: '#a3a3a3',
  500: '#737373',
  600: '#525252',
  700: '#404040',
  800: '#262626',
  900: '#171717',
  950: '#0a0a0a',
  jet: '#111111',
} as const

/** Eyes and marks drawn on a body: the black is a soft one. */
export const MARK_INKS = { white: '#ffffff', black: '#1c1c1f' } as const

/** Paper, ink and one accent of a blueprint, per theme. */
export const BLUEPRINT_THEMES = {
  blue: { paper: '#0c2f66', ink: '#eaf2ff', accent: '#ffd166' },
  dark: { paper: '#0a0b0d', ink: '#f2f4f7', accent: '#6ba4ff' },
  light: { paper: '#f6f4ee', ink: '#1b1d22', accent: '#1e5bd6' },
  qatar: { paper: '#6d1030', ink: '#ffe9ef', accent: '#2dd4bf' },
} as const

export type BlueprintTheme = keyof typeof BLUEPRINT_THEMES

/**
 * Renaissance: oil paint, gilded frames and washed cloth. The plain colours by name, each measured
 * from a picture of clothes hung in a painting gallery.
 */
export const RENAISSANCE_COLORS = {
  oxblood: '#52000d',
  cardinal: '#700000',
  velvet: '#451416',
  gilt: '#927b53',
  vellum: '#c9bba6',
  marble: '#fbfbf9',
  fresco: '#919eab',
  lapis: '#2e314b',
  cypress: '#222a1f',
  walnut: '#553725',
  umber: '#2f190c',
  sable: '#13100f',
} as const

export type RenaissanceColor = keyof typeof RENAISSANCE_COLORS

/**
 * The three Renaissance hues from light to dark, for surfaces, text and lines. One OKLCH hue each:
 * oxblood 21, gilt 81, and marble, a grey with a little vellum in it.
 */
export const RENAISSANCE_RAMPS = {
  oxblood: {
    50: '#fff2f1',
    100: '#fee0de',
    200: '#fec3c1',
    300: '#fe9b98',
    400: '#ee7374',
    500: '#d5575a',
    600: '#b33e43',
    700: '#922c32',
    800: '#6f2024',
    900: '#4b1114',
    950: '#2d0608',
  },
  gilt: {
    50: '#faf4eb',
    100: '#f1e6d4',
    200: '#e5d2b0',
    300: '#d3b686',
    400: '#ba995f',
    500: '#a28043',
    600: '#85662c',
    700: '#6b501d',
    800: '#513c13',
    900: '#352608',
    950: '#1e1403',
  },
  marble: {
    50: '#f9f4ee',
    100: '#ece7df',
    200: '#dad3ca',
    300: '#c1b9ae',
    400: '#a59d91',
    500: '#8d8579',
    600: '#726b5f',
    700: '#5b544a',
    800: '#453f36',
    900: '#2d2821',
    950: '#191510',
  },
} as const

/**
 * Paints for modelled products: the main surface of each finish. They are quieter than the
 * palette, which is why `coral` here is not the palette's coral. A product adds its own trims.
 */
export const FINISH_COLORS = {
  coral: '#c9483f',
  sand: '#dccbac',
  bone: '#e9e4d8',
  butter: '#f0c75e',
  mint: '#8fc9b5',
  sage: '#8fa68c',
  sky: '#7fa8d9',
  slate: '#8996a6',
  midnight: '#2a3a63',
  graphite: '#3b3e44',
} as const

export type FinishColor = keyof typeof FINISH_COLORS

/**
 * Light on a dark screen. `beam` is the bright part: 30 % of it over a card still reads as a colour.
 * `haze` is the deeper light around it.
 */
export const GLOW_TONES = {
  azure: { beam: '#0f7bff', haze: '#0a5aff' },
  violet: { beam: PALETTE.purple, haze: PALETTE.indigo },
  mint: { beam: PALETTE.green, haze: PALETTE.pine },
  amber: { beam: PALETTE.orange, haze: PALETTE.tangerine },
  rose: { beam: PALETTE.rose, haze: PALETTE.cherry },
} as const

export type GlowTone = keyof typeof GLOW_TONES

/** How a model is drawn without its paint: plain clay, or paper with its mesh in ink. */
export const MODEL_LOOK_COLORS = { clay: '#b9bcc2', paper: '#d6d8dc', line: '#2b2e34' } as const

/** One pink in five steps, deep to pale. */
export const BLUSH_RAMP = ['#e39ba7', '#edb1b9', '#f3c4c9', '#f8d6d8', '#fbe7e7'] as const

const channels = (hex: string) =>
  [1, 3, 5].map((at) => Number.parseInt(hex.slice(at, at + 2), 16) / 255)

/** Linear light of one sRGB channel. */
const toLinear = (value: number) =>
  value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4

/** How bright a `#rrggbb` colour is to the eye: 0 is black, 1 is white. */
export function luminance(hex: string) {
  const [r, g, b] = channels(hex).map(toLinear)
  return r * 0.2126 + g * 0.7152 + b * 0.0722
}

/** WCAG contrast between two `#rrggbb` colours: 1 is none, 21 is black on white. */
export function contrast(a: string, b: string) {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (light + 0.05) / (dark + 0.05)
}

/** White text where it reaches `least` against `background`, ink text everywhere else. */
export function readableOn(background: string, least = 3) {
  return contrast('#ffffff', background) >= least ? '#ffffff' : PALETTE.ink
}

const channel = (hex: string, at: number) => Number.parseInt(hex.slice(at, at + 2), 16)

/** `share` of the way from one `#rrggbb` colour to another. */
export const mixColors = (from: string, to: string, share: number) =>
  `#${[1, 3, 5]
    .map((at) => Math.round(channel(from, at) + (channel(to, at) - channel(from, at)) * share))
    .map((value) => value.toString(16).padStart(2, '0'))
    .join('')}`

/** Moves `color` towards `target`, step by step, until `other` has a contrast of `least` to it. */
export function mixUntilReadable(color: string, target: string, other: string, least = 4.5) {
  let share = 0
  while (contrast(mixColors(color, target, share), other) < least && share < 1) share += 0.02
  return mixColors(color, target, share)
}
