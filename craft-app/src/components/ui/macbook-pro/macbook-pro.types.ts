import type { ComponentProps, ReactNode, Ref } from 'react'

import type {
  MACBOOK_FILMS,
  MACBOOK_FINISHES,
  MACBOOK_SIZES,
  MACBOOK_VIEWS,
} from './macbook-pro.constants'

export type MacBookSize = (typeof MACBOOK_SIZES)[number]
export type MacBookFinish = (typeof MACBOOK_FINISHES)[number]
export type MacBookView = (typeof MACBOOK_VIEWS)[number]
export type MacBookFilm = (typeof MACBOOK_FILMS)[number]

/**
 * Where the camera is. Lengths are millimetres from the middle of the notebook's underside:
 * x to the right, y up, z towards the person in front of it.
 */
export type MacBookCamera = {
  position: [x: number, y: number, z: number]
  /** The point the camera looks at. */
  target: [x: number, y: number, z: number]
  /** Degrees round the notebook from the front, and above the table. */
  turn: number
  lift: number
  /** 1 shows the whole open notebook; 2 is twice as close. */
  zoom: number
  /** Degrees the lid is open. */
  lid: number
}

export type MacBookModelHandle = {
  /**
   * Plays a film. `film` goes from a low look at the front up to a look down into the display.
   * `reveal` turns the closed notebook round while it opens, lights the keys, then the display,
   * and closes it again. @default 'film'
   */
  play: (film?: MacBookFilm) => void
  /**
   * Shows one second of a film, for a player that keeps the time itself. A jump in time, or the
   * first call, morphs there instead of cutting.
   */
  seek: (film: MacBookFilm, seconds: number) => void
  /** Ends the film; the camera goes back to the current `view`. */
  stop: () => void
  /** Moves in by a factor above 1, and out by one below. */
  zoomBy: (factor: number) => void
  /** Goes back to the current view after a drag or a zoom. */
  reset: () => void
  /** Where the camera is now. `undefined` until the model is there. */
  getCamera: () => MacBookCamera | undefined
}

/** What a live component on the display has to take. Spread it onto the component. */
export type MacBookScreenProps = {
  /** Call it with the canvas right after each frame is drawn. */
  onFrame: (canvas: HTMLCanvasElement) => void
  /** Off when nothing may move. */
  autoPlay: boolean
  className: string
}

/** One choice for the display: a picture, a live component, or neither for the display's own light. */
export type MacBookDisplay = {
  id: string
  label: string
  /** A small picture for the button. Without one it is the wallpaper. */
  thumbnail?: string
  wallpaper?: string
  screen?: (props: MacBookScreenProps) => ReactNode
}

export type MacBookModelProps = Omit<ComponentProps<'div'>, 'children' | 'ref'> & {
  /** @default '14' */
  size?: MacBookSize
  /** A change blends over. @default 'space-black' */
  finish?: MacBookFinish
  /** Where the camera is. A change moves it there. @default 'hero' */
  view?: MacBookView
  /** Called when the film moves on to the next view. */
  onViewChange?: (view: MacBookView) => void
  /** Called when the film starts and when it ends or is stopped. */
  onPlayingChange?: (playing: boolean) => void
  /** Called with each drawn frame in which the camera or the lid has moved. */
  onCameraChange?: (camera: MacBookCamera) => void
  /** A picture for the display. Without one, the display shows its own moving light. */
  wallpaper?: string
  /** Something that draws on a canvas, shown live on the display. It wins over `wallpaper`. */
  screen?: (props: MacBookScreenProps) => ReactNode
  /** A white-on-black picture of a mark for the lid. Without one, the lid is plain. */
  logo?: string
  /** Off, changes happen at once and nothing moves. @default true */
  animated?: boolean
  ref?: Ref<MacBookModelHandle>
}

/** One line of a spec sheet. */
export type SpecRow = { label: string; value: string }

export type MacBookShowcaseProps = Omit<ComponentProps<'div'>, 'children'> &
  Pick<MacBookModelProps, 'wallpaper' | 'logo' | 'animated'> & {
    defaultSize?: MacBookSize
    defaultFinish?: MacBookFinish
    /** What the display can show. With two or more there is a row to choose from. */
    displays?: readonly MacBookDisplay[]
    /** The `id` it starts with. Without one, the first. */
    defaultDisplay?: string
    /** The spec sheet slides in from the side. @default false */
    defaultSpecsOpen?: boolean
  }
