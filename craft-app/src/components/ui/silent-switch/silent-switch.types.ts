/**
 * The iOS ring / silent indicator as a switch: a black pill with a bell and "Ring", that widens
 * and grows a red knob around a crossed-out bell with "Silent" in red when switched on.
 */
export type SilentSwitchProps = {
  /** Controlled silent state. Pair with `onCheckedChange`. */
  checked?: boolean
  /** Starting state when uncontrolled. @default false */
  defaultChecked?: boolean
  /** Called with the new silent state. */
  onCheckedChange?: (checked: boolean) => void
  /** @default 'Ring' */
  ringLabel?: string
  /** @default 'Silent' */
  silentLabel?: string
  /** Accessible name of the switch. @default 'Silent mode' */
  'aria-label'?: string
  disabled?: boolean
  className?: string
}
