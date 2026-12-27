import { useReducedMotion } from 'motion/react'
import {
  useCallback,
  useEffect,
  useEffectEvent,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  type Ref,
  type RefObject,
} from 'react'

import type {
  HillEffect,
  HillLight,
  HillPlacement,
  HillSceneHandle,
  HillTheme,
} from './hill-scene.types'
import { without } from './hill-scene.utils'
import type { EffectOptions, EntranceOptions, HillStage, HillStageState } from './stage'

type Options = {
  theme: HillTheme
  night: boolean
  layout: readonly HillPlacement[]
  trees: boolean
  clouds: boolean
  /** Null shows the finished scene. */
  entrance: EntranceOptions | null
  replay: number | undefined
  state: Omit<HillStageState, 'still'>
  light: HillLight
  effects: EffectOptions
  playEffects: number | undefined
  handleRef: Ref<HillSceneHandle> | undefined
  onEntranceEnd: (() => void) | undefined
  onEffectsEnd: (() => void) | undefined
}

const FINISHED: EntranceOptions = { kind: 'rise', easing: 'spring', stagger: 1 }

type Shown = Pick<Options, 'theme' | 'night' | 'layout'>

/**
 * Builds the scene in `host` and keeps it in step with the props. three.js loads with the first
 * scene, so other pages never pay for it; everything it holds is thrown away on unmount.
 */
export function useHillStage(host: RefObject<HTMLDivElement | null>, options: Options) {
  const { theme, night, layout: whole, trees, clouds, replay, playEffects, handleRef } = options
  const [stage, setStage] = useState<HillStage | null>(null)
  const still = useReducedMotion() === true

  // memoized because a new array makes the stage arrange everything again
  const layout = useMemo(
    () => without(whole, ...(trees ? [] : ['tree']), ...(clouds ? [] : ['cloud'])),
    [whole, trees, clouds],
  )
  const { idle, speed, wind, cloudSpeed, foliage, fallenClouds, snow, starry } = options.state
  const { brightness, shadows, side } = options.light
  const enters = options.entrance !== null && !still
  const { kind, easing, stagger } = options.entrance ?? FINISHED

  const first = useEffectEvent((): Shown => ({ theme, night, layout }))
  const entranceEnded = useEffectEvent(() => options.onEntranceEnd?.())
  const effectsEnded = useEffectEvent(() => options.onEffectsEnd?.())
  /** What the stage shows now. It can differ from the props of the render it arrives in. */
  const shown = useRef<Shown | null>(null)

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
          onEntranceEnd: () => entranceEnded(),
          onEffectsEnd: () => effectsEnded(),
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

  useEffect(() => {
    stage?.setState({
      idle: idle && !still,
      still,
      speed,
      wind,
      cloudSpeed,
      foliage,
      fallenClouds,
      snow,
      starry,
    })
  }, [stage, idle, still, speed, wind, cloudSpeed, foliage, fallenClouds, snow, starry])
  useEffect(() => {
    stage?.setLight({ brightness, shadows, side })
  }, [stage, brightness, shadows, side])
  // the first values came with the stage; only a difference to them changes it
  useEffect(() => {
    if (!stage || !shown.current) return
    if (shown.current.theme === theme && shown.current.night === night) return
    shown.current = { ...shown.current, theme, night }
    stage.setTheme(theme, night, !still)
  }, [stage, theme, night, still])
  useEffect(() => {
    if (!stage || !shown.current || shown.current.layout === layout) return
    shown.current = { ...shown.current, layout }
    stage.setLayout(layout)
  }, [stage, layout])
  const enter = useCallback(
    () => stage?.enter(enters ? { kind, easing, stagger } : null),
    [stage, enters, kind, easing, stagger],
  )
  useEffect(() => enter(), [enter, replay])

  const latest = useRef(options.effects)
  useEffect(() => {
    latest.current = options.effects
  })
  const play = useCallback(
    (effects?: HillEffect | readonly HillEffect[]) => {
      const chosen = typeof effects === 'string' ? [effects] : effects
      stage?.play({ ...latest.current, ...(chosen && { effects: chosen }) })
    },
    [stage],
  )
  // it plays when the number changes, not because there is one
  const played = useRef(playEffects)
  useEffect(() => {
    if (played.current === playEffects) return
    played.current = playEffects
    play()
  }, [play, playEffects])
  useImperativeHandle(handleRef, () => ({ play, enter }), [play, enter])

  return stage !== null
}
