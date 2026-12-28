import { createContext } from 'react'

import type { Ripple } from './ripple-card.types'

export const RippleContext = createContext<Ripple | null>(null)
