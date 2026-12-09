/** How far a press travels, in px, before it is a drag and not a click. */
export const DRAG_THRESHOLD = 5

/** Glide after a flick: velocity halves about every 0.25 s, like an iOS scroll view. */
export const FRICTION_MS = 360

/** Turning a picked tile to the front: an exponential ease-out with this time constant. */
export const SETTLE_MS = 95
/** Arrow keys move one tile; that turn is quicker. */
export const KEY_SETTLE_MS = 55

/** Pitch is held inside this many degrees, with a rubber band past it while dragging. */
export const PITCH_LIMIT = 22

/** The idle spin returns this long after the last touch, and ramps up over `AUTO_RAMP_MS`. */
export const IDLE_MS = 2200
export const AUTO_RAMP_MS = 1200

/** Tiles fade out as they turn away: fully lit above `FACE_FULL`, gone below `FACE_GONE`. */
export const FACE_FULL = 0.62
export const FACE_GONE = 0.12

/** Velocity samples kept for a flick, in ms. */
export const VELOCITY_WINDOW = 90

/** The camera distance as a multiple of the radius. */
export const PERSPECTIVE = 2.7
