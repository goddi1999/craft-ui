import {
  BUDDY_COLORS,
  BUDDY_SKINS,
  type BuddyColor,
  type BuddyExpression,
  type BuddyEyeColor,
  type BuddySkin,
} from '@/components/ui/mushroom-buddy'

import {
  BILL_RIM,
  BILL_Y,
  BRIGHT,
  EYE,
  EYE_COLORS,
  EYE_CORNER,
  EYE_LINE,
  EYE_PLACE,
  FACES,
  HEAD_COLORS,
  MOUTH,
  MOUTH_LINE,
} from './buddy-mark.constants'
import type { MarkEye, MarkMouth } from './buddy-mark.types'

const STEPS = 28
const clamp = (value: number, low: number, high: number) => Math.min(Math.max(value, low), high)
const mix = (from: number, to: number, share: number) => from + (to - from) * share
const pill = (x: number) => (1 - Math.abs(x) ** 3.2) ** (1 / 3.2)
/** Three decimals: with two, the curves look jagged on a big mark. */
const point = (x: number, y: number) => `${x.toFixed(3)} ${(-y).toFixed(3)}`
const closed = (points: string[]) => `M${points.join('L')}Z`

/** Eyes and mouth of a mood: the left eye of the picture, the right one, and the mouth. */
export function faceOf(expression: BuddyExpression) {
  const { eyes, mouth } = FACES[expression]
  const [left, right] = 'length' in eyes ? eyes : [eyes, eyes]
  return {
    eyes: [
      { ...EYE, ...left },
      { ...EYE, ...right },
    ],
    mouth: { ...MOUTH, ...mouth },
  } as const
}

/** The outline of an eye; `side` is -1 for the left of the picture and 1 for the right. */
export function eyePath(
  { width, height, x, y, lid, lidTilt, lower, smile }: MarkEye,
  side: 1 | -1,
) {
  const [halfWidth, halfHeight] = [width / 2, height / 2]
  const shut = 1 - clamp(((lid - lower) * halfHeight) / (2 * EYE_LINE), 0, 1)
  const top: string[] = []
  const bottom: string[] = []
  for (let step = 0; step <= STEPS; step++) {
    // even steps around a curve bunch up at its ends, which keeps them round
    const across = -Math.cos((step / STEPS) * Math.PI)
    const round = pill(across)
    const edge = round * halfHeight
    const corner = EYE_CORNER * (1 - round)
    const arch = lower * halfHeight + smile * (1 - across ** 2)
    const lidAt = lid * halfHeight + lidTilt * across * halfWidth * side - corner
    const line = (EYE_LINE / 2) * round

    const openBottom = clamp(arch + corner, -edge, edge)
    const openTop = Math.max(Math.min(edge, lidAt), openBottom)
    const px = side * EYE_PLACE.x + x + across * halfWidth
    top.push(point(px, EYE_PLACE.y + y + mix(openTop, arch + line, shut)))
    bottom.unshift(point(px, EYE_PLACE.y + y + mix(openBottom, arch - line, shut)))
  }
  return closed([...top, ...bottom])
}

/** The outline of the mouth inside the bill: a line when it is shut, a hole when it is open. */
export function mouthPath({ width, curve, skew, open, billHeight }: MarkMouth) {
  // the lips open no further than the room inside the bill, or they would pass its rim
  const room = billHeight / 2 - BILL_RIM
  const points: string[] = []
  for (let step = 0; step < STEPS * 2; step++) {
    const angle = (step / STEPS) * Math.PI
    const [across, up] = [Math.sin(angle), Math.cos(angle)]
    const middle = curve * (across ** 2 - 0.5) + skew * across
    const gap = Math.min(MOUTH_LINE + open * (up > 0 ? 0.35 : 0.65), room)
    points.push(point((across * width) / 2, BILL_Y + middle + up * gap))
  }
  return closed(points)
}

const brightness = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((at) => (parseInt(hex.slice(at, at + 2), 16) / 255) ** 2.2)
  return r * 0.2126 + g * 0.7152 + b * 0.0722
}

/** The flat colour of every part, the same choices as on the toy. */
export function paletteOf(color: BuddyColor, skin: BuddySkin, eyeColor: BuddyEyeColor) {
  const hat = BUDDY_COLORS[color]
  const head = HEAD_COLORS[skin] ?? BUDDY_SKINS[skin]
  const contrasting = brightness(head) > BRIGHT ? 'black' : 'white'
  return {
    head,
    hat,
    fold: `color-mix(in oklab, ${hat} 76%, black)`,
    line: 'none',
    eye: EYE_COLORS[eyeColor === 'auto' ? contrasting : eyeColor],
    bill: hat,
    mouth: `color-mix(in oklab, ${hat} ${color === 'ink' ? 10 : 30}%, black)`,
  }
}
