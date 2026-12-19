/** Painted flowers for the screens behind the glass, so the film needs no photos. */
import { dice } from '@/lib/film'

type Petal = {
  x: number
  y: number
  /** Direction it grows in, in degrees. 0 points right, 90 down. */
  angle: number
  length: number
  width: number
  /** From the heart of the flower to the tip. */
  colours: readonly string[]
  vein?: string
  rib?: string
  /** How far the tip curls to one side, -1 to 1. */
  bend?: number
  ruffle?: number
}

function petalPath({ length, width, bend = 0, ruffle = 0 }: Petal, roll: () => number) {
  const path = new Path2D()
  const steps = 28
  const edge = (side: 1 | -1, i: number) => {
    const s = i / steps
    const half = (width / 2) * Math.sin(Math.PI * s ** 0.72) ** 0.8
    const wave = 1 + ruffle * (roll() - 0.5) * s
    return [s * length, side * half * wave + bend * length * 0.35 * s * s] as const
  }
  path.moveTo(0, 0)
  for (let i = 1; i <= steps; i++) path.lineTo(...edge(-1, i))
  for (let i = steps; i >= 0; i--) path.lineTo(...edge(1, i))
  path.closePath()
  return path
}

function petal(ctx: CanvasRenderingContext2D, options: Petal, roll: () => number) {
  const { x, y, angle, length, width, colours, vein = 'rgb(255 255 255 / 0.5)', rib, bend = 0 } = options
  const path = petalPath(options, roll)
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate((angle * Math.PI) / 180)
  ctx.save()
  ctx.shadowColor = 'rgb(0 0 0 / 0.5)'
  ctx.shadowBlur = width * 0.22
  const along = ctx.createLinearGradient(0, 0, length, bend * length * 0.3)
  colours.forEach((colour, i) => along.addColorStop(i / (colours.length - 1), colour))
  ctx.fillStyle = along
  ctx.fill(path)
  ctx.restore()
  ctx.clip(path)
  // light on one side, shade on the other
  const across = ctx.createLinearGradient(0, -width / 2, 0, width / 2)
  across.addColorStop(0, 'rgb(255 255 255 / 0.28)')
  across.addColorStop(0.45, 'rgb(255 255 255 / 0)')
  across.addColorStop(1, 'rgb(20 0 40 / 0.32)')
  ctx.fillStyle = across
  ctx.fillRect(-length, -length, length * 3, length * 3)
  ctx.strokeStyle = vein
  for (let i = 0; i < 70; i++) {
    const spread = (roll() - 0.5) * 1.15
    ctx.globalAlpha = 0.08 + roll() * 0.22
    ctx.lineWidth = 0.5 + roll() * 1.6
    ctx.beginPath()
    ctx.moveTo(length * roll() * 0.3, spread * width * 0.12)
    ctx.quadraticCurveTo(length * 0.45, spread * width * 0.95, length * (0.75 + roll() * 0.3), spread * width * 0.7 + bend * length * 0.3)
    ctx.stroke()
  }
  if (rib) {
    ctx.globalAlpha = 0.95
    ctx.strokeStyle = rib
    ctx.lineCap = 'round'
    for (const [size, alpha] of [[0.07, 0.35], [0.032, 1]]) {
      ctx.globalAlpha = alpha
      ctx.lineWidth = width * size
      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.quadraticCurveTo(length * 0.5, bend * length * 0.04, length * 0.96, bend * length * 0.32)
      ctx.stroke()
    }
  }
  ctx.restore()
}

/** Draws out of focus, by drawing small and stretching it. Works without canvas filters. */
function soft(ctx: CanvasRenderingContext2D, strength: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const { width, height } = ctx.canvas
  let source = document.createElement('canvas')
  source.width = width
  source.height = height
  const first = source.getContext('2d')
  if (!first) return
  draw(first)
  for (let left = strength; left > 1; left /= 2) {
    const half = document.createElement('canvas')
    half.width = Math.max(1, Math.round(source.width / 2))
    half.height = Math.max(1, Math.round(source.height / 2))
    const small = half.getContext('2d')
    if (!small) return
    small.imageSmoothingQuality = 'high'
    small.drawImage(source, 0, 0, half.width, half.height)
    source = half
  }
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(source, 0, 0, width, height)
}

function wash(ctx: CanvasRenderingContext2D, colours: readonly string[], angle = 90) {
  const { width, height } = ctx.canvas
  const [x, y] = [Math.cos((angle * Math.PI) / 180) * width, Math.sin((angle * Math.PI) / 180) * height]
  const fill = ctx.createLinearGradient(width / 2 - x / 2, height / 2 - y / 2, width / 2 + x / 2, height / 2 + y / 2)
  colours.forEach((colour, i) => fill.addColorStop(i / (colours.length - 1), colour))
  ctx.fillStyle = fill
  ctx.fillRect(0, 0, width, height)
}

function glow(ctx: CanvasRenderingContext2D, [x, y, radius]: readonly [number, number, number], colour: string) {
  const fill = ctx.createRadialGradient(x, y, 0, x, y, radius)
  fill.addColorStop(0, colour)
  fill.addColorStop(1, 'transparent')
  ctx.fillStyle = fill
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2)
}

