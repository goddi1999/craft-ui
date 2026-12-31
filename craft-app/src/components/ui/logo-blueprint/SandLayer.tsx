import { useMemo } from 'react'

import { usePart } from '@/components/ui/hello-film'
import type { VoiceSandGrain } from '@/components/ui/voice-sand'

import { HALF_STAGE, LENGTH, type Plan, SAND } from './logo-blueprint.constants'
import { lightAt, type Pose, sidePath } from './logo-blueprint.motion'
import { createBrush, createSand, flightAt, leftAt, pileAt, windsOf } from './logo-blueprint.sand'
import type { BlueprintLogo, BlueprintSandColor } from './logo-blueprint.types'

type SandLayerProps = {
  logo: BlueprintLogo
  plan: Plan
  pose: (frame: number) => Pose
  /** Size of the mark and of the word while each is filled. */
  scales: { mark: number; word: number }
  grain: VoiceSandGrain
  color: BlueprintSandColor
}

/**
 * A pile of sand whose grains fly into the outlines and fill them from the foot up. The pile loses
 * what the letters gain. It lies over the film as a canvas: that many grains are too much for SVG.
 */
export function SandLayer({ logo, plan, pose, scales, grain, color }: SandLayerProps) {
  const { mark, word } = plan
  // a few thousand grains: worked out once, not with every change of a switch
  const grains = useMemo(
    () =>
      createSand(
        logo,
        [
          { paths: [logo.mark], pass: mark, scale: scales.mark },
          ...(word ? [{ paths: logo.letters ?? [], pass: word, scale: scales.word }] : []),
        ],
        grain,
      ),
    [logo, mark, word, scales.mark, scales.word, grain],
  )

  const canvas = usePart<HTMLCanvasElement>(0, Infinity, (frame, element) => {
    const context = element.getContext('2d')
    if (!context) return
    const width = Math.round(element.clientWidth * Math.min(window.devicePixelRatio, 2))
    const height = Math.round((width * HALF_STAGE.height) / HALF_STAGE.width)
    if (element.width !== width || element.height !== height) {
      element.width = width
      element.height = height
    }
    const scale = width / HALF_STAGE.width
    context.setTransform(scale, 0, 0, scale, 0, 0)
    context.clearRect(0, 0, HALF_STAGE.width, HALF_STAGE.height)
    const paint = createBrush(context, grain, color, frame)

    const left = leftAt(grains, frame)
    const winds = windsOf(word ? [mark, word] : [mark])
    const cell = SAND.cell[grain]
    if (left > 0) {
      for (let x = cell.x / 2; x < HALF_STAGE.width; x += cell.x) {
        const high = pileAt(x, frame, left, winds)
        for (let y = cell.y * 0.55; y < high; y += cell.y) {
          const roll = Math.abs(Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1
          const weight = Math.min(1, (high - y) / (cell.y * 5))
          context.globalAlpha = Math.min(1, 0.25 + weight)
          paint(x, HALF_STAGE.height - y, { high: y / SAND.pileHeight, roll, weight })
        }
      }
    }
    context.globalAlpha = 1

    const { left: originX, top: originY, scale: size } = pose(frame)
    for (const pass of new Set(grains.map((item) => item.pass))) {
      // behind the light the sand has become the logo
      if (frame >= pass.lightAt + LENGTH.light) continue
      context.save()
      context.clip(new Path2D(sidePath(lightAt(frame, pass.lightAt) + SAND.barHalf, 'below')))
      for (const item of grains) {
        if (item.pass !== pass) continue
        if (item.from > frame) break
        const home = { x: originX + item.x * size, y: originY + item.y * size }
        const at = frame >= item.to ? home : flightAt(item, home.x, home.y, frame)
        paint(at.x, at.y, { high: item.high, roll: item.roll, weight: 0.55 })
      }
      context.restore()
    }
  })

  return (
    <canvas
      ref={canvas}
      data-slot="logo-blueprint-sand"
      aria-hidden
      className="pointer-events-none absolute inset-0 size-full"
    />
  )
}
