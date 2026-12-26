import { useReducedMotion } from 'motion/react'
import { useEffect, useEffectEvent, useRef, useState, type KeyboardEvent } from 'react'

import { cn } from '@/lib/utils'

import { MODEL_SHEET } from './model-stage.constants'
import type { ModelProps, ModelSplit, ModelStageHandle, ModelView } from './model-stage.types'

const ARROWS: Record<string, readonly [number, number]> = {
  ArrowLeft: [-24, 0],
  ArrowRight: [24, 0],
  ArrowUp: [0, -24],
  ArrowDown: [0, 24],
}

const VIEW_NAMES: Record<ModelView, string> = {
  angle: 'three quarters',
  front: 'front',
  side: 'side',
  back: 'back',
  sheet: 'front, side, back and three quarters',
}

const SHEET_LABELS: Record<(typeof MODEL_SHEET)[number], string> = {
  front: 'Front',
  side: 'Side',
  back: 'Back',
  angle: 'Angle',
}
const SPLIT_LABELS = ['Mesh', 'Clay', 'Colour']

/** A modeller's grid, as fine and coarse lines in the text colour. */
const GRID = [80, 16]
  .flatMap((step) =>
    ['to right', 'to bottom'].map(
      (way) =>
        `repeating-linear-gradient(${way}, color-mix(in oklab, currentColor 7%, transparent) 0 1px, transparent 1px ${step}px)`,
    ),
  )
  .join(',')

const label = 'text-[0.6875rem] font-medium tracking-wide text-muted-foreground uppercase'
const overlay =
  'pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-200 ease-out motion-reduce:transition-none'

type ModelStageProps<Color extends string, State extends string> = Required<
  Pick<ModelProps<Color, State>, 'color' | 'view' | 'look' | 'state' | 'spin' | 'animated'>
> &
  Omit<ModelProps<Color, State>, 'color' | 'view' | 'look' | 'state' | 'spin' | 'animated'> & {
    /** Name of the element, for `data-slot`. */
    slot: string
    /** The model's `stage/`, loaded only when the first one is shown. */
    load: () => Promise<{
      createStage: (options: {
        host: HTMLElement
        color: Color
        split: ModelSplit
      }) => ModelStageHandle<Color, State>
    }>
    /** How the three looks are cut: `rows` suits a model that is taller than wide. @default 'columns' */
    split?: ModelSplit
    /** What the picture shows, for screen readers: the model, its finish and what it is doing. */
    describe: string
  }

/**
 * The picture of one modelled object: it loads the scene, hands every prop on to it, and draws
 * the labels of the model sheet and of the three looks. Drag it, or use the arrow keys, to turn it.
 */
export function ModelStage<Color extends string, State extends string>({
  slot,
  load,
  describe,
  split = 'columns',
  color,
  view,
  look,
  state,
  spin,
  animated,
  className,
  ...props
}: ModelStageProps<Color, State>) {
  type Stage = ModelStageHandle<Color, State>
  const host = useRef<HTMLDivElement>(null)
  const [stage, setStage] = useState<Stage | null>(null)
  const [failed, setFailed] = useState(false)
  const reduced = useReducedMotion() === true
  const alive = animated && !reduced
  const isSheet = view === 'sheet'
  const isSplit = look === 'split' && !isSheet

  const first = useEffectEvent(() => ({ load, color, split }))

  useEffect(() => {
    let mounted = true
    let created: Stage | undefined
    const { load, color, split } = first()
    // three.js loads with the first model, so other pages never pay for it
    load()
      .then(({ createStage }) => {
        if (!mounted || !host.current) return
        created = createStage({ host: host.current, color, split })
        setStage(created)
      })
      .catch(() => mounted && setFailed(true))
    return () => {
      mounted = false
      created?.dispose()
      setStage(null)
    }
  }, [])

  // the first values are set at once; later ones move
  const settled = useRef<Stage | null>(null)
  const moves = useEffectEvent(() => alive && settled.current === stage)
  useEffect(() => stage?.setColor(color, moves()), [stage, color])
  useEffect(() => stage?.setLook(look), [stage, look])
  useEffect(() => stage?.setAnimated(alive), [stage, alive])
  useEffect(() => stage?.setSpin(spin), [stage, spin])
  useEffect(() => stage?.setState(state, moves()), [stage, state])
  useEffect(() => stage?.setView(view, moves()), [stage, view])
  // one picture and four cannot turn into each other: the change fades in
  useEffect(() => {
    if (moves()) host.current?.animate({ opacity: [0, 1] }, { duration: 220, easing: 'ease-out' })
  }, [isSheet])
  useEffect(() => {
    settled.current = stage
  }, [stage])

  const handleKeyDown = (event: KeyboardEvent) => {
    const step = ARROWS[event.key]
    if (!step) return
    event.preventDefault()
    stage?.turnBy(...step)
  }

  return (
    <div
      data-slot={slot}
      data-ready={stage !== null || failed}
      className={cn(
        'relative isolate aspect-[4/3] w-full overflow-hidden bg-muted text-foreground dark:bg-neutral-700',
        className,
      )}
      {...props}
    >
      <div
        aria-hidden
        className={cn(overlay, isSheet && 'opacity-100')}
        style={{ backgroundImage: GRID }}
      />
      {failed ? (
        <p className="absolute inset-0 grid place-items-center p-6 text-sm text-muted-foreground">
          This browser cannot show 3D.
        </p>
      ) : (
        <div
          ref={host}
          role="img"
          aria-label={`${describe}, seen from the ${VIEW_NAMES[view]}.${isSheet ? '' : ' Use the arrow keys to turn the view.'}`}
          tabIndex={0}
          onKeyDown={handleKeyDown}
          className={cn(
            'absolute inset-0 touch-pan-y outline-none select-none',
            'opacity-0 transition-opacity duration-300 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset',
            !isSheet && 'cursor-grab active:cursor-grabbing',
            stage && 'opacity-100',
          )}
        />
      )}
      <div
        aria-hidden
        data-slot={`${slot}-sheet`}
        className={cn(overlay, 'grid grid-cols-2 grid-rows-2', isSheet && 'opacity-100')}
      >
        {MODEL_SHEET.map((name, index) => (
          <span
            key={name}
            className={cn(
              'border-foreground/10 p-3',
              label,
              index % 2 === 0 && 'border-r',
              index < 2 && 'border-b',
            )}
          >
            {SHEET_LABELS[name]}
          </span>
        ))}
      </div>
      <div
        aria-hidden
        data-slot={`${slot}-split`}
        className={cn(
          overlay,
          'grid',
          split === 'rows' ? 'grid-rows-3' : 'grid-cols-3',
          isSplit && 'opacity-100',
        )}
      >
        {SPLIT_LABELS.map((name, index) => (
          <span
            key={name}
            className={cn(
              'flex items-end border-white/70 p-3',
              label,
              index > 0 && (split === 'rows' ? 'border-t' : 'border-l'),
            )}
          >
            {name}
          </span>
        ))}
      </div>
    </div>
  )
}
