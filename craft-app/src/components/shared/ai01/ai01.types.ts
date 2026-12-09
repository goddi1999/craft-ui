import type { FocusEvent } from 'react'

export type Ai01Props = {
  className?: string
  placeholder?: string
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  onSubmit?: (message: string) => void
  onFocus?: (event: FocusEvent<HTMLTextAreaElement>) => void
  onBlur?: (event: FocusEvent<HTMLTextAreaElement>) => void
  onFilesSelected?: (files: FileList) => void
  clearOnSubmit?: boolean
  showDropDown?: boolean
  showMic?: boolean
  /** Drops the centered `max-w-2xl` cap so the shell fills the parent row. */
  fullWidth?: boolean
  /** Extra classes on the composer shell (border, motion, rounding). */
  composerShellClassName?: string
  /** When true, the textarea cannot be edited and shell clicks do not focus it. */
  disabled?: boolean
}
