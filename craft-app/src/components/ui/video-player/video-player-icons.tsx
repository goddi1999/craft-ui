import { motion, useReducedMotion, type Transition } from 'motion/react'
import { useId } from 'react'

import { MORPH } from './video-player.constants'

const glyph = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.75,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  className: 'size-4 shrink-0',
  'aria-hidden': true,
} as const

/* play is a triangle cut down the middle; each half becomes one pause bar, point for point */
const PLAY = ['M6 4 L12 7.5 L12 16.5 L6 20 Z', 'M12 7.5 L19 12 L19 12 L12 16.5 Z']
const PAUSE = ['M6 5 L10 5 L10 19 L6 19 Z', 'M14 5 L18 5 L18 19 L14 19 Z']

/** Play and pause, filled, morphing into each other. */
export function PlayPauseIcon({
  playing,
  transition = MORPH,
  size = 14,
}: {
  playing: boolean
  transition?: Transition
  size?: number
}) {
  const still = useReducedMotion()
  return (
    <svg
      {...glyph}
      className="shrink-0"
      width={size}
      height={size}
      fill="currentColor"
      strokeWidth={1}
    >
      {PLAY.map((d, i) => (
        <motion.path
          key={d}
          initial={false}
          animate={{ d: playing ? PAUSE[i] : d }}
          transition={still ? { duration: 0 } : transition}
        />
      ))}
    </svg>
  )
}

const SPEAKER =
  'M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z'
const WAVES = ['M16 9a5 5 0 0 1 0 6', 'M19.364 18.364a9 9 0 0 0 0-12.728']
const CROSS = ['M22 9l-6 6', 'M16 9l6 6']

/** A speaker whose sound waves draw out into a cross when muted, and back. */
export function VolumeIcon({ muted, size = 16 }: { muted: boolean; size?: number }) {
  const still = useReducedMotion()
  const move = (delay: number) => (still ? { duration: 0 } : { ...MORPH, delay })
  return (
    <svg {...glyph} className="shrink-0" width={size} height={size}>
      <path d={SPEAKER} />
      {WAVES.map((d, i) => (
        <motion.path
          key={d}
          initial={false}
          animate={{ pathLength: muted ? 0 : 1, opacity: muted ? 0 : 1 }}
          transition={move(muted ? 0 : 0.08 + i * 0.05)}
        />
      ))}
      {CROSS.map((d, i) => (
        <motion.path
          key={d}
          initial={false}
          animate={{ pathLength: muted ? 1 : 0, opacity: muted ? 1 : 0 }}
          transition={move(muted ? 0.08 + i * 0.05 : 0)}
        />
      ))}
    </svg>
  )
}

const CORNERS = {
  out: ['M4 9V4H9', 'M15 4H20V9', 'M20 15V20H15', 'M9 20H4V15'],
  in: ['M9 4V9H4', 'M20 9H15V4', 'M15 20V15H20', 'M4 15H9V20'],
}

/** Four corners that turn inward once fullscreen. */
export function FullscreenIcon({ on }: { on: boolean }) {
  const still = useReducedMotion()
  return (
    <svg {...glyph}>
      {CORNERS.out.map((d, i) => (
        <motion.path
          key={d}
          initial={false}
          animate={{ d: on ? CORNERS.in[i] : d }}
          transition={still ? { duration: 0 } : MORPH}
        />
      ))}
    </svg>
  )
}

const LETTERS = 'M10.75 10.2a2.1 2.1 0 1 0 0 3.6M16.25 10.2a2.1 2.1 0 1 0 0 3.6'

/** "CC" in a box, which fills with the letters cut out when captions are on. */
export function CaptionsIcon({ on }: { on: boolean }) {
  const still = useReducedMotion()
  const id = useId()
  const fade = still ? { duration: 0 } : { duration: 0.18, ease: 'easeOut' as const }
  return (
    <svg {...glyph}>
      <mask id={`${id}-cut`} maskUnits="userSpaceOnUse">
        <rect width="24" height="24" fill="white" />
        <path d={LETTERS} stroke="black" strokeWidth={1.75} />
      </mask>
      <rect x="3" y="5.5" width="18" height="13" rx="3" />
      <motion.rect
        x="3"
        y="5.5"
        width="18"
        height="13"
        rx="3"
        fill="currentColor"
        mask={`url(#${id}-cut)`}
        initial={false}
        animate={{ opacity: on ? 1 : 0 }}
        transition={fade}
      />
      <motion.path
        d={LETTERS}
        initial={false}
        animate={{ opacity: on ? 0 : 1 }}
        transition={fade}
      />
    </svg>
  )
}

export function MiniplayerIcon() {
  return (
    <svg {...glyph}>
      <rect x="3" y="5" width="18" height="14" rx="3" />
      <rect x="12" y="11.5" width="6" height="4.5" rx="1" fill="currentColor" />
    </svg>
  )
}

export function YouTubeMark() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="size-4 shrink-0">
      <rect x="1.5" y="5" width="21" height="14" rx="4.5" fill="#ff0033" />
      <path d="M10 9.2v5.6l4.8-2.8z" fill="#fff" />
    </svg>
  )
}
