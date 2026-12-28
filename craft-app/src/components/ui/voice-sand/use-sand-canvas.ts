import { useEffect, useRef, type RefObject } from 'react'

import { createPile } from './pile'
import type { TextHead, VoiceLevel, VoiceSandColor, VoiceSandGrain } from './voice-sand.types'

/** How fast the pile follows the voice: up quicker than down. Per second. */
const RISE = 14
const FALL = 5
const COLLAPSE = 6

type SandCanvasOptions = {
  listening: boolean
  level: VoiceLevel
  grain: VoiceSandGrain
  color: VoiceSandColor
  head: RefObject<TextHead | null>
  still: boolean
}

/** Runs the drawing: only while there is something to see, and the panel is on screen. */
export function useSandCanvas(options: SandCanvasOptions) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const latest = useRef(options)
  const wake = useRef<() => void>(() => {})

  useEffect(() => {
    latest.current = options
    wake.current()
  })

  useEffect(() => {
    const element = canvas.current
    const context = element?.getContext('2d')
    if (!element || !context) return
    const draw = createPile(context)
    let frame = 0
    let last = 0
    let level = 0
    let presence = 0
    let seen = true

    const tick = (now: number) => {
      frame = 0
      const { listening, level: source, grain, color, head, still } = latest.current
      const passed = Math.min(0.05, (now - last) / 1000)
      last = now
      const target = listening
        ? Math.min(1, Math.max(0, typeof source === 'function' ? source() : source))
        : 0
      const speed = target > level ? RISE : FALL
      level = still ? 0.5 : level + (target - level) * (1 - Math.exp(-speed * passed))
      const goal = listening ? 1 : 0
      presence = still ? goal : presence + (goal - presence) * (1 - Math.exp(-COLLAPSE * passed))

      const { clientWidth: width, clientHeight: height } = element
      const scale = Math.min(window.devicePixelRatio, 2)
      if (
        element.width !== Math.round(width * scale) ||
        element.height !== Math.round(height * scale)
      ) {
        element.width = Math.round(width * scale)
        element.height = Math.round(height * scale)
      }
      context.setTransform(scale, 0, 0, scale, 0, 0)
      const flying = draw({
        width,
        height,
        now,
        level,
        presence,
        grain,
        color,
        head: head.current,
        still,
      })
      if (!still && seen && (listening || flying || presence > 0.01)) run()
    }

    const run = () => {
      if (!frame) frame = requestAnimationFrame(tick)
    }
    wake.current = run

    const sizes = new ResizeObserver(run)
    sizes.observe(element)
    const views = new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting
      if (seen) run()
    })
    views.observe(element)
    return () => {
      cancelAnimationFrame(frame)
      sizes.disconnect()
      views.disconnect()
      wake.current = () => {}
    }
  }, [])

  return canvas
}
