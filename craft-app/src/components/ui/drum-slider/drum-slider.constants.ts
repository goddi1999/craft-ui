/** Each drum has ten faces, one per digit, 36° apart. */
export const FACES = 10
export const FACE_ANGLE = 360 / FACES

/** Face height in em; the drum radius follows so ten faces close into a ring. */
export const FACE_HEIGHT = 1.15
export const DRUM_RADIUS = FACE_HEIGHT / 2 / Math.tan(Math.PI / FACES)

/** How far a face can turn away from the front before it has faded out completely. */
export const FADE_ANGLE = 34

// a quick, slightly soft roll: a one-digit step settles in ~240 ms, a drag retargets mid-spin
export const DRUM_SPRING = { stiffness: 420, damping: 34, mass: 0.8 } as const

/** Keyboard step multiplier for Page Up / Page Down and Shift + arrows. */
export const BIG_STEP = 10

export const EASE_OUT = 'cubic-bezier(0.23, 1, 0.32, 1)'
