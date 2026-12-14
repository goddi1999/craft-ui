import { AnimatePresence, motion } from 'motion/react'

import { cn } from '@/lib/utils'

import {
  CAPTION_TRANSITION,
  CARD_OFFSET,
  CARD_TRANSITION,
  CHIP_TRANSITION,
  HIDDEN_SCALE,
  INSTANT,
  ITEM_HEIGHT,
  SIDE_OPACITY,
  SIDE_SCALE,
  SIDE_TILT,
} from './chip-carousel.constants'
import type { ChipCarouselCardStatus, ChipCarouselItem } from './chip-carousel.types'
import { cardStatus, chipOpacity } from './chip-carousel.utils'

type ChipProps = {
  item: ChipCarouselItem
  /** Steps from the active chip, the short way round. */
  offset: number
  /** Crossed the seam of the loop, so it moves with no animation. */
  jumped: boolean
  reduced: boolean
  onSelect: () => void
}

/** One pill in the vertical track. The active one sits in the middle, filled white. */
export function CarouselChip({ item, offset, jumped, reduced, onSelect }: ChipProps) {
  const isActive = offset === 0
  const opacity = chipOpacity(offset)
  const Icon = item.icon

  return (
    <motion.div
      initial={false}
      animate={{ y: offset * ITEM_HEIGHT, opacity }}
      transition={reduced || jumped ? INSTANT : CHIP_TRANSITION}
      style={{ height: ITEM_HEIGHT }}
      className="absolute flex w-fit items-center justify-start"
    >
      <button
        type="button"
        data-slot="chip-carousel-chip"
        data-active={isActive || undefined}
        aria-current={isActive ? 'true' : undefined}
        // a fully faded chip is out of view, so keep it out of the tab order
        tabIndex={opacity === 0 ? -1 : undefined}
        onClick={onSelect}
        className={cn(
          'relative flex cursor-pointer items-center gap-4 rounded-full border px-6 py-3.5 text-left outline-none',
          'transition-[color,background-color,border-color,scale] duration-150 ease-out active:scale-[0.96]',
          'focus-visible:ring-2 focus-visible:ring-white/50 md:px-10 md:py-5 @min-[720px]:px-8 @min-[720px]:py-4',
          isActive
            ? 'z-10 border-white bg-white text-(--chip-accent)'
            : 'border-white/20 bg-transparent text-white/60 hover:border-white/40 hover:text-white',
        )}
      >
        <Icon
          aria-hidden
          className={cn('size-4.5 shrink-0', isActive ? 'text-(--chip-accent)' : 'text-white/40')}
          strokeWidth={2}
        />
        <span className="text-sm font-normal tracking-tight whitespace-nowrap uppercase md:text-[15px]">
          {item.label}
        </span>
      </button>
    </motion.div>
  )
}

const CARD_POSE: Record<
  ChipCarouselCardStatus,
  { x: number; scale: number; opacity: number; rotate: number; z: number }
> = {
  active: { x: 0, scale: 1, opacity: 1, rotate: 0, z: 20 },
  prev: { x: -CARD_OFFSET, scale: SIDE_SCALE, opacity: SIDE_OPACITY, rotate: -SIDE_TILT, z: 10 },
  next: { x: CARD_OFFSET, scale: SIDE_SCALE, opacity: SIDE_OPACITY, rotate: SIDE_TILT, z: 10 },
  hidden: { x: 0, scale: HIDDEN_SCALE, opacity: 0, rotate: 0, z: 0 },
}

type CardProps = {
  item: ChipCarouselItem
  /** Its place in the list, shown on the caption badge. */
  position: number
  offset: number
  reduced: boolean
}

/** A photo card: centred when active, tucked to the side and dimmed next to it, else hidden. */
export function CarouselCard({ item, position, offset, reduced }: CardProps) {
  const status = cardStatus(offset)
  const isActive = status === 'active'
  const { z, ...pose } = CARD_POSE[status]
  // with reduced motion the side cards stay put behind the active one
  const target = reduced && !isActive ? { ...pose, x: 0, rotate: 0, scale: 1 } : pose

  return (
    <motion.div
      data-slot="chip-carousel-card"
      data-status={status}
      data-active={isActive || undefined}
      aria-hidden={!isActive}
      initial={false}
      animate={target}
      transition={reduced ? INSTANT : CARD_TRANSITION}
      style={{ zIndex: z, pointerEvents: isActive ? 'auto' : 'none' }}
      className="absolute inset-0 origin-center overflow-hidden rounded-[2rem] border-4 border-background bg-background md:rounded-[2.8rem] md:border-8"
    >
      <img
        src={item.image}
        alt={item.alt ?? item.label}
        width={1200}
        height={1500}
        draggable={false}
        className={cn(
          'block size-full object-cover transition-[filter] duration-150 ease-out',
          isActive ? 'blur-0 grayscale-0' : 'blur-[2px] brightness-75 grayscale',
        )}
      />
      <AnimatePresence initial={false}>
        {isActive && (
          <motion.div
            data-slot="chip-carousel-caption"
            initial={reduced ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: 8 }}
            transition={reduced ? INSTANT : CAPTION_TRANSITION}
            className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col justify-end bg-linear-to-t from-black/90 via-black/40 to-transparent p-10 pt-32"
          >
            <div className="mb-3 w-fit rounded-full border border-border/50 bg-background px-4 py-1.5 text-[11px] font-normal tracking-[0.2em] text-foreground uppercase shadow-lg">
              {position + 1} • {item.label}
            </div>
            <p className="text-xl leading-tight font-normal tracking-tight text-white drop-shadow-md md:text-2xl">
              {item.description}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
