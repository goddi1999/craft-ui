import { animate, type AnimationPlaybackControls } from 'motion/react'
import { useEffect, useRef, useState, type RefObject } from 'react'

import { BUILD, FLIGHT } from './node-tree.constants'
import type { BuildPlan } from './node-tree.layout'

type Ease = (progress: number) => number

const progressAt = (clock: number, start: number, length: number) =>
  Math.min(1, Math.max(0, (clock - start) / length))

/** One card on its way down. `--in` fades its layers one by one: a faded parent would go flat. */
function drawCard(card: HTMLElement, progress: number, ease: Ease) {
  const flight = card.querySelector<HTMLElement>('[data-flight]')
  if (!flight) return
  const away = 1 - ease(progress)
  // an ease that overshoots may not push the card through the floor
  flight.style.transform =
    progress === 1
      ? ''
      : `translateZ(${Math.max(0, FLIGHT.height * away)}px) rotateX(${FLIGHT.tip * away}deg)`
  card.style.setProperty('--in', String(Math.min(1, progress * 4)))
}

/** The line draws itself; the dashes only exist while it does, as in the blueprint. */
function drawEdge(edge: SVGElement, progress: number) {
  const eased = 1 - (1 - progress) ** 3
  edge.style.opacity = progress === 0 ? '0' : ''
  edge.style.strokeDasharray = progress === 1 ? '' : '1'
  edge.style.strokeDashoffset = progress === 1 ? '' : String(1 - eased)
}

/** One clock for the whole build: every card and line reads its own part of it. */
export function useBuild(scene: RefObject<HTMLElement | null>, plan: BuildPlan, ease: Ease) {
  const [built, setBuilt] = useState(false)
  const clock = useRef<AnimationPlaybackControls | null>(null)

  const draw = (time: number) => {
    scene.current?.querySelectorAll<HTMLElement>('[data-node-id]').forEach((card) => {
      const start = plan.nodes.get(card.dataset.nodeId ?? '') ?? 0
      drawCard(card, progressAt(time, start, BUILD.flight), ease)
    })
    scene.current?.querySelectorAll<SVGElement>('[data-edge-id]').forEach((edge) => {
      const start = plan.edges.get(edge.dataset.edgeId ?? '') ?? 0
      drawEdge(edge, progressAt(time, start, BUILD.edge))
    })
  }

  const build = (animated: boolean) => {
    clock.current?.stop()
    if (!animated) {
      draw(plan.total)
      setBuilt(true)
      return
    }
    setBuilt(false)
    draw(0)
    clock.current = animate(0, plan.total, {
      duration: plan.total,
      ease: 'linear',
      onUpdate: draw,
      onComplete: () => setBuilt(true),
    })
  }

  useEffect(() => () => clock.current?.stop(), [])

  return { built, build }
}
