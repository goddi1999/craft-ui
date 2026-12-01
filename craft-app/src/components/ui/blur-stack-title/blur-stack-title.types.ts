/**
 * A stacked title whose lines sharpen out of a blur one after another, each stepped to the right
 * of the line above, and blur away top first when hidden. Built from a short-form video edit.
 */
export type BlurStackTitleProps = {
  /** One string per line, top to bottom. */
  lines: readonly string[]
  /** Shown or hidden. Flipping to false plays the exit. @default true */
  show?: boolean
  /** Seconds before the first line starts. @default 0 */
  delay?: number
  /** Seconds between one line and the next. @default 0.36 */
  stagger?: number
  /** How far each following line steps right, in em. @default 1.9 */
  indent?: number
  /** Called once the exit has finished. */
  onExitComplete?: () => void
  className?: string
}
