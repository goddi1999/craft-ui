import { animate, useReducedMotion } from 'motion/react'
import { useEffect, useEffectEvent, useRef } from 'react'

/** The page stays under water for a moment, then swings back and forth once before it is sharp. */
const SETTLE = { type: 'spring', duration: 1.2, bounce: 0.25, delay: 0.55 } as const
/** How far red, green and blue are pushed at the start, in pixels. The gaps are the fringe. */
const PUSH = [190, 230, 270]
/** Pixels the water flows past the page each second. */
const FLOW = 34
/** How much smaller and lower the browser starts. */
const SMALLER = 0.08
const LOWER = 28

/**
 * Plays the opening each time `opens` goes up: the browser rises to its size while the page inside
 * the rim is still under water, and then it clears. Without motion it is just there.
 */
export function useOpening(opens: number, id: string) {
  const bodyRef = useRef<HTMLDivElement>(null)
  const filter = useRef<SVGFilterElement>(null)
  const isStill = useReducedMotion() === true

  const open = useEffectEvent(() => {
    const element = bodyRef.current
    const maps = filter.current?.querySelectorAll('feDisplacementMap')
    const water = filter.current?.querySelector('feOffset')
    const page = element?.querySelector<HTMLElement>('[data-slot=vision-browser-pages]')
    if (isStill || !element || !page || !maps) return
    const clear = () => {
      page.style.filter = ''
      // `scale` and `translate` stay free of the camera, which moves the same box by `transform`
      element.style.scale = ''
      element.style.translate = ''
    }
    const show = (amount: number) => {
      maps.forEach((map, index) => (map.scale.baseVal = PUSH[index] * amount))
      page.style.filter = `url(#${id})`
      element.style.scale = String(1 - SMALLER * amount)
      element.style.translate = `0 ${LOWER * amount}px`
    }
    show(1)
    // it stays under water for the delay, and flows until it is clear
    const settle = animate(1, 0, { ...SETTLE, onUpdate: show, onComplete: clear })
    const seconds = SETTLE.delay + SETTLE.duration
    const flow = animate(0, FLOW * seconds, {
      duration: seconds,
      ease: 'linear',
      onUpdate: (way) => water && (water.dy.baseVal = way),
    })
    return () => {
      settle.stop()
      flow.stop()
      clear()
    }
  })
  useEffect(() => (opens > 0 ? open() : undefined), [opens])

  return { bodyRef, filter }
}
