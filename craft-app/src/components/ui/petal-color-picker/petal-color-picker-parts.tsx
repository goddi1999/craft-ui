import { animate, motion, useMotionTemplate, useMotionValue, useTransform } from 'motion/react'
import { useEffect, useLayoutEffect, useRef, type KeyboardEvent, type RefObject, type Ref } from 'react'

import { cn } from '@/lib/utils'

import {
  CLOSE_DURATION,
  EASE_OUT,
  OPEN_SPRING,
  RING_DELAY,
  RIPPLE_DURATION,
  SPRING_EASE,
  TOOLBAR_BUTTON_CLASS,
} from './petal-color-picker.constants'
import type { PetalToolbarButtonProps, PetalToolbarProps, PlacedPetal } from './petal-color-picker.types'

/** The dark pill from the reference. Put a `PetalColorPicker` and `PetalToolbarButton`s in it. */
export function PetalToolbar({ className, ...props }: PetalToolbarProps) {
  return (
    <div
      role="toolbar"
      data-slot="petal-toolbar"
      className={cn(
        'relative inline-flex items-center gap-1 rounded-[14px] bg-[#141517] p-1.5 text-[#8b8e93]',
        'shadow-[0_0_0_1px_rgb(255_255_255/.04)_inset,0_14px_30px_-10px_rgb(0_0_0/.55),0_4px_10px_-4px_rgb(0_0_0/.3)]',
        className,
      )}
      {...props}
    />
  )
}

/** An icon button styled for the toolbar. */
export function PetalToolbarButton({ label, className, type = 'button', ...props }: PetalToolbarButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      data-slot="petal-toolbar-button"
      className={cn(TOOLBAR_BUTTON_CLASS, className)}
      {...props}
    />
  )
}

type PetalProps = {
  petal: PlacedPetal
  selected: boolean
  focusable: boolean
  reduced: boolean
  buttonRef: Ref<HTMLButtonElement>
  onPick: (byPointer: boolean) => void
  onActive: (value: string | null) => void
  onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => void
}

/**
 * One petal. The wrapper travels from the disc centre to its place when the flower blooms; the
 * button inside grows on hover and focus, so the two transforms never fight.
 */
export function Petal({ petal, selected, focusable, reduced, buttonRef, onPick, onActive, onKeyDown }: PetalProps) {
  const from = reduced
    ? { transform: 'translate(0px, 0px) scale(1)', opacity: 0 }
    : { transform: `translate(${-petal.x}px, ${-petal.y}px) scale(0.45)`, opacity: 0 }

  return (
    <motion.div
      className="absolute z-0 hover:z-10 focus-within:z-10"
      style={{
        left: `calc(50% + ${petal.x - petal.size / 2}px)`,
        top: `calc(50% + ${petal.y - petal.size / 2}px)`,
        width: petal.size,
        height: petal.size,
      }}
      initial={from}
      animate={{ transform: 'translate(0px, 0px) scale(1)', opacity: 1 }}
      exit={{ ...from, transition: { duration: CLOSE_DURATION, ease: EASE_OUT } }}
      transition={{ ...OPEN_SPRING, delay: reduced ? 0 : RING_DELAY[petal.ring] }}
    >
      <button
        ref={buttonRef}
        type="button"
        role="radio"
        aria-checked={selected}
        aria-label={petal.label}
        tabIndex={focusable ? 0 : -1}
        data-ring={petal.ring}
        // a click from Enter or Space has no pointer position (detail 0)
        onClick={(event) => onPick(event.detail > 0)}
        onKeyDown={onKeyDown}
        onPointerEnter={() => onActive(petal.value)}
        onPointerLeave={() => onActive(null)}
        onFocus={() => onActive(petal.value)}
        onBlur={() => onActive(null)}
        className={cn(
          'relative block size-full rounded-full outline-none',
          // leaving is quick and plain; arriving (hover, focus) springs in with a small bounce
          'transition-[transform,box-shadow] duration-150 ease-[cubic-bezier(.23,1,.32,1)]',
          'shadow-[0_1px_0_0_rgb(255_255_255/.35)_inset,0_3px_8px_-2px_rgb(0_0_0/.35)]',
          'hover:scale-[1.32] hover:shadow-[0_0_0_2px_rgb(255_255_255/.85),0_8px_18px_-4px_rgb(0_0_0/.45)]',
          'focus-visible:scale-[1.32] focus-visible:shadow-[0_0_0_2px_rgb(255_255_255/.95),0_8px_18px_-4px_rgb(0_0_0/.45)]',
          'hover:duration-[420ms] hover:ease-(--petal-spring) focus-visible:duration-[420ms] focus-visible:ease-(--petal-spring)',
          // press dips fast, release springs back out
          'active:scale-[1.2] active:duration-100 active:ease-[cubic-bezier(.23,1,.32,1)]',
          // a soft sheen fades in on the petal you are over
          'before:pointer-events-none before:absolute before:inset-0 before:rounded-full before:opacity-0',
          'before:bg-[radial-gradient(circle_at_35%_28%,rgb(255_255_255/.55),transparent_55%)]',
          'before:transition-opacity before:duration-200 before:ease-out hover:before:opacity-100 focus-visible:before:opacity-100',
          'motion-reduce:transition-none motion-reduce:hover:scale-[1.12] motion-reduce:focus-visible:scale-[1.12]',
          selected && 'shadow-[0_0_0_2px_rgb(255_255_255/.7),0_3px_8px_-2px_rgb(0_0_0/.35)]',
        )}
        style={{ backgroundColor: petal.value, ['--petal-spring' as string]: SPRING_EASE }}
      />
    </motion.div>
  )
}

