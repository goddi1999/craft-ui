/** Plain white, the agent bot's eleven main colours (same hexes), then three accent tokens. */
export const CHARGE_COLORS = {
  white: 'oklch(0.97 0 0)',
  // the bot's ink is as dark as the card, so here it is lifted until it glows
  ink: '#5b5b66',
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
  lime: 'oklch(var(--oklch-lime))',
  teal: 'oklch(var(--oklch-teal))',
  violet: 'oklch(var(--oklch-violet))',
} as const

export const CHARGE_ORIENTATIONS = ['horizontal', 'vertical'] as const

/** The numbers of the scale, from empty to full. */
export const MARKS = [0, 50, 100] as const

/** Below this the bar is only a sliver, so it keeps its rounded shape. */
export const MIN_FILL = 12

export const COUNT = { duration: 0.6, ease: [0.23, 1, 0.32, 1] } as const
export const INSTANT = { duration: 0 } as const
