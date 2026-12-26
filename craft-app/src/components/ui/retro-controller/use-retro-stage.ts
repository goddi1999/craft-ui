import { useEffect, useEffectEvent, useRef, useState, type RefObject } from 'react'

import type {
  RetroControllerBody,
  RetroControllerButton,
  RetroControllerButtonSet,
  RetroControllerView,
} from './retro-controller.types'
import { readPaint, watchTheme } from './retro-controller.utils'
import type { RetroControllerStage } from './stage'

type Options = {
  body: RetroControllerBody
  buttons: RetroControllerButtonSet
  view: RetroControllerView
  pressed: readonly RetroControllerButton[]
  wordmark: string
  select: string
  start: string
  alive: boolean
  onPress: (button: RetroControllerButton) => void
  onRelease: (button: RetroControllerButton) => void
}

/**
 * Builds the 3D scene in `host` and keeps it in step with the props. three.js loads with the first
 * pad, so other pages never pay for it; the scene and all it holds are thrown away on unmount.
 */
export function useRetroStage(host: RefObject<HTMLDivElement | null>, options: Options) {
  const { body, buttons, view, pressed, wordmark, select, start, alive } = options
  const [stage, setStage] = useState<RetroControllerStage | null>(null)
  const [failed, setFailed] = useState(false)

  const onPress = useEffectEvent(options.onPress)
  const onRelease = useEffectEvent(options.onRelease)
  const first = useEffectEvent(() => ({ wordmark, select, start }))

  useEffect(() => {
    let mounted = true
    let created: RetroControllerStage | undefined
    import('./stage')
      .then(({ createStage }) => {
        if (!mounted || !host.current) return
        created = createStage({
          host: host.current,
          paint: readPaint(host.current),
          onPress: (button) => onPress(button),
          onRelease: (button) => onRelease(button),
          ...first(),
        })
        setStage(created)
      })
      .catch(() => mounted && setFailed(true))
    return () => {
      mounted = false
      created?.dispose()
      setStage(null)
    }
  }, [host])

  // the first values are set at once; later ones move
  const settled = useRef<RetroControllerStage | null>(null)
  const moves = useEffectEvent(() => alive && settled.current === stage)

  useEffect(() => stage?.setAnimated(alive), [stage, alive])
  useEffect(() => stage?.setView(view, moves()), [stage, view])
  useEffect(() => stage?.setPressed(pressed), [stage, pressed])
  useEffect(() => stage?.setWords({ wordmark, select, start }), [stage, wordmark, select, start])
  // the colours are tokens: they change with the variants, and with the page's theme
  useEffect(() => {
    if (!stage || !host.current) return
    const node = host.current
    stage.setPaint(readPaint(node), moves())
    return watchTheme(() => stage.setPaint(readPaint(node), moves()))
  }, [stage, host, body, buttons])
  useEffect(() => {
    settled.current = stage
  }, [stage])

  return { stage, failed }
}
