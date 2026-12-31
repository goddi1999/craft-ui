import { toOutlines } from '@/components/ui/logo-blueprint/logo-blueprint.utils'

import { LINE, MIN_HEIGHT_FOR_POINTS, POINT, TIMES } from './evenlearn-logo.constants'
import type { PlayProps } from './evenlearn-logo.motion'
import { EVENLEARN } from './evenlearn-logo.paths'

type LogoShapeProps = {
  path: string
  isSolid: boolean
  isAnimated: boolean
  /** Screen pixels per unit of the logo. */
  scale: number
  play: PlayProps
  /** When the pen starts, and the time between two outlines. */
  drawAt: number
  stagger: number
}

/** One letter: a pen draws its outlines and sets their points, then it is filled. */
export function LogoShape({
  path,
  isSolid,
  isAnimated,
  scale,
  play,
  drawAt,
  stagger,
}: LogoShapeProps) {
  const outlines = toOutlines(path, POINT.apart / scale)
  const hasPoints = !isSolid && EVENLEARN.height * scale >= MIN_HEIGHT_FOR_POINTS
  const side = Math.min(Math.max(POINT.large * scale, POINT.small), POINT.large) / scale
  const drawnAt = drawAt + (outlines.length - 1) * stagger + TIMES.draw
  // the fill starts while the pen closes the last outline
  const fillAt = drawnAt - TIMES.fill / 2

  return (
    <g>
      <path
        d={path}
        fill="currentColor"
        fillOpacity={isSolid ? 1 : 0.12}
        {...play('fade-in', fillAt, TIMES.fill)}
      />
      {(!isSolid || isAnimated) && (
        <g
          fill="none"
          stroke="currentColor"
          strokeWidth={LINE / scale}
          {...(isSolid ? play('fade-out', fillAt, TIMES.fill) : undefined)}
        >
          {outlines.map(({ d }, i) => (
            <path
              key={d}
              d={d}
              pathLength={1}
              {...play('draw', drawAt + i * stagger, TIMES.draw)}
            />
          ))}
        </g>
      )}
      {hasPoints && (
        <g fill="var(--background)" stroke="currentColor" strokeWidth={LINE / scale}>
          {outlines.flatMap(({ d, anchors }, i) =>
            anchors.map(({ x, y, at }) => (
              <rect
                key={`${d}${at}`}
                x={x - side / 2}
                y={y - side / 2}
                width={side}
                height={side}
                {...play('point-in', drawAt + i * stagger + at * TIMES.draw, 160)}
              />
            )),
          )}
        </g>
      )}
    </g>
  )
}
