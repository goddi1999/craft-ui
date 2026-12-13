import { useAnimate, useReducedMotion } from 'motion/react'
import { useEffect, useImperativeHandle, useRef, useState } from 'react'

import { cn } from '@/lib/utils'

import {
  EASE_IN_OUT,
  EASE_OUT,
  ICON_END,
  ICON_START,
  SCREEN,
  SPOTS,
  STREAKS,
} from './bookmark-collect.constants'
import type { BookmarkCollectProps, BookmarkCollectState } from './bookmark-collect.types'
import { cardTransform, iconAt, intoPoint, smooth, wait } from './bookmark-collect.utils'
import { Cards, Icon, Splash, TriggerButton } from './bookmark-collect-parts'

const COUNT = SPOTS.length
/** When the icon starts rising and how long it takes, in s from the start of the pull. */
const RISE_AT = 0.8
const RISE = 1.7
const STREAK_AT = 0.25

/**
 * A splash screen: the bookmark swells to black, photo cards stack up in a receding zigzag,
 * a small bookmark pops in and pulls every card into itself while it rises to the centre.
 */
export function BookmarkCollect({
  buttonLabel = 'Play splash',
  showButton = true,
  onStateChange,
  ref,
  className,
  ...props
}: BookmarkCollectProps) {
  const [scope, animate] = useAnimate<HTMLDivElement>()
  const reduced = useReducedMotion() === true
  const [state, setState] = useState<BookmarkCollectState>('idle')
  const run = useRef(0)

  useEffect(() => () => void run.current++, [])

  const change = (next: BookmarkCollectState) => {
    setState(next)
    onStateChange?.(next)
  }

  const all = (part: string) =>
    Array.from(scope.current.querySelectorAll<HTMLElement>(`[data-part=${part}]`))

  // back to the white splash, so the button can replay it
  const reset = () => {
    all('splash').forEach((el) => (el.style.opacity = '1'))
    all('splash-mark').forEach((el) => (el.style.transform = 'scale(1)'))
    all('card').forEach((el) => (el.style.opacity = '0'))
    all('streak').forEach((el) => (el.style.opacity = '0'))
    all('icon').forEach((el) => {
      el.style.opacity = '0'
      el.style.transform = iconAt(ICON_START, 0.5)
    })
  }

  /** `count` cards are in: the newest lands, the rest step back. */
  const stack = (count: number) => {
    const cards = all('card')
    for (let i = 0; i < count; i++) {
      const target = cardTransform(i, count - 1 - i)
      const newest = i === count - 1
      animate(
        cards[i],
        newest
          ? {
              transform: [target.replace(/scale\(([\d.]+)\)/, 'scale(0.4)'), target],
              opacity: [0, 1],
            }
          : { transform: target },
        { duration: newest ? 0.18 : 0.3, ease: EASE_OUT },
      )
    }
  }

  const playReduced = async () => {
    const fade = { duration: 0.25, ease: EASE_OUT }
    all('card').forEach((el, i) => (el.style.transform = cardTransform(i, COUNT - 1 - i)))
    await animate('[data-part=splash]', { opacity: 0 }, fade)
    await Promise.all([
      animate('[data-part=card]', { opacity: 1 }, fade),
      animate('[data-part=icon]', { opacity: 1, transform: iconAt(ICON_START) }, { duration: 0 }),
    ])
    await wait(1400)
    await animate('[data-part=card], [data-part=icon]', { opacity: 0 }, fade)
    all('icon').forEach((el) => (el.style.transform = iconAt(ICON_END)))
    await animate('[data-part=icon]', { opacity: 1 }, fade)
  }

  const playFull = async (alive: () => boolean) => {
    // the splash bookmark swells until the screen is black
    animate(
      '[data-part=splash-mark]',
      { transform: 'scale(9)' },
      { duration: 0.3, ease: EASE_IN_OUT },
    )
    await wait(200)
    stack(1)
    await wait(100)
    all('splash').forEach((el) => (el.style.opacity = '0'))
    await wait(1050)
    if (!alive()) return

    // the rest cascade in, each a step lower, the older ones receding
    for (let count = 2; count <= COUNT; count++) {
      stack(count)
      await wait(110)
      if (!alive()) return
    }
    await wait(600)
    await animate(
      '[data-part=icon]',
      { transform: iconAt(ICON_START), opacity: 1 },
      { duration: 0.13, ease: EASE_OUT },
    )
    await wait(950)
    if (!alive()) return

    // the pull: nearest cards first, the bookmark rising, streaks warping in behind
    const cards = all('card')
    cards.forEach((el, i) =>
      animate(
        el,
        { transform: intoPoint(...ICON_START), opacity: 0 },
        { duration: 0.26, ease: EASE_IN_OUT, delay: (COUNT - 1 - i) * 0.07 },
      ),
    )
    animate(
      '[data-part=icon]',
      { transform: iconAt(ICON_END) },
      { duration: RISE, ease: EASE_IN_OUT, delay: RISE_AT },
    )
    const streaks = all('streak')
    await Promise.all(
      STREAKS.map(([x, y], i) => {
        const start = STREAK_AT + i * 0.065
        const progress = smooth(Math.min(1, Math.max(0, (start - RISE_AT) / RISE)))
        const iconY = ICON_START[1] + (ICON_END[1] - ICON_START[1]) * progress
        const from = `translate(${x - ICON_START[0]}px, ${y - iconY}px) scale(1, 1.9)`
        return animate(
          streaks[i],
          { transform: [from, 'translate(0px, 0px) scale(0.08, 0.12)'], opacity: [0, 1, 1, 0] },
          { duration: 0.7, ease: EASE_IN_OUT, delay: start },
        )
      }),
    )
  }

  const play = async () => {
    const id = ++run.current
    const alive = () => run.current === id
    reset()
    change('playing')
    if (reduced) await playReduced()
    else await playFull(alive)
    if (alive()) change('done')
  }

  useImperativeHandle(ref, () => ({ play }))

  return (
    <div
      {...props}
      data-slot="bookmark-collect"
      data-state={state}
      className={cn('flex w-full flex-col items-center gap-4', className)}
    >
      <div className="grid w-full max-w-sm place-items-center rounded-3xl bg-[#F9F9F9] py-8 shadow-[inset_0_0_0_1px_#E5E5E5] dark:bg-[#1C1C1E] dark:shadow-[inset_0_0_0_1px_#38383A]">
        <div
          ref={scope}
          className="relative overflow-hidden rounded-[40px] bg-black shadow-[0_0_0_5px_#1C1C1E,0_0_0_6px_#3A3A3C,0_24px_48px_-12px_rgb(0_0_0/0.35)]"
          style={{ width: SCREEN.width, height: SCREEN.height }}
        >
          <Cards />
          <Icon />
          <Splash />
        </div>
      </div>
      {showButton ? (
        <TriggerButton onClick={play} disabled={state === 'playing'}>
          {state === 'playing' ? 'Playing…' : buttonLabel}
        </TriggerButton>
      ) : null}
    </div>
  )
}
