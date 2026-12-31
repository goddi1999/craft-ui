import { useReducedMotion } from 'motion/react'
import {
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from 'react'

import { cn } from '@/lib/utils'

import { BuddyLabels } from './BuddyLabels'
import { BLUEPRINT_COLORS } from './mushroom-buddy.constants'
import type { MushroomBuddyProps } from './mushroom-buddy.types'
import type { BuddyStage } from './stage'

/** Seconds. */
const SWEEP = 0.9
const OPEN = 0.8
const TURN = 0.7

const ARROWS: Record<string, readonly [number, number]> = {
  ArrowLeft: [-24, 0],
  ArrowRight: [24, 0],
  ArrowUp: [0, -24],
  ArrowDown: [0, 24],
}

const PAPER = [100, 20]
  .flatMap((step) =>
    ['to right', 'to bottom'].map(
      (way) =>
        `repeating-linear-gradient(${way}, color-mix(in oklab, var(--buddy-ink) 9%, transparent) 0 1px, transparent 1px ${step}px)`,
    ),
  )
  .join(',')

/**
 * A vinyl toy in a round woollen hat, modelled in three.js from a handful of simple shapes. It has
 * seventeen moods, one of them a shock take, walks on the spot in five ways, sits or lies down,
 * and can turn into the blueprint of those shapes, or into its own drawing on a dark board.
 * Drag it, or use the arrow keys, to turn it.
 */
export function MushroomBuddy({
  expression = 'happy',
  replay,
  onShockEnd,
  draw,
  onDrawEnd,
  drawChanges = false,
  walk = 'none',
  pace = 1,
  color = 'amber',
  skin = 'ink',
  eyeColor = 'auto',
  look = 'solid',
  theme = 'blue',
  labels = true,
  open = false,
  view = 'angle',
  animated = true,
  className,
  style,
  ...props
}: MushroomBuddyProps) {
  const host = useRef<HTMLDivElement>(null)
  const paper = useRef<HTMLDivElement>(null)
  const board = useRef<HTMLCanvasElement>(null)
  const lines = useRef<SVGSVGElement>(null)
  const [stage, setStage] = useState<BuddyStage | null>(null)
  const [failed, setFailed] = useState(false)
  const reduced = useReducedMotion() === true
  const alive = animated && !reduced

  const first = useEffectEvent(() => ({ expression, view }))

  useEffect(() => {
    let mounted = true
    let created: BuddyStage | undefined
    // three.js loads with the first buddy, so other pages never pay for it
    import('./stage')
      .then(({ createStage }) => {
        if (!mounted || !host.current || !paper.current || !board.current) return
        created = createStage({
          host: host.current,
          paper: paper.current,
          board: board.current,
          ...first(),
          onAnchors: (points) =>
            points.forEach(({ x, y }, i) => {
              const line = lines.current?.children[i]
              line?.setAttribute('x2', x.toFixed(1))
              line?.setAttribute('y2', y.toFixed(1))
            }),
        })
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
  const settled = useRef<BuddyStage | null>(null)
  const over = useEffectEvent((seconds: number) =>
    reduced || settled.current !== stage ? 0 : seconds,
  )
  useEffect(() => stage?.setAnimated(alive), [stage, alive])
  const isDrawn = useEffectEvent(() => drawChanges && !reduced && settled.current === stage)
  // all at once, so that the stage can tell a new hat from a new character
  useEffect(
    () => stage?.setCharacter({ color, skin, eyeColor, expression }, isDrawn()),
    [stage, color, skin, eyeColor, expression],
  )
  const ended = useEffectEvent(() => onShockEnd?.())
  useEffect(() => {
    // not the buddy that arrives shocked: only a change sets the take off
    if (expression === 'shocked' && settled.current === stage) stage?.shock(() => ended())
  }, [stage, expression, replay])
  const drawn = useEffectEvent(() =>
    stage?.drawBuddy({ still: reduced, onEnd: () => onDrawEnd?.() }),
  )
  useEffect(() => {
    // the first number is where counting starts, not a wish to be drawn
    if (draw !== undefined && settled.current === stage) drawn()
  }, [stage, draw])
  useEffect(() => stage?.setWalk(walk, pace), [stage, walk, pace])
  useEffect(() => stage?.setTheme(theme), [stage, theme])
  useEffect(() => stage?.setBlueprint(look === 'blueprint', over(SWEEP)), [stage, look])
  useEffect(() => stage?.setSoftBlueprint(look === 'soft-blueprint', over(1) === 0), [stage, look])
  useEffect(() => stage?.setOpen(open, over(OPEN)), [stage, open])
  useEffect(() => stage?.setView(view, over(TURN)), [stage, view])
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
      data-slot="mushroom-buddy"
      data-ready={stage !== null || failed}
      className={cn(
        '@container relative isolate aspect-[4/3] w-full overflow-hidden bg-muted dark:bg-neutral-700',
        className,
      )}
      style={
        {
          '--buddy-paper': BLUEPRINT_COLORS[theme].paper,
          '--buddy-ink': BLUEPRINT_COLORS[theme].ink,
          ...style,
        } as CSSProperties
      }
      {...props}
    >
      <div
        ref={paper}
        aria-hidden
        className="absolute inset-0 bg-(--buddy-paper)"
        style={{ backgroundImage: PAPER, clipPath: 'inset(0 100% 0 0)' }}
      />
      {failed ? (
        <p className="absolute inset-0 grid place-items-center p-6 text-sm text-muted-foreground">
          This browser cannot show 3D.
        </p>
      ) : (
        <div
          ref={host}
          role="img"
          aria-label={`A toy in a knitted hat, looking ${expression}${walk === 'sit' ? ' and sitting' : walk === 'lie' ? ' and lying on its back' : alive && walk !== 'none' ? ' and walking on the spot' : ''}. Use the arrow keys to turn it.`}
          tabIndex={0}
          onKeyDown={handleKeyDown}
          className={cn(
            'absolute inset-0 cursor-grab touch-pan-y outline-none select-none active:cursor-grabbing',
            'opacity-0 transition-opacity duration-300 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset',
            stage && 'opacity-100',
          )}
        />
      )}
      <BuddyLabels
        shown={labels && look === 'blueprint' && view !== 'sheet' && stage !== null}
        linesRef={lines}
      />
      <canvas ref={board} aria-hidden className="pointer-events-none absolute inset-0 size-full" />
    </div>
  )
}
