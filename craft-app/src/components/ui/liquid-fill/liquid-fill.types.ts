import type { ComponentProps } from 'react'

import type { ChargeColor } from '@/components/ui/charge-card'
import type { EaseChoice } from '@/components/ui/ease-visualizer'

import type { LIQUID_DIRECTIONS, LIQUID_SHAPES } from './liquid-fill.constants'

export type LiquidColor = ChargeColor

export type LiquidShape = (typeof LIQUID_SHAPES)[number]

/** Where the liquid goes as it gets more. */
export type LiquidDirection = (typeof LIQUID_DIRECTIONS)[number]

/** In units; every shape is 100 high. */
export type ShapeGeometry = { width: number; fontSize: number }

export type WaveGeometry = {
  direction: LiquidDirection
  /** How far the surface travels from empty to full. */
  extent: number
  /** How long the surface is. */
  across: number
  length: number
  /** Of a wave above its middle. */
  height: number
}

export type LiquidFillProps = Omit<ComponentProps<'div'>, 'children' | 'color'> & {
  /** How full it is, 0 to 100. */
  value: number
  /** What is measured, for screen readers. */
  label: string
  /** A round glass, or a wide pill. @default 'circle' */
  shape?: LiquidShape
  /** `right` fills from left to right. @default 'up' in a circle, 'right' in a pill */
  direction?: LiquidDirection
  /** @default 'blue' */
  color?: LiquidColor
  /** How long the liquid takes to a new level. @default 2 */
  seconds?: number
  /** How it gets there: any ease of the Ease Visualizer. @default power2.out */
  ease?: EaseChoice
  /** The number in the middle. @default true */
  showValue?: boolean
}
