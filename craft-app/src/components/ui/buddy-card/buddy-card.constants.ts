import { PALETTE } from '@/lib/colors'

/**
 * The accents, named after the hat colours of the buddy. Each has the surface of the card, a
 * little deeper than the wool where the text on it is white, and the text that stays readable.
 */
export const CARD_ACCENTS = {
  red: { surface: '#c8322b', text: '#ffffff' },
  orange: { surface: PALETTE.orange, text: '#1a1206' },
  amber: { surface: PALETTE.amber, text: '#1a1404' },
  green: { surface: PALETTE.green, text: '#05190f' },
  turquoise: { surface: PALETTE.turquoise, text: '#041a15' },
  blue: { surface: '#1f6fd0', text: '#ffffff' },
  purple: { surface: '#6d42d8', text: '#ffffff' },
  pink: { surface: '#b83a8f', text: '#ffffff' },
  brown: { surface: '#7d5133', text: '#ffffff' },
} as const
