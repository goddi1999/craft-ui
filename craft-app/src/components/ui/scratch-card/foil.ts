import { CELLS, LEAF } from './scratch-card.constants'

/** Thin hairs at the rim of the brush, which tear the edge of a stroke. */
const HAIRS = 14
/** Strands that make up the full middle of the brush. */
const STRANDS = 11

type Point = { x: number; y: number }

/** Paints the grey foil with its speckle and its embossed clovers. */
export function paintFoil(context: CanvasRenderingContext2D, width: number, height: number) {
  context.globalCompositeOperation = 'source-over'
  const ground = context.createLinearGradient(0, 0, width, height)
  ground.addColorStop(0, '#7d8287')
  ground.addColorStop(0.45, '#8b9095')
  ground.addColorStop(1, '#787d83')
  context.fillStyle = ground
  context.fillRect(0, 0, width, height)

  const leaf = new Path2D(LEAF)
  for (let row = 0; row * 17 < height + 17; row++) {
    for (let column = 0; column * 30 < width + 30; column++) {
      context.save()
      context.translate(column * 30 + (row % 2) * 15, row * 17 + 4)
      context.rotate((((row * 7 + column * 3) % 5) - 2) * 0.2)
      context.scale(0.52, 0.52)
      for (const [fill, shift] of [
        ['rgb(255 255 255 / 0.12)', 1.4],
        ['rgb(40 44 50 / 0.2)', 0],
      ] as const) {
        context.fillStyle = fill
        for (let turn = 0; turn < 4; turn++) {
          context.save()
          context.translate(0, shift)
          context.rotate((turn * Math.PI) / 2)
          context.translate(-12, -12)
          context.fill(leaf)
          context.restore()
        }
      }
      context.restore()
    }
  }

  for (let dot = 0; dot < (width * height) / 9; dot++) {
    context.fillStyle = dot % 2 ? 'rgb(255 255 255 / 0.1)' : 'rgb(0 0 0 / 0.09)'
    context.fillRect(Math.random() * width, Math.random() * height, 1, 1)
  }
}

/** A dry brush: a full middle of strands that end unevenly, and hairs at the rim that lift off and touch down again. */
export function createBrush(context: CanvasRenderingContext2D, size: number) {
  const strands = Array.from({ length: STRANDS }, (_, index) => ({
    offset: (index / (STRANDS - 1) - 0.5) * 0.7 * size,
    lead: (Math.random() - 0.5) * 9,
  }))
  const hairs = Array.from({ length: HAIRS }, (_, index) => ({
    side: index % 2 ? 1 : -1,
    reach: 0.36 + 0.16 * Math.random(),
    width: 1 + Math.random() * 2.2,
    down: Math.random() > 0.35,
  }))

  return (from: Point, to: Point) => {
    const length = Math.hypot(to.x - from.x, to.y - from.y)
    const across = length
      ? { x: -(to.y - from.y) / length, y: (to.x - from.x) / length }
      : { x: 0, y: 1 }

    const along = length
      ? { x: (to.x - from.x) / length, y: (to.y - from.y) / length }
      : { x: 1, y: 0 }

    const line = (offset: number, width: number, lead = 0) => {
      context.lineWidth = width
      context.beginPath()
      context.moveTo(
        from.x + across.x * offset + along.x * lead,
        from.y + across.y * offset + along.y * lead,
      )
      context.lineTo(
        to.x + across.x * offset + along.x * lead + 0.01,
        to.y + across.y * offset + along.y * lead,
      )
      context.stroke()
    }

    context.globalCompositeOperation = 'destination-out'
    context.strokeStyle = '#000'
    context.lineCap = 'round'
    for (const { offset, lead } of strands) line(offset, (size / STRANDS) * 1.5, lead)
    context.lineCap = 'butt'
    for (const hair of hairs) {
      // the longer the way, the likelier it lifts off or comes down
      if (Math.random() < length / 90) hair.down = !hair.down
      if (hair.down) line(hair.side * hair.reach * size, hair.width)
    }
  }
}

/** Counts how much of the foil is gone, without reading the canvas back. */
export function createCounter() {
  const gone = new Set<number>()

  return {
    add(from: Point, to: Point, brush: number, box: { width: number; height: number }) {
      const cell = { x: box.width / CELLS.x, y: box.height / CELLS.y }
      const steps = Math.ceil(Math.hypot(to.x - from.x, to.y - from.y) / 4) + 1
      const reach = brush * 0.42
      for (let step = 0; step <= steps; step++) {
        const x = from.x + ((to.x - from.x) * step) / steps
        const y = from.y + ((to.y - from.y) * step) / steps
        for (let row = 0; row < CELLS.y; row++) {
          for (let column = 0; column < CELLS.x; column++) {
            const away = Math.hypot((column + 0.5) * cell.x - x, (row + 0.5) * cell.y - y)
            if (away < reach) gone.add(row * CELLS.x + column)
          }
        }
      }
    },
    share: () => gone.size / (CELLS.x * CELLS.y),
    clear: () => gone.clear(),
  }
}
