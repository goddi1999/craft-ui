import { ChevronLeft, ChevronRight } from 'lucide-react'
import { motion, useTransform, type MotionValue } from 'motion/react'

import { cn } from '@/lib/utils'

import { CARD_GAP, CONTROL, DEPTH, LABEL, PAGE_GAP, RADIUS } from './history-overview.constants'
import type { HistoryPage } from './history-overview.types'

type Geometry = { width: number; height: number; scale: number }

/** Where card `index` sits for a given zoom (0 page, 1 strip) and focus (centred index). */
function placement(index: number, zoom: number, focus: number, { width, scale }: Geometry) {
  const spacing = (width + PAGE_GAP) * (1 - zoom) + (width * scale + CARD_GAP) * zoom
  // in the strip, cards further from the centre sit a little smaller and dimmer
  const away = Math.min(Math.abs(index - focus), DEPTH.steps) * zoom
  const size = (1 + (scale - 1) * zoom) * (1 - DEPTH.scale * away)
  return { x: (index - focus) * spacing, size, dim: DEPTH.fade * away }
}

/** One page: full size on screen, a scaled card in the strip, and everything between. */
export function HistoryCard({
  page,
  index,
  zoom,
  focus,
  geometry,
  overview,
  current,
  onOpen,
}: {
  page: HistoryPage
  index: number
  zoom: MotionValue<number>
  focus: MotionValue<number>
  geometry: Geometry
  overview: boolean
  current: boolean
  onOpen: () => void
}) {
  const transform = useTransform(() => {
    const { x, size } = placement(index, zoom.get(), focus.get(), geometry)
    return `translateX(${x}px) scale(${size})`
  })
  // the title bar is drawn at its real size above the card, not scaled with it
  const labelTransform = useTransform(() => {
    const { x, size } = placement(index, zoom.get(), focus.get(), geometry)
    const left = x - (geometry.width * size) / 2
    // labels rise into place as they fade in
    const rise =
      (1 - Math.min(1, Math.max(0, (zoom.get() - LABEL.from) / (1 - LABEL.from)))) * LABEL.rise
    const top = -(geometry.height * size) / 2 - 24 + rise
    return `translate(${left}px, ${top}px)`
  })
  const labelOpacity = useTransform(zoom, [LABEL.from, 1], [0, 1])
  const opacity = useTransform(() => 1 - placement(index, zoom.get(), focus.get(), geometry).dim)
  const radius = useTransform(
    () => RADIUS / placement(index, zoom.get(), focus.get(), geometry).size,
  )

  return (
    <>
      <motion.div
        aria-hidden={!overview && !current}
        inert={!overview && !current}
        className="absolute top-0 left-0 overflow-hidden bg-background shadow-[0_20px_50px_-20px_rgb(0_0_0/var(--hv-shadow))]"
        style={{
          width: geometry.width,
          height: geometry.height,
          transform,
          borderRadius: radius,
          opacity,
          willChange: 'transform',
        }}
      >
        <div
          data-slot="history-page"
          className={cn('size-full', overview && 'pointer-events-none select-none')}
        >
          {page.content}
        </div>
        {overview && (
          <button
            type="button"
            onClick={onOpen}
            aria-label={`Open ${page.title}`}
            data-slot="history-card-open"
            className="absolute inset-0 cursor-pointer outline-none focus-visible:ring-[6px] focus-visible:ring-(--hv-ring)/80 focus-visible:ring-inset"
          />
        )}
      </motion.div>
      <motion.div
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-1/2 flex max-w-48 items-center gap-1.5 text-[11px] font-medium whitespace-nowrap text-(--hv-text)"
        style={{ transform: labelTransform, opacity: labelOpacity }}
      >
        {page.icon && (
          <span className="grid size-3.5 shrink-0 place-items-center">{page.icon}</span>
        )}
        <span className="truncate">{page.title}</span>
      </motion.div>
    </>
  )
}

/**
 * A way to turn the page with a mouse. It lives only while there is a page on that side and shows
 * itself when the pointer comes near the edge or it has keyboard focus; on touch, swiping is the way.
 */
export function EdgeTurn({
  side,
  label,
  onTurn,
}: {
  side: 'left' | 'right'
  label: string
  onTurn: () => void
}) {
  const Chevron = side === 'left' ? ChevronLeft : ChevronRight
  return (
    <div
      className={cn(
        'group/edge absolute inset-y-0 z-20 flex w-[18%] max-w-28 items-center pointer-coarse:hidden',
        side === 'left' ? 'left-0 justify-start pl-3' : 'right-0 justify-end pr-3',
      )}
    >
      <button
        type="button"
        onClick={onTurn}
        aria-label={label}
        className={cn(
          CONTROL,
          'opacity-0 group-hover/edge:opacity-100 focus-visible:opacity-100',
          // slides in from its edge as it appears
          side === 'left'
            ? '-translate-x-1 group-hover/edge:translate-x-0'
            : 'translate-x-1 group-hover/edge:translate-x-0',
        )}
      >
        <Chevron className="size-5" strokeWidth={2.4} aria-hidden />
      </button>
    </div>
  )
}
