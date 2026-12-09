import { Minus, Pause, Play, Plus } from 'lucide-react'
import { useMemo, useRef, useState, type PointerEvent } from 'react'
import { useReducedMotion } from 'motion/react'

import { cn } from '@/lib/utils'

import { LABELS, SHAPES } from './point-cloud-morph.constants'
import { buildShape } from './point-cloud-morph.shapes'
import type { PointCloudMorphProps, PointCloudShape } from './point-cloud-morph.types'
import { usePointCloud } from './use-point-cloud'

const HUD = 'pointer-events-none absolute font-mono text-[10px] tracking-[0.18em] uppercase'
const CONTROL =
  'pointer-events-auto grid h-7 min-w-7 place-items-center rounded-full px-2 text-white/70 outline-none transition-[background-color,color,scale] duration-150 ease-out hover:bg-white/10 hover:text-white focus-visible:ring-2 focus-visible:ring-white/60 active:scale-[0.94]'

/** Controls sit on the stage; pressing one must not start an orbit drag. */
const keepOffStage = (event: PointerEvent) => event.stopPropagation()

/**
 * A lidar-style point cloud that morphs between scenes: a building scanned in, a tower, a truss
 * hall and a terrain. Points break up into a swirling cloud and gather into the next shape (the
 * terrain rains down, centre first). Drag to orbit (the cloud follows the pointer and a flick
 * glides on), pinch or ⌘-scroll to zoom, arrow keys to step through the scenes, Space to hold the
 * current one. Canvas 2D and plain math: no 3D library.
 */
export function PointCloudMorph({
  shapes = SHAPES,
  shape,
  defaultShape,
  onShapeChange,
  autoPlay = 3200,
  paused,
  defaultPaused = false,
  onPausedChange,
  particles = 12000,
  color = '#ffffff',
  accent = '#9db8ff',
  hud = true,
  labels,
  height = 560,
  className,
  style,
  ...props
}: PointCloudMorphProps) {
  const reduced = useReducedMotion() ?? false
  const canvas = useRef<HTMLCanvasElement>(null)
  const readout = useRef<HTMLSpanElement>(null)
  const scan = useRef<HTMLSpanElement>(null)
  const [own, setOwn] = useState<PointCloudShape>(defaultShape ?? shapes[0] ?? 'building')
  const [ownPaused, setOwnPaused] = useState(defaultPaused)
  const holding = paused ?? ownPaused
  const active = shape ?? own
  const index = Math.max(0, shapes.indexOf(active))

  const clouds = useMemo(
    () => shapes.map((name) => buildShape(name, particles)),
    [shapes, particles],
  )

  const select = (next: PointCloudShape) => {
    if (shape === undefined) setOwn(next)
    onShapeChange?.(next)
  }
  const step = (direction: 1 | -1) =>
    select(shapes[(index + direction + shapes.length) % shapes.length])
  const togglePause = () => {
    if (paused === undefined) setOwnPaused(!holding)
    onPausedChange?.(!holding)
  }

  const { zoom, ...handlers } = usePointCloud({
    canvas,
    clouds,
    index,
    autoPlay,
    paused: holding,
    color,
    accent,
    reduced,
    readout,
    scan,
    onAdvance: () => step(1),
    onStep: step,
    onTogglePause: togglePause,
  })

  const label = labels?.[active] ?? LABELS[active]

  return (
    <div
      {...props}
      {...handlers}
      data-slot="point-cloud-morph"
      role="img"
      aria-roledescription="point cloud"
      aria-label={`${label}. Drag to orbit, pinch or Command-scroll to zoom, arrow keys to change scene, Space to ${holding ? 'play' : 'pause'}.`}
      tabIndex={0}
      className={cn(
        'relative cursor-grab touch-none overflow-hidden rounded-3xl bg-black outline-none select-none focus-visible:ring-2 focus-visible:ring-ring active:cursor-grabbing',
        className,
      )}
      style={{ height, ...style }}
    >
      <canvas ref={canvas} aria-hidden className="absolute inset-0 size-full" />
      {hud ? (
        <>
          <span className={cn(HUD, 'top-4 left-5 text-white/70')}>{label}</span>
          <span className={cn(HUD, 'top-4 right-5 flex flex-col items-end gap-1 text-white/70')}>
            <span ref={readout} />
            <span ref={scan} className="text-white/45" />
          </span>
          <span className={cn(HUD, 'right-5 bottom-12 text-white/45')}>
            Drag to orbit / pinch to zoom
          </span>
          <div className={cn(HUD, 'bottom-3 left-4 flex items-center gap-1')}>
            <button
              type="button"
              onPointerDown={keepOffStage}
              onClick={togglePause}
              aria-label={holding ? 'Play scenes' : 'Hold this scene'}
              aria-pressed={holding}
              className={CONTROL}
            >
              {holding ? (
                <Play className="size-3.5" aria-hidden />
              ) : (
                <Pause className="size-3.5" aria-hidden />
              )}
            </button>
            {shapes.map((name, at) => (
              <button
                key={name}
                type="button"
                onPointerDown={keepOffStage}
                onClick={() => select(name)}
                aria-label={labels?.[name] ?? LABELS[name]}
                aria-current={at === index || undefined}
                className={cn(CONTROL, at === index ? 'text-white' : 'text-white/35')}
              >
                {String(at + 1).padStart(2, '0')}
              </button>
            ))}
          </div>
          <div className={cn(HUD, 'right-4 bottom-3 flex items-center gap-1')}>
            <button
              type="button"
              onPointerDown={keepOffStage}
              onClick={() => zoom(-1)}
              aria-label="Zoom out"
              className={CONTROL}
            >
              <Minus className="size-3.5" aria-hidden />
            </button>
            <button
              type="button"
              onPointerDown={keepOffStage}
              onClick={() => zoom(1)}
              aria-label="Zoom in"
              className={CONTROL}
            >
              <Plus className="size-3.5" aria-hidden />
            </button>
          </div>
        </>
      ) : null}
    </div>
  )
}
