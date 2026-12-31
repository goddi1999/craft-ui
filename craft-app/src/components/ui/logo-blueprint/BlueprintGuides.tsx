import { useRef } from 'react'

import { usePart, write } from '@/components/ui/hello-film'
import { between, easeOut } from '@/components/ui/text-dna'

import { HALF_STAGE, INKS, LENGTH, type Plan } from './logo-blueprint.constants'
import { type Pose, slantPath } from './logo-blueprint.motion'
import type { BlueprintLines, BlueprintLogo } from './logo-blueprint.types'

type BlueprintGuidesProps = { logo: BlueprintLogo; plan: Plan; pose: (frame: number) => Pose }

/** Lines through the whole stage that hold the logo: its box, what is inside it, and the slant of the light. */
export function BlueprintGuides({ logo, plan, pose }: BlueprintGuidesProps) {
  const box = useRef<SVGPathElement>(null)
  const inMark = useRef<SVGPathElement>(null)
  const inWord = useRef<SVGPathElement>(null)
  const slants = useRef<SVGPathElement>(null)

  const root = usePart(0, plan.linesOutAt + LENGTH.linesOut, (frame, group) => {
    const { left, top, scale, width, pulled } = pose(frame)
    const drawn = easeOut(between(frame, 0, LENGTH.lines))
    const later = easeOut(between(frame, 5, 5 + LENGTH.lines))
    const linePath = ({ x = [], y = [] }: BlueprintLines, share: number) =>
      [
        ...y.map((at) => `M0 ${(top + at * scale).toFixed(2)}H${HALF_STAGE.width * share}`),
        ...x.map((at) => `M${(left + at * scale).toFixed(2)} 0V${HALF_STAGE.height * share}`),
      ].join('')

    write(group, {
      opacity: 1 - between(frame, plan.linesOutAt, plan.linesOutAt + LENGTH.linesOut),
    })
    write(box.current, { d: linePath({ x: [0, width], y: [0, logo.height] }, drawn) })
    write(inMark.current, { d: linePath(logo.markLines ?? {}, later), opacity: 0.4 * (1 - pulled) })
    write(inWord.current, { d: linePath(logo.wordLines ?? {}, later), opacity: 0.4 * pulled })
    const middle = HALF_STAGE.height / 2
    write(slants.current, {
      d: [-1.5, -0.5, 0.5, 1.5].map((step) => slantPath(middle + step * 125)).join(''),
      opacity: 0.32 * later,
    })
  })

  return (
    <g
      ref={root}
      data-slot="logo-blueprint-guides"
      fill="none"
      stroke={INKS.line}
      strokeWidth={0.8}
    >
      <path ref={slants} />
      <path ref={inMark} />
      <path ref={inWord} />
      <path ref={box} opacity={0.75} />
    </g>
  )
}
