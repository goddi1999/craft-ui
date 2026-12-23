import {
  animate,
  useAnimationFrame,
  useInView,
  useMotionValue,
  useReducedMotion,
} from 'motion/react'
import { useEffect, useRef, type RefObject } from 'react'

import { toEaseFunction, type EaseChoice } from '@/components/ui/ease-visualizer'

import { WAVE_SPEED } from './liquid-fill.constants'
import type { WaveGeometry } from './liquid-fill.types'
import { nextStir, speedShare, toWaveTransform } from './liquid-fill.utils'

/** After a pause, such as a hidden tab, the waves go on instead of leaping. */
const LONGEST_FRAME = 0.05

type UseLiquidOptions = {
  root: RefObject<HTMLElement | null>
  geometry: WaveGeometry
  level: number
  seconds: number
  ease: EaseChoice
}

/**
 * Fills up once it can be seen, and moves on from wherever it is when the level changes. Every
 * frame is written straight to the elements, so the waves never render React.
 */
export function useLiquid({ root, geometry, level, seconds, ease }: UseLiquidOptions) {
  const reduced = useReducedMotion() === true
  const inView = useInView(root)
  const seen = useInView(root, { once: true })

  const shown = useMotionValue(0)
  const front = useRef<SVGPathElement>(null)
  const frontClip = useRef<SVGPathElement>(null)
  const back = useRef<SVGPathElement>(null)
  const dryText = useRef<SVGTextElement>(null)
  const wetText = useRef<SVGTextElement>(null)
  const waves = useRef({ front: 0, back: 25, stir: 0, level: 0 })

  const { family, type } = ease
  useEffect(() => {
    if (!seen) return
    if (reduced) {
      shown.jump(level)
      return
    }
    const controls = animate(shown, level, {
      duration: seconds,
      ease: toEaseFunction({ family, type }),
    })
    return () => controls.stop()
  }, [seen, reduced, level, seconds, family, type, shown])

  useAnimationFrame((_, delta) => {
    if (!inView) return
    const time = Math.min(LONGEST_FRAME, delta / 1000)
    const wave = waves.current
    // an ease that overshoots may lift the liquid, but never the number, past the end
    const now = shown.get()
    if (!reduced && time > 0) {
      wave.stir = nextStir(wave.stir, (now - wave.level) / time, time)
      const share = speedShare(wave.stir) * time
      wave.front += WAVE_SPEED.front * share
      wave.back += WAVE_SPEED.back * share
    }
    wave.level = now

    const frontTransform = toWaveTransform(geometry, now, wave.front, wave.stir)
    front.current?.setAttribute('transform', frontTransform)
    frontClip.current?.setAttribute('transform', frontTransform)
    back.current?.setAttribute('transform', toWaveTransform(geometry, now, wave.back, wave.stir))
    const text = `${Math.round(Math.min(100, Math.max(0, now)))}%`
    for (const element of [dryText.current, wetText.current]) {
      if (element && element.textContent !== text) element.textContent = text
    }
  })

  return { front, frontClip, back, dryText, wetText }
}
