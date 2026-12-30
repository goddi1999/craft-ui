import * as THREE from 'three'

import { noise } from '../edit-timeline.utils'

const SCALE = 96

/** A canvas as a texture, `width` by `height` in track heights. */
function paint(width: number, height: number, draw: (pen: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = Math.ceil(width * SCALE)
  canvas.height = Math.ceil(height * SCALE)
  const pen = canvas.getContext('2d')
  if (pen) {
    pen.scale(SCALE, SCALE)
    draw(pen)
  }
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  return texture
}

const FONT = 'Inter Variable, Inter, system-ui, sans-serif'

export const paintText = (
  text: string,
  {
    width,
    height,
    size,
    color,
    x = 0.12,
    y = height / 2,
    weight = 500,
  }: {
    width: number
    height: number
    size: number
    color: string
    x?: number
    y?: number
    weight?: number
  },
) =>
  paint(width, height, (pen) => {
    pen.font = `${weight} ${size}px ${FONT}`
    pen.fillStyle = color
    pen.textBaseline = 'middle'
    pen.fillText(text, x, y, width - x * 2)
  })

export type Track = { name: string; active: boolean }

/** The names of all tracks as one picture, top one first, each with its lock and eye. */
export const paintHeaders = (tracks: readonly Track[], width: number) =>
  paint(width, tracks.length, (pen) =>
    tracks.forEach(({ name, active }, row) => {
      pen.save()
      pen.translate(0, row)
      pen.fillStyle = '#26262a'
      pen.fillRect(0, 0, width, 0.965)
      pen.fillStyle = active ? '#2f6fb5' : '#36363c'
      pen.beginPath()
      pen.roundRect(0.55, 0.26, 0.66, 0.46, 0.06)
      pen.fill()
      pen.fillStyle = '#e6e6ea'
      pen.font = `600 0.28px ${FONT}`
      pen.textAlign = 'center'
      pen.textBaseline = 'middle'
      pen.fillText(name, 0.88, 0.5)
      pen.strokeStyle = '#a6a6ae'
      pen.lineWidth = 0.045
      // lock
      pen.strokeRect(0.2, 0.46, 0.18, 0.16)
      pen.beginPath()
      pen.arc(0.29, 0.46, 0.065, Math.PI, 0)
      pen.stroke()
      // eye
      pen.beginPath()
      pen.ellipse(1.65, 0.49, 0.17, 0.1, 0, 0, Math.PI * 2)
      pen.stroke()
      pen.beginPath()
      pen.arc(1.65, 0.49, 0.035, 0, Math.PI * 2)
      pen.stroke()
      pen.restore()
    }),
  )

/** The wave of a sound, with quiet and loud stretches. */
export const paintWave = (seed: number, width: number, height: number) =>
  paint(width, height, (pen) => {
    pen.fillStyle = 'rgba(8, 10, 14, 0.62)'
    const middle = height * 0.62
    for (let x = 0; x < width; x += 0.035) {
      const swell = 0.5 + 0.5 * Math.sin(x * (0.5 + noise(seed) * 0.9) + seed * 2.4)
      const beat = noise(seed + Math.floor(x * 1.7)) ** 2
      const loud =
        height * 0.33 * (0.08 + 0.92 * swell * beat) * (0.55 + 0.45 * noise(x * 91 + seed))
      pen.fillRect(x, middle - loud, 0.024, loud * 2)
    }
  })

/** The ruler: a tick every five frames, a timecode every second tick group. */
export const paintRuler = (width: number, perSecond: number) =>
  paint(width, 0.8, (pen) => {
    pen.fillStyle = '#1b1b1e'
    pen.fillRect(0, 0, width, 0.8)
    pen.font = `400 0.2px ${FONT}`
    pen.textBaseline = 'middle'
    for (let tick = 0; tick * perSecond * 0.04 < width; tick += 1) {
      const x = tick * perSecond * 0.04
      const long = tick % 10 === 0
      pen.fillStyle = long ? '#a6a6ae' : '#55555c'
      pen.fillRect(x, long ? 0.42 : 0.56, 0.025, long ? 0.3 : 0.16)
      if (long) {
        const second = String(Math.floor(tick / 25)).padStart(2, '0')
        pen.fillText(`00:00:${second}:${String(tick % 25).padStart(2, '0')}`, x + 0.06, 0.26)
      }
    }
    pen.fillStyle = '#d9b13b'
    pen.fillRect(0, 0.74, width, 0.06)
  })
