/** The accents of the style guide. The grey surface goes with each of them. */
export const NEU_ACCENTS = {
  iris: '#7b81be',
  sky: '#6b92e5',
  rose: '#f88ab0',
} as const

export type NeuAccent = keyof typeof NEU_ACCENTS
