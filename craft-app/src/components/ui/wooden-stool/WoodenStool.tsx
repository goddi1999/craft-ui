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

import { STOOL_BLUEPRINTS, STOOL_GRAIN, STOOL_HEIGHT } from './wooden-stool.constants'
import type { StoolState, WoodenStoolProps } from './wooden-stool.types'
import type { StoolStage } from './stage'

const ARROWS: Record<string, readonly [number, number]> = {
  ArrowLeft: [-24, 0],
  ArrowRight: [24, 0],
  ArrowUp: [0, -24],
  ArrowDown: [0, 24],
}

const STATE_NAMES: Record<StoolState, string> = {
  whole: 'standing',
  apart: 'taken apart',
  loaded: 'carrying a heavy weight',
  broken: 'broken into pieces',
}

const PAPER = [100, 20]
  .flatMap((step) =>
    ['to right', 'to bottom'].map(
      (way) =>
        `repeating-linear-gradient(${way}, color-mix(in oklab, var(--stool-ink) 9%, transparent) 0 1px, transparent 1px ${step}px)`,
    ),
  )
  .join(',')

/**
 * A wooden stool, modelled in three.js, in satin wood whose grain is worked out by a shader. It can
 * be taken apart, carry a heavy weight that lands on it, or break and fall into its pieces, and it
 * can be shown as the blueprint of its shapes. Drag it, or use the arrow keys, to turn it.
 */
export function WoodenStool({
  shape = 'classic',
  wood = 'honey',
  grain = STOOL_GRAIN.default,
  height = STOOL_HEIGHT.default,
  state = 'whole',
  look = 'wood',
  theme = 'blue',
  spin = false,
  animated = true,
  className,
  style,
  ...props
}: WoodenStoolProps) {
  const host = useRef<HTMLDivElement>(null)
  const [stage, setStage] = useState<StoolStage | null>(null)
  const [failed, setFailed] = useState(false)
  const reduced = useReducedMotion() === true
  const alive = animated && !reduced

  const first = useEffectEvent(() => ({ wood, height, shape }))

  useEffect(() => {
    let mounted = true
    let created: StoolStage | undefined
    // three.js loads with the first stool, so other pages never pay for it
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
  const settled = useRef<StoolStage | null>(null)
  const moves = useEffectEvent(() => alive && settled.current === stage)
  useEffect(() => stage?.setWood(wood), [stage, wood])
  useEffect(() => stage?.setGrain(grain), [stage, grain])
  useEffect(() => stage?.setBuild(height, shape), [stage, height, shape])
  useEffect(() => stage?.setLook(look), [stage, look])
  useEffect(() => stage?.setTheme(theme), [stage, theme])
  useEffect(() => stage?.setAnimated(alive), [stage, alive])
  useEffect(() => stage?.setSpin(spin), [stage, spin])
  useEffect(() => stage?.setState(state, moves()), [stage, state])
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
      data-slot="wooden-stool"
      data-ready={stage !== null || failed}
      className={cn(
        'relative isolate aspect-[4/3] w-full overflow-hidden bg-muted dark:bg-neutral-700',
        className,
      )}
      style={
        {
          '--stool-paper': STOOL_BLUEPRINTS[theme].paper,
          '--stool-ink': STOOL_BLUEPRINTS[theme].ink,
          ...style,
        } as CSSProperties
      }
      {...props}
    >
      <div
        aria-hidden
        className={cn(
          'absolute inset-0 bg-(--stool-paper) opacity-0 transition-opacity duration-200 ease-out motion-reduce:transition-none',
          look === 'blueprint' && 'opacity-100',
        )}
        style={{ backgroundImage: PAPER }}
      />
      {failed ? (
        <p className="absolute inset-0 grid place-items-center p-6 text-sm text-muted-foreground">
          This browser cannot show 3D.
        </p>
      ) : (
        <div
          ref={host}
          role="img"
          aria-label={`A wooden stool in ${wood}, ${STATE_NAMES[state]}. Use the arrow keys to turn it.`}
          tabIndex={0}
          onKeyDown={handleKeyDown}
          className={cn(
            'absolute inset-0 cursor-grab touch-pan-y outline-none select-none active:cursor-grabbing',
            'opacity-0 transition-opacity duration-300 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset',
            stage && 'opacity-100',
          )}
        />
      )}
    </div>
  )
}
