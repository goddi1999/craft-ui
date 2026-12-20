import { BOT_COLORS } from '@/components/ui/agent-computer-icon'

/**
 * Plain white, then every agent bot colour (taken from the bot itself, so new ones arrive here
 * too), then one accent token. The bot's two darkest tones are as dark as the card, so here
 * they are lifted until they glow.
 */
export const CHARGE_COLORS = {
  white: 'oklch(0.97 0 0)',
  ...BOT_COLORS,
  ink: '#5b5b66',
  charcoal: '#6a6a74',
  violet: 'oklch(var(--oklch-violet))',
} as const

export const CHARGE_ORIENTATIONS = ['horizontal', 'vertical'] as const

/** The numbers of the percent scale, from empty to full. */
export const MARKS = [0, 50, 100] as const

/** Below this the bar is only a sliver, so it keeps its rounded shape. */
export const MIN_FILL = 12

export const COUNT = { duration: 0.6, ease: [0.23, 1, 0.32, 1] } as const
export const INSTANT = { duration: 0 } as const
