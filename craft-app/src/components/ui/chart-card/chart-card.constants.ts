/**
 * The chart palette: the app's 11 agent-bot colours (agent-computer-icon BOT_COLORS, copied so
 * this folder stays self-contained) plus three BoardUI-style chart tones (lime, mint, lavender), which BOT_COLORS now carries too.
 */
export const CHART_COLORS = {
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
  // BoardUI chart tones
  lime: '#8ee000',
  mint: '#00d1b2',
  lavender: '#c27aff',
} as const

export type ChartColor = keyof typeof CHART_COLORS

export const CHART_COLOR_NAMES = Object.keys(CHART_COLORS) as ChartColor[]

/** Default order for multi-series charts, matching BoardUI's look: lime, blue, lavender, pink, amber, mint… */
export const CHART_SERIES: readonly ChartColor[] = [
  'lime',
  'blue',
  'lavender',
  'pink',
  'amber',
  'mint',
  'orange',
  'purple',
  'red',
  'turquoise',
  'green',
  'brown',
  'grey',
  'ink',
]
