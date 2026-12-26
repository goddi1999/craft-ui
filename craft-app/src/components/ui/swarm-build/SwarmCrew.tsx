import type { Ref } from 'react'

import { IllustrationCursor } from '@/components/ui/illustration-cursor'

import { CREW_COLORS, CREW_NAMES } from './swarm-build.constants'

/**
 * The crew as named cursors. They are only rendered here: the build moves each one by its place in
 * the list, without rendering again.
 */
export function SwarmCrew({ size, ref }: { size: number; ref: Ref<HTMLDivElement> }) {
  return (
    <div ref={ref} className="absolute inset-0">
      {Array.from({ length: size }, (_, id) => (
        <div key={id} className="absolute top-0 left-0 opacity-0 will-change-transform">
          {/* It does not float by itself: the tip has to stay on the corner it is dragging. */}
          <IllustrationCursor
            name={CREW_NAMES[id % CREW_NAMES.length]}
            color={CREW_COLORS[id % CREW_COLORS.length]}
            side="right"
            float={false}
          />
        </div>
      ))}
    </div>
  )
}
