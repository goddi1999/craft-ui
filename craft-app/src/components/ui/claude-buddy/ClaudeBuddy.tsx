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

import { ClaudeLabels } from './ClaudeLabels'
import { BLUEPRINT_COLORS } from './claude-buddy.constants'
import type { ClaudeBuddyProps } from './claude-buddy.types'
import type { ClaudeStage } from './stage'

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
        `repeating-linear-gradient(${way}, color-mix(in oklab, var(--claude-ink) 9%, transparent) 0 1px, transparent 1px ${step}px)`,
    ),
  )
  .join(',')

/**
 * The Claude icon as a 3D block figure, modelled in three.js. He has thirteen moods, walks on the
 * spot in five ways, and can turn into the blueprint of his shapes. Drag him, or use the arrow
 * keys, to turn him.
 */
export function ClaudeBuddy({
  expression = 'neutral',
  walk = 'none',
  pace = 1,
  color = 'claude',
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
}: ClaudeBuddyProps) {
  const host = useRef<HTMLDivElement>(null)
  const paper = useRef<HTMLDivElement>(null)
  const lines = useRef<SVGSVGElement>(null)
  const [stage, setStage] = useState<ClaudeStage | null>(null)
  const [failed, setFailed] = useState(false)
  const reduced = useReducedMotion() === true
  const alive = animated && !reduced

  const first = useEffectEvent(() => ({ expression, view }))

  useEffect(() => {
    let mounted = true
    let created: ClaudeStage | undefined
    // three.js loads with the first figure, so other pages never pay for it
    import('./stage')
      .then(({ createStage }) => {
        if (!mounted || !host.current || !paper.current) return
        created = createStage({
          host: host.current,
          paper: paper.current,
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
  const settled = useRef<ClaudeStage | null>(null)
  const over = useEffectEvent((seconds: number) =>
    reduced || settled.current !== stage ? 0 : seconds,
  )
  useEffect(() => stage?.setColors(color, eyeColor), [stage, color, eyeColor])
  useEffect(() => stage?.setAnimated(alive), [stage, alive])
  useEffect(() => stage?.setExpression(expression), [stage, expression])
  useEffect(() => stage?.setWalk(walk, pace), [stage, walk, pace])
  useEffect(() => stage?.setTheme(theme), [stage, theme])
  useEffect(() => stage?.setBlueprint(look === 'blueprint', over(SWEEP)), [stage, look])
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
      data-slot="claude-buddy"
      data-ready={stage !== null || failed}
      className={cn(
        '@container relative isolate aspect-[4/3] w-full overflow-hidden bg-muted dark:bg-neutral-700',
        className,
      )}
      style={
        {
          '--claude-paper': BLUEPRINT_COLORS[theme].paper,
          '--claude-ink': BLUEPRINT_COLORS[theme].ink,
          ...style,
        } as CSSProperties
      }
      {...props}
    >
      <div
        ref={paper}
        aria-hidden
        className="absolute inset-0 bg-(--claude-paper)"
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
          aria-label={`The Claude figure, looking ${expression}${alive && walk !== 'none' ? ' and walking on the spot' : ''}. Use the arrow keys to turn him.`}
          tabIndex={0}
          onKeyDown={handleKeyDown}
          className={cn(
            'absolute inset-0 cursor-grab touch-pan-y outline-none select-none active:cursor-grabbing',
            'opacity-0 transition-opacity duration-300 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset',
            stage && 'opacity-100',
          )}
        />
      )}
      <ClaudeLabels
        shown={labels && look === 'blueprint' && view !== 'sheet' && stage !== null}
        linesRef={lines}
      />
    </div>
  )
}
