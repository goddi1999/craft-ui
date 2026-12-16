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
  station([0, 46.6], [0, -16.4], 13, -20, 0, 3.6),
  station([15, 46.3], [13, -16.4], 13, -20, 0, 3.6),
  station([30.4, 45.2], [24, -16.4], 13.2, -20, 0, 3.5),
  station([38.8, 43.9], [30, -16.4], 13.4, -20, 0, 3.4),
  station([50, 42.2], [34.5, -16.6], 13.6, -20.5, 0, 3.2),
  station([60.1, 40.7], [37.4, -17.7], 13.6, -21, 0, 3.4),
  station([63.6, 38.4], [38.8, -18.8], 13.5, -21.5, -0.4, 3.35),
  station([66.3, 32.5], [40, -20], 13.3, -22.2, -1, 3.3),
  station([69.9, 23.5], [41.5, -21.8], 12.8, -23.6, -2, 3.15),
  station([73.1, 14.6], [43.2, -24.4], 11.6, -25.6, -3.6, 2.9),
  station([76.4, 1.1], [45.4, -28.4], 8.8, -28.8, -6.8, 2.65),
  station([78.9, -12.3], [48.1, -34.8], 4, -32.6, -11, 2.45),
  station([80, -29], [51.4, -42], -3.4, -36.2, -17, 2.4),
  station([79.1, -39.3], [54, -47.5], -9.6, -37.2, -21.4, 2.4),
  station([75.2, -48.6], [57, -52], -15.6, -36, -25, 2.5),
  station([68, -52.9], [60.1, -54.4], -19.2, -33.6, -26.6, 2.6),
]

/** The front face leans: this much deeper per mm of height, measured from the sticks. */
export const FRONT_LEAN = 0.07
export const LEAN_FROM = 8

export const STICK = { x: 25.7, y: -1.3, cap: 8.7, collar: 13.5, top: 13.4 } as const
export const FACE = { x: 50.6, y: 20.2, gap: 11.2, radius: 5.4 } as const
export const DPAD = { x: -49.6, y: 20.4, half: 4.7, from: 2.1, to: 13 } as const
export const PILL = { x: 37.4, y: 36.6, width: 4, height: 7.4, turn: 9 } as const
export const TOUCHPAD = { top: 45, bottom: 15.8, topHalf: 31.2, bottomHalf: 26.6, corner: 6.5 }
export const TRIGGER = { x: 49.2, slope: -0.2 } as const

/** Microphone and speaker holes under the touch pad. */
export const HOLES: readonly Point[] = [
  ...[-5.4, -2.7, 0, 2.7, 5.4].map((x): Point => [x, 10.4]),
  ...[-4.05, -1.35, 1.35, 4.05].map((x): Point => [x, 7.7]),
]
export const SCREWS: readonly Point[] = [
  [32.6, 27],
  [35.4, -8.6],
]

/** Where the side shells meet the dark middle, from the touch pad down to the grip's tip. */
export const FRONT_SEAM: readonly Point[] = [
  [33.9, 44.4],
  [32.8, 38.2],
  [30, 25],
  [30.3, 19.4],
  [33.8, 13.5],
  [38.8, 6.2],
  [45, -4.5],
  [52.8, -20.2],
  [59.6, -37],
  [64, -48.6],
  [65.4, -52],
]

export const BACK_SEAMS: readonly (readonly Point[])[] = [
  // the middle plate
  [
    [38.8, 20],
    [34.6, 10],
    [32.2, 1],
    [31, -8],
    [30.8, -15.4],
  ],
  // the soft part of the grip
  [
    [32.4, 3.4],
    [40, -0.6],
    [47, -11],
    [52, -24],
    [56.6, -38],
    [60.6, -48],
    [62.4, -52],
  ],
  // around the trigger
  [
    [36.6, 44],
    [37.2, 30],
    [40, 22.4],
    [45.4, 18.6],
    [51.6, 18.6],
    [57.4, 22.2],
    [61, 29],
    [62.4, 38],
  ],
]

/** Glyphs of the action buttons as closed or open lines, 1 = the button's radius. */
export const GLYPHS = {
  triangle: [
    [
      [0, 0.58],
      [0.56, -0.38],
      [-0.56, -0.38],
      [0, 0.58],
    ],
  ],
  circle: [
    Array.from({ length: 41 }, (_, i): Point => {
      const turn = (i / 40) * Math.PI * 2
      return [Math.cos(turn) * 0.54, Math.sin(turn) * 0.54]
    }),
  ],
  cross: [
    [
      [-0.46, -0.46],
      [0.46, 0.46],
    ],
    [
      [-0.46, 0.46],
      [0.46, -0.46],
    ],
  ],
  square: [
    [
      [-0.46, -0.46],
      [0.46, -0.46],
      [0.46, 0.46],
      [-0.46, 0.46],
      [-0.46, -0.46],
    ],
  ],
} as const satisfies Record<string, readonly (readonly Point[])[]>

export const FACE_BUTTONS = [
  { glyph: 'triangle', dx: 0, dy: 1 },
  { glyph: 'circle', dx: 1, dy: 0 },
  { glyph: 'cross', dx: 0, dy: -1 },
  { glyph: 'square', dx: -1, dy: 0 },
] as const
