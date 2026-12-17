import type { ReactNode } from 'react'

import { CARD_ART } from './bookmark-collect.constants'

/** Shown without children: gradients from the app palette. */
export const DEFAULT_CARDS: ReactNode[] = CARD_ART.map(([from, to]) => (
  <div
    key={from + to}
    style={{
      background: `radial-gradient(circle at 70% 28%, rgb(255 255 255 / 0.55) 0 14%, transparent 15%), linear-gradient(150deg, ${from}, ${to})`,
    }}
  />
))
