import type { ComponentProps } from 'react'

import type { MODEL_LOOKS, MODEL_VIEWS } from './model-stage.constants'

export type ModelView = (typeof MODEL_VIEWS)[number]
export type SingleView = Exclude<ModelView, 'sheet'>
export type ModelLook = (typeof MODEL_LOOKS)[number]
/** How one picture draws the model: `split` is three of these next to each other. */
export type SurfaceLook = Exclude<ModelLook, 'split'>
/** How `split` cuts the picture: into strips side by side, or one above the other. */
export type ModelSplit = 'columns' | 'rows'
/** Degrees around the model and above the floor. */
export type ModelAngle = { turn: number; lift: number }

/** What every modelled object lets its user choose. `Color` and `State` are its own. */
export type ModelProps<Color extends string, State extends string> = Omit<
  ComponentProps<'div'>,
  'children' | 'color'
> & {
  /** The finish. A change blends over. */
  color?: Color
  /**
   * Where it is seen from. `sheet` shows front, side, back and three quarters at once, as on a
   * modeller's sheet. A change turns the camera there.
   * @default 'angle'
   */
  view?: ModelView
  /**
   * Painted, plain clay, the clay with its mesh drawn on, or `split`: all three next to each
   * other in one picture.
   * @default 'colour'
   */
  look?: ModelLook
  /** What it is doing. A change plays the way there; back to `whole` undoes it. @default 'whole' */
  state?: State
  /** Turns slowly by itself until it is dragged. @default false */
  spin?: boolean
  /** Off, changes happen at once and nothing moves. @default true */
  animated?: boolean
}

/** What the picture needs from the scene behind it. `stage/` makes one with three.js. */
export type ModelStageHandle<Color extends string, State extends string> = {
  turnBy: (dx: number, dy: number) => void
  setColor: (name: Color, animated: boolean) => void
  setLook: (look: ModelLook) => void
  setView: (view: ModelView, animated: boolean) => void
  setState: (state: State, animated: boolean) => void
  setSpin: (on: boolean) => void
  setAnimated: (on: boolean) => void
  dispose: () => void
}
