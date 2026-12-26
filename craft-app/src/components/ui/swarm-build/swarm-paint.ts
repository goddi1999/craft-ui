import { CURSOR_SHAPES, RULER, TOOL_COLORS } from './swarm-build.constants'
import type { Cursor, CursorShape, Guide, Mark, Rect, World } from './swarm-build.types'
import { sizeLabel } from './swarm-build.utils'

const LABEL_FONT = '600 11px Inter, system-ui, sans-serif'
const RULER_FONT = '500 9px Inter, system-ui, sans-serif'
const HANDLE = 7
/** The original's #D9D9D9, seen through so that it also reads on a dark page. */
const PLACEHOLDER = 'rgb(140 140 150 / 0.32)'

type Outline = { fills: Path2D[]; strokes: Path2D[] }

// Built on first use: Path2D does not exist where the page is rendered without a browser.
const outlines = new Map<CursorShape, Outline>()

function outlineOf(shape: CursorShape) {
  const known = outlines.get(shape)
  if (known) return known
  const { fills, strokes } = CURSOR_SHAPES[shape]
  const outline = {
    fills: fills.map((path) => new Path2D(path)),
    strokes: strokes.map((path) => new Path2D(path)),
  }
  outlines.set(shape, outline)
  return outline
}

function paintCursor(pen: CanvasRenderingContext2D, cursor: Cursor) {
  const { hot, hasCopy } = CURSOR_SHAPES[cursor.shape]
  const { fills, strokes } = outlineOf(cursor.shape)
  const scale = 1 - cursor.press * 0.12
  pen.save()
  pen.translate(cursor.x, cursor.y)
  pen.rotate((cursor.angle * Math.PI) / 180)
  pen.scale(scale, scale)
  pen.translate(-hot[0], -hot[1])
  pen.lineJoin = 'round'
  pen.lineCap = 'round'
  pen.shadowColor = 'rgb(0 0 0 / 0.28)'
  pen.shadowBlur = 3
  pen.shadowOffsetY = 1

  if (hasCopy) {
    pen.save()
    pen.translate(4, 3.5)
    pen.fillStyle = 'white'
    pen.strokeStyle = cursor.color
    pen.lineWidth = 1.3
    for (const path of fills) {
      pen.fill(path)
      pen.stroke(path)
    }
    pen.restore()
  }
  pen.fillStyle = cursor.color
  for (const path of fills) {
    pen.strokeStyle = 'white'
    pen.lineWidth = 1.5
    pen.fill(path)
    pen.stroke(path)
  }
  for (const path of strokes) {
    pen.strokeStyle = 'white'
    pen.lineWidth = 3.6
    pen.stroke(path)
    pen.shadowColor = 'transparent'
    pen.strokeStyle = cursor.color
    pen.lineWidth = 1.5
    pen.stroke(path)
  }
  pen.restore()
}

function paintLabel(
  pen: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  color: string,
) {
  pen.font = LABEL_FONT
  const width = pen.measureText(text).width + 8
  pen.fillStyle = color
  pen.beginPath()
  pen.roundRect(x - width / 2, y, width, 18, 2)
  pen.fill()
  pen.fillStyle = 'white'
  pen.textAlign = 'center'
  pen.textBaseline = 'middle'
  pen.fillText(text, x, y + 9.5)
}

function paintHandle(pen: CanvasRenderingContext2D, x: number, y: number) {
  pen.fillStyle = 'white'
  pen.fillRect(x - HANDLE / 2, y - HANDLE / 2, HANDLE, HANDLE)
  pen.strokeRect(x - HANDLE / 2, y - HANDLE / 2, HANDLE, HANDLE)
}

function paintFrame(
  pen: CanvasRenderingContext2D,
  { rect, tone = 'select', hasHandles, hasSize, hasRulerLines }: Extract<Mark, { type: 'frame' }>,
  { rulers, view }: World,
) {
  const { x, y, w, h } = rect
  const color = tone === 'select' ? TOOL_COLORS.sky : TOOL_COLORS.red
  pen.strokeStyle = color
  pen.lineWidth = 1
  pen.strokeRect(x, y, w, h)

  if (hasRulerLines && rulers.shown > 0.05) {
    pen.save()
    pen.globalAlpha = rulers.shown
    pen.setLineDash([2, 2])
    pen.beginPath()
    pen.moveTo(RULER, y + h / 2)
    pen.lineTo(x, y + h / 2)
    pen.moveTo(x + w / 2, view.y + RULER)
    pen.lineTo(x + w / 2, y)
    pen.stroke()
    pen.restore()
  }
  if (hasHandles) {
    for (const cornerX of [x, x + w]) {
      for (const cornerY of [y, y + h]) paintHandle(pen, cornerX, cornerY)
    }
  }
  if (hasSize && w > 0) paintLabel(pen, sizeLabel(rect), x + w / 2, y + h + 8, color)
}

