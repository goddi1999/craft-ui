import { motion } from 'motion/react'

import { cn } from '@/lib/utils'

import { FAN_SPRING, INSTANT, LIFT } from './photo-fan.constants'
import type { PhotoFanItem } from './photo-fan.types'
import { isMouse } from './photo-fan.utils'

type FanPhotoProps = {
  item: PhotoFanItem
  width: number
  height: number
  transform: string
  /** Stacking order; depth alone does not decide which photo gets the pointer. */
  order: number
  lifted: boolean
  reduced: boolean
  onEnter: () => void
  onLeave: () => void
  onClick: () => void
}

/**
 * The button takes the fan pose and the pointer; only the picture inside it lifts. The hit
 * area stays put, so a pointer near the bottom edge does not make the photo flicker.
 */
export function FanPhoto({
  item,
  width,
  height,
  transform,
  order,
  lifted,
  reduced,
  onEnter,
  onLeave,
  onClick,
}: FanPhotoProps) {
  const transition = reduced ? INSTANT : FAN_SPRING
  return (
    <motion.button
      type="button"
      data-slot="photo-fan-photo"
      data-lifted={lifted || undefined}
      aria-label={item.label}
      style={{ zIndex: order }}
      initial={false}
      animate={{ transform }}
      transition={transition}
      onPointerEnter={(event) => isMouse(event) && onEnter()}
      onPointerLeave={(event) => isMouse(event) && onLeave()}
      onFocus={onEnter}
      onBlur={onLeave}
      onClick={(event) => {
        // Safari does not focus a tapped button, and focus is what lifts it on touch
        event.currentTarget.focus()
        onClick()
      }}
      className="group pointer-events-auto absolute inset-0 outline-none"
    >
      <motion.span
        className="absolute inset-0"
        initial={false}
        animate={{ transform: `translateY(${lifted ? -LIFT * width : 0}px)` }}
        transition={transition}
      >
        <motion.span
          data-slot="photo-fan-label"
          className="absolute bottom-full left-1/2 mb-2 rounded-full bg-foreground px-2.5 py-1 text-[0.6875rem] font-medium whitespace-nowrap text-background"
          initial={false}
          animate={{
            opacity: lifted ? 1 : 0,
            transform: `translate(-50%, ${lifted ? 0 : height * 0.12}px)`,
          }}
          transition={transition}
        >
          {item.label}
        </motion.span>
        <img
          src={item.src}
          alt={item.alt}
          draggable={false}
          className={cn(
            'absolute inset-0 size-full rounded-xl bg-muted object-cover',
            'group-focus-visible:ring-2 group-focus-visible:ring-ring',
          )}
        />
      </motion.span>
    </motion.button>
  )
}
