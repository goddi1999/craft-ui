import { useId, useRef } from 'react'

import { usePart, write } from '@/components/ui/hello-film'

import { MARK } from './logo-gate.constants'
import type { Pose } from './logo-gate.motion'
import type { Halves } from './logo-gate.types'
import { RisingText } from './RisingText'

type LockupProps = {
  halves: Halves
  word: string
  from: number
  to: number
  /** Frame of the first letter, frames between two letters. */
  wordAt: number
  stagger: number
  pose: (frame: number) => Pose
}

/** An open shutter: the same drawing where it stood a moment ago, fainter. */
const SHUTTER = [0.84, 0.72, 0.6, 0.48, 0.36, 0.24, 0.12] as const

/** The mark with its word. Both share one size, so the word grows out of the mark's movement. */
export function Lockup({ halves, word, from, to, wordAt, stagger, pose }: LockupProps) {
  const id = useId()
  const still = useRef<SVGGElement>(null)
  const place = (frame: number) => {
    const { x, y, scale } = pose(frame)
    return `translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${scale.toFixed(4)})`
  }
  const root = usePart(from, to, (frame, group) => {
    const now = place(frame)
    write(still.current, { transform: now })
    SHUTTER.forEach((back, i) => {
      const before = place(Math.max(from, frame - back))
      write(group.children[i], { transform: before, opacity: before === now ? 0 : 0.15 })
    })
  })

  return (
    <g ref={root} data-slot="logo-gate-lockup">
      {SHUTTER.map((back) => (
        <use key={back} href={`#${id}`} />
      ))}
      <g ref={still}>
        <g id={id}>
          {halves.map((half) => (
            <path key={half} d={half} transform={`translate(${-MARK.width / 2} ${-MARK.height / 2})`} />
          ))}
          <RisingText text={word} x={228} y={MARK.height / 2} size={345} start={wordAt} stagger={stagger} length={4} />
        </g>
      </g>
    </g>
  )
}
