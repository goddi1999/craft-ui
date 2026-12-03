import { Vector3 } from 'three'

import {
  LAND,
  LAND_COLOR,
  LAND_EDGE_COLOR,
  OCEAN_COLOR,
  TEXTURE_HEIGHT,
  TEXTURE_WIDTH,
  WATER,
} from './location-globe.constants'

const DEG = Math.PI / 180

/** Point on a sphere for a latitude / longitude, matching three's SphereGeometry UVs. */
export function latLngToVector3(lat: number, lng: number, radius: number, target = new Vector3()) {
  const phi = (90 - lat) * DEG
  const theta = (lng + 180) * DEG
  return target.set(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta),
  )
}

/**
 * Spin (about Y) and tilt (about X) that bring a location to the front of the globe,
 * facing a camera on +Z.
 */
export function rotationFor(lat: number, lng: number) {
  return { spin: -lng * DEG - Math.PI / 2, tilt: lat * DEG }
}

/** `to` moved by whole turns so it is the nearest equivalent angle to `from`. */
export function nearestAngle(from: number, to: number) {
  const turn = Math.PI * 2
  const delta = ((((to - from) % turn) + turn * 1.5) % turn) - Math.PI
  return from + delta
}

function traceRing(ctx: CanvasRenderingContext2D, ring: readonly (readonly [number, number])[]) {
  ring.forEach(([lng, lat], index) => {
    const x = ((lng + 180) / 360) * TEXTURE_WIDTH
    const y = ((90 - lat) / 180) * TEXTURE_HEIGHT
    if (index === 0) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
  })
  ctx.closePath()
}

/** Paints the equirectangular land map the sphere is wrapped in. */
export function drawLandCanvas() {
  const canvas = document.createElement('canvas')
  canvas.width = TEXTURE_WIDTH
  canvas.height = TEXTURE_HEIGHT
  const ctx = canvas.getContext('2d')
  if (!ctx) return canvas

  ctx.fillStyle = OCEAN_COLOR
  ctx.fillRect(0, 0, TEXTURE_WIDTH, TEXTURE_HEIGHT)
  ctx.lineJoin = 'round'

  ctx.beginPath()
  LAND.forEach((ring) => traceRing(ctx, ring))
  ctx.fillStyle = LAND_COLOR
  ctx.fill()
  ctx.strokeStyle = LAND_EDGE_COLOR
  ctx.lineWidth = 2
  ctx.stroke()

  ctx.beginPath()
  WATER.forEach((ring) => traceRing(ctx, ring))
  ctx.fillStyle = OCEAN_COLOR
  ctx.fill()

  return canvas
}
