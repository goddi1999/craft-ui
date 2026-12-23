import { useReducedMotion } from 'motion/react'
import { useEffect, useEffectEvent, useRef, useState, type KeyboardEvent } from 'react'

import { cn } from '@/lib/utils'

import type { BuddySitProps } from './buddy-sit.types'
import type { SitStage } from './stage'

const ARROWS: Record<string, readonly [number, number]> = {
  ArrowLeft: [-24, 0],
  ArrowRight: [24, 0],
  ArrowUp: [0, -24],
  ArrowDown: [0, 24],
}

/**
 * The mushroom buddy and a wooden stool. It hops up backwards and lands on the seat, in the eight
 * poses of an animator's sheet, then rests there and kicks its feet; it can get off again. Drag it,
 * or use the arrow keys, to see it from another side.
 */
export function BuddySit({
  seated = true,
  onSettled,
  frame,
  pace = 1,
  color = 'amber',
  skin = 'ink',
  expression = 'happy',
  wood = 'honey',
  animated = true,
  className,
  ...props
}: BuddySitProps) {
  const host = useRef<HTMLDivElement>(null)
  const [stage, setStage] = useState<SitStage | null>(null)
  const [failed, setFailed] = useState(false)
  const reduced = useReducedMotion() === true
  const alive = animated && !reduced

  const first = useEffectEvent(() => ({ expression, wood, seated }))
  const handleSettled = useEffectEvent((now: boolean) => onSettled?.(now))

  useEffect(() => {
    let mounted = true
    let created: SitStage | undefined
    // three.js loads with the first buddy, so other pages never pay for it
    import('./stage')
      .then(({ createStage }) => {
        if (!mounted || !host.current) return
        created = createStage({ host: host.current, ...first(), onSettled: handleSettled })
        setStage(created)
      })
      .catch(() => mounted && setFailed(true))
    return () => {
      mounted = false
      created?.dispose()
      setStage(null)
    }
  }, [])

  const opened = useRef<SitStage | null>(null)
  useEffect(() => stage?.setAnimated(alive), [stage, alive])
  useEffect(() => stage?.setColors(color, skin), [stage, color, skin])
  useEffect(() => stage?.setExpression(expression), [stage, expression])
  useEffect(() => stage?.setWood(wood), [stage, wood])
  useEffect(() => stage?.setPace(pace), [stage, pace])
  useEffect(() => stage?.setFrame(frame ?? null), [stage, frame])
  useEffect(() => {
    // the first time it shows how it gets there
    stage?.setSeated(seated, opened.current !== stage)
    opened.current = stage
  }, [stage, seated])

  const handleKeyDown = (event: KeyboardEvent) => {
    const step = ARROWS[event.key]
    if (!step) return
    event.preventDefault()
    stage?.turnBy(...step)
  }

  return (
    <div
      data-slot="buddy-sit"
      data-ready={stage !== null || failed}
      className={cn(
        'relative isolate aspect-[4/3] w-full overflow-hidden bg-muted dark:bg-neutral-700',
        className,
      )}
      {...props}
    >
      {failed ? (
        <p className="absolute inset-0 grid place-items-center p-6 text-sm text-muted-foreground">
          This browser cannot show 3D.
        </p>
      ) : (
        <div
          ref={host}
          role="img"
          aria-label={`A toy in a knitted hat ${seated ? 'sitting on' : 'standing in front of'} a three-legged wooden stool. Use the arrow keys to turn the picture.`}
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