function paintMark(pen: CanvasRenderingContext2D, mark: Mark, world: World) {
  switch (mark.type) {
    case 'fill':
      pen.save()
      pen.globalAlpha = mark.opacity
      pen.fillStyle = PLACEHOLDER
      pen.fillRect(mark.rect.x, mark.rect.y, mark.rect.w, mark.rect.h)
      pen.restore()
      return
    case 'frame':
      paintFrame(pen, mark, world)
      return
    case 'caret':
      pen.fillStyle = mark.color
      pen.fillRect(mark.x, mark.y, 1.5, mark.h)
      return
    case 'gap': {
      const { from, to, label } = mark
      pen.strokeStyle = TOOL_COLORS.red
      pen.lineWidth = 1
      pen.beginPath()
      pen.moveTo(from.x, from.y)
      pen.lineTo(to.x, to.y)
      pen.stroke()
      const isLevel = from.y === to.y
      const x = (from.x + to.x) / 2 + (isLevel ? 0 : 18)
      const y = (from.y + to.y) / 2 + (isLevel ? 8 : -9)
      paintLabel(pen, label, x, y, TOOL_COLORS.red)
      return
    }
    case 'pen':
      pen.strokeStyle = TOOL_COLORS.sky
      pen.lineWidth = 1.5
      pen.beginPath()
      for (const { x, y } of mark.points) pen.lineTo(x, y)
      pen.stroke()
      for (const { x, y } of mark.points) {
        pen.beginPath()
        pen.arc(x, y, 3.6, 0, Math.PI * 2)
        pen.fillStyle = 'white'
        pen.fill()
        pen.stroke()
      }
  }
}

function paintGuide(pen: CanvasRenderingContext2D, guide: Guide, { height }: World) {
  if (guide.opacity <= 0) return
  pen.save()
  pen.globalAlpha = guide.opacity
  pen.strokeStyle = TOOL_COLORS.red
  pen.lineWidth = 1 + guide.flash
  pen.shadowColor = TOOL_COLORS.red
  pen.shadowBlur = guide.flash * 5
  pen.beginPath()
  pen.moveTo(guide.at, 0)
  pen.lineTo(guide.at, height)
  pen.stroke()
  pen.restore()
}

/** The rulers slide in at the top and left of the visible part while a guide is pulled out. */
function paintRulers(pen: CanvasRenderingContext2D, world: World, selected: Rect[]) {
  const { rulers, view, width } = world
  if (rulers.shown <= 0.001) return
  const hidden = (rulers.shown - 1) * RULER
  pen.save()
  pen.translate(0, view.y)
  pen.fillStyle = TOOL_COLORS.charcoal
  pen.fillRect(0, hidden, width, RULER)
  pen.fillRect(hidden, 0, RULER, view.h)

  pen.fillStyle = `${TOOL_COLORS.sky}55`
  for (const { x, y, w, h } of selected) {
    pen.fillRect(x, hidden, w, RULER)
    pen.fillRect(hidden, y - view.y, RULER, h)
  }

  pen.fillStyle = TOOL_COLORS.grey
  pen.font = RULER_FONT
  pen.textAlign = 'left'
  pen.textBaseline = 'middle'
  for (let x = 50; x < width; x += 50) {
    const isMajor = x % 100 === 0
    pen.fillRect(x, hidden + (isMajor ? 13 : 16), 1, isMajor ? 7 : 4)
    if (isMajor) pen.fillText(String(x), x + 3, hidden + 8)
  }
  for (let y = Math.ceil(view.y / 50) * 50; y < view.y + view.h; y += 50) {
    const isMajor = y % 100 === 0
    pen.fillRect(hidden + (isMajor ? 13 : 16), y - view.y, isMajor ? 7 : 4, 1)
  }
  pen.restore()
}

/** Draws one frame of everything that lies on top of the page. */
export function paint(
  canvas: HTMLCanvasElement,
  world: World,
  cursors: readonly Cursor[],
  guides: readonly Guide[],
  hasTools: boolean,
) {
  const pen = canvas.getContext('2d')
  if (!pen) return
  const { view } = world
  // Two device pixels are sharp enough, and a third would more than double the work on a phone.
  const density = Math.min(2, window.devicePixelRatio || 1)
  const width = Math.round(world.width * density)
  const height = Math.round(view.h * density)
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width
    canvas.height = height
    canvas.style.height = `${view.h}px`
  }
  // The canvas only covers what is on the screen, and moves along when the page scrolls.
  canvas.style.transform = `translateY(${view.y}px)`
  pen.setTransform(density, 0, 0, density, 0, 0)
  pen.clearRect(0, 0, world.width, view.h)
  pen.translate(0, -view.y)

  const marks = cursors.flatMap((cursor) => cursor.marks?.() ?? [])
  for (const guide of guides) paintGuide(pen, guide, world)
  for (const mark of marks) paintMark(pen, mark, world)
  if (hasTools) for (const cursor of cursors) paintCursor(pen, cursor)
  paintRulers(
    pen,
    world,
    marks.flatMap((mark) => (mark.type === 'frame' && mark.hasRulerLines ? [mark.rect] : [])),
  )
}