const LILY = ['#4f8a0c', '#a9c85e', '#dcb6da', '#b860b2', '#8d2c8c']

function lily(ctx: CanvasRenderingContext2D) {
  const roll = dice(7)
  wash(ctx, ['#020103', '#07040a'])
  soft(ctx, 6, (back) => {
    petal(back, { x: 40, y: 900, angle: -100, length: 420, width: 90, colours: ['#16380a', '#2c5a14'] }, roll)
    petal(back, { x: 560, y: 900, angle: -80, length: 300, width: 80, colours: ['#3c7416', '#b14fae'] }, roll)
  })
  const heart = { x: 150, y: 770 }
  const petals: Omit<Petal, 'x' | 'y' | 'colours'>[] = [
    { angle: -108, length: 880, width: 250, bend: -0.12 },
    { angle: -24, length: 640, width: 190, bend: 0.12 },
    { angle: -63, length: 900, width: 330, bend: 0.1, rib: '#c6cf4c' },
    { angle: -40, length: 760, width: 180, bend: -0.1, rib: '#c9d24a' },
    { angle: 2, length: 560, width: 150, bend: -0.1 },
  ]
  for (const each of petals) petal(ctx, { ...each, ...heart, colours: LILY, ruffle: 0.06 }, roll)
  glow(ctx, [heart.x + 10, heart.y + 10, 170], 'rgb(120 190 20 / 0.75)')
}

function blossom(ctx: CanvasRenderingContext2D) {
  const roll = dice(21)
  wash(ctx, ['#2b2831', '#5d5867', '#8d8896'])
  const white = ['#b9c98a', '#e3e2ea', '#c9c6d6', '#a8a3b6']
  soft(ctx, 4, (back) => {
    petal(back, { x: 620, y: 520, angle: -120, length: 620, width: 330, colours: ['#8d889c', '#5f5a6b', '#47434f'] }, roll)
    petal(back, { x: 120, y: 420, angle: -70, length: 460, width: 300, colours: ['#6a6474', '#4b4754'] }, roll)
  })
  for (const [angle, length, width, bend] of [[-165, 620, 380, 0.15], [-98, 560, 360, -0.1], [-30, 460, 330, 0.1], [170, 640, 300, -0.2], [60, 420, 320, 0.1]])
    petal(ctx, { x: 450, y: 640, angle, length, width, bend, colours: white, vein: 'rgb(255 255 255 / 0.7)', ruffle: 0.05 }, roll)
  glow(ctx, [455, 640, 190], 'rgb(150 215 0 / 0.95)')
  glow(ctx, [450, 650, 70], 'rgb(60 110 0 / 0.8)')
}

function poppy(ctx: CanvasRenderingContext2D) {
  const roll = dice(33)
  wash(ctx, ['#7f87a3', '#9097b0', '#7a82a0'])
  soft(ctx, 3, (back) => petal(back, { x: 640, y: 560, angle: -95, length: 420, width: 260, colours: ['#f4ecd6', '#fbf7ea', '#e7dcc0'] }, roll))
  ctx.lineCap = 'round'
  for (const [width, colour] of [[58, '#3f9f1b'], [26, '#84dd33']] as const) {
    ctx.strokeStyle = colour
    ctx.lineWidth = width
    ctx.beginPath()
    ctx.moveTo(250, 560)
    ctx.quadraticCurveTo(262, 700, 236, 860)
    ctx.stroke()
  }
  const fire = ['#f6e6a0', '#f7a21c', '#e2560c', '#a82a06']
  for (const [angle, length, width, bend] of [[-150, 330, 260, 0.2], [-28, 360, 280, -0.1], [-120, 480, 300, 0.1], [-58, 520, 320, -0.1], [-90, 470, 300, 0.05], [165, 300, 210, -0.3], [18, 300, 220, 0.3]])
    petal(ctx, { x: 255, y: 575, angle, length, width, bend, colours: fire, vein: 'rgb(120 20 0 / 0.85)', ruffle: 0.22 }, roll)
  for (let i = 0; i < 60; i++) {
    const angle = Math.PI * (1.02 + roll() * 0.96)
    const reach = 70 + roll() * 110
    ctx.strokeStyle = roll() > 0.4 ? '#fbf3c4' : '#d9e37a'
    ctx.lineWidth = 2 + roll() * 3
    ctx.beginPath()
    ctx.moveTo(255, 590)
    ctx.quadraticCurveTo(255 + Math.cos(angle) * reach * 0.4, 560 + Math.sin(angle) * reach * 0.8, 255 + Math.cos(angle) * reach, 590 + Math.sin(angle) * reach)
    ctx.stroke()
  }
}

