import { animate } from 'motion/react'
import { useEffect, useEffectEvent, useState } from 'react'
import type { RefObject } from 'react'

import { DOT_STAGGER, DROP_LIFETIME, INTRO_MOVES } from './highlights-carousel.constants'

export type ControlsIntro = 'waiting' | 'playing' | 'done'

/** Plays the entrance of the controls once, when `isStarted` turns true. */
export function useControlsIntro(
  controlsRef: RefObject<HTMLDivElement | null>,
  isStarted: boolean,
  prefersReducedMotion: boolean,
): ControlsIntro {
  const [isDone, setIsDone] = useState(false)
  const isPlaying = isStarted && !prefersReducedMotion && !isDone

  const play = useEffectEvent((controls: HTMLDivElement) => {
    const box = controls.getBoundingClientRect()

    return INTRO_MOVES.flatMap(({ part, name, from, to, at, stiffness, damping }) => {
      const elements = controls.matches(`[data-part="${part}"]`)
        ? [controls]
        : Array.from(controls.querySelectorAll<HTMLElement>(`[data-part="${part}"]`))

      return elements.map((element, order) => {
        const own = element.parentElement?.getBoundingClientRect() ?? box
        const self = element.getBoundingClientRect()
        const start =
          from === 'centre' ? box.left + box.width / 2 - (self.left + self.width / 2) : from
        const write = (value: number) => element.style.setProperty(`--${name}`, String(value))
        return {
          start,
          write,
          element,
          name,
          run: () =>
            animate(start, to === 'own' ? own.width : to, {
              type: 'spring',
              stiffness,
              damping,
              mass: 1,
              delay: at + order * DOT_STAGGER,
              onUpdate: write,
            }),
        }
      })
    })
  })

  useEffect(() => {
    const controls = controlsRef.current
    if (!controls || !isPlaying) return

    // measure every part first: the first value already moves the next one
    const moves = play(controls)
    moves.forEach(({ write, start }) => write(start))
    const springs = moves.map(({ run }) => run())
    const clear = () =>
      moves.forEach(({ element, name }) => element.style.removeProperty(`--${name}`))

    const drop = controls.querySelector<HTMLElement>('[data-part="drop"]')
    const dropTimer = setTimeout(() => drop?.setAttribute('hidden', ''), DROP_LIFETIME)

    let isCancelled = false
    Promise.all(springs.map((spring) => spring.finished)).then(() => {
      if (isCancelled) return
      clear()
      setIsDone(true)
    })
    return () => {
      isCancelled = true
      clearTimeout(dropTimer)
      springs.forEach((spring) => spring.stop())
      clear()
    }
  }, [controlsRef, isPlaying])

  if (isPlaying) return 'playing'
  return isStarted || prefersReducedMotion ? 'done' : 'waiting'
}
