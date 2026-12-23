export const FULL = 100
export const DEFAULT_DAMAGE = 10

/** How long the shock, or the joy about it, stays on a face before the mood returns. */
export const REACTION_MS = 650

/**
 * A hit is a push, not a pose: springs start at full speed, as a hard contact does, and fast
 * clicks add up. The tilt is slower than the push, so it follows through after it.
 */
export const PUSH = { type: 'spring', stiffness: 420, damping: 15 } as const
export const TILT = { type: 'spring', stiffness: 170, damping: 9 } as const
export const SQUASH = { type: 'spring', stiffness: 480, damping: 13 } as const

/** Starting speeds: head widths, degrees and heights per second. */
export const VICTIM_KICK = { x: 5.5, tilt: 380, squash: -7.5 } as const
export const ATTACKER_KICK = { x: 4.4, tilt: 150, squash: 3.5 } as const

/** The loser's head sinks and tips away from the winner. */
export const DEFEAT = { tilt: 17, sink: 12 } as const

const standing = 'translateY(0px) scale(1, 1)'
/** Height in px and squash (1 is at rest); the width makes up for it, so the volume stays. */
const jumpPose = (y: number, s: number) => `translateY(${y}px) scale(${1 / s}, ${s})`

/** Crouch, launch, hang, fall, hit the card, settle. */
export const VICTORY_JUMP = {
  poses: [
    standing,
    jumpPose(0, 0.82),
    jumpPose(-40, 1.1),
    jumpPose(-48, 1),
    jumpPose(0, 1.1),
    jumpPose(0, 0.82),
    jumpPose(0, 1.04),
    standing,
  ],
  timing: {
    duration: 0.95,
    times: [0, 0.18, 0.36, 0.46, 0.64, 0.69, 0.86, 1],
    // up it slows down, down it speeds up, and nothing softens the landing
    ease: ['easeInOut', 'easeOut', 'easeOut', 'easeIn', 'linear', 'easeOut', 'easeInOut'],
    delay: 0.35,
    repeat: 3,
    repeatDelay: 0.2,
  },
} as const