function cosmos(ctx: CanvasRenderingContext2D) {
  const roll = dice(58)
  wash(ctx, ['#b7d67c', '#7fb877', '#3f7d4c'], 20)
  soft(ctx, 14, (back) => {
    const { width, height } = back.canvas
    back.fillStyle = '#e7c3cc'
    back.fillRect(0, height * 0.42, width, height * 0.36)
    back.fillStyle = '#a9d8c0'
    back.fillRect(0, height * 0.79, width, height * 0.3)
    for (const [x, y, angle] of [[250, 560, -165], [250, 560, -20], [250, 570, 160], [260, 570, 12]])
      petal(back, { x, y, angle, length: 470, width: 250, colours: ['#b98a98', '#e6bcc8', '#f4dde2'] }, roll)
  })
  soft(ctx, 5, (back) => petal(back, { x: 200, y: 900, angle: -84, length: 330, width: 36, colours: ['#2a1c14', '#49301f'] }, roll))
  for (let i = 0; i < 17; i++) {
    const [x, y] = [40 + i * 26 + roll() * 12, 215 + Math.abs(i - 7) * 9 + roll() * 40]
    ctx.strokeStyle = 'rgb(236 226 150 / 0.9)'
    ctx.lineWidth = 2.5
    ctx.beginPath()
    ctx.moveTo(220, 480)
    ctx.quadraticCurveTo(200 + (x - 200) * 0.4, 330, x, y)
    ctx.stroke()
    ctx.fillStyle = i % 3 ? '#b78a14' : '#f5de2a'
    ctx.beginPath()
    ctx.ellipse(x, y, 9, 6, roll() * 3, 0, 7)
    ctx.fill()
  }
  soft(ctx, 4, (back) => petal(back, { x: 168, y: 300, angle: -86, length: 210, width: 60, colours: ['#d9d93a', '#f2ee1c'] }, roll))
}

function dahlia(ctx: CanvasRenderingContext2D) {
  const roll = dice(91)
  wash(ctx, ['#f2a06c', '#f4b583'])
  const draw = (target: CanvasRenderingContext2D, from: number, to: number) => {
    for (let ring = from; ring > to; ring--)
      for (let i = 0; i < 9 + ring; i++) {
        const angle = (i / (9 + ring)) * 360 + ring * 23
        const reach = ring * 74
        const [x, y] = [300 + Math.cos((angle * Math.PI) / 180) * reach * 0.55, 300 + Math.sin((angle * Math.PI) / 180) * reach * 0.62]
        const low = y > 380
        petal(target, { x, y, angle: angle + 12, length: 190 + ring * 12, width: 104, bend: 0.12, colours: low ? ['#d8555a', '#f39a8c', '#ffd0bd'] : ['#d98a1e', '#f4c93c', '#ffe99a'], vein: 'rgb(255 245 220 / 0.6)' }, roll)
      }
  }
  soft(ctx, 4, (back) => draw(back, 9, 4))
  draw(ctx, 4, 0)
}

function iris(ctx: CanvasRenderingContext2D) {
  const roll = dice(44)
  wash(ctx, ['#7d8a6b', '#737f63', '#8a9377'], 60)
  soft(ctx, 8, (back) => petal(back, { x: 480, y: 860, angle: -60, length: 360, width: 60, colours: ['#b8e02a', '#7fae1c'] }, roll))
  const deep = ['#5b3bc4', '#3b12b4', '#2a0496', '#1c0070']
  for (const [x, y, angle, length, width, bend] of [[330, 520, -118, 640, 260, 0.2], [400, 560, -66, 720, 250, 0.15], [300, 560, -92, 480, 170, -0.1]])
    petal(ctx, { x, y, angle, length, width, bend, colours: deep, vein: 'rgb(120 90 255 / 0.6)', ruffle: 0.08 }, roll)
  const pale = ['#f6f2ff', '#a591f0', '#6a49d8', '#4c2cc0']
  for (const [angle, length, width, bend] of [[150, 340, 260, -0.2], [35, 360, 240, 0.3], [100, 400, 230, 0.1]])
    petal(ctx, { x: 310, y: 520, angle, length, width, bend, colours: pale, vein: 'rgb(40 0 140 / 0.7)', ruffle: 0.1 }, roll)
  petal(ctx, { x: 290, y: 640, angle: 82, length: 260, width: 74, colours: ['#fff0b0', '#f7b614', '#f59a00'], vein: 'rgb(150 60 0 / 0.6)' }, roll)
}

/** One large petal, close up, lying on black. */
export function petalCloseUp(ctx: CanvasRenderingContext2D, [x, y, width, height]: readonly [number, number, number, number]) {
  const roll = dice(12)
  ctx.save()
  ctx.beginPath()
  ctx.rect(x, y, width, height)
  ctx.clip()
  ctx.fillStyle = '#000'
  ctx.fillRect(x, y, width, height)
  ctx.translate(x, y)
  petal(
    ctx,
    { x: 80, y: height * 1.5, angle: -58, length: height * 2.2, width: width * 1.02, colours: ['#a04a98', '#d3a8d2', '#cfc6da', '#b568b0', '#8f3a8c'], vein: 'rgb(176 70 170 / 0.75)', rib: '#c3c65a', bend: 0.06, ruffle: 0.02 },
    roll,
  )
  ctx.restore()
}

/** One painter for each look of the clock, in the same order. */
export const FLOWERS = [lily, blossom, poppy, cosmos, dahlia, iris] as const
