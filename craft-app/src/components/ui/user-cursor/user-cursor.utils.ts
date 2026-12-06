import {
  ARROW_CENTROID,
  ARROW_TIP,
  ARROW_VIEW,
  LABEL_GAP,
  USER_CURSOR_COLORS,
  WHITE,
} from './user-cursor.constants'
import type { UserCursorLabelColor } from './user-cursor.types'

/** Shortest signed turn from one angle to another, in degrees (−180…180]. */
export function turn(from: number, to: number) {
  const delta = ((((to - from) % 360) + 540) % 360) - 180
  return delta === -180 ? 180 : delta
}

/**
 * Where the arrow's centre and the tag's top-left sit relative to the pointer,
 * so the tip lands on the pointer at the resting tilt.
 */
export function cursorLayout(size: number, tilt: number) {
  const unit = size / ARROW_VIEW
  const tipX = (ARROW_TIP.x - ARROW_CENTROID.x) * unit
  const tipY = (ARROW_TIP.y - ARROW_CENTROID.y) * unit
  const rad = (tilt * Math.PI) / 180
  const cos = Math.cos(rad)
  const sin = Math.sin(rad)
  const centreX = -(tipX * cos - tipY * sin)
  const centreY = -(tipX * sin + tipY * cos)
  return {
    centreX,
    centreY,
    labelX: centreX + size * LABEL_GAP,
    labelY: centreY,
  }
}

/**
 * How far the tag leans, −1…1. It hangs off the lower right of the arrow, so it
 * leans most when the cursor moves along that diagonal (down-right tips it
 * clockwise, up-left anticlockwise) and barely across it.
 */
export function labelLean(vx: number, vy: number, speed: number) {
  const along = (vx + vy) / (Math.SQRT2 * speed)
  return along * along * along
}

export const labelTextHex = (color: UserCursorLabelColor) =>
  color === 'white' ? WHITE : USER_CURSOR_COLORS[color]
