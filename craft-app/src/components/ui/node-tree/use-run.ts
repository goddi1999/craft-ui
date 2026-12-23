import { useEffect, useState } from 'react'

import { RUN } from './node-tree.constants'
import type { NodeStatus } from './node-tree.types'

type RunOptions = {
  route: readonly string[]
  /** Time only passes while this is on. */
  ticking: boolean
  loop: boolean
  speed: number
}

/** -1 before a run, the length of the route after it; `moving` is on the way to the next node. */
type Progress = { step: number; moving: boolean }

const IDLE: Progress = { step: -1, moving: false }

function nextOf({ step, moving }: Progress, last: number): Progress {
  if (step === -1 || step > last) return { step: 0, moving: false }
  if (moving || step === last) return { step: step + 1, moving: false }
  return { step, moving: true }
}

function waitOf({ step, moving }: Progress, last: number) {
  if (step === -1) return RUN.before
  if (step > last) return RUN.after
  return moving ? RUN.move : RUN.rest
}

/** Goes from node to node along the route and tells every node and line how it looks. */
export function useRun({ route, ticking, loop, speed }: RunOptions) {
  const [progress, setProgress] = useState(IDLE)
  const last = route.length - 1

  // another route is another run
  const key = route.join(' ')
  const [shownKey, setShownKey] = useState(key)
  if (key !== shownKey) {
    setShownKey(key)
    setProgress(IDLE)
  }

  const finished = progress.step > last
  useEffect(() => {
    if (!ticking || last < 0 || (finished && !loop)) return
    const timer = window.setTimeout(
      () => setProgress(nextOf(progress, last)),
      waitOf(progress, last) / speed,
    )
    return () => window.clearTimeout(timer)
  }, [progress, ticking, last, finished, loop, speed])

  const { step, moving } = progress
  const statusOf = (nodeId: string): NodeStatus => {
    if (step === -1) return 'done'
    const index = route.indexOf(nodeId)
    if (index === -1 || index > step) return 'waiting'
    return index === step && !moving ? 'active' : 'done'
  }

  /** Whether the run has gone, or is going, along this line. */
  const passed = (from: string, to: string) => {
    const index = route.indexOf(from)
    return index !== -1 && route[index + 1] === to && (index < step || (index === step && moving))
  }

  return {
    statusOf,
    passed,
    /** The node that runs, or the one it is on the way to. */
    headingTo: route[moving ? step + 1 : step],
    restart: () => setProgress({ step: 0, moving: false }),
    reset: () => setProgress(IDLE),
  }
}
