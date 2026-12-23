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

export const INSTANT = { duration: 0 } as const

/**
 * The number's bounce. The change hits it, so both springs start at full speed; the stretch is
 * the looser one and follows through after the lift.
 */
export const BOUNCE_LIFT = { type: 'spring', stiffness: 380, damping: 11 } as const
export const BOUNCE_STRETCH = { type: 'spring', stiffness: 300, damping: 9 } as const

/**
 * Starting speeds for a full kick: font sizes and heights per second. Up is the softer one, there
 * is a line of text right above.
 */
export const BOUNCE_KICKS = {
  up: { lift: -7, stretch: 4 },
  down: { lift: 11, stretch: -5.5 },
} as const

/** A change this big gets the full kick. Smaller ones get less, so a dragged slider stays calm. */
export const FULL_KICK_CHANGE = 10
