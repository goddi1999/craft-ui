/**
 * Everything is measured in one unit, with the middle of the ring at 0,0 and y
 * pointing down. The numbers were read from the frames of the reference.
 */
export const WIFI_VIEW_BOX = '-280 -125 570 292'

export const WIFI_STROKE = 13

/** The four signal bars, left to right. Each one ends as a dot. */
export const WIFI_BARS = {
  centers: [-234, -200.5, -167, -133.5],
  heights: [38, 52, 68, 82],
  width: 22,
  floor: 43,
} as const

export const WIFI_DOT_RADIUS = WIFI_BARS.width / 2

export const WIFI_BATTERY = {
  left: 90,
  top: -41.5,
  width: 158,
  height: 83,
  radius: 26,
  nub: { left: 252, top: -14, width: 11, height: 28, radius: 5 },
} as const

/** The fan in the middle. It is drawn around its own centre. */
export const WIFI_GLYPH = {
  apex: 43,
  spread: 41,
  stroke: 15,
  arcs: [78.5, 50.5],
  wedge: 24,
  rest: { x: -16, y: -1, scale: 1 },
  dip: 6,
  ring: { x: 0, y: 2, scale: 0.8 },
} as const

export const WIFI_RING = {
  radius: 97.5,
  /** Where the line meets the ring, and where its two ends come to rest. Degrees, counter-clockwise from the right. */
  join: 55,
  tail: 330,
  head: 570,
  /** Where the dots sit in the gap at the bottom. Degrees, clockwise from the right. */
  seats: [122, 100, 80, 59],
} as const

/** The line: down from the battery, a turn at the bottom, up the right side, then onto the ring. */
export const WIFI_LINE = {
  x: WIFI_BATTERY.left + WIFI_STROKE / 2,
  top: -35,
  rest: 70,
  bottom: 100,
  turn: 28,
  climb: [
    [158, 20],
    [105, -46],
  ],
} as const

/** How far each dot swings below the row on its way into the ring. */
export const WIFI_SWOOP = {
  leave: [8, 138],
  arrive: [-18, 111],
} as const

/** Seconds on the timeline. Going back runs the same timeline in reverse. */
export const WIFI_BEATS = {
  nub: [0, 0.08],
  battery: [0, 0.4],
  bar: { first: 0.17, stagger: 0.065, length: 0.18 },
  shrink: [0.55, 0.8],
  center: [0.75, 1],
  dot: { first: 1.07, stagger: 0.065, length: 0.6, settle: 0.35, overshoot: 0.018 },
} as const

export const WIFI_SECONDS =
  WIFI_BEATS.dot.first +
  WIFI_BEATS.dot.stagger * (WIFI_BARS.centers.length - 1) +
  WIFI_BEATS.dot.length * (1 + WIFI_BEATS.dot.settle)

/** Going back to the icons is quicker than connecting. */
export const WIFI_RETURN_PACE = 1.6

export const WIFI_PULSE = { seconds: 1.4, stagger: 0.16, low: 0.35 } as const

export const WIFI_LABELS = {
  idle: 'Signal, Wi-Fi and battery',
  connecting: 'Connecting to Wi-Fi',
} as const
