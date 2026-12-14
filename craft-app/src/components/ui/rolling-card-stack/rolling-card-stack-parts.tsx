import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react'
import { animate, motion, useMotionValue, type PanInfo } from 'motion/react'

import { cn } from '@/lib/utils'

import {
  DEFAULT_ACTION_LABEL,
  DRAG_DISTANCE,
  DRAG_ELASTIC,
  DRAG_TILT,
  DRAG_VELOCITY,
  HOVER_LIFT,
  HOVER_SPRING,
  REDUCED,
  SPRING,
} from './rolling-card-stack.constants'
import type {
  RollingCardItem,
  RollingCardStackLayout,
  RollingCardTier,
} from './rolling-card-stack.types'
import { accentColor, toOrdinal } from './rolling-card-stack.utils'

/** Fades the photo out towards its bottom-right corner. */
const IMAGE_MASK =
  'radial-gradient(83% 69% at 19.8% 32.7%, rgb(0, 0, 0) 77.65%, rgba(0, 0, 0, 0) 100%)'

type StackCardProps = {
  card: RollingCardItem
  /** Place in `cards`. */
  index: number
  count: number
  /** 0 is the top card. */
  depth: number
  tier: RollingCardTier
  /** Past the last tier: kept behind, invisible and out of the tab order. */
  hidden: boolean
  layout: RollingCardStackLayout
  reduced: boolean
  onSelect: () => void
  onNext: () => void
  onPrev: () => void
}

/**
 * One card. The top one can be dragged sideways and tilts as it goes; the ones behind lift on
 * hover and come to the front on click.
 */
export function StackCard({
  card,
  index,
  count,
  depth,
  tier,
  hidden,
  layout,
  reduced,
  onSelect,
  onNext,
  onPrev,
}: StackCardProps) {
  const rotate = useMotionValue(0)
  const isTop = depth === 0
  const isMobile = layout === 'mobile'
  const transition = reduced ? REDUCED : SPRING
  const Icon = card.icon

  const handleDrag = (_: unknown, info: PanInfo) => {
    if (!reduced) rotate.set(info.offset.x * DRAG_TILT)
  }

  const handleDragEnd = (_: unknown, info: PanInfo) => {
    animate(rotate, 0, transition)
    if (info.offset.x < -DRAG_DISTANCE || info.velocity.x < -DRAG_VELOCITY) onNext()
    else if (info.offset.x > DRAG_DISTANCE || info.velocity.x > DRAG_VELOCITY) onPrev()
  }

  return (
    <motion.div
      data-slot="rolling-card-stack-card"
      data-depth={depth}
      role={isTop ? 'group' : undefined}
      aria-roledescription={isTop ? 'slide' : undefined}
      aria-label={isTop ? `${index + 1} of ${count}: ${card.title}` : undefined}
      aria-hidden={hidden || undefined}
      inert={hidden}
      drag={isTop ? 'x' : false}
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={DRAG_ELASTIC}
      onDrag={handleDrag}
      onDragEnd={handleDragEnd}
      initial={false}
      animate={{ y: -tier.offset, width: tier.width, opacity: hidden ? 0 : 1 }}
      whileHover={
        isTop || hidden
          ? undefined
          : { y: -tier.offset - HOVER_LIFT, transition: reduced ? REDUCED : HOVER_SPRING }
      }
      whileTap={hidden ? undefined : { scale: isTop ? 0.99 : 0.98 }}
      transition={transition}
      style={{ rotate, zIndex: count - depth }}
      className={cn(
        'group absolute inset-x-0 bottom-0 mx-auto origin-bottom overflow-hidden rounded-2xl border bg-card text-card-foreground',
        'shadow-[0_12px_40px_rgba(0,0,0,0.08),0_2px_6px_rgba(0,0,0,0.04)]',
        isTop ? 'cursor-grab touch-pan-y active:cursor-grabbing' : 'cursor-pointer',
        hidden && 'pointer-events-none',
        isMobile && 'h-[390px]',
      )}
    >
      {!isTop && !hidden && (
        <button
          type="button"
          aria-label={`Show ${card.title}`}
          className="absolute inset-0 z-10 rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
          onClick={onSelect}
        />
      )}

      <div aria-hidden={!isTop || undefined}>
        <div
          data-slot="rolling-card-stack-header"
          className={cn(
            'flex items-center justify-between border-b bg-muted/60 transition-colors duration-200',
            !isTop && 'group-hover:bg-muted',
            isMobile ? 'h-11 px-4 py-2' : 'h-14 px-6 py-3.5',
          )}
        >
          <div className="flex min-w-0 items-center gap-3">
            {Icon && (
              <Icon
                aria-hidden
                className="size-4 shrink-0 transition-transform duration-200 group-hover:scale-105"
                style={card.accent ? { color: accentColor(card.accent) } : undefined}
              />
            )}
            <span className="truncate text-sm font-semibold tracking-tight">{card.caption}</span>
          </div>
          <span className="font-mono text-xs font-medium text-muted-foreground tabular-nums">
            {toOrdinal(index)}
          </span>
        </div>

        <div
          className={cn('flex', isMobile ? 'flex-col pb-3' : 'flex-row items-start gap-2.5 pb-6')}
        >
          <div
            className={cn(
              'flex flex-col gap-2',
              isMobile ? 'w-full p-4 pb-2' : 'min-w-[250px] flex-1 p-8',
            )}
          >
            <h3
              className={cn(
                'leading-tight font-semibold tracking-tight',
                isMobile ? 'text-lg' : 'text-2xl',
              )}
            >
              {card.title}
            </h3>
            <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">
              {card.description}
            </p>
            {!isMobile && (
              <CardAction
                href={isTop ? card.href : undefined}
                label={card.actionLabel ?? DEFAULT_ACTION_LABEL}
              />
            )}
          </div>

          <div
            className={cn(
              'flex items-center justify-center',
              isMobile ? 'w-full px-4 pb-2.5' : 'min-w-[250px] flex-1 p-6 pt-0',
            )}
          >
            <div
              data-slot="rolling-card-stack-image"
              className={cn(
                'relative w-full overflow-hidden rounded-xl border border-foreground/5 bg-muted',
                isMobile ? 'h-40' : 'h-64',
              )}
              style={{ mask: IMAGE_MASK, WebkitMask: IMAGE_MASK }}
            >
              <img
                src={card.image}
                alt={card.alt ?? ''}
                draggable={false}
                loading="lazy"
                className={cn(
                  'block size-full object-cover object-center transition-transform duration-500 group-hover:scale-105',
                  !isTop && 'scale-[1.04]',
                )}
              />
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  )
}

