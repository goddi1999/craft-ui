import { Pause, Play, Volume2, VolumeX } from 'lucide-react'
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from 'motion/react'
import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'

import { cn } from '@/lib/utils'

import {
  BLUR,
  CLICK_SLOP,
  COLLAPSED,
  EASE_OUT,
  EXPANDED,
  FADE_DURATION,
  KEY_STEP,
  MAX_STRETCH,
  MORPH_SPRING,
  PAGE_STEP,
  PILL_RADIUS,
  PILL_WIDTH,
} from './audio-scrubber.constants'
import type { AudioScrubberProps } from './audio-scrubber.types'
import { clamp, formatElapsed, formatRemaining, formatSpoken, rubberBand } from './audio-scrubber.utils'
import { usePlayback } from './use-playback'

type Drag = { pointerId: number; startX: number; startTime: number; moved: boolean; clickRatio: number }

const iconButton =
  'absolute top-1 grid size-8 cursor-pointer place-items-center rounded-full text-white outline-none transition-[scale,background-color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-white/10 active:scale-[0.92] focus-visible:ring-2 focus-visible:ring-white/60'

/**
 * A dark audio pill. Press and drag the track: the pill grows to show elapsed and remaining time
 * over a thicker full-width track, and collapses again on release. Arrow keys seek too.
 */
