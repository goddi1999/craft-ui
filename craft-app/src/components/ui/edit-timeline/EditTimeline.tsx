import { Pause, Play } from 'lucide-react'
import { useInView, useReducedMotion } from 'motion/react'
import { useEffect, useEffectEvent, useRef, useState } from 'react'

import { usePlayhead } from '@/hooks'
import { cn } from '@/lib/utils'

import { ENDING_TIME, LOOP_HOLD } from './edit-timeline.constants'
import type { EditSound, EditStageHandle, EditTimelineProps } from './edit-timeline.types'
import { timecode } from './edit-timeline.utils'

const NO_SOUNDS: readonly EditSound[] = []

/**
 * The timeline of a video editor that plays itself. The playhead lights one coloured clip after
 * another and the monitor shows each picture; then the board leans back in three.js, every clip
 * shrinks to its picture, and the camera flies through all of them to the last one. Every moment
 * depends on the time alone, so the slider can go to any of them, forwards and backwards.
 *
 * `clips` and `sounds` build the scene: keep them outside the component or memoise them.
 */
export function EditTimeline({
  label = 'Edit timeline',
  clips,
  sounds = NO_SOUNDS,
  palette = 'studio',
  ending = 'space',
  autoPlay = true,
  loop = false,
  speed = 1,
  className,
  ...props
}: EditTimelineProps) {
  const root = useRef<HTMLElement>(null)
  const host = useRef<HTMLDivElement>(null)
  const slider = useRef<HTMLInputElement>(null)
  const readout = useRef<HTMLSpanElement>(null)
  const [stage, setStage] = useState<EditStageHandle | null>(null)
  const [failed, setFailed] = useState(false)
  const reduced = useReducedMotion() === true
  const inView = useInView(root, { amount: 0.4 })
  const duration = ENDING_TIME[ending]

  const show = (time: number) => {
    stage?.draw(time)
    if (slider.current) {
      slider.current.value = String(time)
      slider.current.setAttribute('aria-valuetext', `${time.toFixed(1)} seconds`)
    }
    if (readout.current) readout.current.textContent = timecode(time)
  }

  const clock = usePlayhead({
    duration,
    active: inView && stage !== null,
    autoPlay: autoPlay && !reduced,
    loop,
    hold: LOOP_HOLD,
    speed,
    onFrame: show,
  })

  const firstPalette = useEffectEvent(() => palette)
  useEffect(() => {
    let mounted = true
    let created: EditStageHandle | undefined
    // three.js loads with the first timeline, so other pages never pay for it
    Promise.all([
      import('./stage/create-edit-timeline-stage'),
      // names are painted once: wait for the font, but show the scene without it too
      document.fonts.load('500 16px "Inter Variable"').catch(() => undefined),
    ])
      .then(([{ createEditTimelineStage }]) => {
        if (!mounted || !host.current) return
        created = createEditTimelineStage({
          host: host.current,
          clips,
          sounds,
          palette: firstPalette(),
        })
        setStage(created)
      })
      .catch(() => mounted && setFailed(true))
    return () => {
      mounted = false
      created?.dispose()
      setStage(null)
    }
  }, [clips, sounds])

  // without motion, the first picture is the finished flat timeline
  const showNow = useEffectEvent(() => {
    show(
      clock.move((time) => (reduced && time === 0 ? ENDING_TIME.flat : Math.min(time, duration))),
    )
  })
  useEffect(() => showNow(), [stage, duration])
  useEffect(() => stage?.setPalette(palette), [stage, palette])

  return (
    <section
      ref={root}
      aria-label={label}
      data-slot="edit-timeline"
      data-ready={stage !== null || failed}
      data-playing={clock.playing}
      className={cn(
        'flex w-full flex-col overflow-hidden rounded-2xl bg-neutral-900 text-neutral-100',
        className,
      )}
      {...props}
    >
      <div className="relative aspect-[4/5] w-full sm:aspect-[3/2]">
        {failed ? (
          <p className="absolute inset-0 grid place-items-center p-6 text-sm text-neutral-400">
            This browser cannot show 3D.
          </p>
        ) : (
          <div
            ref={host}
            role="img"
            aria-label={`${clips.length} clips on a timeline: ${clips.map((clip) => clip.label).join(', ')}`}
            className={cn(
              'absolute inset-0 opacity-0 transition-opacity duration-300 ease-out',
              stage && 'opacity-100',
            )}
          />
        )}
      </div>
      <div className="flex items-center gap-3 border-t border-white/10 px-3 py-2">
        <button
          type="button"
          onClick={clock.toggle}
          disabled={failed}
          aria-label={clock.playing ? 'Pause' : 'Play'}
          className="grid size-10 shrink-0 place-items-center rounded-full bg-white/10 transition-[background-color,scale] duration-150 ease-out outline-none hover:bg-white/15 focus-visible:ring-2 focus-visible:ring-sky-400 active:scale-[0.96] disabled:opacity-40 motion-reduce:transition-none"
        >
          {clock.playing ? (
            <Pause aria-hidden className="size-4 fill-current" />
          ) : (
            <Play aria-hidden className="size-4 translate-x-px fill-current" />
          )}
        </button>
        <input
          ref={slider}
          type="range"
          aria-label="Playhead"
          min={0}
          max={duration}
          step={0.04}
          defaultValue={0}
          disabled={failed}
          onChange={(event) => {
            const next = Number(event.target.value)
            clock.seek(next)
            show(next)
          }}
          className="h-10 min-w-0 flex-1 cursor-pointer rounded accent-sky-400 outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
        />
        <span
          ref={readout}
          aria-hidden
          className="w-18 text-right text-xs text-neutral-400 tabular-nums"
        >
          {timecode(0)}
        </span>
      </div>
    </section>
  )
}
