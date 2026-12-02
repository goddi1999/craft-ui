import type { ComponentProps } from 'react'

/**
 * A line-art pipe of two cylinders on a canvas. On a loop the joint opens, yellow particles pack
 * the gap and spurt out of it, then the pipe closes again.
 */
export type LeakIllustrationProps = ComponentProps<'div'> & {
  /** Particle and line colour. @default '#ffd75e' */
  color?: string
  /** Fill behind the pipes, so the right pipe hides the particles inside it. @default '#2c2c2c' */
  background?: string
  /** One open → leak → close cycle, in milliseconds. @default 4000 */
  loopMs?: number
  /** How many particles spurt out each second. @default 5 */
  rate?: number
  /** Run the loop. When false the pipe holds its open, packed state. @default true */
  playing?: boolean
  /** Description for screen readers. @default 'Animated pipe leaking at a joint' */
  label?: string
}

/** An alert panel built around the leak illustration. */
export type LeakAlertProps = Omit<ComponentProps<'section'>, 'title'> & {
  /** Name of the machine or line. */
  title?: string
  /** The highlighted status, after the warning badge. */
  status?: string
  /** Grey readings after the status, joined with dots. */
  meta?: string[]
  /** Progress under the header, 0 to 1. Omit to hide the line. */
  progress?: number
  /** Heading under the illustration. */
  heading?: string
  /** Explanation under the heading. */
  description?: string
} & Pick<LeakIllustrationProps, 'color' | 'loopMs' | 'rate' | 'playing'>

/** One particle flying out of the joint, in pipe-diameter units. */
export type Spurt = {
  x: number
  y: number
  vx: number
  vy: number
  r: number
  age: number
  life: number
}
