import { leave, wander } from './swarm-actions'
import {
  BASE_TEMPO,
  CREW_COLORS,
  CREW_NAMES,
  GATHER_SECONDS,
  LOOK_AHEAD,
  MAX_TEMPO,
  MIN_CREW,
  NAMED_TIP,
  PX_PER_CURSOR,
  SETTLE_SECONDS,
} from './swarm-build.constants'
import type { Cursor, Point, SwarmPhase, SwarmProgress, Task, World } from './swarm-build.types'
import { between, clamp, turnTo } from './swarm-build.utils'
import { flock } from './swarm-flock'
import { paint } from './swarm-paint'
import { planBuild } from './swarm-plan'
import { hideLayer, releaseLayer, showLayer } from './swarm-reveal'

/** The progress bar is told at most this often while work goes on, in seconds. */
const REPORT_EVERY = 0.2
const IDLE_BEFORE_LEAVING = 2.5

type SwarmOptions = {
  content: HTMLElement
  copies: HTMLElement
  canvas: HTMLCanvasElement
  /** The named cursors, one child each. Without them the tools are drawn on the canvas. */
  crewLayer: () => HTMLElement | null
  /** Moved to where the cursors gather. */
  mark: HTMLElement | null
  crew: number
  speed: () => number
  staysAsFlock: () => boolean
  onProgress: (progress: SwarmProgress) => void
}

function newCursor(id: number, x: number, y: number): Cursor {
  const isFast = Math.random() < 0.25
  return {
    id,
    x,
    y,
    name: CREW_NAMES[id % CREW_NAMES.length],
    color: CREW_COLORS[id % CREW_COLORS.length],
    shape: 'arrow',
    press: 0,
    angle: 0,
    vx: 0,
    vy: 0,
    task: null,
    action: null,
    marks: null,
    isFlocking: true,
    isLeaving: false,
    idleFor: 0,
    topSpeed: isFast ? between(1000, 1500) : between(300, 750),
    force: isFast ? between(3500, 6000) : between(700, 1800),
    spin: isFast ? between(2.2, 3.4) : between(0.8, 1.8),
    curl: between(-1, 1),
    orbit: between(70, 170),
  }
}

/**
 * Empties the page and has a crew of cursors build it again. It only runs between `play` and
 * `pause`, writes no text into the page, and takes back everything it changed in `destroy`.
 */
