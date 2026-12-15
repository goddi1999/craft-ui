import type { ReactNode } from 'react'

export type GlassIconDrawing = {
  /** The solid, coloured shape. */
  back: ReactNode
  /** The pane of glass in front of it. */
  front: ReactNode
  /** A coloured detail on top of the glass. */
  detail?: ReactNode
  /** Where the solid shape goes on hover, seen from the glass. */
  motion: string
}

/*
 * Drawn in a box of 48. Shapes say nothing about colour, because the glass is used as a mask too.
 * A stroke in the same colour rounds the corners of a polygon.
 */
export const GLASS_ICONS = {
  contrast: {
    back: <circle cx="19" cy="24" r="14" />,
    front: <circle cx="34" cy="24" r="9.5" />,
    motion: 'translate(4px, 0)',
  },
  popsicle: {
    back: <rect x="21.5" y="17" width="5" height="28" rx="2.5" />,
    front: <path d="M12 19a12 12 0 0 1 24 0v13a4 4 0 0 1-4 4H16a4 4 0 0 1-4-4z" />,
    motion: 'translate(0, -4px)',
  },
  zap: {
    back: <path d="M26.5 6v20.5h-19z" strokeWidth="3" />,
    front: <path d="M21.5 21.5h19l-19 20.5z" strokeWidth="3" />,
    motion: 'translate(2px, 3px)',
  },
  stack: {
    back: <path d="m24 20 16 10-16 10L8 30z" strokeWidth="6" />,
    front: <path d="m24 8 16 10-16 10L8 18z" strokeWidth="6" />,
    motion: 'translate(0, -4px)',
  },
  file: {
    back: <rect x="6" y="10" width="28" height="33" rx="3.5" />,
    front: (
      <path d="M14.5 5H32v11h9v20.5a3.5 3.5 0 0 1-3.5 3.5h-23a3.5 3.5 0 0 1-3.5-3.5v-28A3.5 3.5 0 0 1 14.5 5Z" />
    ),
    detail: <path d="m32.5 5 8.5 10.5h-6.5a2 2 0 0 1-2-2z" />,
    motion: 'translate(3px, -3px)',
  },
  'map-pin': {
    back: <ellipse cx="24" cy="37" rx="21" ry="7" />,
    front: (
      <path
        fillRule="evenodd"
        d="M24 5a12 12 0 0 1 10.4 18l-7.9 13.5a2.9 2.9 0 0 1-5 0L13.6 23A12 12 0 0 1 24 5Zm0 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Z"
      />
    ),
    motion: 'translate(0, -3px)',
  },
  image: {
    back: <circle cx="33" cy="17" r="11" />,
    front: <path d="m6.5 40 11-28.5L29 31l5.5-7L43 40z" strokeWidth="3" />,
    motion: 'translate(-2px, 4px)',
  },
  mail: {
    back: <rect x="4.5" y="13" width="39" height="27" rx="3.5" />,
    front: <path d="M8.5 9.5h31L24 27z" strokeWidth="3" />,
    motion: 'translate(0, -3px)',
  },
  user: {
    back: <path d="M4 42a20 20 0 0 1 40 0z" />,
    front: <circle cx="24" cy="17" r="11.5" />,
    motion: 'translate(0, -3px)',
  },
  check: {
    back: <rect x="5" y="13" width="29" height="29" rx="5" />,
    front: <path d="m15 27.5 7 7.5 17.5-23" fill="none" strokeWidth="6.5" strokeLinecap="round" />,
    motion: 'translate(3px, -2px)',
  },
  send: {
    back: <path d="m7 6 37 18L7 42l9-18z" strokeWidth="1" />,
    front: <path d="m7 24 4.5-5L37 24l-25.5 5z" strokeWidth="1" />,
    motion: 'translate(4px, 0)',
  },
  bag: {
    back: <rect x="8.5" y="15" width="31" height="29" rx="4" />,
    front: (
      <path
        d="M16.5 25V13a7.5 7.5 0 0 1 15 0v12"
        fill="none"
        strokeWidth="5"
        strokeLinecap="round"
      />
    ),
    motion: 'translate(0, -3px)',
  },
  payment: {
    back: (
      <path d="M7.5 18H40v15H4V21.5A3.5 3.5 0 0 1 7.5 18ZM4 37h36v1.5a3.5 3.5 0 0 1-3.5 3.5h-29A3.5 3.5 0 0 1 4 38.5z" />
    ),
    front: <rect x="11" y="7" width="33" height="24" rx="3.5" />,
    motion: 'translate(3px, -3px)',
  },
  messaging: {
    back: <path d="M7 16h22a3 3 0 0 1 3 3v24l-5.5-6H7a3 3 0 0 1-3-3V19a3 3 0 0 1 3-3Z" />,
    front: <path d="M20 6h21a3 3 0 0 1 3 3v15a3 3 0 0 1-3 3H24l-7 7V9a3 3 0 0 1 3-3Z" />,
    motion: 'translate(3px, -3px)',
  },
} as const satisfies Record<string, GlassIconDrawing>

export type GlassIconName = keyof typeof GLASS_ICONS
export const GLASS_ICON_NAMES = Object.keys(GLASS_ICONS) as GlassIconName[]
