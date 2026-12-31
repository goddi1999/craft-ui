import { useId, useRef } from 'react'

import { mixColors } from '@/lib/colors'

import { useFilmStage, usePart } from '../film-context'
import { WHEEL_LINES, WHEEL_START } from '../hello-film.code'
import { CODE_SIZE, INKS } from '../hello-film.constants'
import { cameraTransform, rowY, WHEEL_STOPS, wallShare, wheelStep } from '../hello-film.motion'
import { between, colorAt, lerp, monoPath, move, write } from '../hello-film.utils'

const EDGE = 366
const BASELINE = 36
/** The end of a line follows its beginning by this many frames. */
const LAG = 1.4
const FADE = [0.72, 0.42, 0.33, 0.26, 0.2]
/** The line that the sentence turns into, and the last one, which lights up. */
const [MORPH_ROW, LAST_ROW] = [7, 9]

const ROWS = WHEEL_LINES.map(([before, after], i) => ({
  row: i - WHEEL_START,
  before: monoPath(before, { size: CODE_SIZE, x: -EDGE, align: 'end' }),
  after: monoPath(after, { size: CODE_SIZE, x: EDGE }),
})).filter(({ row }) => row >= -6)

const fadeAt = (distance: number) => {
  const at = Math.min(Math.abs(distance), 4)
  const step = Math.min(3, Math.floor(at))
  return lerp(FADE[step], FADE[step + 1], at - step)
}

function opacityOf(row: number, distance: number, frame: number) {
  const level = lerp(fadeAt(distance), 0.46, wallShare(frame))
  // the sentence stands here meanwhile, and turns into this line at its end
  if (row === MORPH_ROW && frame > 113) return frame >= 188 ? level : level * (1 - between(frame, 113.5, 115.5))
  return row === LAST_ROW && frame > 206 ? Math.min(1, level * 1.45) : level
}

/** The code before and after the greeting. It turns line by line, and each line flashes as it lands. */
export function CodeWheel() {
  const { accent } = useFilmStage()
  const rows = useRef<(SVGGElement | null)[]>([])
  const glow = useRef<SVGGElement>(null)
  const blur = useRef<SVGFEGaussianBlurElement>(null)
  const wheel = useRef<SVGGElement>(null)
  const id = useId()

  /** 0 to 1. Two lines light up in every turn: the one that leaves and the one that comes. */
  const flashOf = (row: number, frame: number) => {
    if (row < 0 || row >= LAST_ROW) return 0
    const [comes, leaves] = [WHEEL_STOPS[row], WHEEL_STOPS[row + 1]]
    const coming = row === 0 ? 0 : between(frame, comes, comes + 1.6) * (1 - between(frame, comes + 1.8, comes + 3.4))
    const leaving = between(frame, leaves - 0.8, leaves) * (1 - between(frame, leaves + 0.2, leaves + 1))
    return Math.max(coming, leaving)
  }
  const colorOf = (row: number, frame: number) => {
    if (row === LAST_ROW) return colorAt(frame, [[207, INKS.code], [209, '#ffffff'], [214, '#ffffff'], [222, accent]])
    return mixColors(INKS.code, accent, flashOf(row, frame))
  }

  const root = usePart(0, 242, (frame, group) => {
    write(group, { transform: cameraTransform(frame) })
    ROWS.forEach(({ row }, i) => {
      const element = rows.current[i]
      if (!element) return
      ;[0, LAG].forEach((lag, side) => {
        const distance = row - wheelStep(frame - lag)
        write(element.children[side], {
          transform: move(0, rowY(distance, frame) + BASELINE),
          opacity: lerp(opacityOf(row, distance, frame), 1, flashOf(row, frame) * 0.9),
          fill: colorOf(row, frame),
        })
        if (row === LAST_ROW) {
          write(glow.current?.children[side], { transform: move(0, rowY(distance, frame) + BASELINE) })
        }
      })
    })
    write(glow.current, {
      opacity: 0.9 * between(frame, 206, 209) * (1 - between(frame, 213, 221)),
      display: frame > 206 && frame < 221 ? 'inline' : 'none',
    })
    // a turning wheel smears upwards, as an open shutter would show it
    const smear = Math.abs(wheelStep(frame + 0.5) - wheelStep(frame - 0.5)) * 8
    write(blur.current, { stdDeviation: `0 ${smear.toFixed(1)}` })
    write(wheel.current, { filter: smear > 0.6 && frame < 60 ? `url(#${id}-smear)` : 'none' })
  })

  return (
    <g ref={root} data-slot="film-code-wheel">
      <filter id={`${id}-smear`} filterUnits="userSpaceOnUse" x={-1200} y={-900} width={2400} height={1800}>
        <feGaussianBlur ref={blur} stdDeviation="0 1" />
      </filter>
      <filter id={`${id}-glow`} x="-50%" y="-100%" width="200%" height="300%">
        <feGaussianBlur stdDeviation="15" />
      </filter>
      <g ref={glow} fill="#c8d2ff" filter={`url(#${id}-glow)`}>
        {ROWS.filter(({ row }) => row === LAST_ROW).flatMap(({ before, after }) => [
          <path key="before" d={before} />,
          <path key="after" d={after} />,
        ])}
      </g>
      <g ref={wheel}>
        {ROWS.map(({ row, before, after }, i) => (
          <g key={row} ref={(element) => void (rows.current[i] = element)}>
            <path d={before} />
            <path d={after} />
          </g>
        ))}
      </g>
    </g>
  )
}
