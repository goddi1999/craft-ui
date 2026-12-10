// pass.js, no token: the eye's slash drawing and the pupil shrinking
export const EYE_SPRING = { type: 'spring', stiffness: 300, damping: 24, mass: 1 } as const

// the slash is ~21.2 units long, a hair more hides it completely
export const SLASH_LENGTH = 22
// pupil scale while the password is hidden
export const PUPIL_HIDDEN = 0.5
