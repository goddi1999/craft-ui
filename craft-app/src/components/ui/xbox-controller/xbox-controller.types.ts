import type { ComponentProps, Ref } from 'react'

import type { VIEWS } from './drawings/views.data'

export type BlueprintTheme = 'dark' | 'blue' | 'light' | 'qatar'

/** A drawing: one of the six sides, a detail, or the controller taken apart. */
export type DrawingView = keyof typeof VIEWS

/** Where the 3D camera can stand. */
export type ModelView =
  | 'hero'
  | 'front'
  | 'rear'
  | 'top'
  | 'bottom'
  | 'left'
  | 'right'
  | 'sticks'
  | 'dpad'
  | 'buttons'
  | 'guide'
  | 'triggers'
  | 'exploded'

export type ModelLook = 'solid' | 'blueprint'
export type ModelFinish = 'carbon' | 'white' | 'red'

/** A camera position: it looks at `target` from a direction and frames a number of millimetres. */
export type Pose = {
  target: readonly [x: number, y: number, z: number]
  /** Degrees around the controller: 0 is the front, 90 the player's right. */
  turn: number
  /** Degrees above the middle; negative is from below. */
  lift: number
  /** Degrees the picture is turned. */
  roll?: number
  /** Millimetres that must fit in the picture. */
  height: number
  width?: number
}

export type ModelState = 'idle' | 'playing' | 'done'

export type XboxModelHandle = {
  /** Runs the film from the start. */
  play: () => void
  /** Moves the camera to a view. */
  goTo: (view: ModelView) => void
}

export type XboxModelProps = Omit<ComponentProps<'div'>, 'children' | 'ref'> & {
  /** The real thing or its line drawing; a change sweeps across the picture. @default 'solid' */
  look?: ModelLook
  /** Colour of the shell. @default 'carbon' */
  finish?: ModelFinish
  /** Colours of the blueprint look. @default 'dark' */
  theme?: BlueprintTheme
  /** Takes the controller apart. @default false */
  open?: boolean
  /** The view it starts with. @default 'hero' */
  defaultView?: ModelView
  /** Plays the film once when the stage comes into view. @default false */
  autoPlay?: boolean
  onStateChange?: (state: ModelState) => void
  ref?: Ref<XboxModelHandle>
}

export type XboxDrawingProps = Omit<ComponentProps<'svg'>, 'children' | 'viewBox'> & {
  /** @default 'front' */
  view?: DrawingView
  /** @default 'dark' */
  theme?: BlueprintTheme
  /** Grid lines that follow the surface. @default true */
  mesh?: boolean
  /** Measurements around the drawing. @default true */
  dimensions?: boolean
  /** Draws the lines in when it appears. @default true */
  animated?: boolean
}

export type XboxBlueprintProps = Omit<ComponentProps<'div'>, 'children'> & {
  /** @default 'dark' */
  theme?: BlueprintTheme
  /** Grid lines that follow the surfaces. @default true */
  mesh?: boolean
  /** Draws the lines in when the sheet appears. @default true */
  animated?: boolean
}
