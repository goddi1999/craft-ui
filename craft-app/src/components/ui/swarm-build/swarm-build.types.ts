import type { ComponentPropsWithoutRef, ReactNode } from 'react'

import type { CURSOR_SHAPES, SWARM_CURSORS } from './swarm-build.constants'

/**
 * What a marked element is, set with `data-swarm`:
 * - `box`: only its own background, border and shadow; it is dragged out like a rectangle.
 * - `text`: typed letter by letter.
 * - `media`: a chart, icon or control; a rectangle is dragged out, then it is wiped in.
 * - `line`: a divider, set with the pen tool.
 * - `group`: draws nothing itself; it only holds the parts of a repeated row.
 */
export type SwarmKind = 'box' | 'text' | 'media' | 'line' | 'group'

export type SwarmCursorLook = (typeof SWARM_CURSORS)[number]

export type SwarmPhase = 'idle' | 'waiting' | 'gathering' | 'building' | 'done'

export type SwarmWorker = { id: number; name: string; color: string }

export type SwarmProgress = {
  phase: SwarmPhase
  /** Finished steps. */
  done: number
  total: number
  /** Cursors on the stage. */
  crew: number
  /** Up to five cursors that are working right now. */
  busy: readonly SwarmWorker[]
  /** Everything in view is built, and the rest is further down. */
  needsScroll: boolean
  /** How long the build took, once it is done. 0 after a skip. */
  seconds: number
}

export type SwarmStageProps = ComponentPropsWithoutRef<'div'> & {
  /** Off shows the finished page at once. @default true */
  build?: boolean
  /** Tempo of the build. @default 1 */
  speed?: number
  /** Cursors at full width. Narrow stages get fewer, but never less than eight. @default 18 */
  crew?: number
  /**
   * `named` is an arrow with a name tag, `tool` turns into a crosshair, text cursor or pen for each
   * kind of work. @default 'named'
   */
  cursor?: SwarmCursorLook
  /** Keep the cursors as a flock that avoids the pointer, instead of letting them leave. @default false */
  flock?: boolean
  /** The bar with the progress and the Skip and Replay button. @default true */
  controls?: boolean
  /** Shown on the empty canvas while the cursors gather. */
  mark?: ReactNode
  /** Change it to build the page again. */
  playKey?: number
  /** After the last step, or after a skip. */
  onBuilt?: () => void
  children: ReactNode
}

export type Point = { x: number; y: number }

/** Always in px from the top left of the stage. */
export type Rect = Point & { w: number; h: number }

export type CursorShape = keyof typeof CURSOR_SHAPES

/** One step of work. It is handed the seconds since the last frame, and runs until it returns. */
export type Action = Generator<undefined, void, number>

export type Task = {
  /** Where on the stage it is, so the closest free cursor takes it. */
  y: number
  /** It stays locked until this height has been scrolled into view. */
  gate: number
  after: Task[]
  state: 'open' | 'active' | 'done'
  /** Guides go first: the texts that snap to them wait for them. */
  isUrgent?: boolean
  act: (world: World, cursor: Cursor) => Action
}

export type Layer = {
  kind: SwarmKind
  element: HTMLElement
  rect: Rect
  fontSize: number
  /** The steps that finish it; what is inside it waits for them. */
  tasks: Task[]
  /** How far it still is from its place, and its scale while large text grows. */
  shift: Point
  scale: number
}

/** A guide line pulled out of the ruler; the marked texts snap to it. */
export type Guide = {
  x: number
  at: number
  opacity: number
  flash: number
  isHeld: boolean
  task: Task
  users: Task[]
}

/** What a cursor shows around its work, drawn on the canvas. */
export type Mark =
  | {
      type: 'frame'
      rect: Rect
      tone?: 'select' | 'measure'
      hasHandles?: boolean
      hasSize?: boolean
      hasRulerLines?: boolean
    }
  | { type: 'fill'; rect: Rect; opacity: number }
  | { type: 'caret'; x: number; y: number; h: number; color: string }
  | { type: 'gap'; from: Point; to: Point; label: string }
  | { type: 'pen'; points: Point[] }

export type Cursor = Point &
  SwarmWorker & {
    shape: CursorShape
    /** 1 right after a press, then back to 0. */
    press: number
    angle: number
    vx: number
    vy: number
    task: Task | null
    action: Action | null
    marks: (() => Mark[]) | null
    isFlocking: boolean
    isLeaving: boolean
    idleFor: number
    topSpeed: number
    force: number
    spin: number
    curl: number
    orbit: number
  }

/** What every step may read, and the little it may change. */
export type World = {
  time: number
  tempo: number
  width: number
  height: number
  /** The part of the stage that is on the screen. */
  view: Rect
  rulers: { wanted: number; shown: number }
  copies: HTMLElement
}

export type Plan = { layers: Layer[]; tasks: Task[]; guides: Guide[] }
