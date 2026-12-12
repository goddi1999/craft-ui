import type { ComponentProps, ReactNode, Ref } from 'react'

import type { FOR_LOOP_COLORS } from './for-loop.constants'

/** One of the app's 11 accent tokens. */
export type ForLoopColor = (typeof FOR_LOOP_COLORS)[number]

/** What one run printed, and where the loop stopped. */
export type ForLoopRun = {
  start: number
  end: number
  /** The values of `i` that were printed, in order. */
  lines: number[]
  /** How many times the body runs in total, even past `maxIterations`. */
  count: number
  /** True when the console stopped at `maxIterations` before the loop did. */
  capped: boolean
  /** The value of `i` when the condition first fails. */
  stop: number
}

/** Drive the loop from outside, e.g. from your own button. */
export type ForLoopHandle = {
  /** Runs the loop and plays its output into the console. */
  run: () => ForLoopRun
  /** Empties the console. */
  clear: () => void
}

export type ForLoopProps = Omit<ComponentProps<'div'>, 'children' | 'ref'> & {
  /** Where `i` starts, when controlled. */
  start?: number
  /** Where `i` starts, when uncontrolled. @default 0 */
  defaultStart?: number
  onStartChange?: (start: number) => void
  /** The loop runs while `i` is below this, when controlled. */
  end?: number
  /** The loop runs while `i` is below this, when uncontrolled. @default 5 */
  defaultEnd?: number
  onEndChange?: (end: number) => void
  /** Name of the counter. @default 'i' */
  variable?: string
  /** Heading next to the icon. @default 'For loop' */
  title?: ReactNode
  /** Most lines the console prints before it stops. @default 100 */
  maxIterations?: number
  /** Milliseconds between printed lines. Long loops print faster. @default 120 */
  speed?: number
  /** Run button, badges, the running line and focus. @default 'darkblue' */
  accent?: ForLoopColor
  /** The terminal under the code. Without it, Run still calls `onRun`. @default true */
  showConsole?: boolean
  /** Line numbers in the code's gutter. @default true */
  lineNumbers?: boolean
  /** Command shown at the top of the console. @default 'java Main' */
  command?: string
  /** Called each time the loop runs, with what it printed. */
  onRun?: (run: ForLoopRun) => void
  ref?: Ref<ForLoopHandle>
}
