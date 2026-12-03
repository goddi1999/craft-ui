/**
 * A dark line chart that is only drawn up to a moving head: it draws itself in from the left,
 * then follows the pointer, so the line, its glowing area and the comparison line end where
 * you point, each with a dot riding the curve. Change the `key` to replay the draw-in.
 */
export type RevealLineChartProps = {
  /** Main series, drawn in the accent colour with a gradient area. */
  data: readonly number[]
  /** Optional comparison series, drawn as a quiet grey line. */
  compare?: readonly number[]
  /** Names for each point, read out to screen readers, e.g. months. */
  labels?: readonly string[]
  /** Height in px. Width fills the parent. @default 220 */
  height?: number
  /** Accent colour of the main line, area and head. @default '#f5d90a' */
  color?: string
  /** Colour of the comparison line. @default '#5b5e63' */
  compareColor?: string
  /** Draw the chart in when it scrolls into view. @default true */
  autoPlay?: boolean
  /** Length of the draw-in in seconds. @default 1.1 */
  duration?: number
  /** Formats values for the screen-reader read-out. */
  formatValue?: (value: number) => string
  /** Accessible name. @default 'Line chart' */
  label?: string
  className?: string
}
