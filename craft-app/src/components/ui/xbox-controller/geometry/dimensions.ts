/*
 * Every measurement of the controller, in millimetres. Seen from the front: x to the right,
 * y up, z towards the viewer. The right half is written down and the left one is its mirror.
 */

export type Point = readonly [number, number]

type Station = {
  /** The outline on the outside and on the inside of the grip, where the section cuts it. */
  outer: Point
  inner: Point
  /** Depth of the front face, of the back, and of the seam between the two shells. */
  front: number
  back: number
  edge: number
  /** Squareness of the section: 2 is an ellipse, more is flatter. */
  square: number
}

const station = (
  outer: Point,
  inner: Point,
  front: number,
  back: number,
  edge: number,
  square: number,
): Station => ({ outer, inner, front, back, edge, square })

/** Sections through the body, from its middle out over the shoulder and down to the grip's tip. */
export const STATIONS: readonly Station[] = [
  station([0, 42], [0, -28], 12, -18, 0, 4),
  station([13, 42], [11, -28], 12, -18, 0, 4),
  station([26, 41.4], [21, -28.2], 12.2, -18.4, 0, 3.8),
  station([38, 39.8], [27, -28.8], 12.6, -19, 0, 3.5),
  station([47, 37.2], [31, -29.8], 12.8, -20, -0.2, 3.2),
  station([53.5, 33.2], [34, -31.2], 12.8, -21.2, -0.6, 3),
  station([57.6, 27.6], [36.4, -33], 12.6, -22.4, -1.2, 2.9),
  station([61, 20], [38.4, -35], 12.2, -23.6, -2, 2.8),
  station([64.6, 9.5], [40.4, -37.2], 11.4, -25, -3.2, 2.7),
  station([68.6, -2.5], [42.6, -39.8], 10, -26.6, -5, 2.6),
  station([72.4, -14.5], [45, -42.7], 7.6, -28, -7.4, 2.5),
  station([75.4, -26], [47.6, -45.8], 4, -29, -10.4, 2.4),
  station([76.5, -35.5], [50.2, -48.8], -0.4, -29.6, -13, 2.4),
  station([75.4, -44.5], [52.8, -51.8], -5.4, -28.8, -15.6, 2.4),
  station([72.4, -50.6], [55.2, -53.9], -9.4, -26.6, -17, 2.5),
  station([67.2, -54.6], [58.8, -55.6], -12.4, -23.4, -17.8, 2.6),
]

/** The front face leans: this much deeper per mm of height, measured from the sticks. */
export const FRONT_LEAN = 0.05
export const LEAN_FROM = 4

/** The panel around the guide button leans back behind a crease; it widens towards the top. */
export const PANEL = { half: 13, bottom: 24.4, spread: 0.92, slope: 0.27 } as const
/** Height of the crease at a distance from the middle. */
export const creaseAt = (x: number) =>
  PANEL.bottom + Math.max(0, Math.abs(x) - PANEL.half) * PANEL.spread
export const PANEL_REACH = 30

export const STICKS: readonly Point[] = [
  [-39.5, 17.4],
  [20.3, -5],
]
/** `well` is how far the shell is hollowed out below the dish around a stick. */
export const STICK = { cap: 8.1, collar: 13.6, top: 14.2, well: 2.6 } as const
export const FACE = { x: 39.5, y: 17.4, gap: 10.4, radius: 5.4 } as const
export const DPAD = { x: -20.3, y: -6.8, dish: 12.6, reach: 10.4, half: 3.7 } as const
export const GUIDE = { y: 33.2, radius: 6.2 } as const
export const MENU = { x: 11, y: 17.4, radius: 3.2 } as const
export const TRIGGER = { x: 42, slope: -0.3 } as const
/** Battery door on the back: half width, top, bottom. */
export const DOOR = { half: 24, top: 25, bottom: -15 } as const

export const BACK_SEAMS: readonly (readonly Point[])[] = [
  // the soft part of the grip
  [
    [33, 24],
    [34.6, 14],
    [37, 1],
    [40.4, -12],
    [45.4, -27],
    [51.4, -42],
    [56.4, -52],
    [59.4, -55.4],
  ],
  // around the trigger
  [
    [27.6, 41],
    [28, 30],
    [30.4, 25.4],
    [35.4, 22.4],
    [43, 18.8],
    [50, 15.4],
    [55.4, 14.6],
    [60.4, 17],
  ],
]

const arc = (cx: number, cy: number, rx: number, ry: number, from: number, to: number): Point[] =>
  Array.from({ length: 13 }, (_, i) => {
    const turn = ((from + ((to - from) * i) / 12) * Math.PI) / 180
    return [cx + Math.cos(turn) * rx, cy + Math.sin(turn) * ry]
  })

/** Letters of the action buttons as lines, 1 = the button's radius. */
export const LETTERS = {
  Y: [
    [
      [-0.38, 0.52],
      [0, 0.02],
      [0.38, 0.52],
    ],
    [
      [0, 0.02],
      [0, -0.52],
    ],
  ],
  B: [
    [
      [0.02, -0.52],
      [-0.3, -0.52],
      [-0.3, 0.52],
      [0.02, 0.52],
      ...arc(0.02, 0.27, 0.25, 0.25, 90, -90).slice(1),
      [-0.3, 0.02],
    ],
    [...arc(0.06, -0.25, 0.28, 0.27, 90, -90), [-0.02, -0.52]],
  ],
  A: [
    [
      [-0.4, -0.52],
      [0, 0.54],
      [0.4, -0.52],
    ],
    [
      [-0.26, -0.18],
      [0.26, -0.18],
    ],
  ],
  X: [
    [
      [-0.38, -0.52],
      [0.38, 0.52],
    ],
    [
      [-0.38, 0.52],
      [0.38, -0.52],
    ],
  ],
} as const satisfies Record<string, readonly (readonly Point[])[]>

export const FACE_BUTTONS = [
  { letter: 'Y', dx: 0, dy: 1 },
  { letter: 'B', dx: 1, dy: 0 },
  { letter: 'A', dx: 0, dy: -1 },
  { letter: 'X', dx: -1, dy: 0 },
] as const

/** Signs on the small buttons, in mm: two windows, three lines, and a power sign. */
export const SIGNS = {
  view: [
    [
      [-0.3, -0.3],
      [-1.5, -0.3],
      [-1.5, 1.2],
      [0.5, 1.2],
      [0.5, 0.5],
    ],
    [
      [-0.5, -1.2],
      [1.5, -1.2],
      [1.5, 0.4],
      [-0.5, 0.4],
      [-0.5, -1.2],
    ],
  ],
  menu: [0.95, 0, -0.95].map((y): Point[] => [
    [-1.45, y],
    [1.45, y],
  ]),
  power: [
    [
      [0, 0.5],
      [0, 3.3],
    ],
    [...arc(0, -0.2, 2.9, 2.9, 125, 270), ...arc(0, -0.2, 2.9, 2.9, 270, 415).slice(1)],
  ],
} as const satisfies Record<string, readonly (readonly Point[])[]>
