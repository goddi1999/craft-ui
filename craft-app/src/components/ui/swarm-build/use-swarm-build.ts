import { useReducedMotion } from 'motion/react'
import { useLayoutEffect, useRef, useState } from 'react'

import { NO_PROGRESS } from './swarm-build.constants'
import type { SwarmProgress, SwarmStageProps } from './swarm-build.types'
import { createSwarm, type Swarm } from './swarm-engine'

type SwarmSettings = Required<
  Pick<SwarmStageProps, 'build' | 'speed' | 'crew' | 'flock' | 'playKey'>
> &
  Pick<SwarmStageProps, 'onBuilt'>

/** Builds the page when it comes into view, and again on every `playKey` or `replay`. */
export function useSwarmBuild({ build, speed, crew, flock, playKey, onBuilt }: SwarmSettings) {
  const contentRef = useRef<HTMLDivElement>(null)
  const copiesRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const markRef = useRef<HTMLDivElement>(null)
  const crewRef = useRef<HTMLDivElement>(null)
  const swarm = useRef<Swarm | null>(null)
  const latest = useRef({ speed, flock, onBuilt })
  const [progress, setProgress] = useState<SwarmProgress>(NO_PROGRESS)
  const [replays, setReplays] = useState(0)
  const isStill = useReducedMotion() ?? false
  const isOn = build && !isStill

  // These change without starting the build again.
  useLayoutEffect(() => {
    latest.current = { speed, flock, onBuilt }
  }, [speed, flock, onBuilt])

  // Before the first paint: the finished page must not flash up.
  useLayoutEffect(() => {
    const page = contentRef.current
    if (!isOn || !page || !copiesRef.current || !canvasRef.current) return undefined

    const engine = createSwarm({
      content: page,
      copies: copiesRef.current,
      canvas: canvasRef.current,
      mark: markRef.current,
      crewLayer: () => crewRef.current,
      crew,
      speed: () => latest.current.speed,
      staysAsFlock: () => latest.current.flock,
      onProgress: (next) => {
        setProgress(next)
        if (next.phase === 'done') latest.current.onBuilt?.()
      },
    })
    swarm.current = engine

    // Off the screen it costs nothing, and it starts only once somebody can see it.
    const sight = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) engine.play()
      else engine.pause()
    })
    sight.observe(page)

    // The steps were measured for this width. In another layout they would be in the wrong place.
    const width = page.offsetWidth
    const layout = new ResizeObserver(() => {
      if (page.offsetWidth !== width) engine.finish()
    })
    layout.observe(page)

    const followPointer = (event: PointerEvent) => {
      const box = page.getBoundingClientRect()
      engine.setPointer({ x: event.clientX - box.left, y: event.clientY - box.top })
    }
    const losePointer = () => engine.setPointer(null)
    page.addEventListener('pointermove', followPointer)
    page.addEventListener('pointerleave', losePointer)

    return () => {
      sight.disconnect()
      layout.disconnect()
      page.removeEventListener('pointermove', followPointer)
      page.removeEventListener('pointerleave', losePointer)
      engine.destroy()
      swarm.current = null
    }
  }, [isOn, crew, playKey, replays])

  return {
    contentRef,
    copiesRef,
    canvasRef,
    markRef,
    crewRef,
    progress,
    isOn,
    finish: () => swarm.current?.finish(),
    replay: () => setReplays((count) => count + 1),
  }
}
