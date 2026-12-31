import { createContext, use } from 'react'

import type { HighlightsContextValue } from './highlights-carousel.types'

export const HighlightsContext = createContext<HighlightsContextValue | null>(null)

export function useHighlights() {
  const context = use(HighlightsContext)
  if (!context) throw new Error('Highlights parts must be used within HighlightsCarousel')
  return context
}

export const HighlightsCardContext = createContext<number | null>(null)

/** The place of the card around this part, counted from 0. */
export function useHighlightsCardIndex() {
  const index = use(HighlightsCardContext)
  if (index === null) throw new Error('This part must be used within a HighlightsCard')
  return index
}
