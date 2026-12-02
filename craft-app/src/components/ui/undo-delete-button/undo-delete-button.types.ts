/**
 * A red delete pill that does not delete straight away. Pressing it turns it into a pale Cancel
 * pill with a red badge counting down; the delete commits when the badge reaches zero, and
 * pressing Cancel (or Escape) restores the button.
 */
export type UndoDeleteButtonProps = {
  /** Seconds to wait before the delete commits. @default 10 */
  seconds?: number
  /** Called once the countdown runs out. */
  onDelete?: () => void
  /** Called when the countdown is cancelled. */
  onCancel?: () => void
  /** Called with `true` when the countdown starts and `false` when it ends either way. */
  onPendingChange?: (pending: boolean) => void
  /** @default 'Delete' */
  label?: string
  /** @default 'Cancel' */
  cancelLabel?: string
  disabled?: boolean
  className?: string
}
