import { animate, useMotionValue, useReducedMotion, type AnimationPlaybackControls } from 'motion/react'
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type Ref,
} from 'react'

import { cn } from '@/lib/utils'

import {
  DEFAULT_SEAM,
  EASE_IN_OUT,
  EASE_OUT,
  ENTER_DURATION,
  HANDOVER_DURATION,
  HOLD_MS,
  REDUCED_HOLD_MS,
  REST_MS,
  SEAM_STEP,
} from './split-match-cut.constants'
import type { SplitMatchCutClip, SplitMatchCutProps } from './split-match-cut.types'

const clamp = (value: number) => Math.min(1, Math.max(0, value))
const isVideo = (src?: string) => !!src && /\.(mp4|webm)(\?|#|$)/i.test(src)

type ShotProps = { clip: SplitMatchCutClip; style?: CSSProperties; ref?: Ref<HTMLDivElement> }

function Shot({ clip, style, ref }: ShotProps) {
  const fit = { objectPosition: clip.position ?? 'center' }
  return (
    <div ref={ref} className="absolute inset-0" style={style}>
      {isVideo(clip.src) ? (
        <video
          src={clip.src}
          aria-label={clip.alt}
          autoPlay
          muted
          loop
          playsInline
          className="size-full object-cover"
          style={fit}
        />
      ) : clip.src ? (
        <img src={clip.src} alt={clip.alt} draggable={false} className="size-full select-none object-cover" style={fit} />
      ) : (
        <div role="img" aria-label={clip.alt} className="size-full" style={{ background: clip.background }} />
      )}
    </div>
  )
}

/**
 * Two shots split by a hard vertical seam. Playing, the seam wipes across so the right shot takes
 * the frame, the next one slides in from the right, and it loops. Paused, the seam can be dragged.
 */
export function SplitMatchCut({
  clips,
  seam = DEFAULT_SEAM,
  autoPlay = true,
  hold = HOLD_MS,
  ratio,
  seamLine = false,
  onCut,
  onSeamChange,
  className,
}: SplitMatchCutProps) {
  const reduced = useReducedMotion() ?? false
  const count = clips.length
  const [index, setIndex] = useState(0)
  // a dragged seam wins until the `seam` prop changes
  const [manual, setManual] = useState<{ from: number; value: number } | null>(null)
  const target = clamp(manual && manual.from === seam ? manual.value : seam)

  // seam position in % of the width; written straight to the DOM so a reset lands before paint
  const pos = useMotionValue(target * 100)
  const rootRef = useRef<HTMLDivElement>(null)
  const rightRef = useRef<HTMLDivElement>(null)
  const seamRef = useRef<HTMLDivElement>(null)
  const shownIndex = useRef(0)
  const cutRef = useRef(onCut)

  useEffect(() => {
    cutRef.current = onCut
  })

  useLayoutEffect(() => {
    const apply = (value: number) => {
      if (rightRef.current) rightRef.current.style.clipPath = `inset(0 0 0 ${value}%)`
      if (seamRef.current) seamRef.current.style.left = `${value}%`
    }
    // a new pair: park the incoming shot off the right edge before the browser paints
    if (shownIndex.current !== index) {
      shownIndex.current = index
      pos.set(100)
      cutRef.current?.(index)
    }
    apply(pos.get())
    return pos.on('change', apply)
  }, [pos, index])

  // the loop: slide in to the seam, hold, wipe across, rest, next pair
  useEffect(() => {
    if (count < 2) return
    let cancelled = false
    let controls: AnimationPlaybackControls | undefined
    let timer: number | undefined
    const wait = (ms: number) =>
      new Promise<void>((resolve) => {
        timer = window.setTimeout(resolve, ms)
      })
    const slide = async (to: number, duration: number, ease: readonly number[]) => {
      if (reduced || Math.abs(pos.get() - to) < 0.05) return pos.set(to)
      controls = animate(pos, to, { duration, ease: ease as [number, number, number, number] })
      await controls
    }

    const run = async () => {
      const arriving = pos.get() > 99.5
      await slide(target * 100, arriving ? ENTER_DURATION : 0.35, EASE_OUT)
      if (cancelled || !autoPlay) return
      await wait(reduced ? REDUCED_HOLD_MS : hold)
      if (cancelled) return
      await slide(0, HANDOVER_DURATION, EASE_IN_OUT)
      if (cancelled) return
      await wait(REST_MS)
      if (cancelled) return
      setIndex((current) => (current + 1) % count)
    }
    void run()

    return () => {
      cancelled = true
      controls?.stop()
      window.clearTimeout(timer)
    }
  }, [autoPlay, count, hold, index, pos, reduced, target])

  const setSeam = (value: number) => {
    const next = clamp(value)
    pos.set(next * 100)
    setManual({ from: seam, value: next })
    onSeamChange?.(next)
  }

  const dragTo = (event: ReactPointerEvent) => {
    const box = rootRef.current?.getBoundingClientRect()
    if (box && box.width) setSeam((event.clientX - box.left) / box.width)
  }

  if (!count) return null
  const left = clips[index % count]
  const rightIndex = (index + 1) % count
  const right = clips[rightIndex]

  return (
    <div
      ref={rootRef}
      data-slot="split-match-cut"
      role="group"
      aria-roledescription="match cut"
      aria-label={count > 1 ? `${left.alt} | ${right.alt}` : left.alt}
      className={cn(
        'relative w-full touch-none select-none overflow-hidden bg-black',
        !autoPlay && count > 1 && 'cursor-ew-resize',
        className,
      )}
      style={ratio ? { aspectRatio: ratio } : undefined}
      onPointerDown={(event) => {
        if (autoPlay || count < 2 || event.button !== 0) return
        event.currentTarget.setPointerCapture(event.pointerId)
        dragTo(event)
      }}
      onPointerMove={(event) => {
        if (event.currentTarget.hasPointerCapture(event.pointerId)) dragTo(event)
      }}
    >
      <Shot key={index % count} clip={left} style={{ clipPath: 'none' }} />
      {count > 1 ? <Shot key={rightIndex} ref={rightRef} clip={right} /> : null}

      {count > 1 ? (
        <div ref={seamRef} className="pointer-events-none absolute inset-y-0 w-0">
          {seamLine ? <span className="absolute inset-y-0 -left-px w-[2px] bg-white/80" /> : null}
          {!autoPlay ? (
            <span
              role="slider"
              tabIndex={0}
              aria-label="Seam position"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(target * 100)}
              aria-valuetext={`${Math.round(target * 100)}% from the left`}
              onKeyDown={(event) => {
                const step = event.shiftKey ? SEAM_STEP * 5 : SEAM_STEP
                // read the live seam, so repeated keys add up before the next render
                const now = pos.get() / 100
                const keys: Record<string, number> = {
                  ArrowLeft: now - step,
                  ArrowDown: now - step,
                  ArrowRight: now + step,
                  ArrowUp: now + step,
                  Home: 0,
                  End: 1,
                }
                if (!(event.key in keys)) return
                event.preventDefault()
                setSeam(keys[event.key])
              }}
              className="pointer-events-auto absolute top-1/2 left-0 grid size-7 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-[10px] font-bold text-black/70 shadow-[0_2px_10px_rgb(0_0_0/.35)] outline-none backdrop-blur-sm focus-visible:ring-2 focus-visible:ring-white"
            >
              ⟷
            </span>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}
