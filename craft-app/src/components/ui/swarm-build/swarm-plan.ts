import {
  correct,
  drawBox,
  drawLine,
  drawText,
  dragGuide,
  duplicate,
  type Repeat,
} from './swarm-actions'
import type { Guide, Layer, Plan, Rect, SwarmKind, Task } from './swarm-build.types'

const MARKED = '[data-swarm]'

const newTask = (y: number, after: Task[], act: Task['act']): Task => ({
  y,
  gate: y,
  after,
  state: 'open',
  act,
})

function toLayer(element: HTMLElement, stage: DOMRect): Layer {
  const box = element.getBoundingClientRect()
  const rect: Rect = {
    x: box.left - stage.left,
    y: box.top - stage.top,
    w: box.width,
    h: box.height,
  }
  return {
    kind: element.dataset.swarm as SwarmKind,
    element,
    rect,
    fontSize: parseFloat(getComputedStyle(element).fontSize),
    tasks: [],
    shift: { x: 0, y: 0 },
    scale: 1,
  }
}

/** Not rendered, or scrolled out at the side: a cursor could not reach it. */
const isReachable = ({ rect }: Layer, stage: DOMRect) =>
  rect.w > 0 && rect.h > 0 && rect.x + rect.w / 2 > 0 && rect.x + rect.w / 2 < stage.width

function looksSame(a: Layer, b: Layer) {
  if (a.kind === 'text') return a.element.textContent === b.element.textContent
  if (a.kind === 'media') return a.element.innerHTML === b.element.innerHTML
  return true
}

/** Reads the marked elements of the finished page and turns them into steps for the cursors. */
export function planBuild(content: HTMLElement): Plan {
  const stage = content.getBoundingClientRect()
  const layers = [...content.querySelectorAll<HTMLElement>(MARKED)]
    .map((element) => toLayer(element, stage))
    .filter((layer) => isReachable(layer, stage))
  const byElement = new Map(layers.map((layer) => [layer.element, layer]))
  const partsOf = (layer: Layer) =>
    layers.filter((other) => other === layer || layer.element.contains(other.element))

  const tasks: Task[] = []
  const add = (task: Task) => {
    tasks.push(task)
    return task
  }

  const snapping = layers.filter(({ element }) => element.hasAttribute('data-swarm-snap'))
  const guides: Guide[] = []
  if (snapping.length > 0) {
    const [first] = snapping
    const task = newTask(first.rect.y, [], (world, cursor) => dragGuide(world, cursor, guide))
    const guide: Guide = {
      x: first.rect.x,
      at: first.rect.x,
      opacity: 0,
      flash: 0,
      isHeld: false,
      task: add({ ...task, isUrgent: true }),
      users: [],
    }
    guides.push(guide)
  }

  // The first card with a name is built by hand; the later ones with that name are copies of it.
  const masters = new Map<string, { parts: Layer[]; built: Layer[] }>()
  const copied = new Set<Layer>()

  for (const layer of layers) {
    if (copied.has(layer)) continue

    const name = layer.element.dataset.swarmCopies
    const master = name ? masters.get(name) : undefined
    if (master) {
      const parts = partsOf(layer)
      if (parts.length === master.parts.length) {
        planCopy(master, parts)
        for (const part of parts) copied.add(part)
        continue
      }
    } else if (name) {
      masters.set(name, { parts: partsOf(layer), built: [layer] })
    }

    const parent = layer.element.parentElement?.closest<HTMLElement>(MARKED)
    const after = (parent && byElement.get(parent)?.tasks) ?? []
    if (layer.kind === 'group') {
      layer.tasks = after
      continue
    }

    const guide = guides.find(() => snapping.includes(layer))
    const task = newTask(layer.rect.y, guide ? [...after, guide.task] : after, (world, cursor) => {
      if (layer.kind === 'text') return drawText(world, cursor, layer, guide)
      if (layer.kind === 'line') return drawLine(world, cursor, layer)
      return drawBox(world, cursor, layer)
    })
    guide?.users.push(task)
    layer.tasks = [add(task)]
  }

  function planCopy(master: { parts: Layer[]; built: Layer[] }, copies: Layer[]) {
    const [copy] = copies
    const repeat: Repeat = {
      master: master.parts[0],
      parts: copies.map((layer, index) => ({
        layer,
        isSame: looksSame(layer, master.parts[index]),
        ghost: null,
      })),
      sources: () =>
        master.built
          .filter((layer) => layer === master.parts[0] || layer.tasks[0].state === 'done')
          .map((layer) => layer.rect),
    }
    const masterTasks = [...new Set(master.parts.flatMap((part) => part.tasks))]
    const drop = add(
      newTask(copy.rect.y, masterTasks, (world, cursor) => duplicate(world, cursor, repeat)),
    )
    for (const part of repeat.parts) {
      part.layer.tasks = [drop]
      if (part.isSame) continue
      const edit = newTask(part.layer.rect.y, [drop], (world, cursor) =>
        correct(world, cursor, part),
      )
      part.layer.tasks = [drop, add(edit)]
    }
    master.built.push(copy)
  }

  // Later steps never come before the ones they wait for, so one pass backwards is enough to open
  // a step as soon as anything that needs it is in view.
  for (const task of tasks.toReversed()) {
    for (const needed of task.after) needed.gate = Math.min(needed.gate, task.gate)
  }
  return { layers, tasks, guides }
}
