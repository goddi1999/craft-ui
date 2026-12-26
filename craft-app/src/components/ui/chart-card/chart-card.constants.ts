import { CHART_COLOR_NAMES as CHART_NAMES, pickColors } from '@/lib/colors'

/**
 * The chart palette, from @/lib/colors: the eleven main colours and three BoardUI-style chart
 * tones (lime, mint, lavender).
 */
export const CHART_COLORS = pickColors(CHART_NAMES)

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
