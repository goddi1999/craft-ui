import { useReducedMotion } from 'motion/react'
import { useEffect, useEffectEvent, useImperativeHandle, useRef, useState } from 'react'

import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

import { FPS } from './magic-book.constants'
import { bookAt, OPEN_MOMENT, RUN } from './magic-book.motion'
import { createPainter, type Painter } from './magic-book.paint'
import type { MagicBookProps, MagicBookState } from './magic-book.types'

/** Seconds of rest before a loop starts again. */
const REST = 1.6
/** How far the revealed thing floats above the spine, in page widths. */
const ABOVE = 0.62

/**
 * A book made of light, drawn in 2D. It dips, opens, turns its pages one after another, falls shut
 * with a bounce and spins once. Pages bend because their outer edge follows the spine late.
 */
export function MagicBook({
  children,
  palette = 'prism',
  autoPlay = false,
  loop = false,
  buttonLabel = 'Open the book',
  showButton = true,
  onStateChange,
  ref,
  className,
  ...props
}: MagicBookProps) {
  const stage = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const revealed = useRef<HTMLDivElement>(null)
  const painter = useRef<Painter | null>(null)
  /** Seconds into the run, and whether it moves. */
  const clock = useRef({ time: 0, running: false, held: false, rest: 0 })
  const finish = useRef<(() => void) | null>(null)
  const reduced = useReducedMotion() === true
  const [state, setState] = useState<MagicBookState>('idle')
  /** Counts up to draw once while nothing is moving. */
  const [still, setStill] = useState(0)

  const change = (next: MagicBookState) => {
    setState(next)
    onStateChange?.(next)
  }

  const draw = useEffectEvent((breath: number) => {
    const { time } = clock.current
    const calm = reduced || clock.current.held ? 0 : breath
    const pose = bookAt(time, calm)
    const shutter = [0.9, 0.45].map((frames) => bookAt(time - frames / FPS, calm))
    painter.current?.paint(pose, palette, pose.speed > 0.25 ? shutter : [])
    if (revealed.current && painter.current) {
      const { x, y } = painter.current.above(pose, ABOVE * pose.reveal)
      const size = Math.max(0, pose.reveal)
      revealed.current.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${size})`
      revealed.current.style.opacity = String(Math.min(1, size * 2))
    }
  })

  const end = () => {
    clock.current.running = false
    clock.current.rest = 0
    change('done')
    finish.current?.()
    finish.current = null
  }

  const play = () =>
    new Promise<void>((resolve) => {
      // a run that is replaced is over for whoever waited for it
      finish.current?.()
      finish.current = resolve
      clock.current = { time: reduced ? OPEN_MOMENT : 0, running: !reduced, held: false, rest: 0 }
      change('playing')
      if (!reduced) return
      setStill((count) => count + 1)
      end()
    })

  const seek = (seconds: number) => {
    clock.current = { time: seconds, running: false, held: true, rest: 0 }
    setStill((count) => count + 1)
  }

  useImperativeHandle(ref, () => ({ play, seek }))

  const tick = useEffectEvent((step: number, now: number) => {
    const current = clock.current
    if (current.running) {
      current.time += step
      if (current.time >= RUN) {
        current.time = RUN
        end()
      }
    } else if (loop && state === 'done') {
      current.rest += step
      if (current.rest > REST) void play()
    }
    draw(now)
  })

  useEffect(() => {
    const box = stage.current
    if (!box || !canvas.current) return
    const created = createPainter(canvas.current)
    painter.current = created
    const resize = new ResizeObserver(() => {
      created.resize(box.clientWidth, box.clientHeight, window.devicePixelRatio)
      draw(0)
    })
    resize.observe(box)
    return () => {
      resize.disconnect()
      painter.current = null
      finish.current?.()
      finish.current = null
    }
  }, [])

  useEffect(() => draw(0), [palette, still])

  // draws only while it can be seen
  const start = useEffectEvent(() => {
    if (autoPlay && state === 'idle' && !clock.current.running) void play()
  })
  useEffect(() => {
    if (!stage.current || reduced) return
    let request = 0
    let before = 0
    const frame = (now: number) => {
      // after a pause it goes on from where it was
      tick(Math.min(0.05, (now - (before || now)) / 1000), now / 1000)
      before = now
      request = requestAnimationFrame(frame)
    }
    const observer = new IntersectionObserver(
      ([{ isIntersecting }]) => {
        cancelAnimationFrame(request)
        before = 0
        if (!isIntersecting) return
        start()
        request = requestAnimationFrame(frame)
      },
      { threshold: 0.35 },
    )
    observer.observe(stage.current)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(request)
    }
  }, [reduced])

  return (
    <div
      {...props}
      data-slot="magic-book"
      data-state={state}
      className={cn('flex w-full flex-col items-center gap-4', className)}
    >
      <div
        ref={stage}
        data-slot="magic-book-stage"
        className="relative isolate aspect-[5/4] w-full max-w-2xl overflow-hidden rounded-3xl bg-[#0a0c1c]"
      >
        <canvas ref={canvas} role="img" aria-label="A glowing book" className="absolute inset-0 size-full" />
        {children ? (
          <div ref={revealed} className="absolute top-0 left-0 opacity-0">
            {children}
          </div>
        ) : null}
      </div>
      {showButton ? (
        <Button
          data-slot="magic-book-trigger"
          variant="secondary"
          className="rounded-full px-5 transition-[scale,background-color,opacity] duration-150 active:scale-[0.97] motion-reduce:active:scale-100"
          onClick={() => void play()}
          disabled={state === 'playing'}
        >
          {buttonLabel}
        </Button>
      ) : null}
    </div>
  )
}
