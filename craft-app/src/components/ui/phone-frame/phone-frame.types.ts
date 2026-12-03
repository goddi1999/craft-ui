import type { ReactNode } from 'react'

export type DynamicIslandSize = 'default' | 'expanded' | 'large' | 'ultra'

import type { IPHONE_FINISHES } from './phone-frame.finishes'

/** One official finish: Apple's name, the models it shipped on, and its colour as HSL. */
export type IphoneFinish = {
  name: string
  models: string
  hsl: readonly [number, number, number]
}

/** An official iPhone finish id, e.g. `sierra-blue`, `cosmic-orange`, `desert-titanium`. */
export type PhoneFrameColor = keyof typeof IPHONE_FINISHES

export type PhoneFrameProps = {
  /** Screen content, laid out below the status bar. */
  children?: ReactNode
  /** Island size preset. Controlled when `onDynamicIslandTap` is set. */
  dynamicIslandSize?: DynamicIslandSize
  /** Frame finish: any official iPhone 11 – 18 Pro colour, by its Apple name. @default 'graphite' */
  frameColor?: PhoneFrameColor
  /** Time shown in the status bar. */
  time?: string
  /** Battery level, 0–100. */
  batteryLevel?: number
  /** Signal bars, 0–4. */
  signalStrength?: number
  /** Called when the island is tapped. Without it the island toggles default ↔ expanded itself. */
  onDynamicIslandTap?: () => void
  className?: string
}
