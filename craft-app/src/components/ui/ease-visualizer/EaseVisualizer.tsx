import { useReducedMotion } from 'motion/react'
import { useEffect, useMemo, useRef, useState } from 'react'

import { cn } from '@/lib/utils'

import { EaseCode } from './EaseCode'
import { EaseMenu } from './EaseMenu'
import { EaseStage, type EaseStageHandle } from './EaseStage'
import { SAMPLES, VIEWS } from './ease-visualizer.constants'
import { sampleEase, toEaseFunction, toEaseString } from './ease-visualizer.eases'
import type { EaseChoice, EaseView, EaseVisualizerProps } from './ease-visualizer.types'
import { toPath, toRange } from './ease-visualizer.utils'
import { useEasePreview } from './use-ease-preview'

const START: EaseChoice = { family: 'power1', type: 'out' }

/**
 * GSAP's ease visualizer as one component: pick an ease, watch its curve draw while a dot rides
 * the value, and copy the tween. Every ease of GSAP core, EasePack and CustomEase is in it.
 */
export function EaseVisualizer({
  defaultEase = START,
  onEaseChange,
  defaultDuration = 2.5,
  defaultView = 'graph',
  autoPlay = true,
  className,
  ...props
}: EaseVisualizerProps) {
  const reduced = useReducedMotion() === true
  const [choice, setChoice] = useState(defaultEase)
  const [duration, setDuration] = useState(defaultDuration)
  const [view, setView] = useState<EaseView>(defaultView)
  const stage = useRef<EaseStageHandle>(null)

  const ease = toEaseString(choice)
  const { fn, path, range } = useMemo(() => {
    const easeFn = toEaseFunction({ family: choice.family, type: choice.type })
    const values = sampleEase(easeFn, SAMPLES)
    const valueRange = toRange(values)
    return { fn: easeFn, path: toPath(values, valueRange), range: valueRange }
  }, [choice.family, choice.type])

  const play = useEasePreview({
    ease: fn,
    duration,
    reduced,
    onFrame: (frame) => stage.current?.draw(frame),
    onPlayingChange: (playing) => stage.current?.setPlaying(playing),
  })

  // a new ease or view plays at once, so its feel is seen next to its curve
  const first = useRef(true)
  useEffect(() => {
    if (first.current) {
      first.current = false
      if (autoPlay) play()
      else stage.current?.draw({ progress: 1, value: fn(1) })
      return
    }
    play()
    // play is stable per duration; replaying on a duration change would surprise
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ease, view])

  const change = (next: EaseChoice) => {
    setChoice(next)
    onEaseChange?.(toEaseString(next))
  }

  return (
    <div
      {...props}
      data-slot="ease-visualizer"
      className={cn(
        '@container w-full rounded-3xl bg-card p-6 text-card-foreground ring-1 ring-foreground/8 ring-inset',
        className,
      )}
    >
      <div className="grid gap-8 @3xl:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <div className="flex flex-col gap-5">
          <EaseStage ref={stage} view={view} path={path} range={range} label={`Graph of ${ease}`} />
          <div className="flex items-center gap-6 pl-6">
            <button
              type="button"
              onClick={play}
              className="rounded-full bg-linear-to-r from-[#0ae448] to-[#abff84] px-6 py-2.5 text-sm font-medium text-black outline-none transition-transform duration-150 ease-out focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.97]"
            >
              Preview
            </button>
            <label className="relative text-sm text-[#0ae448]">
              View: <span className="underline underline-offset-2">{view}</span>
              <select
                aria-label="View"
                value={view}
                onChange={(event) => setView(event.target.value as EaseView)}
                className="absolute inset-0 cursor-pointer opacity-0"
              >
                {VIEWS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
        <div className="flex flex-col gap-6">
          <EaseMenu value={choice} onChange={change} />
          <EaseCode ease={ease} duration={duration} onDurationChange={setDuration} />
        </div>
      </div>
    </div>
  )
}
