import { useReducedMotion } from 'motion/react'
import {
  type KeyboardEvent,
  useEffect,
  useEffectEvent,
  useImperativeHandle,
  useRef,
  useState,
} from 'react'

import { cn } from '@/lib/utils'

import { PAPER_STYLE, themeVars } from './controller-blueprint.constants'
import type { ControllerModelProps, ModelState } from './controller-blueprint.types'
import { ControllerDrawing } from './ControllerDrawing'
import type { ControllerStage } from './stage/create-stage'

/** Seconds. */
const SWEEP = 1.1
const OPEN = 1.1
const MOVE = 1.1

const ARROWS: Record<string, readonly [number, number]> = {
  ArrowLeft: [-24, 0],
  ArrowRight: [24, 0],
  ArrowUp: [0, -24],
  ArrowDown: [0, 24],
}

/**
 * The controller in 3D, modelled in millimetres. It can play a short film, move to any part, come
 * apart and turn into its own line drawing. Drag it, or use the arrow keys, to turn it.
 */
export function ControllerModel({
  look = 'solid',
  finish = 'midnight',
  theme = 'dark',
  open = false,
  defaultView = 'hero',
  autoPlay = false,
  onStateChange,
  className,
  style,
  ref,
  ...props
}: ControllerModelProps) {
  const root = useRef<HTMLDivElement>(null)
  const host = useRef<HTMLDivElement>(null)
  const paper = useRef<HTMLDivElement>(null)
  const [stage, setStage] = useState<ControllerStage | null>(null)
  const [failed, setFailed] = useState(false)
  const reduceMotion = useReducedMotion()

  const handleState = useEffectEvent((state: ModelState) => onStateChange?.(state))
  const firstView = useEffectEvent(() => defaultView)

  useEffect(() => {
    let alive = true
    let created: ControllerStage | undefined
    // three.js loads with the first model, so a page that only has drawings never pays for it
    import('./stage/create-stage')
      .then(({ createStage }) => {
        if (!alive || !host.current || !paper.current) return
        created = createStage({
          host: host.current,
          paper: paper.current,
          view: firstView(),
          onState: handleState,
        })
        setStage(created)
      })
      .catch(() => alive && setFailed(true))
    return () => {
      alive = false
      created?.dispose()
      setStage(null)
    }
  }, [])

  // the first values are set at once; later ones move
  const settled = useRef<ControllerStage | null>(null)
  const pace = useEffectEvent((seconds: number) =>
    reduceMotion || settled.current !== stage ? 0 : seconds,
  )
  useEffect(() => stage?.setTheme(theme), [stage, theme])
  useEffect(() => stage?.setFinish(finish), [stage, finish])
  useEffect(() => stage?.setDrawing(look === 'blueprint', pace(SWEEP)), [stage, look])
  useEffect(() => stage?.setOpen(open, pace(OPEN)), [stage, open])
  useEffect(() => {
    settled.current = stage
  }, [stage])

  useEffect(() => {
    if (!stage || !autoPlay || reduceMotion || !root.current) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        observer.disconnect()
        stage.play()
      },
      { threshold: 0.5 },
    )
    observer.observe(root.current)
    return () => observer.disconnect()
  }, [stage, autoPlay, reduceMotion])

  useImperativeHandle(
    ref,
    () => ({
      play: () => (reduceMotion ? stage?.goTo('hero', 0) : stage?.play()),
      goTo: (view) => stage?.goTo(view, reduceMotion ? 0 : MOVE),
    }),
    [stage, reduceMotion],
  )

  const handleKeyDown = (event: KeyboardEvent) => {
    const step = ARROWS[event.key]
    if (!step) return
    event.preventDefault()
    stage?.turnBy(...step)
  }

  return (
    <div
      ref={root}
      data-slot="controller-model"
      data-ready={stage !== null || failed}
      className={cn('relative isolate aspect-[4/3] w-full overflow-hidden', className)}
      style={{
        background: 'radial-gradient(circle at 50% 42%, #141c2c, #05070b 72%)',
        ...themeVars(theme),
        ...style,
      }}
      {...props}
    >
      <div
        ref={paper}
        aria-hidden
        className="absolute inset-0"
        style={{ ...PAPER_STYLE, clipPath: 'inset(0 100% 0 0)' }}
      />
      {failed ? (
        <ControllerDrawing
          theme={theme}
          dimensions={false}
          className="absolute inset-0 size-full p-8"
        />
      ) : (
        <div
          ref={host}
          role="img"
          aria-label="3D model of a game controller. Use the arrow keys to turn it."
          tabIndex={0}
          onKeyDown={handleKeyDown}
          className={cn(
            'absolute inset-0 cursor-grab touch-pan-y outline-none select-none active:cursor-grabbing',
            'opacity-0 transition-opacity duration-500 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset',
            stage && 'opacity-100',
          )}
        />
      )}
    </div>
  )
}
