import type { SpecCallout, SpecPlacement } from './spec-callouts.types'

// read from the reference at 30 fps (60 fps source): on hover the dots appear at once and the
// four lines draw out together over ~12 frames (≈400 ms), decelerating; the chips then fade in
// out of a blur one after another, border-radius first and the font chip last (~14 → 18 frames)
export const LINE_DURATION = 0.4
export const LINE_EASE = [0.33, 1, 0.68, 1] as const
export const CHIP_DURATION = 0.24
export const CHIP_EASE = [0.23, 1, 0.32, 1] as const
export const CHIP_DELAY: Record<SpecPlacement, number> = {
  'top-right': 0.4,
  right: 0.44,
  'bottom-left': 0.45,
  left: 0.52,
}
// on leave it is quicker: the chips blur away together in ~6 frames while the lines pull back
// into their dots
export const EXIT_CHIP_DURATION = 0.16
export const EXIT_LINE_DURATION = 0.24
export const EXIT_LINE_DELAY = 0.04
export const BLUR = 4

export const CORNER_RADIUS = 9
export const DOT_RADIUS = 3.25

type Point = readonly [number, number]
type Route = {
  /** Line from the dot on the button to the chip, as corner points (rounded when drawn). */
  points: (w: number, h: number) => Point[]
  /** Where the chip's anchor corner sits and how it hangs off that point. */
  chip: (w: number, h: number) => { x: number; y: number; transform: string }
}

// geometry measured on the reference: positions are px from the button's top-left corner
export const ROUTES: Record<SpecPlacement, Route> = {
  // from the start of the label, left, up, left into the side of the chip's first row
  left: {
    points: (_w, h) => [[24, h / 2], [-46, h / 2], [-46, -26], [-70, -26]],
    chip: () => ({ x: -70, y: -26, transform: 'translate(-100%, -11px)' }),
  },
  // from the top-right corner, up and right into the side of the chip's first row
  'top-right': {
    points: (w) => [[w - 5, 2], [w - 5, -60], [w + 26, -60]],
    chip: (w) => ({ x: w + 26, y: -60, transform: 'translate(0, -11px)' }),
  },
  // from the right edge, right and down onto the top of the chip
  right: {
    points: (w, h) => [[w - 7, h / 2], [w + 58, h / 2], [w + 58, h - 6]],
    chip: (w, h) => ({ x: w + 34, y: h - 6, transform: 'none' }),
  },
  // from the bottom-left, down, left and down onto the top of the chip
  'bottom-left': {
    points: (_w, h) => [[18, h - 7], [18, h + 30], [-40, h + 30], [-40, h + 52]],
    chip: (_w, h) => ({ x: -48, y: h + 52, transform: 'none' }),
  },
}

export const BUTTON_BLUE = '#3b82f6'

export const DEFAULT_SPECS: SpecCallout[] = [
  {
    id: 'type',
    placement: 'left',
    rows: [
      { property: 'font-size', value: '16px' },
      { property: 'font-weight', value: '500' },
      { property: 'color', value: '#fff' },
    ],
  },
  {
    id: 'shape',
    placement: 'top-right',
    rows: [
      { property: 'border-radius', value: '16px' },
      { property: 'corner-shape', value: 'squircle' },
    ],
  },
  { id: 'padding', placement: 'right', rows: [{ property: 'padding', value: '12px 32px' }] },
  {
    id: 'background',
    placement: 'bottom-left',
    rows: [{ property: 'background', value: BUTTON_BLUE, swatch: BUTTON_BLUE }],
  },
]
