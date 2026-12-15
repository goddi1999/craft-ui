import type { LucideIcon } from 'lucide-react'
import type { ComponentProps } from 'react'

/** What the one-line and the many-line field have in common. */
type SoftFieldOwnProps = {
  /** Names the field for screen readers, and is the placeholder unless one is given. */
  label: string
  /** Sits in front of the text. Leave it out for a plain field. */
  icon?: LucideIcon
  /** Puts the icon on a white disc, for the field that matters most. */
  raised?: boolean
  /** Ends the row with a plus that turns into a cross, to clear it, once there is text. @default true */
  clearable?: boolean
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
}

type NativeProps<Tag extends 'input' | 'textarea'> = Omit<
  ComponentProps<Tag>,
  keyof SoftFieldOwnProps | 'children'
>

/** `className` goes on the row; every other attribute goes on the input. */
export type SoftInputProps = NativeProps<'input'> & SoftFieldOwnProps

/** `className` goes on the row; every other attribute goes on the textarea. */
export type SoftTextareaProps = Omit<NativeProps<'textarea'>, 'rows'> &
  SoftFieldOwnProps & {
    /** Lines shown at once. The height stays fixed and longer text scrolls. @default 5 */
    rows?: number
  }

export type SoftFieldGroupProps = ComponentProps<'div'>
