export const FULL = 100
export const START = [FULL, FULL] as const
export const DEFAULT_POINTS = -10

/** Scoreboards on one soft card: stacked for a corner, one wide line, or two big numbers. */
export const VERSUS_BOARDS = ['scorebug', 'scoreboard', 'scorecard'] as const
/** Two charge cards, one card for both, two small cards, one line for a navigation bar, or a scoreboard. */
export const VERSUS_VARIANTS = ['card', 'single', 'compact', 'bar', ...VERSUS_BOARDS] as const
/** What shows a level: the block of light of the charge card, or liquid in a glass. */
export const VERSUS_METERS = ['battery', 'liquid'] as const
/** What every variant but `card` writes next to a head: name and level, the level, or nothing. */
export const VERSUS_LABELS = ['all', 'level', 'none'] as const

/** Quicker than a liquid fill on its own: it has to keep up with the clicks. */
export const LIQUID_SECONDS = 1.2

/** From here on the clock of a scoreboard turns red. */
export const URGENT_SECONDS = 10
/** The tab finds its new width without overshoot; the text cross-fades through a little blur. */
export const TAB_SPRING = { type: 'spring', duration: 0.4, bounce: 0 } as const
export const TAB_FADE = { duration: 0.2, ease: [0.23, 1, 0.32, 1] } as const

/** How long the shock, or the joy, stays on a face before the mood returns. */
export const REACTION_MS = 650

/**
 * A hit is a push, not a pose: springs start at full speed, as a hard contact does, and fast
 * clicks add up. The tilt is slower than the push, so it follows through after it.
 */
export const PUSH = { type: 'spring', stiffness: 420, damping: 15 } as const
export const TILT = { type: 'spring', stiffness: 170, damping: 9 } as const
export const SQUASH = { type: 'spring', stiffness: 480, damping: 13 } as const

/** Heavier than the push: a buddy that gains points hops, and gravity takes it back. */
export const HOP = { type: 'spring', stiffness: 260, damping: 14 } as const

/** Starting speeds per second: percent of the head, degrees, heights, and percent upwards. */
export const KICKS = {
  /** Loses points: knocked away from the other one. */
  hit: { x: 550, tilt: 380, squash: -7.5, hop: 0 },
  /** The other one loses points: lunges at it. */
  lunge: { x: -440, tilt: -150, squash: 3.5, hop: 0 },
  /** Gains points: hops, stretched. */
  gain: { x: 0, tilt: 0, squash: 5, hop: 550 },
  /** The other one gains points: a small jolt backwards. */
  flinch: { x: 140, tilt: 110, squash: -2.5, hop: 0 },
} as const

/** The loser's head sinks, by percent of its size, and tips away from the winner. */
export const DEFEAT = { tilt: 17, sink: 8 } as const

const standing = 'translateY(0%) scale(1, 1)'
/** Height in percent of the head and squash (1 is at rest); the width makes up for it, so the volume stays. */
const jumpPose = (y: number, s: number) => `translateY(${y}%) scale(${1 / s}, ${s})`

/** Crouch, launch, hang, fall, hit the card, settle. */
export const VICTORY_JUMP = {
  poses: [
    standing,
    jumpPose(0, 0.82),
    jumpPose(-25, 1.1),
    jumpPose(-30, 1),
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
