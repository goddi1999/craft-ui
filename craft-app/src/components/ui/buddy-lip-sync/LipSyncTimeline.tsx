import { motion, useMotionValueEvent, useTransform, type MotionValue } from 'motion/react'
import { useMemo, useRef, type KeyboardEvent, type PointerEvent } from 'react'

import { cn } from '@/lib/utils'

import type { LipSyncTrack } from './buddy-lip-sync.types'
import { familyOf, formatTime, tickStep } from './buddy-lip-sync.utils'

type LipSyncTimelineProps = {
  track: LipSyncTrack
  time: MotionValue<number>
  onSeek: (seconds: number) => void
  /** Loudness of a sound file from 0 to 1, evenly spread over the length. */
  levels?: Float32Array
  className?: string
}

const FAMILY_COLORS = {
  closed: 'bg-rose-400',
  round: 'bg-emerald-400',
  wide: 'bg-amber-300',
  open: 'bg-sky-400',
} as const
const BARS = 96
/** Seconds an arrow key moves the playhead; with Shift, ten times as far. */
const NUDGE = 0.05

/** Words, mouths and hand-set keys along the time, under a playhead that can be dragged. */
export function LipSyncTimeline({ track, time, onSeek, levels, className }: LipSyncTimelineProps) {
  const { duration, words, frames } = track
  const lane = useRef<HTMLDivElement>(null)
  const left = useTransform(time, (seconds) => `${(seconds / duration) * 100}%`)
  const at = (seconds: number) => `${(seconds / duration) * 100}%`

  useMotionValueEvent(time, 'change', (seconds) =>
    lane.current?.setAttribute(
      'aria-valuetext',
      `${formatTime(seconds)} of ${formatTime(duration)}`,
    ),
  )

  const step = tickStep(duration)
  const ticks = Array.from({ length: Math.floor(duration / step) + 1 }, (_, i) => i * step)
  const bars = useMemo(() => {
    if (!levels?.length) return null
    return Array.from({ length: BARS }, (_, i) => {
      const from = Math.floor((i / BARS) * levels.length)
      const to = Math.max(Math.floor(((i + 1) / BARS) * levels.length), from + 1)
      return Math.max(...levels.subarray(from, to))
    })
  }, [levels])

  const seekTo = (event: PointerEvent) => {
    const box = event.currentTarget.getBoundingClientRect()
    onSeek(((event.clientX - box.left) / box.width) * duration)
  }
  const handleKeyDown = (event: KeyboardEvent) => {
    const by = (event.shiftKey ? 10 : 1) * NUDGE
    const next = {
      ArrowLeft: time.get() - by,
      ArrowRight: time.get() + by,
      Home: 0,
      End: duration,
    }[event.key]
    if (next === undefined) return
    event.preventDefault()
    onSeek(next)
  }

  return (
    <div
      ref={lane}
      data-slot="lip-sync-timeline"
      role="slider"
      tabIndex={0}
      aria-label="Playhead"
      aria-valuemin={0}
      aria-valuemax={Math.round(duration * 10) / 10}
      aria-valuenow={0}
      aria-valuetext={`${formatTime(0)} of ${formatTime(duration)}`}
      onKeyDown={handleKeyDown}
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId)
        seekTo(event)
      }}
      onPointerMove={(event) => event.buttons === 1 && seekTo(event)}
      className={cn(
        'relative flex cursor-ew-resize touch-none flex-col gap-2 rounded-lg pt-6 pb-1 outline-none select-none focus-visible:ring-2 focus-visible:ring-ring',
        className,
      )}
    >
      <div
        aria-hidden
        className="absolute inset-x-0 top-0 h-4 text-[0.625rem] text-muted-foreground"
      >
        {ticks.map((seconds) => (
          <span
            key={seconds}
            className="absolute border-l border-border pl-1"
            style={{ left: at(seconds) }}
          >
            {seconds}s
          </span>
        ))}
      </div>
      {bars && (
        <div aria-hidden className="flex h-6 items-center gap-px">
          {bars.map((level, i) => (
            <span
              key={i}
              className="flex-1 rounded-full bg-(--lip-accent)"
              style={{ height: `${Math.max(level * 100, 8)}%` }}
            />
          ))}
        </div>
      )}
      <div aria-hidden className="relative h-5">
        {words.map((word, i) => (
          <span
            key={i}
            className="absolute inset-y-0 min-w-0.5 rounded-sm bg-indigo-400/70"
            style={{ left: at(word.start), width: `calc(${at(word.end - word.start)} - 1px)` }}
          />
        ))}
      </div>
      <div aria-hidden className="relative h-3.5">
        {frames.map((frame, i) => {
          const family = familyOf(frame)
          return family && frame.kind !== 'key' ? (
            <span
              key={i}
              className={cn('absolute inset-y-0 -ml-0.5 w-1 rounded-full', FAMILY_COLORS[family])}
              style={{ left: at(frame.time) }}
            />
          ) : null
        })}
      </div>
      <div aria-hidden className="relative h-3.5 rounded-full bg-muted/60">
        {frames.map((frame, i) =>
          frame.kind === 'key' ? (
            <span
              key={i}
              data-slot="lip-sync-key"
              className="absolute top-1/2 -mt-1 -ml-1 size-2 rotate-45 rounded-[1px] bg-(--lip-accent)"
              style={{ left: at(frame.time) }}
            />
          ) : null,
        )}
      </div>
      <motion.div
        aria-hidden
        data-slot="lip-sync-playhead"
        className="pointer-events-none absolute inset-y-0 -ml-px w-0.5 rounded-full bg-foreground"
        style={{ left }}
      >
        <span className="absolute -top-0.5 -left-[3px] size-2 rounded-full bg-foreground" />
      </motion.div>
    </div>
  )
}
