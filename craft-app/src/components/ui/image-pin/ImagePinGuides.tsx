import { proportionName, regionMetrics, type RegionBox } from './image-pin.geometry'
import type { ImagePinShape, ImagePinSize } from './image-pin.types'

const READOUT_HEIGHT = 28
const READOUT_GAP = 12

export type ImagePinGuidesProps = {
  /** The region and the image, both in screen pixels. */
  box: RegionBox
  surface: ImagePinSize
  shape: ImagePinShape
  /** The region's size in image pixels, for the readout. */
  size: ImagePinSize
}

/**
 * Construction lines for a region that is being sized. One circle is as wide as the region, the
 * other as tall as it, and the dashed lines carry their edges across the image. The two circles
 * move apart with the proportions and become one when the region is square.
 */
export function ImagePinGuides({ box, surface, shape, size }: ImagePinGuidesProps) {
  const { band } = regionMetrics(box, shape, true)
  const x = box.x + box.width / 2
  const y = box.y + box.height / 2
  const radii = [Math.max(0, box.width / 2 - band), Math.max(0, box.height / 2 - band)]
  const reach = surface.width + surface.height
  const below = box.y + box.height + READOUT_GAP
  const top =
    below + READOUT_HEIGHT <= surface.height
      ? below
      : Math.max(READOUT_GAP, box.y - READOUT_GAP - READOUT_HEIGHT)
  const name = shape === 'circle' ? null : proportionName(size)

  return (
    <>
      <svg
        className="absolute inset-0 size-full fill-none stroke-white/70 drop-shadow-[0_0_1px_rgb(0_0_0/0.8)]"
        strokeWidth={1}
      >
        <path d={`M0 ${y}H${surface.width}M${x} 0V${surface.height}`} />
        <path
          className="opacity-60"
          d={`M${x - reach} ${y - reach}L${x + reach} ${y + reach}M${x - reach} ${y + reach}L${x + reach} ${y - reach}`}
        />
        {radii.map((radius, index) => (
          <g key={index === 0 ? 'width' : 'height'}>
            <circle cx={x} cy={y} r={radius} />
            <path
              strokeDasharray="6 6"
              className="opacity-80"
              d={`M0 ${y - radius}H${surface.width}M0 ${y + radius}H${surface.width}M${x - radius} 0V${surface.height}M${x + radius} 0V${surface.height}`}
            />
          </g>
        ))}
      </svg>
      <span
        data-slot="image-pin-readout"
        className="absolute flex -translate-x-1/2 items-center rounded-full bg-neutral-900/85 px-3 text-xs font-medium whitespace-nowrap text-white tabular-nums shadow-sm"
        style={{
          left: Math.min(surface.width - 80, Math.max(80, x)),
          top,
          height: READOUT_HEIGHT,
        }}
      >
        {Math.round(size.width)} × {Math.round(size.height)}
        {name ? ` · ${name}` : null}
      </span>
    </>
  )
}
