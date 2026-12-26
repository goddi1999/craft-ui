import { FONT_STEPS, GROW_START, RULER, TOOL_COLORS } from './swarm-build.constants'
import type { Action, Cursor, Guide, Layer, Mark, Point, Rect, World } from './swarm-build.types'
import { between, clamp, easeInOut, easeOut, gapBetween } from './swarm-build.utils'
import {
  currentRect,
  growsUp,
  measureText,
  placeLayer,
  showLayer,
  showLayerNow,
} from './swarm-reveal'
import type { TypedText } from './swarm-reveal'

/** Closer to the guide than this, a dragged text jumps onto it, in px. */
const SNAP = 9

type MoveOptions = { speed?: number; isDrag?: boolean; bend?: number; onStep?: () => void }

function* wait(world: World, seconds: number): Action {
  for (let passed = 0; passed < seconds;) passed += (yield) * world.tempo
}

/** Counts from 0 to 1 over the given time. */
function* ramp(world: World, seconds: number, onStep: (progress: number) => void): Action {
  for (let passed = 0; passed < seconds;) {
    passed += (yield) * world.tempo
    onStep(Math.min(1, passed / seconds))
  }
}

/** Longer ways take longer, but far less than in proportion. The path has a slight bend. */
function* moveTo(
  world: World,
  cursor: Cursor,
  target: Point,
  { speed = 1, isDrag = false, bend, onStep }: MoveOptions = {},
): Action {
  const start = { x: cursor.x, y: cursor.y }
  const dx = target.x - start.x
  const dy = target.y - start.y
  const distance = Math.hypot(dx, dy)

  if (distance >= 0.5) {
    const seconds = clamp(0.12 + Math.sqrt(distance) * 0.021, 0.14, 0.9) / speed
    const lean = bend ?? (Math.random() < 0.5 ? -1 : 1) * between(0.04, 0.14)
    const reach = lean * Math.min(distance, 600)
    yield* ramp(world, seconds, (progress) => {
      const way = isDrag ? easeInOut(progress) : easeOut(progress)
      const side = Math.sin(Math.PI * way) * reach
      cursor.x = start.x + dx * way - (dy / distance) * side
      cursor.y = start.y + dy * way + (dx / distance) * side
      onStep?.()
    })
  }
  cursor.x = target.x
  cursor.y = target.y
  onStep?.()
}

function* click(world: World, cursor: Cursor): Action {
  cursor.press = 1
  yield* wait(world, 0.07)
}

const selection = (rect: Rect): Mark => ({
  type: 'frame',
  rect,
  hasHandles: true,
  hasSize: true,
  hasRulerLines: true,
})

/** Drags a grey rectangle out from corner to corner, then lets the real thing take its place. */
export function* drawBox(world: World, cursor: Cursor, layer: Layer): Action {
  const { rect } = layer
  const drawn: Rect = { x: rect.x, y: rect.y, w: 0, h: 0 }
  let opacity = 1
  cursor.shape = 'cross'
  yield* moveTo(world, cursor, rect)
  cursor.press = 1
  cursor.marks = () => [{ type: 'fill', rect: drawn, opacity }, selection(drawn)]

  // A box that runs off the screen is let go at the edge, and grows to its end by itself.
  const bottom = Math.max(rect.y + Math.min(rect.h, 40), world.view.y + world.view.h - 40)
  const end = { x: rect.x + rect.w, y: Math.min(rect.y + rect.h, bottom) }
  yield* moveTo(world, cursor, end, {
    speed: 0.75,
    isDrag: true,
    bend: 0,
    onStep: () => {
      drawn.w = Math.max(0, cursor.x - rect.x)
      drawn.h = Math.max(0, cursor.y - rect.y)
    },
  })
  if (drawn.h < rect.h - 0.5) {
    const from = drawn.h
    yield* ramp(world, 0.5, (progress) => {
      drawn.h = from + (rect.h - from) * easeOut(progress)
    })
  }

  cursor.shape = 'arrow'
  yield* wait(world, between(0.18, 0.3))
  showLayer(layer)
  yield* ramp(world, layer.kind === 'media' ? 0.5 : 0.35, (progress) => {
    opacity = 1 - progress
  })
}

