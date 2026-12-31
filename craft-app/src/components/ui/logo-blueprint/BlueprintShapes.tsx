import { useId, useRef } from 'react'

import { usePart, write } from '@/components/ui/hello-film'
import { between, easeOut } from '@/components/ui/text-dna'
import { clamp } from '@/lib/film'

import { INKS, LENGTH, type Pass, POINT } from './logo-blueprint.constants'
import { drawnAt, lightAt, placeOf, type Pose, sidePath } from './logo-blueprint.motion'
import { toOutlines } from './logo-blueprint.utils'

type BlueprintShapesProps = {
  paths: readonly string[]
  pass: Pass
  pose: (frame: number) => Pose
  /** Size of the logo while these shapes are drawn: decides how many points fit. */
  scale: number
  points: boolean
  /** A first faint shade inside an outline once it is closed. */
  shade: boolean
}

/** Any length works: the browser measures each outline against it. */
const PEN = 1000

/**
 * A pen draws each outline and sets its points as it passes them. Then light runs over the shapes:
 * behind it they are solid, in front of it they are still a drawing.
 */
export function BlueprintShapes({ paths, pass, pose, scale, points, shade }: BlueprintShapesProps) {
  const id = useId()
  const outlines = paths.flatMap((path, owner) =>
    toOutlines(path, POINT.apart / scale).map((outline) => ({ ...outline, owner })),
  )
  const side = clamp(POINT.large * scale, POINT.small, POINT.large)
  const ahead = useRef<SVGPathElement>(null)
  const behind = useRef<SVGPathElement>(null)
  const drawing = useRef<SVGGElement>(null)
  const solid = useRef<SVGGElement>(null)
  const tints = useRef<SVGGElement>(null)
  const strokes = useRef<SVGGElement>(null)
  const marks = useRef<SVGGElement>(null)

  const root = usePart(pass.drawAt, Infinity, (frame) => {
    const now = pose(frame)
    const place = placeOf(now)
    const edge = lightAt(frame, pass.lightAt)
    write(solid.current, { transform: place })
    write(behind.current, { d: sidePath(edge, 'above') })

    const isDrawing = frame < pass.lightAt + LENGTH.light
    if (drawing.current) drawing.current.style.display = isDrawing ? '' : 'none'
    if (!isDrawing) return
    write(drawing.current, { transform: place })
    write(ahead.current, { d: sidePath(edge, 'below') })
    write(strokes.current, { 'stroke-width': 1 / now.scale })
    outlines.forEach(({ anchors, owner }, i) => {
      const drawn = drawnAt(frame, pass, i)
      // the last outline of a path decides: its tint comes once the pen is nearly round
      write(tints.current?.children[owner], { opacity: between(drawn, 0.7, 1) })
      write(strokes.current?.children[i], { 'stroke-dashoffset': PEN * (1 - drawn) })
      const group = marks.current?.children[i]
      anchors.forEach(({ x, y, at }, j) => {
        const shown =
          drawn === 0 ? 0 : easeOut(between(drawn, at, at + 0.12) || Number(drawn === 1))
        // a point keeps its size on the stage, whatever the size of the logo
        const size = ((0.6 + 0.4 * shown) / now.scale).toFixed(4)
        write(group?.children[j], {
          transform: `translate(${x} ${y}) scale(${size})`,
          opacity: shown,
        })
      })
    })
  })

  return (
    <g ref={root} data-slot="logo-blueprint-shapes">
      <clipPath id={`${id}ahead`}>
        <path ref={ahead} />
      </clipPath>
      <clipPath id={`${id}behind`}>
        <path ref={behind} />
      </clipPath>
      <g clipPath={`url(#${id}ahead)`}>
        <g ref={drawing}>
          <g ref={tints} fill={INKS.shape} fillOpacity={shade ? 0.12 : 0}>
            {paths.map((path) => (
              <path key={path} d={path} />
            ))}
          </g>
          <g ref={strokes} fill="none" stroke={INKS.shape} strokeDasharray={PEN}>
            {outlines.map(({ d }, i) => (
              <path key={i} d={d} pathLength={PEN} />
            ))}
          </g>
          {points && (
            <g ref={marks} fill={INKS.ground} stroke={INKS.shape} strokeWidth={1}>
              {outlines.map(({ anchors }, i) => (
                <g key={i}>
                  {anchors.map((_, j) => (
                    <rect key={j} x={-side / 2} y={-side / 2} width={side} height={side} />
                  ))}
                </g>
              ))}
            </g>
          )}
        </g>
      </g>
      <g clipPath={`url(#${id}behind)`}>
        <g ref={solid} fill={INKS.shape}>
          {paths.map((path) => (
            <path key={path} d={path} />
          ))}
        </g>
      </g>
    </g>
  )
}
