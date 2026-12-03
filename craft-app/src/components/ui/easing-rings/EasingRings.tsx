import { useInView, useReducedMotion } from 'motion/react'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'

import { cn } from '@/lib/utils'

import { COLORS, CURVES } from './easing-rings.constants'
import type { EasingRingsCurve, EasingRingsProps } from './easing-rings.types'
import { CurvePicker, PlayButton } from './easing-rings-parts'
import { RingsScene } from './rings-scene'

/**
 * An easing visualiser: arrows drop onto a radius with the chosen curve, the floor tilts into an
 * ellipse and a card shaped like the curve's speed sweeps round, leaving a radial field where
 * each arrow's length and colour is the speed at that moment.
 */
export function EasingRings({
  defaultCurve = 'ease-out',
  autoPlay = true,
  spokes = 56,
  rings = 11,
  slowdown = 1,
  onCurveChange,
  className,
}: EasingRingsProps) {
  const reduced = useReducedMotion() ?? false
  const rootRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const sceneRef = useRef<RingsScene | null>(null)
  const curveRef = useRef(defaultCurve)
  const builtRef = useRef(false)
  const inView = useInView(rootRef, { once: true, amount: 0.4 })
  const [curve, setCurve] = useState(defaultCurve)
  const [playing, setPlaying] = useState(false)

  // one scene for the canvas; it draws itself and reports when it starts and stops
  useLayoutEffect(() => {
    const canvas = canvasRef.current
    const stage = stageRef.current
    if (!canvas || !stage) return
    const scene = new RingsScene(canvas, curveRef.current, spokes, rings)
    scene.onPlayingChange = setPlaying
    sceneRef.current = scene
    // a rebuild (new spoke or ring count) shows the settled field straight away
    if (builtRef.current) scene.settle()
    builtRef.current = true
    const observer = new ResizeObserver(() =>
      scene.resize(stage.clientWidth, stage.clientHeight, Math.min(2, window.devicePixelRatio || 1)),
    )
    observer.observe(stage)
    return () => {
      observer.disconnect()
      scene.destroy()
      sceneRef.current = null
    }
  }, [spokes, rings])

  useEffect(() => {
    const scene = sceneRef.current
    if (!scene) return
    scene.reduced = reduced
    scene.slowdown = slowdown
  }, [reduced, slowdown])

  useEffect(() => {
    if (!inView) return
    const scene = sceneRef.current
    if (!scene) return
    if (autoPlay) scene.play()
    else scene.finish()
  }, [inView, autoPlay])

  const pick = (next: EasingRingsCurve) => {
    setCurve(next)
    curveRef.current = next
    sceneRef.current?.switchTo(next)
    onCurveChange?.(next)
  }

  const toggle = () => {
    const scene = sceneRef.current
    if (!scene) return
    if (scene.playing) scene.finish()
    else scene.play()
  }

  return (
    <div
      ref={rootRef}
      data-slot="easing-rings"
      className={cn('flex w-full flex-col overflow-hidden rounded-2xl text-white', className)}
      style={{ backgroundColor: COLORS.stage }}
    >
      <div ref={stageRef} className="relative aspect-[4/3] w-full">
        <canvas
          ref={canvasRef}
          role="img"
          aria-label={`${CURVES[curve].label}: arrows from the rim to the centre, longer and more violet where the motion is faster`}
          className="absolute inset-0 size-full"
        />
      </div>
      <div className="relative flex items-center justify-center px-4 pb-5">
        <CurvePicker value={curve} onChange={pick} />
        <div className="absolute right-4">
          <PlayButton playing={playing} onClick={toggle} />
        </div>
      </div>
    </div>
  )
}