/** Sets a divider with two clicks of the pen. */
export function* drawLine(world: World, cursor: Cursor, layer: Layer): Action {
  const { rect } = layer
  const y = rect.y + rect.h / 2
  const start = { x: rect.x, y }
  cursor.shape = 'pen'
  yield* moveTo(world, cursor, start)
  yield* click(world, cursor)
  cursor.marks = () => [{ type: 'pen', points: [start, { x: cursor.x, y: cursor.y }] }]
  yield* moveTo(world, cursor, { x: rect.x + rect.w, y }, { bend: between(-0.03, 0.03) })
  yield* click(world, cursor)
  const end = { x: cursor.x, y }
  cursor.marks = () => [{ type: 'pen', points: [start, end] }]
  showLayer(layer)
  yield* moveTo(
    world,
    cursor,
    { x: end.x - between(14, 30), y: y + between(10, 24) },
    { speed: 1.4 },
  )
  yield* wait(world, 0.3)
}

/** Types the text with an uneven rhythm; long texts go faster per letter. */
function* typeText(world: World, cursor: Cursor, layer: Layer, typed: TypedText): Action {
  const { color } = getComputedStyle(layer.element)
  const letters = typed.text.length
  const pace = clamp(70 / Math.max(1, letters), 0.06, 1)
  let caret = typed.show(0)
  let budget = 0
  let count = 0

  const field = () => {
    const now = currentRect(layer)
    return { ...now, h: Math.min(now.h, (caret.y + caret.h) * layer.scale) }
  }
  cursor.marks = () => {
    const { x, y } = currentRect(layer)
    const marks: Mark[] = [{ type: 'frame', rect: field() }]
    if (world.time % 1 < 0.5 || count < letters) {
      marks.push({
        type: 'caret',
        x: x + (caret.x + 1) * layer.scale,
        y: y + caret.y * layer.scale,
        h: caret.h * layer.scale,
        color,
      })
    }
    return marks
  }

  while (count < letters) {
    budget += (yield) * world.tempo
    while (count < letters && budget > 0) {
      let pause = between(0.012, 0.04)
      if (typed.text[count] === ' ') pause += between(0, 0.03)
      if (Math.random() < 0.025) pause += between(0.08, 0.2)
      budget -= pause * pace
      count++
    }
    caret = typed.show(count)
  }
  yield* wait(world, 0.12)
}

/** Drags the text onto the guide: past it, back, and it locks in. */
function* snapTo(world: World, cursor: Cursor, layer: Layer, guide: Guide): Action {
  const now = currentRect(layer)
  yield* moveTo(world, cursor, {
    x: now.x + Math.min(now.w * 0.4, 60),
    y: now.y + Math.min(now.h * 0.5, 22),
  })
  cursor.press = 1
  const home = { x: cursor.x - layer.shift.x, y: cursor.y - layer.shift.y }
  const follow = () => {
    const off = cursor.x - home.x
    if (Math.abs(off) < SNAP && layer.shift.x !== 0) guide.flash = 1
    layer.shift = { x: Math.abs(off) < SNAP ? 0 : off, y: cursor.y - home.y }
    placeLayer(layer)
  }
  const past = { x: home.x - between(2, 5), y: home.y + between(-3, 3) }
  yield* moveTo(world, cursor, past, { speed: 0.6, isDrag: true, onStep: follow })
  yield* wait(world, 0.1)
  yield* moveTo(world, cursor, home, { speed: 2, onStep: follow })
  yield* wait(world, 0.25)
}

