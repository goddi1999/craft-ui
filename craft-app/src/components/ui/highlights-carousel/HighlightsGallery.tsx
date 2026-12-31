import { Children } from 'react'
import type { ComponentProps, CSSProperties } from 'react'

import { cn } from '@/lib/utils'

import {
  HighlightsCardContext,
  useHighlights,
  useHighlightsCardIndex,
} from './highlights-carousel.context'
import type {
  HighlightsCaptionPlacement,
  HighlightsCaptionProps,
} from './highlights-carousel.types'

/** Holds the track and the controls: the controls stay in sight while it passes by. */
export function HighlightsGallery({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="highlights-gallery"
      className={cn('relative pb-30 @max-[1068px]:pb-20 @max-[734px]:pb-14', className)}
      {...props}
    />
  )
}

/** The cards must be its direct children, one per label. */
export function HighlightsTrack({ className, children, ...props }: ComponentProps<'div'>) {
  const { viewportRef } = useHighlights()

  return (
    <div
      ref={viewportRef}
      data-slot="highlights-track"
      className={cn(
        // a relative box, so that a card's offsetLeft is its place in the track
        'relative [scrollbar-width:none] flex snap-x snap-mandatory gap-5 overflow-x-auto overflow-y-hidden overscroll-x-contain [&::-webkit-scrollbar]:hidden data-animating:snap-none',
        '[--inset:max(6.25cqw,(100cqw-1260px)/2)] px-(--inset) @max-[734px]:scroll-ps-(--inset)',
        className,
      )}
      {...props}
    >
      {Children.toArray(children).map((card, index) => (
        <HighlightsCardContext key={index} value={index}>
          {card}
        </HighlightsCardContext>
      ))}
    </div>
  )
}

export function HighlightsCard({
  className,
  children,
  style,
  onClick,
  ...props
}: ComponentProps<'div'>) {
  const { id, index: chosen, goTo } = useHighlights()
  const index = useHighlightsCardIndex()
  const isChosen = index === chosen

  return (
    <div
      role="tabpanel"
      id={`${id}-card-${index}`}
      aria-labelledby={`${id}-dot-${index}`}
      tabIndex={isChosen ? 0 : -1}
      data-slot="highlights-card"
      data-index={index}
      data-reveal=""
      style={{ '--order': index + 2, ...style } as CSSProperties}
      // a card that peeks in is a shortcut for the pointer; the keyboard has the dots
      onClick={(event) => {
        onClick?.(event)
        if (!isChosen && !event.defaultPrevented) goTo(index)
      }}
      className={cn(
        'relative h-[612px] w-[min(max(87.5cqw,280px),1260px)] shrink-0 snap-center rounded-[28px] @max-[1068px]:h-[576px] @max-[734px]:h-[480px] @max-[734px]:w-[calc(max(87.5cqw,280px)-20px)] @max-[734px]:snap-start',
        'focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-(--highlights-ring)',
        !isChosen && 'cursor-pointer',
        className,
      )}
      {...props}
    >
      <div
        inert={!isChosen}
        className="absolute inset-0 overflow-clip rounded-[inherit] bg-(--highlights-card) text-(--highlights-card-foreground)"
      >
        {children}
      </div>
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-[inherit] border border-(--highlights-card-border)"
      />
    </div>
  )
}

const CAPTION_PLACEMENT: Record<HighlightsCaptionPlacement, string> = {
  top: 'justify-center text-center',
  'top-right': 'justify-end @max-[734px]:justify-center @max-[734px]:text-center',
  left: 'items-center [--caption-width:400px] @max-[1068px]:[--caption-width:320px] @max-[734px]:items-start @max-[734px]:[--caption-width:100%] @max-[734px]:text-center',
}

export function HighlightsCaption({
  placement = 'top',
  className,
  ...props
}: HighlightsCaptionProps) {
  return (
    <div
      className={cn(
        'pointer-events-none absolute inset-0 z-1 flex items-start p-12 [--caption-width:584px] @max-[1068px]:p-11 @max-[1068px]:[--caption-width:555px] @max-[734px]:p-8 @max-[734px]:[--caption-width:100%]',
        CAPTION_PLACEMENT[placement],
      )}
    >
      <p
        data-slot="highlights-caption"
        className={cn(
          'pointer-events-auto w-(--caption-width) text-[28px]/[32px] font-semibold tracking-[-0.0075em] @max-[1068px]:text-[24px]/[28px] @max-[1068px]:tracking-[-0.005em] @max-[734px]:text-[17px]/[21px] @max-[734px]:tracking-[0.0025em]',
          'motion-reduce:!transform-none motion-reduce:!opacity-100',
          className,
        )}
        {...props}
      />
    </div>
  )
}
