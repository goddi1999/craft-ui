import { useReducedMotion } from 'motion/react'
import { Children, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react'

import { cn } from '@/lib/utils'

import { SCREEN } from './bookmark-collect.constants'
import { DEFAULT_CARDS } from './bookmark-collect.default-cards'
import { startTimeline } from './bookmark-collect.timeline'
import type { BookmarkCollectProps, BookmarkCollectState } from './bookmark-collect.types'
import { Mark, Splash, StackCards, StreakCards, TriggerButton } from './bookmark-collect-parts'

/**
 * A splash screen: the bookmark swells to black, cards stack up in a receding zigzag, then a small
 * bookmark pulls them, and a rush of others, into itself while it rises to the centre.
 */
export function BookmarkCollect({
  children,
  buttonLabel = 'Play splash',
  showButton = true,
  onStateChange,
  ref,
  className,
  ...props
}: BookmarkCollectProps) {
  const stage = useRef<HTMLDivElement>(null)
  const running = useRef<Animation[]>([])
  const reduced = useReducedMotion() === true
  const [state, setState] = useState<BookmarkCollectState>('idle')

  const stop = () => running.current.forEach((animation) => animation.cancel())
  useEffect(() => stop, [])

  const change = (next: BookmarkCollectState) => {
    setState(next)
    onStateChange?.(next)
  }

  const play = async () => {
    if (!stage.current) return
    stop()
    const animations = startTimeline(stage.current, reduced)
    running.current = animations
    change('playing')
    // cancelled runs reject; only the one still on screen may report that it is done
    const results = await Promise.allSettled(animations.map(({ finished }) => finished))
    if (results.every(({ status }) => status === 'fulfilled')) change('done')
  }

  useImperativeHandle(ref, () => ({ play }))

  // every card is on screen many times: pressing play must not render them all again
  const scene = useMemo(() => {
    const given = Children.toArray(children)
    const cards = given.length > 0 ? given : DEFAULT_CARDS
    return (
      <>
        <StackCards cards={cards} />
        <StreakCards cards={cards} />
      </>
    )
  }, [children])

  return (
    <div
      {...props}
      data-slot="bookmark-collect"
      data-state={state}
      className={cn('flex w-full flex-col items-center gap-4', className)}
    >
      <div className="grid w-full max-w-sm place-items-center rounded-3xl bg-[#F9F9F9] py-8 shadow-[inset_0_0_0_1px_var(--color-neutral-200)] dark:bg-[#1C1C1E] dark:shadow-[inset_0_0_0_1px_#38383A]">
        <div
          ref={stage}
          aria-hidden
          inert
          data-slot="bookmark-collect-screen"
          className="relative isolate overflow-hidden rounded-[40px] bg-black shadow-[0_0_0_5px_#1C1C1E,0_0_0_6px_#3A3A3C,0_24px_48px_-12px_rgb(0_0_0/0.35)]"
          style={{ width: SCREEN.width, height: SCREEN.height }}
        >
          <Splash />
          {scene}
          <Mark />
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