export function* drawText(world: World, cursor: Cursor, layer: Layer, guide?: Guide): Action {
  if (guide) layer.shift = { x: between(28, 64), y: between(-8, 8) }
  if (growsUp(layer)) layer.scale = GROW_START / layer.fontSize

  const field = currentRect(layer)
  const firstLine = Math.min(field.h, layer.fontSize * 1.5 * layer.scale)
  cursor.shape = 'cross'
  yield* moveTo(world, cursor, field)
  if (field.w < 140) {
    yield* click(world, cursor)
  } else {
    const drawn: Rect = { x: field.x, y: field.y, w: 0, h: 0 }
    cursor.press = 1
    cursor.marks = () => [selection(drawn)]
    yield* moveTo(
      world,
      cursor,
      { x: field.x + field.w, y: field.y + firstLine },
      {
        speed: 0.9,
        isDrag: true,
        bend: 0,
        onStep: () => {
          drawn.w = Math.max(0, cursor.x - field.x)
          drawn.h = Math.max(0, cursor.y - field.y)
        },
      },
    )
  }

  cursor.shape = 'ibeam'
  const aside = { x: cursor.x + between(-30, 10), y: cursor.y + between(10, 30) }
  yield* moveTo(world, cursor, aside, { speed: 1.5 })
  // Measured at its place and full size, so it is only moved and shrunk once it is typed on.
  const typed = measureText(layer)
  placeLayer(layer)
  yield* typeText(world, cursor, layer, typed)
  // Not done yet: while it is dragged it keeps the transform that `showLayer` would take away.
  layer.element.style.removeProperty('clip-path')
  layer.element.dataset.swarmState = 'built'

  cursor.shape = 'arrow'
  cursor.marks = () => [selection(currentRect(layer))]
  if (layer.scale < 1) {
    for (const size of [...FONT_STEPS.filter((step) => step < layer.fontSize), layer.fontSize]) {
      yield* wait(world, 0.06)
      layer.scale = size / layer.fontSize
      placeLayer(layer)
    }
    yield* wait(world, 0.15)
  }
  if (guide) yield* snapTo(world, cursor, layer, guide)
  else yield* wait(world, 0.2)
  showLayer(layer)
}

/** Pulls a guide line out of the ruler. */
export function* dragGuide(world: World, cursor: Cursor, guide: Guide): Action {
  world.rulers.wanted++
  try {
    const { view } = world
    const y = view.y + view.h * between(0.3, 0.6)
    yield* moveTo(world, cursor, { x: RULER / 2, y })
    while (world.rulers.shown < 0.95) yield
    cursor.press = 1
    cursor.shape = 'resize'
    guide.isHeld = true
    guide.opacity = 1
    guide.at = cursor.x
    const drop = { x: guide.x, y: y + 40 }
    yield* moveTo(world, cursor, drop, {
      speed: 0.55,
      isDrag: true,
      onStep: () => {
        guide.at = cursor.x
      },
    })
    guide.isHeld = false
    cursor.shape = 'arrow'
    yield* wait(world, 0.25)
  } finally {
    world.rulers.wanted--
  }
}

export type Repeat = {
  master: Layer
  /** The copy itself, then its marked parts, each next to the part of the master it matches. */
  parts: { layer: Layer; isSame: boolean; ghost: HTMLElement | null }[]
  /** Finished neighbours it can be dragged from. */
  sources: () => Rect[]
}

/** A stand-in that looks like the master; the real copy waits for it at its place. */
function makeGhost(world: World, { master, parts }: Repeat) {
  const { rect } = parts[0].layer
  const ghost = master.element.cloneNode(true) as HTMLElement
  for (const named of [ghost, ...ghost.querySelectorAll('[id]')]) named.removeAttribute('id')
  Object.assign(ghost.style, {
    position: 'absolute',
    left: `${rect.x}px`,
    top: `${rect.y}px`,
    width: `${rect.w}px`,
    height: `${rect.h}px`,
    margin: '0',
  })
  const marked = [ghost, ...ghost.querySelectorAll<HTMLElement>('[data-swarm]')]
  parts.forEach((part, index) => {
    part.ghost = marked[index]
  })
  world.copies.append(ghost)
  return ghost
}

