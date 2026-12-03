import { AnimatePresence, motion } from 'motion/react'
import { ArrowRight, ChevronLeft, ChevronRight, MapPin, Minus, Plus, X } from 'lucide-react'
import type { Ref } from 'react'

import { cn } from '@/lib/utils'

import { EASE_OUT } from './location-globe.constants'
import type { GlobeLocation } from './location-globe.types'

const GLASS_BUTTON =
  'grid place-items-center text-white/70 outline-none transition-[color,background-color,transform] duration-150 hover:bg-white/10 hover:text-white active:scale-95 focus-visible:ring-2 focus-visible:ring-white/50'

type PinProps = {
  location: GlobeLocation
  active: boolean
  color: string
  ref: Ref<HTMLButtonElement>
  onSelect: () => void
}

/** A glowing pin. Its screen position is written every frame by the scene hook. */
export function GlobePin({ location, active, color, ref, onSelect }: PinProps) {
  return (
    <button
      ref={ref}
      type="button"
      aria-label={`${location.name}, ${location.place}`}
      aria-pressed={active}
      onClick={onSelect}
      className="absolute top-0 left-0 grid size-7 place-items-center rounded-full opacity-0 outline-none will-change-transform focus-visible:ring-2 focus-visible:ring-white/70"
    >
      <span
        aria-hidden
        className={cn(
          'grid size-[18px] place-items-center rounded-full text-black/70 transition-[box-shadow,transform] duration-200 ease-out',
          active ? 'scale-110' : 'hover:scale-110',
        )}
        style={{
          backgroundColor: color,
          boxShadow: active
            ? `0 0 0 3px rgb(0 0 0 / .55), 0 0 0 4.5px rgb(255 255 255 / .85), 0 0 18px 4px ${color}`
            : `0 0 0 1px rgb(0 0 0 / .25), 0 0 12px 2px color-mix(in srgb, ${color} 70%, transparent)`,
        }}
      >
        <MapPin className="size-[10px] stroke-[2.6]" />
      </span>
    </button>
  )
}

type CardProps = {
  location: GlobeLocation | null
  reduced: boolean
  onClose: () => void
  onVisit: () => void
}

/** Side card with photo, place, title and link. Slides in from the right, crossfades between places. */
export function LocationCard({ location, reduced, onClose, onVisit }: CardProps) {
  return (
    <AnimatePresence>
      {location ? (
        <motion.aside
          key="card"
          aria-label={location.name}
          initial={{ opacity: 0, transform: reduced ? 'none' : 'translateX(24px)' }}
          animate={{ opacity: 1, transform: 'translateX(0px)' }}
          exit={{ opacity: 0, transform: reduced ? 'none' : 'translateX(16px)', transition: { duration: 0.2, ease: EASE_OUT } }}
          transition={{ duration: 0.35, ease: EASE_OUT }}
          className="absolute z-20 flex flex-col rounded-2xl border border-white/[.06] bg-[#1e1e1f] p-4 text-white shadow-[0_24px_60px_-20px_rgb(0_0_0/.8)] @max-[39.99rem]:inset-x-3 @max-[39.99rem]:bottom-3 @min-[40rem]:inset-y-2 @min-[40rem]:right-2 @min-[40rem]:w-[var(--card-w)]"
        >
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="absolute -top-2 -right-2 z-10 grid size-7 place-items-center rounded-full bg-white text-black shadow-[0_2px_8px_rgb(0_0_0/.4)] outline-none transition-transform duration-150 ease-out hover:scale-105 active:scale-95 focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:ring-offset-2 focus-visible:ring-offset-black"
          >
            <X className="size-3.5 stroke-[2.4]" />
          </button>

          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div
              key={location.id}
              initial={{ opacity: 0, filter: reduced ? 'none' : 'blur(4px)' }}
              animate={{ opacity: 1, filter: 'blur(0px)' }}
              exit={{ opacity: 0, filter: reduced ? 'none' : 'blur(4px)' }}
              transition={{ duration: 0.25, ease: EASE_OUT }}
              className="flex flex-col @max-[39.99rem]:flex-row @max-[39.99rem]:gap-4"
            >
              <img
                src={location.image}
                alt={location.imageAlt}
                draggable={false}
                className="aspect-[4/3] w-full rounded-lg bg-white/5 object-cover @max-[39.99rem]:w-32 @max-[39.99rem]:shrink-0"
              />
              <div className="min-w-0">
                <p className="m-0 mt-4 font-mono text-[10px] tracking-[.12em] text-white/45 uppercase @max-[39.99rem]:mt-1">
                  {location.place}
                </p>
                <h3 className="m-0 mt-1.5 text-[22px] leading-tight font-normal tracking-[-.01em] text-white">
                  {location.name}
                </h3>
                <a
                  href={location.href ?? '#'}
                  target={location.href ? '_blank' : undefined}
                  rel={location.href ? 'noreferrer' : undefined}
                  onClick={(event) => {
                    if (!location.href) event.preventDefault()
                    onVisit()
                  }}
                  className="group mt-6 inline-flex items-center gap-1 rounded text-[13px] text-white/85 outline-none hover:text-white focus-visible:ring-2 focus-visible:ring-white/50 @max-[39.99rem]:mt-3"
                >
                  {location.linkLabel ?? 'Visit website'}
                  <ArrowRight className="size-3.5 transition-transform duration-150 ease-out group-hover:translate-x-0.5" />
                </a>
              </div>
            </motion.div>
          </AnimatePresence>
        </motion.aside>
      ) : null}
    </AnimatePresence>
  )
}

