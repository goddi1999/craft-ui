import { useTransform, type MotionValue, motion } from 'motion/react'
import { useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'

import { cn } from '@/lib/utils'

import {
  SCRUB_PLAYED,
  SCRUB_TRACK,
  SEEK_STEP,
  SEEK_STEP_LARGE,
  THUMB_ACTIVE_MARGIN,
  THUMB_ACTIVE_W,
  THUMB_GAP,
  THUMB_W,
} from './shared-album-player.constants'
import type { SharedAlbumThumbnail } from './shared-album-player.types'

const clock = (seconds: number) => {
  const whole = Math.max(0, Math.round(seconds))
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`
}

/**
 * The scrubber: a dark grey track whose played part fills in light grey, as in iOS shared albums. Drag anywhere on it or use the
 * arrow keys; it thickens a little while held, as on iOS.
 */
export function Scrubber({
  progress,
  second,
  length,
  onSeek,
  onScrubChange,
  className,
}: {
  progress: MotionValue<number>
  second: number
  length: number
  onSeek: (value: number) => void
  onScrubChange: (scrubbing: boolean) => void
  className?: string
}) {
  const trackRef = useRef<HTMLDivElement>(null)
  const [held, setHeld] = useState(false)
  const fill = useTransform(progress, (value) => `scaleX(${value})`)

  const seekTo = (event: ReactPointerEvent) => {
    const box = trackRef.current?.getBoundingClientRect()
    if (box?.width) onSeek((event.clientX - box.left) / box.width)
  }
  const release = () => {
    setHeld(false)
    onScrubChange(false)
  }

  return (
    <div
      role="slider"
      tabIndex={0}
      aria-label="Playback position"
      aria-valuemin={0}
      aria-valuemax={Math.round(length)}
      aria-valuenow={second}
      aria-valuetext={`${clock(second)} of ${clock(length)}`}
      onKeyDown={(event) => {
        const step = (event.shiftKey ? SEEK_STEP_LARGE : SEEK_STEP) / Math.max(length, 1)
        const now = progress.get()
        const keys: Record<string, number> = {
          ArrowLeft: now - step,
          ArrowDown: now - step,
          ArrowRight: now + step,
          ArrowUp: now + step,
          PageDown: now - SEEK_STEP_LARGE / Math.max(length, 1),
          PageUp: now + SEEK_STEP_LARGE / Math.max(length, 1),
          Home: 0,
          End: 1,
        }
        if (!(event.key in keys)) return
        event.preventDefault()
        onSeek(keys[event.key])
      }}
      onPointerDown={(event) => {
        if (event.button !== 0) return
        event.currentTarget.setPointerCapture(event.pointerId)
        setHeld(true)
        onScrubChange(true)
        seekTo(event)
      }}
      onPointerMove={(event) => {
        if (event.currentTarget.hasPointerCapture(event.pointerId)) seekTo(event)
      }}
      onPointerUp={release}
      onPointerCancel={release}
      className={cn(
        'group/scrub flex h-[6cqw] cursor-pointer touch-none items-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[#0a7aff]/40',
        className,
      )}
    >
      <div
        ref={trackRef}
        className="relative h-[1.7cqw] w-full overflow-hidden rounded-full shadow-[0_.8cqw_2.4cqw_rgb(0_0_0/.1)] motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-[cubic-bezier(.22,1,.36,1)]"
        style={{ backgroundColor: SCRUB_TRACK, transform: held ? 'scaleY(1.45)' : 'scaleY(1)' }}
      >
        <motion.div
          className="absolute inset-0 origin-left rounded-full"
          style={{ backgroundColor: SCRUB_PLAYED, transform: fill }}
        />
      </div>
    </div>
  )
}

/** Where the filmstrip has to sit so the current thumbnail is under the centre, in cqw. */
function stripOffset(index: number) {
  const before = index * (THUMB_W + THUMB_GAP) + THUMB_ACTIVE_MARGIN
  return 50 - (before + THUMB_ACTIVE_W / 2)
}

/** Thumbnails of the album; the current one opens wider and slides under the centre. */
export function Filmstrip({
  items,
  index,
  onPick,
  className,
}: {
  items: readonly SharedAlbumThumbnail[]
  index: number
  onPick: (index: number) => void
  className?: string
}) {
  return (
    <div className={cn('overflow-hidden', className)} role="group" aria-label="Album">
      <div
        className="flex h-full motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-[cubic-bezier(.22,1,.36,1)]"
        style={{ transform: `translateX(${stripOffset(index)}cqw)`, gap: `${THUMB_GAP}cqw` }}
      >
        {items.map((item, itemIndex) => {
          const active = itemIndex === index
          return (
            <button
              key={`${item.src}-${itemIndex}`}
              type="button"
              aria-label={item.alt}
              aria-current={active ? 'true' : undefined}
              onClick={() => onPick(itemIndex)}
              className="h-full shrink-0 overflow-hidden motion-safe:transition-[width,margin] motion-safe:duration-300 motion-safe:ease-[cubic-bezier(.22,1,.36,1)]"
              style={{
                width: `${active ? THUMB_ACTIVE_W : THUMB_W}cqw`,
                marginInline: active ? `${THUMB_ACTIVE_MARGIN}cqw` : 0,
              }}
            >
              <img src={item.src} alt="" draggable={false} className="size-full object-cover" />
            </button>
          )
        })}
      </div>
    </div>
  )
}
