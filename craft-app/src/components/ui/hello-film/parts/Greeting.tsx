import { useRef } from 'react'

import { track } from '@/lib/film'

import { useFilmStage, usePart } from '../film-context'
import { firstLineShift, GREETING, GREETING_SIZE, type GreetingLine } from '../greeting-layout'
import { INKS, STAGE } from '../hello-film.constants'
import { SANS_GLYPHS } from '@/components/ui/text-dna'
import { pageScroll } from '../hello-film.motion'
import { between, easeOut, lerp, move, placePath, write } from '../hello-film.utils'
import { Caret } from './Caret'
import { Crosses, Hatch } from './Guides'

type LineProps = { line: GreetingLine; ring: number; ringStart: number; shift?: (frame: number) => number }

/** One line of big type on its construction lines. The guide of a letter is drawn as the letter comes. */
function Line({ line, ring, ringStart, shift }: LineProps) {
  const { accentLine, accent } = useFilmStage()
  const { baseline, stops, text, shown, guides: start } = line
  const top = baseline - 305
  const rows = [top, top + 88, baseline, baseline + 88]
  const content = useRef<SVGGElement>(null)
  const across = useRef<SVGGElement>(null)
  const down = useRef<SVGGElement>(null)
  const crosses = useRef<SVGGElement>(null)
  const hatch = useRef<SVGGElement>(null)
  const letters = useRef<SVGGElement>(null)
  const circle = useRef<SVGGElement>(null)
  const radius = (stops[ring + 1] - stops[ring]) / 2

  const root = usePart(start - 3, 276, (frame) => {
    write(content.current, { transform: move(shift?.(frame) ?? 0, 0) })
    Array.from(across.current?.children ?? []).forEach((rule) => {
      write(rule, { x2: lerp(-100, STAGE.width + 100, easeOut((frame - start) / 6)) })
    })
    Array.from(down.current?.children ?? []).forEach((rule, i) => {
      const from = start + i * 1.1
      write(rule, {
        y2: lerp(top - 190, baseline + 170, easeOut((frame - from) / 4)),
        opacity: frame < from ? 0 : lerp(0.9, 0.2, between(frame, from + 3, from + 8)),
      })
    })
    const settled = between(frame, start + 4, start + 6)
    write(crosses.current, { opacity: settled })
    write(hatch.current, { opacity: settled })
    Array.from(letters.current?.children ?? []).forEach((letter, i) => {
      write(letter, { display: frame >= Math.max(shown[i], i === 4 && ring === 1 ? 240 : 0) ? 'inline' : 'none' })
    })
    const size = lerp(1.36, 1.05, easeOut((frame - ringStart) / 7))
    write(circle.current, {
      transform: move((stops[ring] + stops[ring + 1]) / 2 - 1, baseline - 113, size),
      display: frame >= ringStart ? 'inline' : 'none',
      opacity: lerp(1, 0.75, between(frame, ringStart, ringStart + 6)),
    })
  })

  return (
    <g ref={root}>
      <g ref={content}>
        <g ref={across} stroke="#d3d5db" strokeWidth={1.5}>
          {rows.map((y) => (
            <line key={y} x1={-200} y1={y} y2={y} />
          ))}
        </g>
        <g ref={down} stroke="#6a6d75" strokeWidth={1.5}>
          {stops.map((x) => (
            <line key={x} x1={x - 4} x2={x - 4} y1={top - 190} />
          ))}
        </g>
        <g ref={crosses}>
          <Crosses
            points={stops.flatMap((x) => [[x - 4, top], [x - 4, baseline]] as const)}
            size={7}
            stroke="#8a8d95"
            strokeWidth={1.5}
          />
        </g>
        <g ref={hatch}>
          <Hatch x={stops[0] - 64} y={top + 88} width={56} height={217} stroke="#cfd1d8" />
        </g>
        <g ref={letters} fill={INKS.ink}>
          {Array.from(text, (letter, i) => (
            <path key={i} d={placePath(SANS_GLYPHS[letter === 'l' ? 'l.tail' : letter].path, stops[i], baseline, GREETING_SIZE / 1000)} />
          ))}
        </g>
        <g ref={circle}>
          <circle r={radius} fill="none" stroke={accentLine} strokeWidth={2} />
          <Crosses points={[[0, 0]]} size={12} stroke={accent} strokeWidth={1.5} />
        </g>
      </g>
    </g>
  )
}

const [first, second] = GREETING
const caretFirst = track([239, 120], [240, 170], [241, 500], [242, 745], [243, 850], [244, 1070], [245, 1196])
const caretSecond = track([246, 190], [247, 556], [248, 782], [249, 1030], [250, 1290], [251, 1500], [252, 1625], [253, 1643], [256, 1645], [270, 1650])

const caretLift = track([262, 0], [264, 2], [265, 10], [266, -36], [267, -112], [268, -12], [269, 400])

/** The greeting in big type. The caret walks along and turns box after box into a letter. */
export function Greeting() {
  const caret = useRef<SVGGElement>(null)
  const root = usePart(239, 276, (frame, group) => {
    write(group, { transform: move(0, pageScroll(frame)) })
    const isFirst = frame < 245.5
    // the page is pulled away from under the caret, which then falls with it
    write(caret.current, {
      transform: move(isFirst ? caretFirst(frame) : caretSecond(frame), (isFirst ? 130 : 568) - pageScroll(frame) + caretLift(frame)),
    })
  })
  return (
    <g ref={root} data-slot="film-greeting">
      <Line line={first} ring={1} ringStart={242} shift={firstLineShift} />
      <Line line={second} ring={4} ringStart={251} />
      <g ref={caret}>
        <Caret variant="flag" width={17} height={396} tag="es" tagHeight={50} />
      </g>
    </g>
  )
}
