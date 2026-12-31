import { Pause, Play } from 'lucide-react'
import { useInView, useReducedMotion } from 'motion/react'
import { useCallback, useEffect, useEffectEvent, useMemo, useRef } from 'react'

import { usePlayhead } from '@/hooks'
import { mixColors, mixUntilReadable, PALETTE } from '@/lib/colors'
import { cn } from '@/lib/utils'

import { FilmContext } from './film-context'
import { DEFAULT_ACCENT, FILM_END, FPS, INKS, STAGE } from './hello-film.constants'
import type { Draw, FilmPlayerProps } from './hello-film.types'

/**
 * The stage and its clock. The parts inside draw themselves for a given frame, so the slider can go
 * to any moment, and any part can stand on a stage of its own.
 */
export function FilmPlayer({
  label,
  from = 0,
  to = FILM_END,
  still = to - 1,
  crop = [0, 0, STAGE.width, STAGE.height],
  accent = DEFAULT_ACCENT,
  autoPlay = true,
  loop = false,
  speed = 1,
  controls = 'bar',
  caption,
  overlay,
  children,
  className,
  ...props
}: FilmPlayerProps) {
  const root = useRef<HTMLElement>(null)
  const slider = useRef<HTMLInputElement>(null)
  const draws = useRef(new Set<Draw>())
  const frame = useRef(from)
  const reduced = useReducedMotion() === true
  const inView = useInView(root, { amount: 0.3 })

  const show = (time: number) => {
    frame.current = from + time * FPS
    for (const draw of draws.current) draw(frame.current)
    if (slider.current) {
      slider.current.value = String(Math.round(frame.current))
      slider.current.setAttribute('aria-valuetext', `${(frame.current / FPS).toFixed(1)} seconds`)
    }
  }
  const clock = usePlayhead({
    duration: (to - from) / FPS,
    active: inView,
    autoPlay: autoPlay && !reduced,
    loop,
    speed,
    onFrame: show,
  })

  const add = useCallback((draw: Draw) => {
    draws.current.add(draw)
    draw(frame.current)
    return () => void draws.current.delete(draw)
  }, [])
  const film = useMemo(() => {
    const onBlack = mixUntilReadable(PALETTE[accent], '#ffffff', INKS.black, 5)
    return { add, accent: onBlack, accentLine: mixColors(onBlack, INKS.paper, 0.6) }
  }, [add, accent])

  const showFirst = useEffectEvent(() => {
    show(clock.move((time) => (reduced && time === 0 ? (still - from) / FPS : time)))
  })
  useEffect(() => showFirst(), [reduced, from, to])

  const isBar = controls === 'bar'
  const playButton = (
    <button
      type="button"
      onClick={clock.toggle}
      aria-label={`${clock.playing ? 'Pause' : 'Play'}${isBar ? '' : `: ${label}`}`}
      className="grid size-10 shrink-0 touch-manipulation place-items-center rounded-full bg-white/10 transition-[background-color,scale] duration-150 ease-out outline-none focus-visible:ring-2 focus-visible:ring-white active:scale-[0.97] motion-reduce:transition-none [@media(hover:hover)]:hover:bg-white/15"
    >
      {clock.playing ? (
        <Pause aria-hidden className="size-4 fill-current" />
      ) : (
        <Play aria-hidden className="size-4 translate-x-px fill-current" />
      )}
    </button>
  )

  return (
    <figure
      ref={root}
      data-slot="film-player"
      data-playing={clock.playing}
      className={cn(
        'w-full overflow-hidden rounded-2xl bg-neutral-950 text-neutral-100',
        className,
      )}
      {...props}
    >
      <FilmContext value={film}>
        <div className="relative">
          <svg
            role="img"
            aria-label={label}
            viewBox={crop.join(' ')}
            className="block w-full"
            style={{ aspectRatio: `${crop[2]} / ${crop[3]}`, background: INKS.black }}
          >
            {children}
          </svg>
          {overlay}
        </div>
      </FilmContext>
      <figcaption className="flex items-center gap-3 border-t border-white/12 px-3 py-2">
        {playButton}
        {isBar ? (
          <input
            ref={slider}
            type="range"
            aria-label="Moment"
            min={from}
            max={to}
            step={1}
            defaultValue={from}
            onChange={(event) => {
              const time = (Number(event.target.value) - from) / FPS
              clock.seek(time)
              show(time)
            }}
            style={{ accentColor: film.accent }}
            className="h-10 min-w-0 flex-1 cursor-pointer rounded outline-none focus-visible:ring-2 focus-visible:ring-white"
          />
        ) : (
          <div className="min-w-0 flex-1">{caption}</div>
        )}
      </figcaption>
    </figure>
  )
}