export function createSwarm(options: SwarmOptions) {
  const { content, copies, canvas, mark, onProgress } = options
  const plan = planBuild(content)
  const world: World = {
    time: 0,
    tempo: BASE_TEMPO,
    width: 0,
    height: 0,
    view: { x: 0, y: 0, w: 0, h: 0 },
    rulers: { wanted: 0, shown: 0 },
    copies,
  }
  let phase: SwarmPhase = 'waiting'
  let cursors: Cursor[] = []
  let pointer: Point | null = null
  let frontier = 0
  let startedAt = 0
  let doneAt = 0
  let isReleased = false
  let wasSkipped = false
  let reportedAt = -1
  let frame = 0
  let lastFrame = 0

  plan.layers.forEach(hideLayer)

  function look() {
    const box = content.getBoundingClientRect()
    const top = clamp(-box.top, 0, box.height)
    const bottom = clamp(window.innerHeight - box.top, top, box.height)
    world.width = box.width
    world.height = box.height
    world.view = { x: 0, y: top, w: box.width, h: bottom - top }
  }

  /** What was in view once stays unlocked. */
  function unlock() {
    frontier = Math.max(frontier, world.view.y + world.view.h + LOOK_AHEAD)
  }

  function report() {
    reportedAt = world.time
    const workers = cursors.filter((cursor) => cursor.task)
    const hasLocked = plan.tasks.some(({ state, gate }) => state === 'open' && gate > frontier)
    onProgress({
      phase,
      done: plan.tasks.filter(({ state }) => state === 'done').length,
      total: plan.tasks.length,
      crew: cursors.length,
      busy: workers.slice(-5).map(({ id, name, color }) => ({ id, name, color })),
      needsScroll:
        phase === 'building' && hasLocked && workers.length === 0 && openTasks().length === 0,
      seconds: phase === 'done' && !wasSkipped ? doneAt - startedAt : 0,
    })
  }

  function enter(next: SwarmPhase) {
    if (next === 'building') unlock()
    phase = next
    report()
  }

  function gather() {
    const size = clamp(
      Math.floor(world.width / PX_PER_CURSOR),
      MIN_CREW,
      Math.max(MIN_CREW, options.crew),
    )
    cursors = Array.from({ length: size }, (_, id) => {
      const x = id % 2 === 0 ? -between(20, 200) : world.width + between(20, 200)
      return newCursor(id, x, world.view.y + world.view.h * between(0.05, 0.95))
    })
    if (mark) mark.style.top = `${world.view.y + world.view.h / 2}px`
    enter('gathering')
  }

  function sendAway(cursor: Cursor) {
    cursor.isFlocking = false
    cursor.isLeaving = true
    cursor.task = null
    cursor.marks = null
    cursor.shape = 'arrow'
    cursor.action = leave(world, cursor)
  }

  function complete() {
    doneAt = world.time
    world.rulers.wanted = 0
    plan.layers.forEach(showLayer)
    copies.replaceChildren()
    for (const cursor of cursors) {
      sendAway(cursor)
      if (!options.staysAsFlock()) continue
      cursor.isLeaving = false
      cursor.isFlocking = true
      cursor.action = null
    }
    enter('done')
  }

  function openTasks() {
    return plan.tasks.filter(
      ({ state, gate, after }) =>
        state === 'open' && gate <= frontier && after.every((needed) => needed.state === 'done'),
    )
  }

  /** The nearest step in view, from the top down. Steps above the screen come next. */
  function pick(cursor: Cursor, open: Task[]) {
    const { y: top, h } = world.view
    const cost = ({ y, isUrgent }: Task) => {
      if (isUrgent) return -1
      const away = y < top - 40 ? 1e6 : y > top + h ? 2e6 : 0
      return away + y * 0.6 + Math.abs(y - cursor.y) * 0.4
    }
    return open.reduce((best, task) => (cost(task) < cost(best) ? task : best))
  }

  function work(cursor: Cursor, dt: number) {
    cursor.angle += turnTo(cursor.angle, 0) * Math.min(1, dt * 10)
    if (!cursor.task) {
      cursor.idleFor += dt
      const isSpare = cursors.length > MIN_CREW && cursor.idleFor > IDLE_BEFORE_LEAVING
      if (isSpare && !cursor.isLeaving) sendAway(cursor)
      cursor.action ??= wander(world, cursor)
    }
    if (!cursor.action?.next(dt).done) return

    cursor.action = null
    cursor.marks = null
    cursor.shape = 'arrow'
    if (cursor.task) cursor.task.state = 'done'
    cursor.task = null
    if (cursor.isLeaving) cursors = cursors.filter((other) => other !== cursor)
  }

  function build(dt: number) {
    unlock()
    const open = openTasks()
    const load = open.length / Math.max(1, cursors.length)
    world.tempo = Math.min(MAX_TEMPO, BASE_TEMPO + load * 0.5) * options.speed()

    for (const cursor of cursors) {
      if (cursor.task || cursor.isLeaving || open.length === 0) continue
      const task = pick(cursor, open)
      open.splice(open.indexOf(task), 1)
      task.state = 'active'
      cursor.task = task
      cursor.idleFor = 0
      cursor.action = task.act(world, cursor)
    }
    for (const cursor of cursors) work(cursor, dt)
    if (plan.tasks.every(({ state }) => state === 'done')) complete()
  }

  function flyAround(dt: number, isGathering: boolean) {
    const { view, time } = world
    const roam = isGathering ? 0 : 1
    const middle = {
      x: view.w * (0.5 + roam * 0.28 * Math.sin(time * 0.37)),
      y: view.y + view.h * (0.5 + roam * 0.25 * Math.sin(time * 0.53 + 1)),
    }
    const target = isGathering ? middle : (pointer ?? middle)
    flock(cursors, { dt, time, target, pointer, scale: isGathering ? 0.7 : 1 })
  }

  function fadeTools(dt: number) {
    const { rulers } = world
    rulers.shown += ((rulers.wanted > 0 ? 1 : 0) - rulers.shown) * Math.min(1, dt * 10)
    for (const guide of plan.guides) {
      guide.flash = Math.max(0, guide.flash - dt * 1.5)
      const isUsed = guide.isHeld || guide.users.some(({ state }) => state !== 'done')
      if (phase === 'done' || !isUsed) guide.opacity = Math.max(0, guide.opacity - dt * 1.2)
    }
  }

  function step(dt: number) {
    world.time += dt
    look()
    for (const cursor of cursors) cursor.press = Math.max(0, cursor.press - dt * 6)

    if (phase === 'waiting') gather()
    if (phase === 'gathering') {
      flyAround(dt, true)
      if (world.time > GATHER_SECONDS) {
        for (const cursor of cursors) cursor.isFlocking = false
        startedAt = world.time
        enter('building')
      }
    } else if (phase === 'building') {
      build(dt)
    } else if (cursors.some((cursor) => cursor.isFlocking)) {
      flyAround(dt, false)
    } else {
      for (const cursor of cursors) work(cursor, dt)
    }
    fadeTools(dt)

    if (phase === 'done' && !isReleased && world.time - doneAt > SETTLE_SECONDS) {
      isReleased = true
      plan.layers.forEach(releaseLayer)
    }
    if (phase === 'building' && world.time - reportedAt > REPORT_EVERY) report()
  }

  /** Puts the named cursors in place. */
  function moveCrew(layer: HTMLElement) {
    const byId = new Map(cursors.map((cursor) => [cursor.id, cursor]))
    for (const [id, body] of [...layer.children].entries()) {
      if (!(body instanceof HTMLElement)) continue
      const cursor = byId.get(id)
      body.style.opacity = cursor ? '1' : '0'
      if (!cursor) continue
      const x = cursor.x - NAMED_TIP.x
      const y = cursor.y - NAMED_TIP.y
      body.style.transform = `translate(${x}px, ${y}px) scale(${1 - cursor.press * 0.12})`
    }
  }

  function tick(now: number) {
    // A tab that was in the background must not jump ahead.
    step(Math.min(0.05, (now - lastFrame) / 1000))
    lastFrame = now
    const crewLayer = options.crewLayer()
    if (crewLayer) moveCrew(crewLayer)
    paint(canvas, world, cursors, plan.guides, !crewLayer)
    const isOver = phase === 'done' && isReleased && cursors.length === 0
    const isClear = plan.guides.every(({ opacity }) => opacity === 0) && world.rulers.shown < 0.001
    frame = isOver && isClear ? 0 : requestAnimationFrame(tick)
  }

  report()

  return {
    play() {
      if (frame) return
      lastFrame = performance.now()
      frame = requestAnimationFrame(tick)
    },
    pause() {
      cancelAnimationFrame(frame)
      frame = 0
    },
    /** Shows the finished page now; the cursors fly off. */
    finish() {
      if (phase === 'done') return
      wasSkipped = true
      complete()
    },
    /** Where the pointer is, from the top left of the stage. */
    setPointer(next: Point | null) {
      pointer = next
    },
    destroy() {
      cancelAnimationFrame(frame)
      frame = 0
      plan.layers.forEach(releaseLayer)
      copies.replaceChildren()
      cursors = []
      const crewLayer = options.crewLayer()
      if (crewLayer) moveCrew(crewLayer)
      canvas.getContext('2d')?.clearRect(0, 0, canvas.width, canvas.height)
    },
  }
}

export type Swarm = ReturnType<typeof createSwarm>
