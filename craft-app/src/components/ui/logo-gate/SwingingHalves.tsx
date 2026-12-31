import { useId } from 'react'

import { usePart, write } from '@/components/ui/hello-film'
import { mixColors } from '@/lib/colors'
import { ease } from '@/lib/film'

import { GATE_AT, INKS, MARK } from './logo-gate.constants'
import { gatePose, gateSpread, lockupPose, openness } from './logo-gate.motion'
import type { Halves } from './logo-gate.types'
import { mapPath } from './logo-gate.utils'

type Move = (x: number, y: number, side: number) => readonly [number, number]

/** The halves are open like two doors seen from inside: the outer edges are nearer to the eye. */
const swing = (frame: number): Move => {
  const open = openness(frame)
  const { x: middle, y: height, scale } = lockupPose(frame)
  const size = scale + 0.18 * open
  return (x, y, side) => {
    const near = size / (1 - 0.003 * open * Math.abs(x))
    return [middle + near * (x * (1 - 0.47 * open) + side * 60 * open), height + near * y]
  }
}

/** The same halves, so big that their gap is a doorway. */
const close = (frame: number): Move => {
  const { x: middle, y: height, scale } = gatePose(frame)
  const spread = gateSpread(frame)
  return (x, y, side) => [middle + side * spread + scale * x, height + scale * y]
}

/** Both halves of the mark, bent point by point. In the logo they swing shut, in the gate they push in. */
export function SwingingHalves({ halves, kind }: { halves: Halves; kind: 'logo' | 'gate' }) {
  const id = useId()
  const isGate = kind === 'gate'
  const root = usePart(isGate ? GATE_AT + 4 : 0, isGate ? GATE_AT + 21 : 27, (time, group) => {
    const frame = isGate ? time - GATE_AT : time
    const move = isGate ? close(frame) : swing(frame)
    const lit = isGate ? ease(frame, 7, 15) : ease(frame, 0, 12)
    const white = isGate ? INKS.gate : INKS.white
    halves.forEach((half, i) => {
      const side = i ? 1 : -1
      write(group.children[i + 2], { d: mapPath(half, (x, y) => move(x - MARK.width / 2, y - MARK.height / 2, side)) })
      write(group.children[i].lastElementChild, { 'stop-color': mixColors(INKS.shade, white, lit) })
    })
    write(group, { opacity: isGate ? ease(frame, 3, 7.5) : 1 })
  })

  return (
    <g ref={root} data-slot={`logo-gate-${kind}-halves`}>
      {halves.map((half, i) => (
        <linearGradient key={half} id={`${id}${i}`} x1={i} x2={1 - i}>
          <stop offset={0.45} stopColor={isGate ? INKS.gate : INKS.white} />
          <stop offset={1} />
        </linearGradient>
      ))}
      {halves.map((half, i) => (
        <path key={half} fill={`url(#${id}${i})`} />
      ))}
    </g>
  )
}
