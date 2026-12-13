import type { ComponentProps, ReactNode, Ref } from 'react'

export type BlueprintTheme = 'dark' | 'light' | 'qatar'

export type BlueprintState = 'idle' | 'playing' | 'done'

/** Where the camera looks: a point on the sheet in %, how close, and how it is turned. */
export type Pose = {
  x: number
  y: number
  zoom: number
  /** In-plane rotation, degrees. */
  rotate?: number
  /** Tilt away from the viewer, degrees. This is what fakes depth. */
  tiltX?: number
  tiltY?: number
}

export type Shot = {
  id: string
  /** Name shown in pickers. */
  name: string
  kind?: 'flash' | 'sheet'
  /** The camera drifts from `from` to `to` for the whole shot. */
  from: Pose
  to: Pose
  /** Seconds. */
  duration: number
  /** `data-part` groups whose lines draw in during this shot. */
  parts: readonly string[]
  /** Two typed lines beside the part. */
  callout?: readonly [string, string]
  calloutSide?: 'left' | 'right' | 'bottom'
}

export type ControllerBlueprintHandle = {
  /** Runs every shot, then rests on the full sheet. */
  play: () => Promise<void>
  /** Moves the camera to one shot and holds there. */
  goTo: (shotId: string) => void
  /** Back to the full sheet. */
  reset: () => void
}

export type ControllerBlueprintProps = Omit<ComponentProps<'div'>, 'children' | 'ref'> & {
  /** @default 'dark' */
  theme?: BlueprintTheme
  /** The reveal, shot by shot. @default SHOTS */
  shots?: readonly Shot[]
  /** Text on the grey button. @default 'Play reveal' */
  buttonLabel?: ReactNode
  /** Hide the built-in button when you drive it through `ref`. @default true */
  showButton?: boolean
  onStateChange?: (state: BlueprintState) => void
  ref?: Ref<ControllerBlueprintHandle>
}
