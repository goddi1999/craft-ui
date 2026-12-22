import type { ComponentProps, ReactNode } from 'react'

export type GlassSlideSize = 'md' | 'lg' | 'xl'

export type GlassSlideToConfirmProps = Omit<ComponentProps<'div'>, 'children' | 'onChange'> & {
  /** The label in the track, read through the glass thumb as it passes. */
  children: ReactNode
  /** Called once the thumb reaches the end (or on Enter / Space). */
  onConfirm: () => void
  /** Track height: 56, 64 or 96 px. @default 'lg' */
  size?: GlassSlideSize
  /** A fill trails the thumb. Without it the track stays bare and the thumb bends the label alone. @default true */
  fill?: boolean
  /** Classes for the trailing fill and the confirmed track. @default 'bg-foreground text-background' */
  fillClassName?: string
  /**
   * While held, the thumb's rim picks up a colour from above: `true` reads the background of the
   * element right before the track, a string is any CSS colour. @default false
   */
  mirror?: boolean | string
  /** Inside the thumb. @default a chevron */
  icon?: ReactNode
  /** Replaces the label once confirmed. @default the label */
  successLabel?: ReactNode
  /** Ms after confirming before the thumb slides back; 0 keeps it at the end. @default 0 */
  resetAfter?: number
  /** Greyed out, no dragging. @default false */
  disabled?: boolean
}