/** Drags a copy of a finished card to the next place. What differs is edited afterwards. */
export function* duplicate(world: World, cursor: Cursor, repeat: Repeat): Action {
  const { rect } = repeat.parts[0].layer
  const distance = (other: Rect) => Math.hypot(other.x - rect.x, other.y - rect.y)
  const source = repeat
    .sources()
    .reduce((best, next) => (distance(next) < distance(best) ? next : best))

  cursor.shape = 'arrow'
  yield* moveTo(world, cursor, {
    x: source.x + Math.min(source.w * 0.45, 70) + between(-8, 8),
    y: source.y + Math.min(source.h * 0.45, 30) + between(-4, 4),
  })
  yield* click(world, cursor)
  cursor.marks = () => [selection(source)]
  yield* wait(world, between(0.15, 0.3))
  cursor.shape = 'copy'
  yield* wait(world, 0.12)
  cursor.press = 1

  const ghost = makeGhost(world, repeat)
  const grip = { x: cursor.x - source.x, y: cursor.y - source.y }
  const held = { ...rect, x: source.x, y: source.y }
  const follow = () => {
    held.x = cursor.x - grip.x
    held.y = cursor.y - grip.y
    ghost.style.transform = `translate(${held.x - rect.x}px, ${held.y - rect.y}px)`
  }
  follow()
  cursor.marks = () => {
    const marks: Mark[] = [
      { type: 'frame', rect: source, tone: 'measure' },
      { type: 'frame', rect: held, tone: 'measure' },
    ]
    const gap = gapBetween(source, held)
    if (gap) marks.push({ type: 'gap', ...gap, label: String(Math.round(gap.size)) })
    return marks
  }
  const home = { x: rect.x + grip.x, y: rect.y + grip.y }
  yield* moveTo(world, cursor, home, { speed: 0.6, isDrag: true, onStep: follow })

  // The real card takes over; only the parts that still say the wrong thing stay on top of it.
  ghost.style.visibility = 'hidden'
  for (const part of repeat.parts) {
    if (part.isSame) showLayerNow(part.layer)
    else if (part.ghost) part.ghost.style.visibility = 'visible'
  }
  cursor.shape = 'arrow'
  cursor.marks = () => [selection(rect)]
  yield* wait(world, 0.45)
}

/** Selects the copied text and types over it, or swaps a copied picture for its own. */
export function* correct(world: World, cursor: Cursor, part: Repeat['parts'][number]): Action {
  const { layer, ghost } = part
  const { rect } = layer
  const replace = () => {
    if (ghost) ghost.style.visibility = 'hidden'
  }
  cursor.shape = 'arrow'
  yield* moveTo(world, cursor, {
    x: rect.x + Math.min(rect.w * 0.5, 50) + between(-5, 5),
    y: rect.y + Math.min(rect.h * 0.55, 30),
  })
  yield* click(world, cursor)

  if (layer.kind !== 'text') {
    cursor.marks = () => [selection(rect)]
    yield* wait(world, between(0.15, 0.3))
    replace()
    showLayer(layer)
    yield* wait(world, 0.4)
    return
  }

  yield* wait(world, 0.08)
  yield* click(world, cursor)
  if (ghost) ghost.style.backgroundColor = `${TOOL_COLORS.sky}47`
  cursor.shape = 'ibeam'
  cursor.marks = () => [{ type: 'frame', rect }]
  yield* wait(world, between(0.2, 0.35))
  replace()
  yield* typeText(world, cursor, layer, measureText(layer))
  showLayer(layer)
  cursor.shape = 'arrow'
  cursor.marks = () => [selection(rect)]
  yield* wait(world, 0.3)
}

/** Drifts over the stage until there is work. */
export function* wander(world: World, cursor: Cursor): Action {
  for (;;) {
    const { view } = world
    const x = view.x + view.w * between(0.17, 0.83)
    const y = view.y + view.h * between(0.2, 0.8)
    yield* moveTo(world, cursor, { x, y }, { speed: 0.35 })
    yield* wait(world, between(0.8, 2.8))
  }
}

export function* leave(world: World, cursor: Cursor): Action {
  const x = cursor.x > world.width / 2 ? world.width + 60 : -60
  yield* moveTo(world, cursor, { x, y: cursor.y }, { speed: 0.8 })
}
