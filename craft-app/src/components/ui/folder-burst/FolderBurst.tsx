import { useAnimate, useReducedMotion } from 'motion/react'
import { useEffect, useImperativeHandle, useRef, useState } from 'react'

import { cn } from '@/lib/utils'

import {
  DEFAULT_ITEMS,
  EASE_IN_OUT,
  EASE_OUT,
  FOLDER_CSS,
  ITEM_SPOTS,
  SHOT,
  SPREAD,
} from './folder-burst.constants'
import type { FolderBurstProps, FolderBurstState } from './folder-burst.types'
import { wait } from './folder-burst.utils'
import { Beam, FolderBack, FolderFront, Item, TriggerButton } from './folder-burst-parts'

const MOUTH = 'translate(0px, 0px) rotate(0deg) scale(0.3)'
const ray = (angle: number, width = 1) => `rotate(${angle}deg) scaleX(${width})`

/**
 * A folder that squashes, pops open and shoots a fan of light with its contents riding up,
 * then pulls everything back in. One press of the grey button plays it all.
 */
export function FolderBurst({
  label = 'Untitled folder',
  items = DEFAULT_ITEMS,
  hold = 700,
  buttonLabel = 'Open folder',
  showButton = true,
  onStateChange,
  ref,
  className,
  ...props
}: FolderBurstProps) {
  const [scope, animate] = useAnimate<HTMLDivElement>()
  const reduced = useReducedMotion() === true
  const [state, setState] = useState<FolderBurstState>('idle')
  const run = useRef(0)
  const shown = items.slice(0, ITEM_SPOTS.length)

  useEffect(() => () => void run.current++, [])

  const change = (next: FolderBurstState) => {
    setState(next)
    onStateChange?.(next)
  }

  const rays = () => Array.from(scope.current.querySelectorAll<HTMLElement>('[data-part=ray]'))
  const itemEls = () => Array.from(scope.current.querySelectorAll<HTMLElement>('[data-part=item]'))

  const playReduced = async () => {
    rays().forEach((el) => (el.style.transform = ray(Number(el.dataset.ray) * SPREAD)))
    itemEls().forEach((el, i) => {
      const s = ITEM_SPOTS[i]
      el.style.transform = `translate(${s.x}px, ${s.y}px) rotate(${s.r}deg)`
    })
    scope.current.querySelector<HTMLElement>('[data-part=beam]')!.style.transform = 'scaleY(1)'
    const fade = { duration: 0.2, ease: EASE_OUT }
    await Promise.all([
      animate('[data-part=beam]', { opacity: 1 }, fade),
      animate('[data-part=item]', { opacity: 1 }, fade),
    ])
    await wait(hold)
    await Promise.all([
      animate('[data-part=beam]', { opacity: 0 }, fade),
      animate('[data-part=item]', { opacity: 0 }, fade),
    ])
  }

  const playFull = async (alive: () => boolean) => {
    // press: squash down, as if pushed
    await animate(
      '[data-part=folder]',
      { transform: 'scale(1.06, 0.88)' },
      { duration: 0.2, ease: EASE_OUT },
    )
    await wait(120)
    if (!alive()) return

    // release: spring back, tip the front open, shoot the beam
    animate(
      '[data-part=folder]',
      { transform: 'scale(1, 1)' },
      { type: 'spring', duration: 0.35, bounce: 0.35 },
    )
    animate(
      '[data-part=front]',
      { transform: 'rotateX(-45deg)' },
      { duration: 0.2, ease: EASE_OUT },
    )
    animate(
      '[data-part=beam]',
      { transform: ['scaleY(0)', 'scaleY(1)'], opacity: [0, 1] },
      { duration: 0.15, ease: EASE_OUT },
    )
    rays().forEach((el) => {
      const side = Number(el.dataset.ray)
      animate(
        el,
        { transform: [ray(side * SHOT, 0.6), ray(side * SPREAD)] },
        { duration: 0.45, ease: EASE_OUT },
      )
    })
    await Promise.all(
      itemEls().map((el, i) => {
        const s = ITEM_SPOTS[i]
        return animate(
          el,
          {
            transform: [MOUTH, `translate(${s.x}px, ${s.y}px) rotate(${s.r}deg) scale(1)`],
            opacity: [0, 1],
          },
          { duration: 0.6, ease: EASE_OUT, delay: i * 0.03 },
        )
      }),
    )
    await wait(hold)
    if (!alive()) return

    // fall back in while the beam narrows behind them, then close
    const fall = Promise.all(
      itemEls().map((el, i, all) =>
        animate(
          el,
          { transform: MOUTH, opacity: 0 },
          { duration: 0.35, ease: EASE_IN_OUT, delay: (all.length - 1 - i) * 0.025 },
        ),
      ),
    )
    await wait(150)
    await Promise.all(
      rays().map((el) =>
        animate(
          el,
          { transform: ray(Number(el.dataset.ray) * 3, 0.35) },
          { duration: 0.3, ease: EASE_IN_OUT },
        ),
      ),
    )
    await fall
    await animate(
      '[data-part=beam]',
      { transform: 'scaleY(0)', opacity: 0 },
      { duration: 0.15, ease: EASE_IN_OUT },
    )
    animate('[data-part=front]', { transform: 'rotateX(0deg)' }, { duration: 0.2, ease: EASE_OUT })
    await animate(
      '[data-part=folder]',
      { transform: ['scale(1.04, 0.95)', 'scale(1, 1)'] },
      { type: 'spring', duration: 0.35, bounce: 0.3 },
    )
  }

  const play = async () => {
    const id = ++run.current
    const alive = () => run.current === id
    change('playing')
    if (reduced) await playReduced()
    else await playFull(alive)
    if (alive()) change('done')
  }

  useImperativeHandle(ref, () => ({ play }))

  return (
    <div
      {...props}
      data-slot="folder-burst"
      data-state={state}
      className={cn('flex w-full flex-col items-center gap-4', className)}
    >
      <style>{FOLDER_CSS}</style>
      <div
        ref={scope}
        className="relative h-[28rem] w-full max-w-sm overflow-hidden rounded-3xl bg-black shadow-[inset_0_0_0_1px_rgb(255_255_255/0.06)]"
      >
        <FolderBack />
        <Beam />
        {shown.map((item, i) => (
          <Item key={i} index={i}>
            {item}
          </Item>
        ))}
        <FolderFront label={label} />
      </div>
      {showButton ? (
        <TriggerButton onClick={play} disabled={state === 'playing'}>
          {state === 'playing' ? 'Opening…' : buttonLabel}
        </TriggerButton>
      ) : null}
    </div>
  )
}
