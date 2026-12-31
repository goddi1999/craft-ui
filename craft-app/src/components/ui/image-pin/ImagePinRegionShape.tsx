import {
  REGION_CORNER_RADIUS,
  REGION_DASH,
  REGION_LOOK,
  REGION_NUMBER,
  REGION_STROKE,
  regionNumberSize,
  type RegionState,
} from './image-pin.region-style'
import type { ImagePinShape, ImagePinSize } from './image-pin.types'

export type ImagePinRegionShapeProps = {
  /** Screen pixels. */
  box: ImagePinSize
  /** Screen pixels per image pixel. */
  scale: number
  shape: ImagePinShape
  state?: RegionState
  /** The number in the middle. */
  label?: string
  /** The dashed line runs around the box instead of the shape, for a region with handles. */
  framed?: boolean
  /** A fine white glow that keeps the region visible on dark photos. */
  halo?: boolean
}

/** A target: a light wash with a dashed outline and its number in the middle. It fills its parent. */
export function ImagePinRegionShape({
  box: { width, height },
  scale,
  shape,
  state = 'idle',
  label,
  framed = false,
  halo = false,
}: ImagePinRegionShapeProps) {
  const { fill, stroke } = REGION_LOOK[state]
  const line = { stroke, strokeWidth: REGION_STROKE, strokeDasharray: REGION_DASH }
  const wash = {
    fill,
    ...(framed ? undefined : line),
    style: halo ? { filter: 'drop-shadow(0 0 0.5px #fff)' } : undefined,
  }
  const fontSize = label ? regionNumberSize(label, { width, height }, shape) : 0

  return (
    <svg
      aria-hidden
      data-slot="image-pin-region"
      data-state={state}
      className="pointer-events-none absolute inset-0 size-full overflow-visible"
    >
      {shape === 'circle' ? (
        <circle cx={width / 2} cy={height / 2} r={width / 2} {...wash} />
      ) : (
        <rect width={width} height={height} rx={REGION_CORNER_RADIUS * scale} {...wash} />
      )}
      {label ? (
        <text
          x={width / 2}
          y={height / 2}
          dy="0.29em"
          textAnchor="middle"
          fontFamily="Arial, sans-serif"
          fontWeight={600}
          fontSize={fontSize}
          fill={REGION_NUMBER.color}
          stroke={REGION_NUMBER.edge}
          strokeWidth={fontSize * 0.03}
          paintOrder="stroke"
        >
          {label}
        </text>
      ) : null}
      {framed ? <rect width={width} height={height} fill="none" {...line} /> : null}
    </svg>
  )
}
