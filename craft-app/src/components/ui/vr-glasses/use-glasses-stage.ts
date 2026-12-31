import { useReducedMotion } from 'motion/react'
import { useEffect, useEffectEvent, useRef, useState, type KeyboardEvent } from 'react'

import { PUT_ON_SECONDS, sightAt } from './put-on.timeline'
import type { Eyes, GlassesStage, Sight } from './vr-glasses.types'

const ARROWS: Record<string, readonly [number, number]> = {
  ArrowLeft: [-28, 0],
  ArrowRight: [28, 0],
  ArrowUp: [0, -28],
  ArrowDown: [0, 28],
}

type Options = {
  isOn?: boolean
  spins: number
  speed?: number
  onFrame?: (sight: Sight, eyes: Eyes | null) => void
  onSettle?: (isOn: boolean) => void
}

/** Puts the glasses into `host` and hands every change on to them. */
export function useGlassesStage({ isOn = false, spins, speed = 1, onFrame, onSettle }: Options) {
  const host = useRef<HTMLDivElement>(null)
  const [stage, setStage] = useState<GlassesStage | null>(null)
  const [hasFailed, setHasFailed] = useState(false)
  const isAlive = useReducedMotion() !== true

  const first = useEffectEvent(() => ({ isWorn: isOn, isAlive }))
  const handleFrame = useEffectEvent((sight: Sight, eyes: Eyes | null) => onFrame?.(sight, eyes))
  const handleSettle = useEffectEvent((isWorn: boolean) => onSettle?.(isWorn))

  useEffect(() => {
    let isMounted = true
    let created: GlassesStage | undefined
    // three.js loads with the first glasses, so other pages never pay for it
    import('./stage/create-glasses-stage')
      .then(({ createGlassesStage }) => {
        if (!isMounted || !host.current) return
        created = createGlassesStage({
          host: host.current,
          ...first(),
          onFrame: (sight, eyes) => handleFrame(sight, eyes),
          onSettle: (isWorn) => handleSettle(isWorn),
        })
        setStage(created)
      })
      .catch(() => isMounted && setHasFailed(true))
    return () => {
      isMounted = false
      created?.dispose()
      setStage(null)
    }
  }, [])

  useEffect(() => stage?.setAlive(isAlive), [stage, isAlive])
  useEffect(() => stage?.setSpeed(speed), [stage, speed])
  useEffect(() => stage?.setWorn(isOn), [stage, isOn])
  // without 3D the world still opens
  useEffect(() => {
    if (!hasFailed) return
    handleFrame(sightAt(isOn ? PUT_ON_SECONDS : 0), null)
    handleSettle(isOn)
  }, [hasFailed, isOn])

  const seenSpins = useRef(spins)
  useEffect(() => {
    if (seenSpins.current === spins) return
    seenSpins.current = spins
    stage?.spin()
  }, [stage, spins])

  const handleKeyDown = (event: KeyboardEvent) => {
    const step = ARROWS[event.key]
    if (!step) return
    event.preventDefault()
    stage?.turnBy(...step)
  }

  return { host, isReady: stage !== null || hasFailed, handleKeyDown }
}
