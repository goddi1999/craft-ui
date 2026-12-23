import type { AgentSize } from '@/components/ui/agent-studio'

import { DRAG, INSET, LIFT, PERSPECTIVE } from './node-tree.constants'
import type { Angles, Box, Pose } from './node-tree.types'

const RADIANS = Math.PI / 180
const clamp = (value: number, [low, high]: readonly [number, number]) =>
  Math.min(high, Math.max(low, value))

type Point3 = { x: number; y: number; z: number }

/** Where a point ends up on screen; the same sums as the CSS transform in `toTransform`. */
function project({ x, y, z }: Point3, { lift, turn, spin }: Angles, zoom: number) {
  const [a, b, c] = [lift * RADIANS, turn * RADIANS, spin * RADIANS]
  const x1 = x * Math.cos(c) - y * Math.sin(c)
  const y1 = x * Math.sin(c) + y * Math.cos(c)
  const x2 = x1 * Math.cos(b) + z * Math.sin(b)
  const z2 = z * Math.cos(b) - x1 * Math.sin(b)
  const y3 = y1 * Math.cos(a) - z2 * Math.sin(a)
  const depth = (y1 * Math.sin(a) + z2 * Math.cos(a)) * zoom
  // nothing may come so close to the eye that it fills the picture
  if (depth > PERSPECTIVE * 0.7) return null
  const scale = (zoom * PERSPECTIVE) / (PERSPECTIVE - depth)
  return { x: x2 * scale, y: y3 * scale }
}

function outline(box: Box, angles: Angles, zoom: number) {
  const corners = [-1, 1].flatMap((sideX) =>
    [-1, 1].flatMap((sideY) =>
      [0, LIFT.active].map((z) =>
        project({ x: (sideX * box.width) / 2, y: (sideY * box.height) / 2, z }, angles, zoom),
      ),
    ),
  )
  if (corners.some((corner) => corner === null)) return null
  const points = corners.filter((corner) => corner !== null)
  const xs = points.map((point) => point.x)
  const ys = points.map((point) => point.y)
  return {
    left: Math.min(...xs),
    right: Math.max(...xs),
    top: Math.min(...ys),
    bottom: Math.max(...ys),
  }
}

/** The camera at these angles, as near as it can be with the whole box in the picture. */
export function fitPose(angles: Angles, box: Box, stage: AgentSize, maxZoom: number): Pose {
  const width = stage.width - INSET.side * 2
  const height = stage.height - INSET.top - INSET.bottom
  const fits = (zoom: number) => {
    const shape = outline(box, angles, zoom)
    return shape !== null && shape.right - shape.left <= width && shape.bottom - shape.top <= height
  }
  let low = 0.05
  let high = maxZoom
  if (fits(high)) low = high
  for (let i = 0; i < 16 && low < high; i++) {
    const middle = (low + high) / 2
    if (fits(middle)) low = middle
    else high = middle
  }
  const shape = outline(box, angles, low)
  return {
    ...angles,
    x: box.x + box.width / 2,
    y: box.y + box.height / 2,
    zoom: low,
    // perspective makes the near half larger, so the middle of the box is not the middle of it
    panX: shape ? -(shape.left + shape.right) / 2 : 0,
    panY: (shape ? -(shape.top + shape.bottom) / 2 : 0) + (INSET.top - INSET.bottom) / 2,
  }
}

export function mixPose(from: Pose, to: Pose, t: number): Pose {
  const mix = (key: keyof Pose) => from[key] + (to[key] - from[key]) * t
  return {
    lift: mix('lift'),
    turn: mix('turn'),
    spin: mix('spin'),
    x: mix('x'),
    y: mix('y'),
    zoom: mix('zoom'),
    panX: mix('panX'),
    panY: mix('panY'),
  }
}

/** Turned by a drag. Sideways swings an upright floor, and rotates one that lies down. */
export function dragPose(pose: Pose, dx: number, dy: number): Pose {
  const lying = Math.abs(Math.sin(pose.lift * RADIANS))
  return {
    ...pose,
    lift: clamp(pose.lift - dy * DRAG.speed, DRAG.lift),
    turn: clamp(pose.turn + dx * DRAG.speed * (1 - lying), DRAG.turn),
    spin: pose.spin - dx * DRAG.speed * lying,
  }
}

export const toPan = ({ panX, panY }: Pose) => `translate(${panX}px, ${panY}px)`

export const toTransform = ({ lift, turn, spin, zoom, x, y }: Pose) =>
  `scale3d(${zoom}, ${zoom}, ${zoom}) rotateX(${lift}deg) rotateY(${turn}deg) rotateZ(${spin}deg) translate(${-x}px, ${-y}px)`
