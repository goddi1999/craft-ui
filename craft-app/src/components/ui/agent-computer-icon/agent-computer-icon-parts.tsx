import { BOT_COLORS, LIGHT, SCALE, VIEW } from './agent-computer-icon.constants'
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
import { SHAPE_SCALE } from './agent-computer-icon.utils'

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

const wash = (tone: DetailTone) =>
  tone === 'light' || tone === 'shade' ? LIGHT.washes[tone] : null

/** A detail tone as a colour: the body's fill, a white or black wash, or a palette colour. */
function toneColor(tone: DetailTone, body: string) {
  if (tone === 'body') return body
  return wash(tone)?.color ?? BOT_COLORS[tone as BotColor]
}

function DetailShape({
  part,
  body,
  gloss,
}: {
  part: DetailPart
  body: string
  gloss: string | null
}) {
  const tone = part.fill ?? part.stroke ?? 'body'
  const color = toneColor(tone, body)
  return (
    <>
      <path
        d={part.d}
        fill={part.fill ? color : 'none'}
        stroke={part.stroke ? color : undefined}
        strokeWidth={part.width}
        strokeLinecap="round"
        opacity={part.opacity ?? wash(tone)?.opacity ?? 1}
      />
      {gloss && part.fill ? <path d={part.d} fill={gloss} /> : null}
    </>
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
  soft,
  prefix,
  frame,
}: {
  shapes: readonly BotShape[]
  layer: DetailPart['layer']
  body: string
  soft: boolean
  prefix: string
  frame: DetailFrame
}) {
  return shapes.map((shape) => {
    const detail = SHAPE_DETAILS[shape]
    const parts = detail?.parts.filter((part) => part.layer === layer) ?? []
    const rim = layer === 'clip' ? detail?.rim : undefined
    if (!parts.length && !rim) return null
    const gloss = soft && layer === 'front' ? `url(#${prefix}-gloss)` : null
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
          <g transform={`scale(${SCALE * SHAPE_SCALE[shape]})`}>
            {parts.map((part, index) => (
              <DetailShape key={index} part={part} body={body} gloss={gloss} />
            ))}
          </g>
        </g>
      </g>
    )
  })
}

/** The soft finish's gradients: the body's highlight and shade, and each lit detail's sheen. */
export function LightGradients({ prefix }: { prefix: string }) {
  const { highlight, shade } = LIGHT
  return (
    <>
      <radialGradient
        id={`${prefix}-light`}
        gradientUnits="userSpaceOnUse"
        cx={highlight.cx * SCALE}
        cy={highlight.cy * SCALE}
        r={highlight.r * SCALE}
      >
        <stop offset={0} stopColor="#fff" stopOpacity={highlight.opacity} />
        <stop offset={1} stopColor="#fff" stopOpacity={0} />
      </radialGradient>
      <radialGradient
        id={`${prefix}-shade`}
        gradientUnits="userSpaceOnUse"
        cx={shade.cx * SCALE}
        cy={shade.cy * SCALE}
        r={shade.r * SCALE}
      >
        <stop offset={0.55} stopColor="#000" stopOpacity={0} />
        <stop offset={1} stopColor="#000" stopOpacity={shade.opacity} />
      </radialGradient>
      <radialGradient id={`${prefix}-gloss`} cx={0.32} cy={0.26} r={0.72}>
        <stop offset={0} stopColor="#fff" stopOpacity={LIGHT.gloss} />
        <stop offset={1} stopColor="#fff" stopOpacity={0} />
      </radialGradient>
    </>
  )
}

const COVER = { x: -VIEW * 2, y: -VIEW * 2, width: VIEW * 4, height: VIEW * 4 }

/** The soft finish on the body: a highlight, a shaded far side and a frosted rim inside the outline. */
export function BodyLight({ prefix }: { prefix: string }) {
  return (
    <>
      <rect {...COVER} fill={`url(#${prefix}-light)`} />
      <rect {...COVER} fill={`url(#${prefix}-shade)`} />
      <g fill="none" stroke="#fff">
        {LIGHT.rim.map(([width, opacity]) => (
          <use
            key={width}
            href={`#${prefix}-outline`}
            strokeWidth={width * SCALE}
            opacity={opacity}
          />
        ))}
      </g>
    </>
  )
}
