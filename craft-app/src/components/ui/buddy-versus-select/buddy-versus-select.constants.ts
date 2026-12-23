import type { BuddyWalk } from '@/components/ui/mushroom-buddy'

export const DEFAULT_MAX_PARTNERS = 2
export const PLAYER_LABELS = ['Player 1', 'Player 2'] as const
export const NO_PICKS = [[], []] as const

/**
 * The three things a character is rated on. A bar is full at `max`; without one it is measured
 * against the best in the roster.
 */
export const SELECT_STATS = [
  { key: 'playTime', label: 'Play time', unit: 'h', max: null },
  { key: 'competence', label: 'Competence', unit: '%', max: 100 },
  { key: 'level', label: 'Level', unit: null, max: null },
] as const

/** Written in place of a rating nobody has yet. */
export const UNKNOWN = '?'

/** How the chosen buddy can stand in its panel. */
export const SELECT_POSES = [
  'none',
  'strut',
  'cheer',
  'run',
  'sit',
  'lie',
] as const satisfies readonly BuddyWalk[]

export const POSE_NAMES: Record<BuddyWalk, string> = {
  none: 'Stand',
  strut: 'Strut',
  stroll: 'Stroll',
  run: 'Run',
  cheer: 'Cheer',
  chase: 'Chase',
  sit: 'Sit',
  lie: 'Lie down',
}

/** How long the VS stands before `onStart` is called. */
export const VERSUS_HOLD_MS = 1500

/** Strong ease-out, as everywhere. */
export const EASE_OUT = [0.23, 1, 0.32, 1] as const

/**
 * The clash: both panels pull back, rush at each other and settle. Nothing slows them down
 * before they meet, so the hit has weight. Percent of a panel's width, away from the middle.
 */
export const CLASH = {
  offsets: [0, 7, -2.5, 0],
  timing: {
    duration: 0.6,
    times: [0, 0.4, 0.75, 1],
    ease: ['easeOut', 'easeIn', 'easeOut'],
  },
} as const

/** The moment the panels meet: the VS lands then, and the light goes off behind it. */
export const HIT_S = CLASH.timing.duration * CLASH.timing.times[2]

/** While choosing, the VS waits a little smaller. */
export const MARK_REST = 'scale(0.82)'
