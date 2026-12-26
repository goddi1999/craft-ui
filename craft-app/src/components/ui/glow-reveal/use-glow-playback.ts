import { useReducedMotion } from 'motion/react'
import { useLayoutEffect, useRef, type RefObject } from 'react'

import {
  playGlow,
  playStill,
  rowSchedule,
  waveSchedule,
  type GlowLayers,
} from './glow-reveal.motion'
import { useGlowStage } from './glow-stage-context'

const part = (root: Element, name: string) => {
  const found = root.querySelector(
    `:scope > [data-glow='${name}'], :scope > .glow-light [data-glow='${name}']`,
  )
  if (!found) throw new Error(`GlowReveal has no "${name}" layer`)
  return found
}

const parts = (root: Element, name: string) => [
  ...root.querySelectorAll(`:scope > .glow-light [data-glow='${name}']`),
]

type Playback = { row: number; item: number; playKey: number }

/** Plays the block when it mounts, with the whole stage, or alone when its own key changes. */
export function useGlowPlayback(
  rootRef: RefObject<HTMLDivElement | null>,
  { row, item, playKey }: Playback,
) {
  const { variant, speed, playKey: stageKey } = useGlowStage()
  const isStill = useReducedMotion()
  const lastOwnKey = useRef(playKey)

  useLayoutEffect(() => {
    const root = rootRef.current
    // Not a ref from the stage: this effect runs before React attaches the ref of a parent.
    const stage = root?.closest('[data-glow-stage]')
    if (!root || !stage) return undefined

    const isAlone = lastOwnKey.current !== playKey
    lastOwnKey.current = playKey

    const layers: GlowLayers = {
      content: part(root, 'content'),
      mist: part(root, 'mist'),
      outline: part(root, 'outline'),
      movers: parts(root, 'mover'),
      rings: parts(root, 'ring'),
    }

    const page = stage.getBoundingClientRect()
    const own = root.getBoundingClientRect()
    const box = {
      x: isAlone ? 0 : own.left - page.left,
      y: isAlone ? 0 : own.top - page.top,
      width: own.width,
      height: own.height,
    }

    let schedule = isAlone ? rowSchedule(0, 0) : rowSchedule(row, item)
    root.style.removeProperty('--glow-beam')
    if (variant === 'wave') {
      const wave = waveSchedule(box, page)
      schedule = wave.schedule
      root.style.setProperty('--glow-beam', `${wave.beam}px`)
    }

    const animations = isStill
      ? playStill(layers, isAlone ? 0 : row)
      : playGlow(variant, layers, box, schedule)
    for (const animation of animations) animation.playbackRate = speed

    return () => animations.forEach((animation) => animation.cancel())
  }, [rootRef, variant, speed, stageKey, playKey, row, item, isStill])
}
