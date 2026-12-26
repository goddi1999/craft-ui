import { useReducedMotion } from 'motion/react'
import { useEffect, useEffectEvent, useMemo, useRef, useState, type RefObject } from 'react'

import type { HillPlacement, HillTheme } from './hill-scene.types'
import { without } from './hill-scene.utils'
import type { HillStage } from './stage'

type Options = {
  theme: HillTheme
  entrance: boolean
  replay: number | undefined
  idle: boolean
  layout: readonly HillPlacement[]
  trees: boolean
  clouds: boolean
  onEntranceEnd: (() => void) | undefined
}

/**
 * Builds the scene in `host` and keeps it in step with the props. three.js loads with the first
 * scene, so other pages never pay for it; everything it holds is thrown away on unmount.
 */
export function useHillStage(
  host: RefObject<HTMLDivElement | null>,
  { theme, entrance, replay, idle, layout: whole, trees, clouds, onEntranceEnd }: Options,
) {
  const [stage, setStage] = useState<HillStage | null>(null)
  const still = useReducedMotion() === true

  // memoized because a new array makes the stage arrange everything again
  const layout = useMemo(
    () => without(whole, ...(trees ? [] : ['tree']), ...(clouds ? [] : ['cloud'])),
    [whole, trees, clouds],
  )

  const first = useEffectEvent(() => ({ theme, layout }))
  const ended = useEffectEvent(() => onEntranceEnd?.())
  /** What the stage shows now. It can differ from the props of the render it arrives in. */
  const shown = useRef<{ theme: HillTheme; layout: readonly HillPlacement[] } | null>(null)

  useEffect(() => {
    let mounted = true
    let created: HillStage | undefined
    import('./stage')
      .then(({ createStage }) => {
        if (!mounted || !host.current) return
        shown.current = first()
        created = createStage({
          host: host.current,
          ...shown.current,
          onEntranceEnd: () => ended(),
        })
        setStage(created)
      })
      // without WebGL the plain sky stays: it is a background, so nothing is lost with it
      .catch(() => {})
    return () => {
      mounted = false
      created?.dispose()
      setStage(null)
    }
  }, [host])

  // the first values came with the stage; only a difference to them changes it
  useEffect(() => {
    if (!stage || !shown.current || shown.current.theme === theme) return
    shown.current = { ...shown.current, theme }
    stage.setTheme(theme, !still)
  }, [stage, theme, still])
  useEffect(() => {
    if (!stage || !shown.current || shown.current.layout === layout) return
    shown.current = { ...shown.current, layout }
    stage.setLayout(layout)
  }, [stage, layout])
  useEffect(() => stage?.enter(entrance && !still), [stage, entrance, still, replay])
  useEffect(() => stage?.setIdle(idle && !still), [stage, idle, still])

  return stage !== null
}
