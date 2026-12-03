import { motion } from 'motion/react'
import type { KeyboardEvent, Ref } from 'react'

import { cn } from '@/lib/utils'

import {
  CLOSE_DURATION,
  EASE_OUT,
  OPEN_SPRING,
  RING_DELAY,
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
  onPick: () => void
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
        onClick={onPick}
        onKeyDown={onKeyDown}
        onPointerEnter={() => onActive(petal.value)}
        onPointerLeave={() => onActive(null)}
        onFocus={() => onActive(petal.value)}
        onBlur={() => onActive(null)}
        className={cn(
          'block size-full rounded-full outline-none',
          // grows on hover and focus: a near-instant hover, so short and ease-out
          'transition-[transform,box-shadow] duration-150 ease-[cubic-bezier(.23,1,.32,1)]',
          'shadow-[0_1px_0_0_rgb(255_255_255/.35)_inset,0_3px_8px_-2px_rgb(0_0_0/.35)]',
          'hover:scale-[1.32] hover:shadow-[0_0_0_2px_rgb(255_255_255/.85),0_8px_18px_-4px_rgb(0_0_0/.45)]',
          'focus-visible:scale-[1.32] focus-visible:shadow-[0_0_0_2px_rgb(255_255_255/.95),0_8px_18px_-4px_rgb(0_0_0/.45)]',
          'active:scale-[1.22]',
          selected && 'shadow-[0_0_0_2px_rgb(255_255_255/.7),0_3px_8px_-2px_rgb(0_0_0/.35)]',
        )}
        style={{ backgroundColor: petal.value }}
      />
    </motion.div>
  )
}
