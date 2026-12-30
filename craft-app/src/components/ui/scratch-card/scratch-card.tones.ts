import { PALETTE, contrast, type PaletteColor } from '@/lib/colors'

/** Light, ground and shade of the card, and the colour of what is written on it. */
type Tone = { light: string; base: string; shade: string; text: string }

const WHITE = '#ffffff'
/** What small print needs against every part of the card. */
const READABLE = 4.5
/** From here on a colour takes white print; a brighter one takes ink. */
const TAKES_WHITE = 3.4

const channel = (hex: string, at: number) => Number.parseInt(hex.slice(at, at + 2), 16)

/** `share` of the way from one `#rrggbb` colour to another. */
const mix = (from: string, to: string, share: number) =>
  `#${[1, 3, 5]
    .map((at) => Math.round(channel(from, at) + (channel(to, at) - channel(from, at)) * share))
    .map((value) => value.toString(16).padStart(2, '0'))
    .join('')}`

/** Moves `color` towards `target`, step by step, until `text` can be read on it. */
function untilReadable(color: string, target: string, text: string) {
  let share = 0
  while (contrast(mix(color, target, share), text) < READABLE && share < 1) share += 0.02
  return mix(color, target, share)
}

/** Turns one palette colour into a card. White print darkens the card, ink print keeps it bright. */
function toTone(color: string): Tone {
  if (contrast(color, WHITE) >= TAKES_WHITE) {
    const lifted = mix(color, WHITE, 0.12)
    // a lifted colour that has to be darkened again would turn dull
    const light =
      contrast(lifted, WHITE) >= READABLE ? lifted : untilReadable(color, '#000000', WHITE)
    return {
      light,
      base: mix(light, '#000000', 0.1),
      shade: mix(light, '#000000', 0.45),
      text: WHITE,
    }
  }
  const shade = untilReadable(mix(color, '#000000', 0.2), WHITE, PALETTE.ink)
  return { light: mix(color, WHITE, 0.28), base: color, shade, text: PALETTE.ink }
}

/** The card's own five, mixed by hand. Its green and blue are deeper than those of the palette. */
const OWN_TONES = {
  green: { light: '#177a4a', base: '#0d6a3d', shade: '#074526', text: WHITE },
  gold: { light: '#8d6a17', base: '#7d5c10', shade: '#574008', text: WHITE },
  graphite: { light: '#4a4d53', base: '#2e3135', shade: '#1b1d20', text: WHITE },
  copper: { light: '#b2532f', base: '#9b4322', shade: '#6f2c13', text: WHITE },
  blue: { light: '#3059d2', base: '#1f41bd', shade: '#122a86', text: WHITE },
} as const satisfies Record<string, Tone>

export type ScratchCardTone = keyof typeof OWN_TONES | PaletteColor

/** The card's own tones first, then every colour of the palette. */
export const TONES = {
  ...OWN_TONES,
  ...Object.fromEntries(
    Object.entries(PALETTE)
      .filter(([name]) => !(name in OWN_TONES))
      .map(([name, color]) => [name, toTone(color)]),
  ),
} as Record<ScratchCardTone, Tone>
