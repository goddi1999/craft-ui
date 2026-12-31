import type { ImagePinShape, ImagePinSize } from './image-pin.types'

export type RegionState = 'idle' | 'hover' | 'selected'

export const REGION_LOOK: Record<RegionState, { fill: string; stroke: string }> = {
  idle: { fill: 'rgb(99 102 241 / 0.12)', stroke: '#6366f1' },
  hover: { fill: 'rgb(99 102 241 / 0.2)', stroke: '#4f46e5' },
  selected: { fill: 'rgb(37 99 235 / 0.26)', stroke: '#2563eb' },
}
export const REGION_NUMBER = { color: '#1e3a8a', edge: '#ffffff' } as const

/** Screen pixels. */
export const REGION_STROKE = 1.5
export const REGION_DASH = '6 4'
/** Image pixels, so it scales with the photo. */
export const REGION_CORNER_RADIUS = 6

const NUMBER_MAX = 16

/** Screen pixels: the number follows the region, but a large region keeps a quiet number. */
export function regionNumberSize(
  text: string,
  { width, height }: ImagePinSize,
  shape: ImagePinShape,
) {
  const [byHeight, byWidth] = shape === 'circle' ? [0.5, 0.7] : [0.6, 0.9]
  const chars = Math.max(1, text.length)
  return Math.max(1, Math.min(height * byHeight, (width * byWidth) / (chars * 0.62), NUMBER_MAX))
}
