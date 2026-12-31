import { Fragment, type Ref } from 'react'

const CHANNELS = [
  { name: 'red', keep: '1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0' },
  { name: 'green', keep: '0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0' },
  { name: 'blue', keep: '0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0' },
] as const

type OpeningWarpProps = { id: string; ref: Ref<SVGFilterElement> }

/**
 * The warp of the SVG filter scroller, for a whole page: red, green and blue are pushed apart by a
 * map. Its map comes from the colours of a heading; here it is slow, wide noise, like water.
 */
export const OpeningWarp = ({ id, ref }: OpeningWarpProps) => (
  <svg width="0" height="0" aria-hidden className="absolute">
    <filter
      ref={ref}
      id={id}
      // more room than the page, so that the water can flow without an edge
      x="-10%"
      y="-10%"
      width="120%"
      height="120%"
      colorInterpolationFilters="sRGB"
    >
      <feTurbulence type="fractalNoise" baseFrequency="0.0022 0.006" numOctaves="1" seed="4" />
      <feOffset dx="0" dy="0" />
      <feColorMatrix result="water" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0 1" />
      {CHANNELS.map(({ name, keep }) => (
        <Fragment key={name}>
          <feColorMatrix in="SourceGraphic" values={keep} result={`only-${name}`} />
          <feDisplacementMap
            in={`only-${name}`}
            in2="water"
            scale="0"
            xChannelSelector="R"
            yChannelSelector="G"
            result={name}
          />
        </Fragment>
      ))}
      <feBlend in="red" in2="green" mode="screen" result="both" />
      <feBlend in="both" in2="blue" mode="screen" />
      {/* where a colour was pushed out of the page, the page itself shows, not a coloured seam */}
      {CHANNELS.map(({ name }) => (
        <feComposite key={name} in2={name} operator="in" result="warped" />
      ))}
      <feMerge>
        <feMergeNode in="SourceGraphic" />
        <feMergeNode in="warped" />
      </feMerge>
    </filter>
  </svg>
)
