import { usePart, write } from '@/components/ui/hello-film'

import { INKS, LENGTH } from './logo-blueprint.constants'
import { lightAt, slantPath } from './logo-blueprint.motion'

/** A bar of light with two softer edges, once over the stage. */
export function LightBar({ at }: { at: number }) {
  const root = usePart(at, at + LENGTH.light, (frame, group) => {
    const d = slantPath(lightAt(frame, at))
    for (const line of group.children) write(line, { d })
  })
  return (
    <g ref={root} data-slot="logo-blueprint-light" fill="none" stroke={INKS.light}>
      <path strokeWidth={42} opacity={0.18} />
      <path strokeWidth={31} opacity={0.3} />
      <path strokeWidth={19} opacity={0.5} />
    </g>
  )
}
