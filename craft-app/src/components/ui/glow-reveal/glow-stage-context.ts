import { createContext, use } from 'react'

import type { GlowVariant } from './glow-reveal.types'

type GlowStageValue = {
  variant: GlowVariant
  speed: number
  playKey: number
}

export const GlowStageContext = createContext<GlowStageValue | null>(null)

export function useGlowStage() {
  const value = use(GlowStageContext)
  if (!value) throw new Error('GlowReveal must be placed inside a GlowStage')
  return value
}
