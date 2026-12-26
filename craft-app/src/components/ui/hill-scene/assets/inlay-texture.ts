import * as THREE from 'three'

import type { Point } from './hills/create-hill'

/** Picture units per texel, and how far from an edge the distance is still told. */
const STEP = 1.5
const REACH = 14

export type InlayTexture = {
  texture: THREE.DataTexture
  /** Left, bottom, width and height of what it covers, in scene units. */
  box: THREE.Vector4
  reach: number
}

const smooth = (points: readonly Point[], closed: boolean) => {
  const curve = new THREE.CatmullRomCurve3(
    points.map(([x, y]) => new THREE.Vector3(x, y)),
    closed,
  )
  return curve.getPoints(points.length * 7)
}

const distance = (x: number, y: number, a: THREE.Vector3, b: THREE.Vector3) => {
  const [dx, dy] = [b.x - a.x, b.y - a.y]
  const along = ((x - a.x) * dx + (y - a.y) * dy) / (dx * dx + dy * dy || 1)
  const at = Math.min(1, Math.max(0, along))
  return Math.hypot(x - a.x - dx * at, y - a.y - dy * at)
}

/**
 * Draws outlines as distances instead of pixels: each texel says how far the next edge is. A small
 * texture then gives a sharp edge at every size, and the edge can be folded and shaded.
 */
export function createInlayTexture(
  shapes: readonly (readonly Point[])[],
  seams: readonly (readonly Point[])[] = [],
): InlayTexture {
  const outlines = shapes.map((shape) => smooth(shape, true))
  const lines = seams.map((seam) => smooth(seam, false))
  const all = new THREE.Box3().setFromPoints([...outlines, ...lines].flat())
  const [left, bottom] = [all.min.x - REACH, all.min.y - REACH]
  const columns = Math.ceil((all.max.x + REACH - left) / STEP)
  const rows = Math.ceil((all.max.y + REACH - bottom) / STEP)

  const data = new Uint8Array(columns * rows * 2)
  for (let row = 0; row < rows; row++) {
    const y = bottom + (row + 0.5) * STEP
    for (let column = 0; column < columns; column++) {
      const x = left + (column + 0.5) * STEP
      let edge = REACH
      let inside = false
      for (const outline of outlines) {
        for (let i = 1; i < outline.length; i++) {
          const [a, b] = [outline[i - 1], outline[i]]
          edge = Math.min(edge, distance(x, y, a, b))
          // counts the outline's crossings to the right: an odd number is inside
          if (a.y > y !== b.y > y && x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x) {
            inside = !inside
          }
        }
      }
      let seam = REACH
      for (const line of lines) {
        for (let i = 1; i < line.length; i++) {
          seam = Math.min(seam, distance(x, y, line[i - 1], line[i]))
        }
      }
      const i = (row * columns + column) * 2
      data[i] = Math.round(((inside ? -edge : edge) / REACH / 2 + 0.5) * 255)
      data[i + 1] = Math.round((seam / REACH) * 255)
    }
  }

  const texture = new THREE.DataTexture(data, columns, rows, THREE.RGFormat)
  // rows of two bytes a texel need not be a multiple of four long
  texture.unpackAlignment = 1
  texture.magFilter = texture.minFilter = THREE.LinearFilter
  texture.needsUpdate = true
  return {
    texture,
    box: new THREE.Vector4(left, bottom, columns * STEP, rows * STEP),
    reach: REACH,
  }
}
