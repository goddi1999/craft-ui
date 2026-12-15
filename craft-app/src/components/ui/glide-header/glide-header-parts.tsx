import { ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react'
import { motion, useTransform, type MotionValue } from 'motion/react'
import type { Ref } from 'react'

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

import type { GlideHeaderItem } from './glide-header.types'
import {
  backTransform,
  itemTransform,
  labelTransform,
  openness,
  pillTransform,
  type Side,
} from './glide-header.utils'

const FOCUS = 'outline-none focus-visible:ring-2 focus-visible:ring-ring'
const PRESS = 'transition-[scale] duration-150 ease-out active:scale-95'

type GlideItemProps = {
  item: GlideHeaderItem
  side: Side
  position: MotionValue<number>
  /** The page in view is this item's. */
  open: boolean
  /** The other side's page is in view, so this icon is out of sight. */
  gone: boolean
  ref: Ref<HTMLButtonElement>
  onOpen: () => void
}

/** An icon at the edge that travels to the centre and picks up its label to become the title. */
export function GlideItem({ item, side, position, open, gone, ref, onOpen }: GlideItemProps) {
  const transform = useTransform(position, (latest) => itemTransform(latest, side))
  const scale = useTransform(position, (latest) => labelTransform(latest, side))
  const opacity = useTransform(position, (latest) => openness(latest, side))
  const Icon = item.icon

  return (
    <motion.div
      data-slot="glide-header-item"
      data-open={open || undefined}
      className="absolute left-0 flex items-center"
      style={{ transform }}
      inert={gone}
    >
      <button
        ref={ref}
        type="button"
        aria-label={item.label}
        aria-current={open ? 'page' : undefined}
        onClick={onOpen}
        className={`grid size-10 place-items-center rounded-full text-muted-foreground ${FOCUS} ${PRESS}`}
      >
        <Icon aria-hidden className="size-5" strokeWidth={3} />
      </button>
      <motion.span
        aria-hidden
        className="pointer-events-none origin-left pr-3 text-base font-semibold whitespace-nowrap"
        style={{ opacity, transform: scale }}
      >
        {item.label}
      </motion.span>
    </motion.div>
  )
}

type GlideBackProps = {
  side: Side
  position: MotionValue<number>
  open: boolean
  label: string
  ref: Ref<HTMLButtonElement>
  onBack: () => void
}

export function GlideBack({ side, position, open, label, ref, onBack }: GlideBackProps) {
  const transform = useTransform(position, (latest) => backTransform(latest, side))
  const opacity = useTransform(position, (latest) => openness(latest, side))
  const Icon = side === 1 ? ChevronLeft : ChevronRight

  return (
    <motion.div className="absolute left-0" style={{ transform, opacity }} inert={!open}>
      <button
        ref={ref}
        type="button"
        data-slot="glide-header-back"
        aria-label={`Back to ${label}`}
        onClick={onBack}
        className={`grid size-10 place-items-center rounded-full text-muted-foreground/70 ${FOCUS} ${PRESS}`}
      >
        <Icon aria-hidden className="size-5" strokeWidth={3} />
      </button>
    </motion.div>
  )
}

type GlidePillProps = {
  position: MotionValue<number>
  open: boolean
  options: readonly string[]
  option: string
  onOptionChange: (option: string) => void
}

export function GlidePill({ position, open, options, option, onOptionChange }: GlidePillProps) {
  const transform = useTransform(position, pillTransform)

  return (
    <motion.div className="absolute left-0" style={{ transform }} inert={!open}>
      <DropdownMenu>
        <DropdownMenuTrigger
          data-slot="glide-header-pill"
          className={`flex h-9 items-center gap-2 rounded-full border-2 border-border/60 pr-3 pl-4 text-base font-semibold whitespace-nowrap ${FOCUS} ${PRESS}`}
        >
          {option}
          <ChevronDown aria-hidden className="size-4 text-muted-foreground" strokeWidth={2.5} />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="center">
          <DropdownMenuRadioGroup value={option} onValueChange={onOptionChange}>
            {options.map((choice) => (
              <DropdownMenuRadioItem key={choice} value={choice}>
                {choice}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </motion.div>
  )
}
