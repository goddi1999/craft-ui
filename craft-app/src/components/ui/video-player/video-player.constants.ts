import type { Aim } from './video-player.types'

/** Playback speeds, in the order the speed chip steps through them. */
export const SPEEDS = [1, 1.5, 2, 0.5] as const

/** Caption sizes, stepped with + and −. */
export const CAPTION_SIZES = [
  'text-xs',
  'text-sm',
  'text-base',
  'text-lg',
  'text-xl',
  'text-2xl',
] as const

/** Ms without a pointer move before the controls hide while playing. */
export const IDLE = 2400
/** Seconds an arrow key seeks. */
export const SEEK = 5
/** Within this many seconds of a chapter's start, Shift+← goes to the chapter before. */
export const RESTART = 2
/** The tooltip payload that means "the seek bar", which shows a time instead of a label. */
export const SEEK_TIP = 'seek'
/** Ms the tooltip glides when it arrives on the seek bar, before it starts tracking the pointer. */
export const ARRIVE = 200
/** Px above the button row where the pointer counts as near, plus slack once it is. */
export const NEAR = 8
export const NEAR_SLACK = 8

export const NO_AIM: Aim = { at: null, shift: 0, hovering: false }

/** Everything over the picture grows with `--video-scale`, which fullscreen raises. */
export const SCALED = '[zoom:var(--video-scale,1)]'

/** A frosted chip: the button background is a pseudo-element so a press can scale it alone. */
export const CHIP =
  'relative isolate inline-flex h-7 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-md text-[0.8125rem] font-medium text-white transition-[box-shadow] duration-200 ease-out outline-none select-none before:absolute before:inset-0 before:-z-10 before:rounded-[inherit] before:bg-white/12 before:backdrop-blur-md before:transition-[background-color,scale] before:duration-200 before:ease-[cubic-bezier(0.23,1,0.32,1)] hover:before:bg-white/20 focus-visible:ring-2 focus-visible:ring-white/70 active:before:scale-[0.96] active:before:duration-75 motion-reduce:active:before:scale-100'

export const MORPH = { type: 'spring', duration: 0.4, bounce: 0 } as const
export const PRESS = { type: 'spring', duration: 0.16, bounce: 0 } as const

const OUT_EASE = [0.4, 0, 0.6, 1] as const
export const SPEED_IN = { duration: 0.26, ease: [0.23, 1, 0.32, 1] } as const
export const SPEED_OUT = { duration: 0.18, ease: OUT_EASE } as const
export const TIP_IN = { duration: 0.2, ease: [0.22, 1, 0.36, 1] } as const
export const TIP_OUT = { duration: 0.14, ease: OUT_EASE } as const

/* buttons that tuck away when the pointer is not near the bottom row */
export const TUCK_IN = { type: 'spring', duration: 0.26, bounce: 0 } as const
export const TUCK_OUT = { type: 'spring', duration: 0.22, bounce: 0, delay: 0.08 } as const
export const RISE_IN = { duration: 0.22, delay: 0.12, ease: [0.23, 1, 0.32, 1] } as const
export const SINK_OUT = { duration: 0.1, ease: OUT_EASE } as const
export const RISE = 6
export const TUCK_GAP = 8
