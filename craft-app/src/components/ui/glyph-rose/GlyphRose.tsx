import { Pause, Play } from 'lucide-react'
import { useInView, useReducedMotion } from 'motion/react'
import { useEffect, useEffectEvent, useRef, useState } from 'react'

import { usePlayhead } from '@/hooks'
import { mixUntilReadable, PALETTE, type PaletteColor } from '@/lib/colors'
import { cn } from '@/lib/utils'

import { CodePanel, type CodePanelHandle } from './CodePanel'
import { ROSE_PHASES } from './glyph-rose.code'
import { DURATION, LOOP_HOLD } from './glyph-rose.constants'
import type { GlyphRoseProps, RoseStageHandle } from './glyph-rose.types'

const CODE = ROSE_PHASES.map(({ code }) => code).join('\n')

/** Letters glow on black: what is too dark for that becomes lighter. */
const toGlow = (name: PaletteColor) => mixUntilReadable(PALETTE[name], '#ffffff', '#000000', 5)

/**
 * A rose made of letters. The stem grows line by line, letters stream up around it into a bud, the
 * bud opens and single letters come loose. Every moment depends on the time alone, so the slider
 * can go to any of them, forwards and backwards.
 */
export function GlyphRose({
  color = 'rose',
  leafColor = 'green',
  text = CODE,
  showCode = true,
  turn = 0,
  autoPlay = true,
  loop = false,
  speed = 1,
  className,
  ...props
}: GlyphRoseProps) {
  const root = useRef<HTMLElement>(null)
  const host = useRef<HTMLDivElement>(null)
  const panel = useRef<CodePanelHandle>(null)
  const slider = useRef<HTMLInputElement>(null)
  const readout = useRef<HTMLSpanElement>(null)
  const [stage, setStage] = useState<RoseStageHandle | null>(null)
  const [failed, setFailed] = useState(false)
  const reduced = useReducedMotion() === true
  const inView = useInView(root, { amount: 0.3 })
  const petals = toGlow(color)
  const leaves = toGlow(leafColor)

  const show = (time: number) => {
    panel.current?.show(time)
    const landed = stage?.draw(time)
    if (slider.current) {
      slider.current.value = String(time)
      slider.current.setAttribute('aria-valuetext', `${time.toFixed(1)} seconds`)
    }
    if (readout.current && stage && landed !== undefined) {
      readout.current.textContent = landed.toLocaleString('en')
    }
  }

  const clock = usePlayhead({
    duration: DURATION,
    active: inView && stage !== null,
    autoPlay: autoPlay && !reduced,
    loop,
    hold: LOOP_HOLD,
    speed,
    onFrame: show,
  })

  const firstLook = useEffectEvent(() => ({ colors: { petals, leaves }, turn }))
  useEffect(() => {
    let mounted = true
    let created: RoseStageHandle | undefined
    // three.js loads with the first rose, so other pages never pay for it
    import('./stage/create-glyph-rose-stage')
      .then(({ createGlyphRoseStage }) => {
        if (!mounted || !host.current) return
        created = createGlyphRoseStage({ host: host.current, text, ...firstLook() })
        setStage(created)
      })
      .catch(() => mounted && setFailed(true))
    return () => {
      mounted = false
      created?.dispose()
      setStage(null)
    }
  }, [text])

  // without motion, the first picture is the open rose
  const showNow = useEffectEvent(() => {
    show(clock.move((time) => (reduced && time === 0 ? DURATION : time)))
  })
  useEffect(() => showNow(), [stage, showCode])
  useEffect(() => stage?.setColors({ petals, leaves }), [stage, petals, leaves])
  useEffect(() => stage?.setTurn(turn), [stage, turn])

  return (
    <section
      ref={root}
      aria-label="A rose made of letters"
      data-slot="glyph-rose"
      data-ready={stage !== null || failed}
      data-playing={clock.playing}
      className={cn(
        'flex w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-black text-neutral-100',
        className,
      )}
      {...props}
    >
      <div className="relative aspect-[5/6] w-full">
        {failed ? (
          <p className="absolute inset-0 grid place-items-center p-6 text-sm text-neutral-400">
            This browser cannot show 3D.
          </p>
        ) : (
          <div
            ref={host}
            role="img"
            aria-label="A stem with three leaves grows out of letters, and a rose opens on it."
            className={cn(
              'absolute inset-0 opacity-0 transition-opacity duration-300 ease-out',
              stage && 'opacity-100',
            )}
          />
        )}
      </div>
      {showCode && <CodePanel ref={panel} />}
      <div className="flex items-center gap-3 border-t border-white/12 px-3 py-2">
        <button
          type="button"
          onClick={clock.toggle}
          disabled={failed}
          aria-label={clock.playing ? 'Pause' : 'Play'}
          className="grid size-10 shrink-0 touch-manipulation place-items-center rounded-full bg-white/10 transition-[background-color,scale] duration-150 ease-out outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 active:scale-[0.96] disabled:opacity-40 motion-reduce:transition-none [@media(hover:hover)]:hover:bg-white/15"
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
          aria-label="Moment"
          min={0}
          max={DURATION}
          step={0.05}
          defaultValue={0}
          disabled={failed}
          onChange={(event) => {
            const next = Number(event.target.value)
            clock.seek(next)
            show(next)
          }}
          className="h-10 min-w-0 flex-1 cursor-pointer rounded accent-emerald-300 outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
        />
        <p
          aria-hidden
          className="min-w-12 text-right font-mono text-xs text-neutral-400 tabular-nums sm:min-w-28"
        >
          <span ref={readout} />
          {stage && <span className="max-sm:hidden"> / {stage.total.toLocaleString('en')}</span>}
        </p>
      </div>
    </section>
  )
}