function CardAction({ href, label }: { href?: string; label: string }) {
  const content = (
    <>
      <span>{label}</span>
      <ArrowUpRight
        aria-hidden
        className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
      />
    </>
  )
  const className =
    'mt-4 flex w-fit items-center gap-1.5 text-xs font-semibold text-foreground transition-colors'

  if (!href) return <span className={className}>{content}</span>
  return (
    <a
      href={href}
      draggable={false}
      className={cn(
        className,
        'rounded-sm underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring',
      )}
    >
      {content}
    </a>
  )
}

type PaginationProps = {
  count: number
  active: number
  layout: RollingCardStackLayout
  titles: readonly string[]
  onSelect: (index: number) => void
  onPrev: () => void
  onNext: () => void
}

/** Dots for every card, then previous and next buttons. */
export function Pagination({
  count,
  active,
  layout,
  titles,
  onSelect,
  onPrev,
  onNext,
}: PaginationProps) {
  const isMobile = layout === 'mobile'
  const arrow = cn(
    'inline-flex items-center justify-center rounded-full border bg-card text-foreground shadow-xs transition-[transform,background-color] outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring active:scale-95',
    isMobile ? 'size-6 [&_svg]:size-3.5' : 'size-8 [&_svg]:size-4',
  )

  return (
    <div
      data-slot="rolling-card-stack-pagination"
      className={cn(
        'mt-6 flex w-full items-center justify-between px-2 transition-[max-width] duration-300',
        isMobile ? 'max-w-[320px]' : 'max-w-3xl',
      )}
    >
      <div
        data-slot="rolling-card-stack-dots"
        className={cn('flex items-center', isMobile ? 'gap-1' : 'gap-1.5')}
      >
        {titles.map((title, i) => (
          <button
            key={i}
            type="button"
            aria-label={`Go to card ${i + 1}: ${title}`}
            aria-current={i === active ? 'true' : undefined}
            className={cn(
              'group/dot rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring',
              isMobile ? 'p-0.5' : 'p-1',
            )}
            onClick={() => onSelect(i)}
          >
            <span
              className={cn(
                'block rounded-full transition-all duration-300',
                isMobile ? 'h-1' : 'h-1.5',
                i === active
                  ? cn('bg-foreground', isMobile ? 'w-5' : 'w-7')
                  : cn(
                      'bg-muted-foreground/40 group-hover/dot:bg-muted-foreground',
                      isMobile ? 'w-1.5' : 'w-2',
                    ),
              )}
            />
          </button>
        ))}
      </div>

      <div className={cn('flex items-center', isMobile ? 'gap-1.5' : 'gap-2')}>
        <button
          type="button"
          aria-label="Previous card"
          disabled={count <= 1}
          className={cn(arrow, 'disabled:pointer-events-none disabled:opacity-50')}
          onClick={onPrev}
        >
          <ChevronLeft aria-hidden />
        </button>
        <button
          type="button"
          aria-label="Next card"
          disabled={count <= 1}
          className={cn(arrow, 'disabled:pointer-events-none disabled:opacity-50')}
          onClick={onNext}
        >
          <ChevronRight aria-hidden />
        </button>
      </div>
    </div>
  )
}