type StepperProps = {
  index: number
  count: number
  open: boolean
  onPrev: () => void
  onNext: () => void
}

/** The ← 2 / 8 → pill. Moves left to sit beside the card while it is open. */
export function LocationStepper({ index, count, open, onPrev, onNext }: StepperProps) {
  return (
    <div
      className={cn(
        'absolute z-10 flex h-8 items-center gap-0.5 rounded-full border border-white/10 bg-black/60 px-1 text-[11px] text-white/70 backdrop-blur-md transition-transform duration-[400ms] ease-[cubic-bezier(.23,1,.32,1)] motion-reduce:transition-none',
        '@max-[39.99rem]:top-3 @max-[39.99rem]:right-3 @min-[40rem]:right-3 @min-[40rem]:bottom-3',
        open && '@min-[40rem]:-translate-x-[calc(var(--card-w)+.5rem)]',
      )}
    >
      <button type="button" aria-label="Previous location" onClick={onPrev} className={cn(GLASS_BUTTON, 'size-6 rounded-full')}>
        <ChevronLeft className="size-3.5" />
      </button>
      <span className="min-w-[3.25rem] text-center font-mono tabular-nums" aria-live="polite">
        {index + 1} / {count}
      </span>
      <button type="button" aria-label="Next location" onClick={onNext} className={cn(GLASS_BUTTON, 'size-6 rounded-full')}>
        <ChevronRight className="size-3.5" />
      </button>
    </div>
  )
}

type ZoomProps = {
  canZoomIn: boolean
  canZoomOut: boolean
  onZoomIn: () => void
  onZoomOut: () => void
}

export function ZoomControls({ canZoomIn, canZoomOut, onZoomIn, onZoomOut }: ZoomProps) {
  return (
    <div className="absolute top-3 left-3 z-10 flex flex-col overflow-hidden rounded-lg border border-white/10 bg-black/60 backdrop-blur-md">
      <button type="button" aria-label="Zoom in" disabled={!canZoomIn} onClick={onZoomIn} className={cn(GLASS_BUTTON, 'size-7 disabled:opacity-30')}>
        <Plus className="size-3.5" />
      </button>
      <span aria-hidden className="h-px bg-white/10" />
      <button type="button" aria-label="Zoom out" disabled={!canZoomOut} onClick={onZoomOut} className={cn(GLASS_BUTTON, 'size-7 disabled:opacity-30')}>
        <Minus className="size-3.5" />
      </button>
    </div>
  )
}
