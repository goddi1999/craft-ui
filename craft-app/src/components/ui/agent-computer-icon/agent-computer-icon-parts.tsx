import { BOT_COLORS, SCALE, WASHES } from './agent-computer-icon.constants'
import { SHAPE_DETAILS } from './agent-computer-icon.details'
import type {
  ArcFrame,
  BotColor,
  BotShape,
  DetailFrame,
  DetailPart,
  DetailTone,
  DotFrame,
} from './agent-computer-icon.types'
import { SHAPE_FIT } from './agent-computer-icon.utils'

/** Each ring's three-stop hue gradient, laid along its long axis. */
export function ArcGradients({ arcs, prefix }: { arcs: ArcFrame[]; prefix: string }) {
  return arcs.map((arc) => (
    <linearGradient
      key={arc.id}
      id={`${prefix}-${arc.id}`}
      gradientUnits="userSpaceOnUse"
      x1={arc.gradient.x1}
      y1={arc.gradient.y1}
      x2={arc.gradient.x2}
      y2={arc.gradient.y2}
    >
      {arc.gradient.stops.map((stop, index) => (
        <stop key={index} offset={index / (arc.gradient.stops.length - 1)} stopColor={stop} />
      ))}
    </linearGradient>
  ))
}

/** The stretch of every ring on one side of the body: `back` is drawn under it, `front` over it. */
export function ArcStrokes({
  arcs,
  side,
  prefix,
}: {
  arcs: ArcFrame[]
  side: 'front' | 'back'
  prefix: string
}) {
  return (
    <g fill="none" strokeLinecap="round">
      {arcs.map((arc) =>
        arc[side] ? (
          <path
            key={arc.id}
            d={arc[side]}
            opacity={arc.opacity}
            stroke={`url(#${prefix}-${arc.id})`}
            strokeWidth={arc.width}
          />
        ) : null,
      )}
    </g>
  )
}

/** Loose dots in the body's colour: circles, or a path such as the alert's drop. */
export function Dots({ dots, fill }: { dots: DotFrame[]; fill: string }) {
  return dots.map((dot, index) =>
    dot.d ? (
      <path
        key={index}
        d={dot.d}
        fill={fill}
        opacity={dot.opacity}
        transform={`translate(${dot.x} ${dot.y}) rotate(${dot.rot ?? 0}) scale(${SCALE})`}
      />
    ) : (
      <circle key={index} cx={dot.x} cy={dot.y} r={dot.r} fill={fill} opacity={dot.opacity} />
    ),
  )
}

const wash = (tone: DetailTone) => (tone === 'light' || tone === 'shade' ? WASHES[tone] : null)

/** A detail tone as a colour: the body's fill, a white or black wash, or a palette colour. */
function toneColor(tone: DetailTone, body: string) {
  if (tone === 'body') return body
  return wash(tone)?.color ?? BOT_COLORS[tone as BotColor]
}

function DetailShape({ part, body }: { part: DetailPart; body: string }) {
  const tone = part.fill ?? part.stroke ?? 'body'
  const color = toneColor(tone, body)
  return (
    <path
      d={part.d}
      fill={part.fill ? color : 'none'}
      stroke={part.stroke ? color : undefined}
      strokeWidth={part.width}
      strokeLinecap="round"
      opacity={part.opacity ?? wash(tone)?.opacity ?? 1}
    />
  )
}

/**
 * One layer of every mounted shape's details. The frame loop fades each shape's group and moves
 * them with the body; React only mounts and unmounts groups when the shape changes.
 */
export function DetailLayer({
  shapes,
  layer,
  body,
  prefix,
  frame,
}: {
  shapes: readonly BotShape[]
  layer: DetailPart['layer']
  body: string
  prefix: string
  frame: DetailFrame
}) {
  return shapes.map((shape) => {
    const detail = SHAPE_DETAILS[shape]
    const parts = detail?.parts.filter((part) => part.layer === layer) ?? []
    const rim = layer === 'clip' ? detail?.rim : undefined
    if (!parts.length && !rim) return null
    const fit = SHAPE_FIT[shape]
    return (
      <g key={shape} data-detail={shape} opacity={frame.alpha[shape] ?? 0}>
        {rim ? (
          <use
            href={`#${prefix}-outline`}
            fill="none"
            stroke={toneColor(rim.tone, body)}
            strokeWidth={rim.width * 2 * SCALE}
          />
        ) : null}
        <g data-detail-move transform={frame.transform}>
          <g transform={`scale(${SCALE * fit.scale}) translate(${-fit.x} ${-fit.y})`}>
            {parts.map((part, index) => (
              <DetailShape key={index} part={part} body={body} />
            ))}
          </g>
        </g>
      </g>
    )
  })
}
