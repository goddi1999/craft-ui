import { useId, useRef } from 'react'

import { between, easeOut } from '@/components/ui/text-dna'
import { usePart, write } from '@/components/ui/hello-film'
import { ease } from '@/lib/film'

import { INKS, MARK } from './logo-gate.constants'
import { firstSweep, lockupPose, secondSweep, SWEEP_SLOPE } from './logo-gate.motion'
import type { Halves } from './logo-gate.types'
import { toAnchors } from './logo-gate.utils'

const FAR = 2000
const lineAt = (middle: number, x: number) => middle + SWEEP_SLOPE * (x - 480)
const beamPath = (middle: number) => `M-60 ${lineAt(middle, -60)}L1020 ${lineAt(middle, 1020)}`

/** Where the mark is filled: under the first light, nowhere, then over the second. */
function filledArea(frame: number) {
  const isFirst = frame < 43.5
  const middle = isFirst ? firstSweep(frame) : secondSweep(frame)
  const end = isFirst ? FAR : -FAR
  return `M-60 ${lineAt(middle, -60)}L1020 ${lineAt(middle, 1020)}L1020 ${end}L-60 ${end}Z`
}

/** Light runs over the mark: the first pass leaves only its construction, the second fills it again. */
export function LightSweep({ halves }: { halves: Halves }) {
  const id = useId()
  const clip = useRef<SVGPathElement>(null)
  const marks = useRef<SVGGElement>(null)
  const drawing = useRef<SVGGElement>(null)
  const beam = useRef<SVGGElement>(null)
  const guides = useRef<SVGGElement>(null)

  const lines = usePart(26, 71, (frame) => {
    const { x, y, scale } = lockupPose(frame)
    const [halfWidth, halfHeight] = [(MARK.width / 2) * scale, (MARK.height / 2) * scale]
    const drawn = easeOut(between(frame, 26, 34))
    write(guides.current, { opacity: 0.75 * drawn * (1 - ease(frame, 62, 70)) })
    const across = [-1, 1].map((side) => `M0 ${y + side * halfHeight}H${960 * drawn}`)
    const down = [-1, 1].map((side) => `M${x + side * halfWidth} 0V${540 * drawn}`)
    write(guides.current?.children[0], { d: [...across, ...down].join('') })
    write(guides.current?.children[1], {
      d: [-1.35, -0.45, 0.45, 1.35].map((step) => beamPath(y + step * halfHeight)).join(''),
    })
  })
  const root = usePart(27, 57, (frame) => {
    const { x, y, scale } = lockupPose(frame)
    const place = `translate(${x} ${y}) scale(${scale}) translate(${-MARK.width / 2} ${-MARK.height / 2})`
    write(marks.current, { transform: place })
    write(drawing.current, { transform: place, opacity: frame < 28 ? 0 : 1 })
    write(clip.current, { d: filledArea(frame) })
    const isFirst = frame < 43
    write(beam.current, {
      opacity: isFirst ? between(frame, 27, 28) * (1 - between(frame, 40.5, 42.6)) : 1 - between(frame, 53, 55.8),
    })
    const d = beamPath(isFirst ? firstSweep(frame) : secondSweep(frame))
    for (const line of beam.current?.children ?? []) write(line, { d })
  })

  return (
    <>
      <g ref={lines} data-slot="logo-gate-guides">
        <g ref={guides} fill="none" stroke={INKS.line} strokeWidth={0.8}>
          <path />
          <path opacity={0.45} />
        </g>
      </g>
      <g ref={root} data-slot="logo-gate-sweep">
        <clipPath id={id}>
          <path ref={clip} />
        </clipPath>
        <g ref={drawing} fill="#ffffff1f" stroke={INKS.white} strokeWidth={0.9}>
          {halves.map((half) => (
            <path key={half} d={half} />
          ))}
          {halves.flatMap(toAnchors).map(({ x, y }, i) => (
            <rect key={i} x={x - 3.2} y={y - 3.2} width={6.4} height={6.4} fill="#0b0c0d" />
          ))}
        </g>
        <g clipPath={`url(#${id})`}>
          <g ref={marks} fill={INKS.white}>
            {halves.map((half) => (
              <path key={half} d={half} />
            ))}
          </g>
        </g>
        <g ref={beam} stroke="#dfe6e6">
          <path strokeWidth={42} opacity={0.18} />
          <path strokeWidth={31} opacity={0.3} />
          <path strokeWidth={19} opacity={0.5} />
        </g>
      </g>
    </>
  )
}
