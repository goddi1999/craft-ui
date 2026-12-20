import { gsap } from 'gsap'
import { useCallback, useEffect, useRef } from 'react'

/** Where the preview is: progress runs evenly from 0 to 1, value follows the ease. */
export type PreviewFrame = { progress: number; value: number }

type PreviewOptions = {
  ease: (progress: number) => number
  duration: number
  reduced: boolean
  /** Draws one frame. Called every tick, so it writes to the DOM directly instead of to state. */
  onFrame: (frame: PreviewFrame) => void
  /** The moment a run starts or ends, for showing and hiding the crosshair. */
  onPlayingChange: (playing: boolean) => void
}

/**
 * Plays the ease once over `duration`: time runs on a straight line and the ease turns it into
 * the value, the way a GSAP tween does. With reduced motion it jumps to the end.
 */
export function useEasePreview({
  ease,
  duration,
  reduced,
  onFrame,
  onPlayingChange,
}: PreviewOptions) {
  const tween = useRef<gsap.core.Tween | null>(null)
  // the latest callbacks, so a run that is under way draws with what is on screen now
  const latest = useRef({ ease, onFrame, onPlayingChange })
  useEffect(() => {
    latest.current = { ease, onFrame, onPlayingChange }
  })

  const play = useCallback(() => {
    tween.current?.kill()
    const draw = (progress: number) =>
      latest.current.onFrame({ progress, value: latest.current.ease(progress) })

    if (reduced) {
      draw(1)
      latest.current.onPlayingChange(false)
      return
    }
    const state = { progress: 0 }
    latest.current.onPlayingChange(true)
    draw(0)
    tween.current = gsap.to(state, {
      progress: 1,
      duration,
      ease: 'none',
      onUpdate: () => draw(state.progress),
      onComplete: () => latest.current.onPlayingChange(false),
    })
  }, [duration, reduced])

  useEffect(() => () => void tween.current?.kill(), [])

  return play
}
