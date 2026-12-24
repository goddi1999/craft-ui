import { useReducedMotion } from 'motion/react'
import { useEffect, useEffectEvent, useRef, useState, type KeyboardEvent } from 'react'

import { cn } from '@/lib/utils'

import { CONTROLLER_SHEET } from './game-controller.constants'
import type { ControllerState, ControllerView, GameControllerProps } from './game-controller.types'
import type { ControllerStage } from './stage'

const ARROWS: Record<string, readonly [number, number]> = {
  ArrowLeft: [-24, 0],
  ArrowRight: [24, 0],
  ArrowUp: [0, -24],
  ArrowDown: [0, 24],
}

const STATE_NAMES: Record<ControllerState, string> = {
  whole: 'at rest',
  apart: 'taken apart',
  playing: 'being played',
  rumble: 'rumbling',
}

const VIEW_NAMES: Record<ControllerView, string> = {
  angle: 'three quarters',
  front: 'front',
  side: 'side',
  back: 'back',
  sheet: 'front, side, back and three quarters',
}

const SHEET_LABELS: Record<(typeof CONTROLLER_SHEET)[number], string> = {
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

/**
 * A game controller, modelled in three.js from a few rounded and turned shapes. Pick a finish, see
 * it from the front, side or back or on a sheet of all views, and show it painted, as clay or with
 * its mesh. Every part can be pulled off, the sticks and buttons can play a round, and it rumbles.
 * Drag it, or use the arrow keys, to turn it.
 */
export function GameController({
  color = 'graphite',
  view = 'angle',
  look = 'colour',
  state = 'whole',
  spin = false,
  animated = true,
  className,
  ...props
}: GameControllerProps) {
  const host = useRef<HTMLDivElement>(null)
  const [stage, setStage] = useState<ControllerStage | null>(null)
  const [failed, setFailed] = useState(false)
  const reduced = useReducedMotion() === true
  const alive = animated && !reduced
  const isSheet = view === 'sheet'
  const isSplit = look === 'split' && !isSheet

  const first = useEffectEvent(() => ({ color }))

  useEffect(() => {
    let mounted = true
    let created: ControllerStage | undefined
    // three.js loads with the first controller, so other pages never pay for it
    import('./stage')
      .then(({ createStage }) => {
        if (!mounted || !host.current) return
        created = createStage({ host: host.current, ...first() })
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
  const settled = useRef<ControllerStage | null>(null)
  const moves = useEffectEvent(() => alive && settled.current === stage)
  useEffect(() => stage?.setColor(color, moves()), [stage, color])
  useEffect(() => stage?.setLook(look), [stage, look])
  useEffect(() => stage?.setAnimated(alive), [stage, alive])
  useEffect(() => stage?.setSpin(spin), [stage, spin])
  useEffect(() => stage?.setState(state, moves()), [stage, state])
  useEffect(() => {
    stage?.setView(view, moves())
  }, [stage, view])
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
      data-slot="game-controller"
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
          aria-label={`A game controller in ${color}, ${STATE_NAMES[state]}, seen from the ${VIEW_NAMES[view]}.${isSheet ? '' : ' Use the arrow keys to turn it.'}`}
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
        data-slot="game-controller-sheet"
        className={cn(overlay, 'grid grid-cols-2 grid-rows-2', isSheet && 'opacity-100')}
      >
        {CONTROLLER_SHEET.map((name, index) => (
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
        data-slot="game-controller-split"
        className={cn(overlay, 'grid grid-cols-3', isSplit && 'opacity-100')}
      >
        {SPLIT_LABELS.map((name, index) => (
          <span
            key={name}
            className={cn('flex items-end border-white/70 p-3', label, index > 0 && 'border-l')}
          >
            {name}
          </span>
        ))}
      </div>
    </div>
  )
}
