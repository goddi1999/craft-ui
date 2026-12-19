import { useReducedMotion } from 'motion/react'
import { useEffect, useEffectEvent, useImperativeHandle, useRef, useState, type Ref } from 'react'

export type FilmHandle = {
  /** Show one moment, in seconds from the start of the film, and stay there. */
  seek: (seconds: number) => void
  /** Go on from the moment that is shown. */
  play: () => void
}

/** What draws the film. It must be able to show any moment without the ones before it. */
export type FilmStage = {
  resize: (width: number, height: number, density: number) => void
  draw: (time: number) => void
  destroy: () => void
}

type Film<S extends FilmStage> = {
  ref?: Ref<FilmHandle>
  /** Called once the canvas is there, and again when `content` changes. */
  create: (canvas: HTMLCanvasElement) => S | null
  /** Everything that is painted into the stage, as text. A change builds it again. */
  content?: string
  from?: number
  to: number
  /** The moment that is shown when nothing may move. */
  still: number
  playing: boolean
  speed: number
  onDraw?: (time: number) => void
}

/**
 * Runs a film that is a function of time, on a canvas in a box. It loops between `from` and `to`, rests
 * while it cannot be seen, and shows one still moment with reduced motion.
 */
export function useFilm<S extends FilmStage>(film: Film<S>) {
  const { ref, content = '', from = 0, to, still, playing, speed } = film
  const box = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const stage = useRef<S | null>(null)
  const clock = useRef({ time: from, held: false })
  const reduced = useReducedMotion() === true
  /** Counts up to draw once while nothing is moving. */
  const [wanted, setWanted] = useState(0)

  const draw = useEffectEvent(() => {
    stage.current?.draw(clock.current.time)
    film.onDraw?.(clock.current.time)
  })
  const build = useEffectEvent((target: HTMLCanvasElement) => film.create(target))
  const tick = useEffectEvent((step: number) => {
    const current = clock.current
    if (!playing || current.held) return
    current.time += step * speed
    if (current.time >= to || current.time < from) current.time = from
    draw()
  })

  useImperativeHandle(ref, () => ({
    seek: (seconds) => {
      clock.current = { time: seconds, held: true }
      setWanted((count) => count + 1)
    },
    play: () => {
      clock.current.held = false
    },
  }))

  useEffect(() => {
    if (!box.current || !canvas.current) return
    const holder = box.current
    const created = build(canvas.current)
    stage.current = created
    const resize = new ResizeObserver(() => {
      created?.resize(holder.clientWidth, holder.clientHeight, Math.min(2, window.devicePixelRatio))
      draw()
    })
    resize.observe(holder)
    return () => {
      resize.disconnect()
      created?.destroy()
      stage.current = null
    }
  }, [content])

  useEffect(() => {
    clock.current = { time: reduced ? still : from, held: false }
    draw()
  }, [from, still, reduced])

  useEffect(() => draw(), [wanted])

  // runs only while it can be seen
  useEffect(() => {
    if (!box.current || reduced) return
    let request = 0
    let before = 0
    const frame = (now: number) => {
      // after a pause it goes on from where it was
      tick(Math.min(0.05, (now - (before || now)) / 1000))
      before = now
      request = requestAnimationFrame(frame)
    }
    const observer = new IntersectionObserver(([{ isIntersecting }]) => {
      cancelAnimationFrame(request)
      before = 0
      if (isIntersecting) request = requestAnimationFrame(frame)
    })
    observer.observe(box.current)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(request)
    }
  }, [reduced])

  return { box, canvas, stage, redraw: () => setWanted((count) => count + 1) }
}
