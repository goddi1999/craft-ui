import type { ComponentProps, ReactNode, Ref } from 'react'

export type FolderBurstState = 'idle' | 'playing' | 'done'

/** Play the burst from your own control. */
export type FolderBurstHandle = {
  /** Squash, open, burst, hold, fall back in. Resolves when the folder is closed again. */
  play: () => Promise<void>
}

export type FolderBurstProps = Omit<ComponentProps<'div'>, 'children' | 'ref'> & {
  /** Caption under the folder. @default 'Untitled folder' */
  label?: ReactNode
  /** What flies out, up to 8. @default fruit emoji */
  items?: readonly ReactNode[]
  /** How long the items hang in the beam before falling back, in ms. @default 700 */
  hold?: number
  /** Text on the grey button. @default 'Open folder' */
  buttonLabel?: ReactNode
  /** Hide the built-in button when you drive it through `ref`. @default true */
  showButton?: boolean
  onStateChange?: (state: FolderBurstState) => void
  ref?: Ref<FolderBurstHandle>
}