/** Where a pick happened: the petal centre in px from the disc centre, and its colour. */
export type PickPoint = { x: number; y: number; color: string }

/**
 * The pick ripple, after Apple Intelligence: a copy of the petals, brightened and a touch
 * magnified, shows in a ring that sweeps out from the picked petal across the disc, with the
 * petal's colour riding the front. No shaders, just a cloned DOM and an animated mask.
 */
export function PickRipple({ point, size, sourceRef }: { point: PickPoint; size: number; sourceRef: RefObject<HTMLElement | null> }) {
  const host = useRef<HTMLDivElement>(null)
  const radius = useMotionValue(0)
  const inner = useTransform(radius, (r) => Math.max(0, r - size * 0.22))
  const peak = useTransform(radius, (r) => Math.max(0, r - size * 0.08))
  const at = `calc(50% + ${point.x}px) calc(50% + ${point.y}px)`
  const mask = useMotionTemplate`radial-gradient(circle at ${at}, transparent ${inner}px, #000 ${peak}px, transparent ${radius}px)`

  // copy the petals as they are at the moment of the pick
  useLayoutEffect(() => {
    const source = sourceRef.current
    if (!source || !host.current) return
    const copy = source.cloneNode(true) as HTMLElement
    copy.querySelectorAll('[id]').forEach((node) => node.removeAttribute('id'))
    copy.removeAttribute('role')
    host.current.replaceChildren(copy)
  }, [sourceRef])

  useEffect(() => {
    const controls = animate(radius, size * 1.15, { duration: RIPPLE_DURATION, ease: EASE_OUT })
    return () => controls.stop()
  }, [radius, size])

  const fade = { duration: RIPPLE_DURATION, times: [0, 0.55, 1], ease: EASE_OUT }

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-full">
      <motion.div className="absolute inset-0" style={{ maskImage: mask, WebkitMaskImage: mask }} initial={{ opacity: 1 }} animate={{ opacity: [1, 1, 0] }} transition={fade}>
        <motion.div
          ref={host}
          inert
          className="absolute inset-0 [&>*]:absolute [&>*]:inset-0"
          style={{ transformOrigin: at, filter: 'brightness(1.35) saturate(1.25)' }}
          initial={{ transform: 'scale(1.08)' }}
          animate={{ transform: 'scale(1)' }}
          transition={{ duration: RIPPLE_DURATION, ease: EASE_OUT }}
        />
      </motion.div>
      <motion.div
        className="absolute inset-0"
        style={{ background: point.color, maskImage: mask, WebkitMaskImage: mask, mixBlendMode: 'plus-lighter', filter: 'blur(4px)' }}
        initial={{ opacity: 0.5 }}
        animate={{ opacity: [0.5, 0.4, 0] }}
        transition={fade}
      />
    </div>
  )
}
