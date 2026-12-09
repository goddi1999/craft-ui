/** Camera distance (CSS perspective), in px. */
export const PERSPECTIVE = 700

/** Half the corridor's width, the floor below the eye, and the screens' turn towards the aisle. */
export const HALF_WIDTH = 520
export const FLOOR_Y = 300
export const SCREEN_TURN = 64

/** Depth between screen columns on one wall, and between the words on the floor. */
export const COLUMN_DEPTH = 300
export const WORD_DEPTH = 230

/** Screens fade in out of the dark over the far half of the loop and fade out as you pass them. */
export const NEAR_Z = 420
export const PASS_FADE = 260
export const FOG_START = 0.42

/** The screen nearest this depth ahead of you is highlighted and named. */
export const FOCUS_Z = -420

/** Glide after a scroll or a flick: velocity halves about every 0.3 s. */
export const FRICTION_MS = 450
/** Scroll px → walking velocity (px per ms). */
export const WHEEL_GAIN = 0.0035
/** Drag px → px walked. */
export const DRAG_GAIN = 2.6
/** One arrow key press adds this much velocity; under reduced motion it steps one column. */
export const KEY_PUSH = 0.9

/** The idle walk returns this long after the last touch, ramping up over `AUTO_RAMP_MS`. */
export const IDLE_MS = 1800
export const AUTO_RAMP_MS = 1400

export const DRAG_THRESHOLD = 5
export const VELOCITY_WINDOW = 90

/** The open photo: an S-curve (strong ease-in-out) so it leaves its screen and lands in one sweep. */
export const VIEWER_EASE = 'cubic-bezier(0.77, 0, 0.175, 1)'
export const VIEWER_OPEN_MS = 340
export const VIEWER_CLOSE_MS = 300
/** The open photo fills at most this share of the viewport. */
export const VIEWER_FILL = 0.82
export const VIEWER_MAX_WIDTH = 1040

/** Search: how long typing must pause before the corridor filters, and how many results stack. */
export const SEARCH_DELAY_MS = 280
export const STACK_MAX = 10

/** Matches fly from their screens into the stack on the same S-curve, one after another. */
export const STACK_FLY_MS = 520
export const STACK_STAGGER_MS = 55
export const STACK_STAGGER_MAX = 8
/** The stack fills at most this share of the stage. */
export const STACK_FILL = { width: 0.5, height: 0.52, maxWidth: 440 } as const
/** Cards behind the top one: offset, tilt and shrink per step; past `STACK_DEPTH` they hide. */
export const STACK_STEP = { x: 16, y: -12, rotate: 2.5, scale: 0.06, fade: 0.15 } as const
export const STACK_DEPTH = 3
/** A swipe wins past this share of the card's width, or this fast (px per ms). */
export const SWIPE_DISTANCE = 0.25
export const SWIPE_VELOCITY = 0.45
