import type { ComponentProps, ReactNode } from 'react'

export type JellyCompareProps = Omit<
  ComponentProps<'div'>,
  'children' | 'role' | 'onChange' | 'defaultValue'
> & {
  /** Left of the line. An image fills the frame; give both sides the same framing. */
  before: ReactNode
  /** Right of the line. */
  after: ReactNode
  /** Where the line starts, in percent from the left. @default 50 */
  defaultPosition?: number
  /** The two tags, or false for none. @default ['Before', 'After'] */
  labels?: readonly [before: string, after: string] | false
}
