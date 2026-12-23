import type { EaseChoice } from '@/components/ui/ease-visualizer'

import type { Angles, NodeTreeView, TreeColor } from './node-tree.types'

export const SIGNAL_COLORS: readonly [TreeColor, TreeColor] = ['amber', 'purple']

export const NODE_TREE_VIEWS = ['front', 'iso', 'left', 'right', 'low'] as const

export const VIEW_LABELS: Record<NodeTreeView, string> = {
  front: 'Front',
  iso: 'Iso',
  left: 'Left',
  right: 'Right',
  low: 'Low',
}

export const VIEW_ANGLES: Record<NodeTreeView, Angles> = {
  front: { lift: 0, turn: 0, spin: 0 },
  // from above a corner, like a model on a table
  iso: { lift: 50, turn: 0, spin: -32 },
  // beside the first node, looking down the tree, and the other way around
  left: { lift: 14, turn: 44, spin: 0 },
  right: { lift: 14, turn: -44, spin: 0 },
  // eye close to the floor: the lifted cards stand out most
  low: { lift: 46, turn: 0, spin: 0 },
}

/** A build begins low and close to the first nodes, then the camera pulls back. */
export const OPENING: Angles = { lift: 62, turn: 0, spin: -40 }
export const OPENING_ZOOM = 1.3

/** Close up: how near at most, and the room in px that stays around the card. */
export const CLOSE_UP = { zoom: 1.7, margin: 70 } as const

export const PERSPECTIVE = 1400
/** Room around the tree in px; more at the bottom, for the row of angles. */
export const INSET = { side: 32, top: 32, bottom: 84 } as const
export const MAX_ZOOM = 1.15

/** Below this width the camera goes along with the run, because the whole tree would be tiny. */
export const COMPACT_WIDTH = 640
export const FOLLOW_ZOOM = 1

/** Card layout in px. */
export const CARD = { height: 72, minWidth: 132 } as const
export const ROWS = { header: 72, row: 46, bottom: 14, width: 460 } as const
/** Between a card and the end of a line. */
export const EDGE_GAP = 10

/** Height above the floor in px. */
export const LIFT = { waiting: 1, done: 16, active: 34 } as const
/** Between two of the plates that make a card thick. */
export const PLATE_GAP = 3

/** Seconds. A line starts once its card has mostly landed, and leads to the next one. */
export const BUILD = {
  level: 0.34,
  stagger: 0.07,
  flight: 0.8,
  edgeAfter: 0.3,
  edge: 0.5,
} as const
/** Where a card comes from: px above the floor, tipped towards the camera. */
export const FLIGHT = { height: 280, tip: -48 } as const

/** Milliseconds of a run at normal speed. */
export const RUN = { before: 900, rest: 1300, move: 600, after: 2200 } as const

/** A signal: its length as a share of the line, px, seconds until the next one. */
export const SIGNAL = {
  length: 0.7,
  width: 3.5,
  pause: 0.5,
  ease: [0.45, 0, 0.55, 1],
} as const

/** Seconds to another angle, or in on a card. */
export const CAMERA_MOVE = 0.9
export const FOLLOW_MOVE = 0.6

export const BUILD_EASE: EaseChoice = { family: 'power4', type: 'out' }
export const CAMERA_EASE: EaseChoice = { family: 'power3', type: 'inOut' }

/** A pointer that travels less is a click. */
export const DRAG_SLOP = 5
/** Degrees per px, and how far a drag may tip or swing the floor. */
export const DRAG = { speed: 0.25, lift: [-30, 72], turn: [-65, 65] } as const
/** Degrees per arrow key, as if dragged. */
export const KEY_TURN = 8
