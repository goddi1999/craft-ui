import { animate, useMotionValue } from 'motion/react'
import { useEffect, useLayoutEffect, useRef } from 'react'

import { DONE_HOLD_MS, EASE_OUT } from './composer-panel.constants'
import type { ComposerAttachment } from './composer-panel.types'
import { uploadDuration, uploadKeyframes } from './composer-panel.utils'

type UploadProgressOptions = {
  attachment: ComposerAttachment
  /** This tile is the one uploading right now. */
  active: boolean
  simulate: boolean
  onComplete: () => void
}

/**
 * A motion value (0–100) for one tile, updated off React's render path.
 * Simulated: the active tile runs uneven keyframes to 100, holds a beat, then
 * calls `onComplete`. Otherwise it eases toward whatever `progress` says.
 */
export function useUploadProgress({
  attachment,
  active,
  simulate,
  onComplete,
}: UploadProgressOptions) {
  const progress = useMotionValue(attachment.progress)
  const latest = useRef({ attachment, onComplete })
  useLayoutEffect(() => {
    latest.current = { attachment, onComplete }
  })

  const target = attachment.progress
  const running = simulate && active && target < 100

  useEffect(() => {
    if (!running) {
      // A replay drops progress back to 0: jump there rather than unwind the ring.
      if (simulate || target < progress.get()) {
        progress.set(target)
        return
      }
      const controls = animate(progress, target, { duration: 0.35, ease: EASE_OUT })
      return () => controls.stop()
    }

    let cancelled = false
    let hold: number | undefined
    const current = latest.current.attachment
    const { values, times } = uploadKeyframes(current, target)
    progress.set(target)
    const controls = animate(progress, values, {
      duration: uploadDuration(current) / 1000,
      times,
      ease: 'easeInOut',
      onComplete: () => {
        if (cancelled) return
        hold = window.setTimeout(() => latest.current.onComplete(), DONE_HOLD_MS)
      },
    })
    return () => {
      cancelled = true
      controls.stop()
      window.clearTimeout(hold)
    }
  }, [running, simulate, target, progress])

  return progress
}