export function AudioScrubber({
  duration = 30,
  defaultTime = 0,
  defaultPlaying = false,
  onSeek,
  onPlayingChange,
  onMutedChange,
  label = 'Seek',
  className,
}: AudioScrubberProps) {
  const reduced = useReducedMotion() ?? false
  const [scrubbing, setScrubbing] = useState(false)
  const [keyboardFocus, setKeyboardFocus] = useState(false)
  const [muted, setMuted] = useState(false)
  const { time, playing, seek, togglePlaying } = usePlayback(duration, defaultTime, defaultPlaying, scrubbing)

  const expanded = scrubbing || keyboardFocus
  const geometry = expanded ? EXPANDED : COLLAPSED
  const morph = reduced ? { duration: 0 } : MORPH_SPRING
  const fade = { duration: reduced ? 0.12 : FADE_DURATION, ease: EASE_OUT }
  const gone = reduced ? { opacity: 0 } : { opacity: 0, filter: `blur(${BLUR}px)`, transform: 'scale(0.85)' }
  const here = { opacity: 1, filter: 'blur(0px)', transform: 'scale(1)' }

  // overdrag past either end stretches the track from the far end, like a rubber band
  const stretch = useMotionValue(0)
  const trackWidth = PILL_WIDTH - EXPANDED.trackInset * 2
  const scaleX = useTransform(stretch, (value) => 1 + Math.abs(value) / trackWidth)
  const originX = useTransform(stretch, (value) => (value < 0 ? 1 : 0))

  const dragRef = useRef<Drag | null>(null)

  const commit = (next: number) => {
    const value = clamp(next, 0, duration)
    seek(value)
    onSeek?.(value)
  }

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 || dragRef.current) return
    event.currentTarget.setPointerCapture(event.pointerId)
    const rect = event.currentTarget.getBoundingClientRect()
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startTime: time,
      moved: false,
      clickRatio: clamp((event.clientX - rect.left) / rect.width, 0, 1),
    }
    setScrubbing(true)
  }

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current
    if (!drag || drag.pointerId !== event.pointerId) return
    const dx = event.clientX - drag.startX
    if (Math.abs(dx) > CLICK_SLOP) drag.moved = true
    if (!drag.moved) return
    // relative drag against the full-width track, so nothing jumps as the pill expands
    const raw = drag.startTime + (dx / trackWidth) * duration
    commit(raw)
    const overflow = ((raw - clamp(raw, 0, duration)) / duration) * trackWidth
    stretch.set(reduced ? 0 : rubberBand(overflow, MAX_STRETCH))
  }

  const endDrag = (event: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current
    if (!drag || drag.pointerId !== event.pointerId) return
    if (!drag.moved) commit(drag.clickRatio * duration)
    dragRef.current = null
    setScrubbing(false)
    animate(stretch, 0, { type: 'spring', duration: 0.35, bounce: 0.3 })
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const steps: Record<string, number> = {
      ArrowRight: KEY_STEP,
      ArrowUp: KEY_STEP,
      ArrowLeft: -KEY_STEP,
      ArrowDown: -KEY_STEP,
      PageUp: PAGE_STEP,
      PageDown: -PAGE_STEP,
    }
    if (event.key in steps) commit(time + steps[event.key])
    else if (event.key === 'Home') commit(0)
    else if (event.key === 'End') commit(duration)
    else return
    event.preventDefault()
  }

  const progress = duration > 0 ? time / duration : 0

  return (
    <div
      data-slot="audio-scrubber"
      data-state={expanded ? 'expanded' : 'collapsed'}
      className={cn('relative shrink-0', className)}
      style={{ width: PILL_WIDTH, height: EXPANDED.height + 2 }}
    >
      <motion.div
        className="absolute inset-x-0 bg-[#2a2a2a] shadow-[inset_0_0_0_1px_rgb(255_255_255/.04)]"
        style={{ borderRadius: PILL_RADIUS }}
        initial={false}
        animate={{ top: geometry.top, height: geometry.height }}
        transition={morph}
      >
        <motion.button
          type="button"
          aria-label={playing ? 'Pause' : 'Play'}
          onClick={() => onPlayingChange?.(togglePlaying())}
          className={cn(iconButton, 'left-1.5', expanded && 'pointer-events-none')}
          initial={false}
          animate={expanded ? gone : here}
          transition={fade}
        >
          {playing ? (
            <Pause className="size-3.5" fill="currentColor" strokeWidth={0} />
          ) : (
            <Play className="size-3.5 translate-x-px" fill="currentColor" strokeWidth={0} />
          )}
        </motion.button>

        <motion.button
          type="button"
          aria-label={muted ? 'Unmute' : 'Mute'}
          aria-pressed={muted}
          onClick={() => {
            setMuted(!muted)
            onMutedChange?.(!muted)
          }}
          className={cn(iconButton, 'right-1.5', expanded && 'pointer-events-none')}
          initial={false}
          animate={expanded ? gone : here}
          transition={fade}
        >
          {muted ? <VolumeX className="size-4" strokeWidth={2} /> : <Volume2 className="size-4" strokeWidth={2} />}
        </motion.button>

        {/* times over the track, only while expanded */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-4 top-3 flex justify-between text-xs leading-4 font-medium text-white tabular-nums"
          initial={false}
          animate={expanded ? { ...here, transition: { ...fade, delay: reduced ? 0 : 0.05 } } : gone}
          transition={fade}
        >
          <span>{formatElapsed(time)}</span>
          <span>{formatRemaining(duration - time)}</span>
        </motion.div>

        {/* the slider: a tall invisible hit area around the visible track */}
        <motion.div
          role="slider"
          tabIndex={0}
          aria-label={label}
          aria-valuemin={0}
          aria-valuemax={Math.round(duration)}
          aria-valuenow={Math.round(time)}
          aria-valuetext={formatSpoken(time, duration)}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onKeyDown={handleKeyDown}
          onFocus={(event) => setKeyboardFocus(event.currentTarget.matches(':focus-visible'))}
          onBlur={() => setKeyboardFocus(false)}
          className="absolute -my-2.5 cursor-grab touch-none py-2.5 outline-none select-none active:cursor-grabbing [&:focus-visible>div]:ring-2 [&:focus-visible>div]:ring-white/40"
          initial={false}
          animate={{
            left: geometry.trackInset,
            right: geometry.trackInset,
            top: geometry.trackTop,
          }}
          transition={morph}
        >
          <motion.div
            className="relative overflow-hidden rounded-full bg-white/30"
            style={{ scaleX, originX }}
            initial={false}
            animate={{ height: geometry.trackHeight }}
            transition={morph}
          >
            <div className="absolute inset-y-0 left-0 rounded-full bg-white" style={{ width: `${progress * 100}%` }} />
          </motion.div>
        </motion.div>
      </motion.div>
    </div>
  )
}
