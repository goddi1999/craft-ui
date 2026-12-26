import type { BuddyExpression } from '@/components/ui/mushroom-buddy'
import { MARK_INKS, SURFACE_DARKS } from '@/lib/colors'

import type { MarkEye, MarkFace, MarkMouth } from './buddy-mark.types'

/** One colour per part, or the whole mark cut out of a single colour, as a logo is. */
export const MARK_TONES = ['color', 'mono'] as const

/*
 * The sizes of the 3D buddy's head, seen from the front: one unit is about a quarter of the
 * buddy, x runs to the right and y up, from the middle of the head.
 */
export const HEAD = { width: 1.28, height: 0.96 } as const
export const EYE_PLACE = { x: 0.45, y: 0.13 } as const
export const BILL_Y = -0.4
/** The least of the bill left around an open mouth. */
export const BILL_RIM = 0.09
/** Thickness of a shut eye, which stays visible as a line. */
export const EYE_LINE = 0.085
/** How far the corners between a lid and the side of the eye are rounded. */
export const EYE_CORNER = 0.07
/** Half the height of a shut mouth, thicker than on the toy so it still reads at 16 px. */
export const MOUTH_LINE = 0.028

/** The hat behind the face: a round dome, and below it the cuff, which bulges out past the head. */
export const HAT_PATH =
  'M-1.31 -1.01C-0.93 -1.83 -0.14 -1.85 0 -1.85C0.14 -1.85 0.93 -1.83 1.31 -1.01C1.48 -0.86 1.65 -0.67 1.65 -0.37C1.65 -0.07 1.46 0.16 1.21 0.31L0.9 0H-0.9L-1.21 0.31C-1.46 0.16 -1.65 -0.07 -1.65 -0.37C-1.65 -0.67 -1.48 -0.86 -1.31 -1.01Z'
/** The shade under the dome, where the cuff is turned up: widest in the middle, a point at each end. */
export const FOLD_PATH =
  'M-1.31 -1.01C-1.07 -1.29 -0.47 -1.42 0 -1.42C0.47 -1.42 1.07 -1.29 1.31 -1.01C0.84 -1.35 0.12 -1.37 0 -1.37C-0.12 -1.37 -0.84 -1.35 -1.31 -1.01Z'
/** The head as far as the hat leaves it free: the rim arches over the forehead. */
export const FACE_PATH = `M-1.257 -0.184C-1 -0.54 -0.5 -0.676 0 -0.676C0.5 -0.676 1 -0.54 1.257 -0.184A${HEAD.width} ${HEAD.height} 0 1 1 -1.257 -0.184Z`

/** The square the picture is cut to, with and without room for a background around it. */
export const VIEW = { bare: '-1.75 -2.2 3.5 3.5', padded: '-2.35 -2.8 4.7 4.7' } as const

/** Black eyes on a head brighter than this, white ones on a darker head. */
export const BRIGHT = 0.33
export const EYE_COLORS = MARK_INKS
/** On the toy the ink head is a dark grey, so the eyes and the hat still stand out. */
export const HEAD_COLORS: Partial<Record<string, string>> = SURFACE_DARKS

/** What is shown and what is cut away when the mark has one colour. */
export const MONO = {
  head: '#fff',
  hat: '#fff',
  fold: '#000',
  line: '#000',
  eye: '#000',
  bill: '#fff',
  mouth: '#000',
} as const

export const EYE: MarkEye = {
  width: 0.31,
  height: 0.53,
  x: 0,
  y: 0,
  lid: 1,
  lidTilt: 0,
  lower: -1,
  smile: 0,
}
export const MOUTH: MarkMouth = {
  width: 0.4,
  curve: 0.05,
  skew: 0,
  open: 0,
  billWidth: 0.86,
  billHeight: 0.62,
}

