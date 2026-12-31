import { useEffect, useLayoutEffect, useState } from 'react'

import { ForceSim, type SimState } from './force-sim'

/** Runs a ForceSim for the current notes; React only renders when the set of notes changes. */
export function useForceGraph({ width, height, ids, edges, boxes, focusId, reduced }: SimState) {
  const [sim] = useState(() => new ForceSim())

  useLayoutEffect(() => {
    sim.sync({ width, height, ids, edges, boxes, focusId, reduced })
  }, [sim, width, height, ids, edges, boxes, focusId, reduced])

  useEffect(() => () => sim.stop(), [sim])

  return sim
}