/** The faces of the mushroom buddy, same numbers: what each mood changes about eyes and mouth. */
export const FACES: Record<BuddyExpression, MarkFace> = {
  happy: {
    eyes: { width: 0.4, height: 0.4, lid: -1, lower: -0.5, smile: 0.2 },
    mouth: { width: 0.46, curve: 0.13, open: 0.1, billHeight: 0.66 },
  },
  excited: {
    eyes: { width: 0.35, height: 0.55 },
    mouth: { width: 0.5, curve: 0.1, open: 0.3, billWidth: 0.88, billHeight: 0.7 },
  },
  wink: {
    eyes: [{}, { width: 0.36, lid: -1, lower: -0.3, smile: 0.12 }],
    mouth: { width: 0.44, curve: 0.11, skew: 0.04 },
  },
  smug: {
    eyes: { lid: 0.12, lidTilt: 0.08, x: -0.03 },
    mouth: { curve: 0.07, skew: 0.07 },
  },
  pleading: {
    eyes: { width: 0.38, height: 0.58, lidTilt: -0.4, lid: 0.86, y: 0.01 },
    mouth: { width: 0.26, curve: -0.05, billWidth: 0.7, billHeight: 0.5 },
  },
  surprised: {
    eyes: { width: 0.38, height: 0.62, y: -0.02 },
    mouth: { width: 0.25, curve: 0, open: 0.32, billWidth: 0.66, billHeight: 0.68 },
  },
  shocked: {
    eyes: { width: 0.34, height: 0.66 },
    mouth: { width: 0.3, curve: -0.04, open: 0.4, billWidth: 0.72, billHeight: 0.78 },
  },
  confused: {
    eyes: [
      { width: 0.33, height: 0.58 },
      { lid: 0.1, lidTilt: 0.12 },
    ],
    mouth: { width: 0.34, curve: -0.03, skew: -0.05 },
  },
  skeptical: {
    eyes: [
      { lid: 0.1, lidTilt: 0.15 },
      { lid: 0.62, lidTilt: -0.2 },
    ],
    mouth: { width: 0.34, curve: -0.06, skew: 0.02 },
  },
  unamused: {
    eyes: { lid: -0.12, lower: -0.75 },
    mouth: { width: 0.38, curve: -0.07, billHeight: 0.56 },
  },
  sleepy: {
    eyes: { lid: -0.5, lower: -0.85, lidTilt: -0.1 },
    mouth: { width: 0.2, curve: 0, open: 0.1, billWidth: 0.74 },
  },
  sad: {
    eyes: { height: 0.48, lidTilt: -0.75, lid: 0.35 },
    mouth: { width: 0.36, curve: -0.12, billHeight: 0.58 },
  },
  angry: {
    eyes: { lid: 0.25, lidTilt: 0.95, lower: -0.8 },
    mouth: { width: 0.42, curve: -0.12, billHeight: 0.58 },
  },
  yawn: {
    eyes: [
      { lid: -0.55, lower: -0.8, lidTilt: -0.15 },
      { lid: -0.3, lower: -0.8, lidTilt: -0.15 },
    ],
    mouth: { width: 0.45, curve: -0.08, open: 0.6, billWidth: 1, billHeight: 1.1 },
  },
  laugh: {
    eyes: { lid: -1, lower: -1, smile: 0.26, width: 0.36 },
    mouth: { width: 0.52, curve: 0.2, open: 0.5, billWidth: 0.92, billHeight: 0.76 },
  },
  teary: {
    eyes: { width: 0.38, height: 0.6, lidTilt: -0.45, lid: 0.9, lower: -1 },
    mouth: { width: 0.3, curve: 0.09, open: 0.04, billWidth: 0.74, billHeight: 0.56 },
  },
  sleep: {
    eyes: { lid: -0.3, lower: -0.3, smile: -0.09 },
    mouth: { width: 0.14, curve: 0, open: 0.26, billWidth: 0.6, billHeight: 0.5 },
  },
}
