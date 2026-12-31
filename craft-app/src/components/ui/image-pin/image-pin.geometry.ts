import type { ImagePinPoint, ImagePinRegion, ImagePinShape, ImagePinSize } from './image-pin.types'
import {
  clampCircleToImage,
  clampRectToImage,
  IMAGE_PIN_REGION_MIN_SIZE,
  resolveImagePinShape,
} from './image-pin.utils'

export type RegionBox = Pick<ImagePinRegion, 'x' | 'y' | 'width' | 'height'>

/** Which sides a handle moves: -1 is left or top, 1 is right or bottom, 0 leaves that axis alone. */
export type RegionHandle = { h: -1 | 0 | 1; v: -1 | 0 | 1 }

export const REGION_HANDLES: readonly RegionHandle[] = [
  { h: -1, v: -1 },
  { h: 0, v: -1 },
  { h: 1, v: -1 },
  { h: 1, v: 0 },
  { h: 1, v: 1 },
  { h: 0, v: 1 },
  { h: -1, v: 1 },
  { h: -1, v: 0 },
]

export const GOLDEN_RATIO = (1 + Math.sqrt(5)) / 2
/** Width over height that a side settles on when it comes close. */
const PROPORTIONS = [1, GOLDEN_RATIO, 1 / GOLDEN_RATIO]
/** The first region's shorter side, as a share of the image's shorter side. */
const DEFAULT_SHARE = 0.24

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

/** What the size readout calls a rectangle's proportions, if they have a name. */
export function proportionName({ width, height }: ImagePinSize) {
  const near = (ratio: number) => Math.abs(width / height / ratio - 1) < 0.005
  if (near(1)) return 'square'
  if (near(GOLDEN_RATIO) || near(1 / GOLDEN_RATIO)) return 'golden'
  return null
}

type ResizeOptions = {
  image: ImagePinSize
  min: number
  /** How close to a square or a golden rectangle a side has to come to settle on it. */
  snap: number
  /** Keep it square. */
  square: boolean
}

/** Moves the sides a handle holds. The opposite sides stay where they are. */
export function resizeRect(
  start: RegionBox,
  { h, v }: RegionHandle,
  { x: dx, y: dy }: ImagePinPoint,
  { image, min, snap, square }: ResizeOptions,
): RegionBox {
  const right = start.x + start.width
  const bottom = start.y + start.height
  // the room between the side that stays and the edge of the image
  const maxWidth = h < 0 ? right : image.width - start.x
  const maxHeight = v < 0 ? bottom : image.height - start.y
  let width = h ? clamp(start.width + dx * h, min, maxWidth) : start.width
  let height = v ? clamp(start.height + dy * v, min, maxHeight) : start.height

  if (square) {
    const side = h && v ? Math.max(width, height) : h ? height : width
    if (h) width = clamp(side, min, v ? Math.min(maxWidth, maxHeight) : maxWidth)
    if (v) height = clamp(side, min, h ? Math.min(maxWidth, maxHeight) : maxHeight)
  } else {
    const ratio = PROPORTIONS.find((each) => Math.abs(width - height * each) < snap)
    if (ratio && h) width = clamp(height * ratio, min, maxWidth)
    else if (ratio) height = clamp(width / ratio, min, maxHeight)
  }

  return {
    x: h < 0 ? right - width : start.x,
    y: v < 0 ? bottom - height : start.y,
    width,
    height,
  }
}

/** Grows a circle from its centre, which stays where it is. */
export function resizeCircle(
  start: RegionBox,
  diameter: number,
  { image, min }: Pick<ResizeOptions, 'image' | 'min'>,
): RegionBox {
  const x = start.x + start.width / 2
  const y = start.y + start.height / 2
  const room = 2 * Math.min(x, y, image.width - x, image.height - y)
  const size = clamp(diameter, min, Math.max(min, room))
  return { x: x - size / 2, y: y - size / 2, width: size, height: size }
}

/** A circle drawn from the corner of its box where the pointer went down. */
export function drawCircle(from: ImagePinPoint, to: ImagePinPoint, image: ImagePinSize): RegionBox {
  const roomX = to.x < from.x ? from.x : image.width - from.x
  const roomY = to.y < from.y ? from.y : image.height - from.y
  const size = Math.min(Math.max(Math.abs(to.x - from.x), Math.abs(to.y - from.y)), roomX, roomY)
  return {
    x: to.x < from.x ? from.x - size : from.x,
    y: to.y < from.y ? from.y - size : from.y,
    width: size,
    height: size,
  }
}

/** Puts a box back inside the image, as the region's own shape. */
export function fitRegion(region: ImagePinRegion, image: ImagePinSize): ImagePinRegion {
  const { x, y, width, height } = region
  const box =
    resolveImagePinShape(region) === 'circle'
      ? clampCircleToImage(x, y, width, image.width, image.height)
      : clampRectToImage(x, y, width, height, image.width, image.height)
  return { ...region, ...box }
}

/** A region of a sensible size around a point: a circle, or a golden rectangle. */
export function defaultRegion(
  centre: ImagePinPoint,
  shape: ImagePinShape,
  image: ImagePinSize,
): ImagePinRegion {
  const height = Math.max(
    IMAGE_PIN_REGION_MIN_SIZE,
    Math.min(image.width, image.height) * DEFAULT_SHARE,
  )
  const width = shape === 'circle' ? height : height * GOLDEN_RATIO
  return fitRegion(
    {
      id: crypto.randomUUID(),
      shape,
      x: centre.x - width / 2,
      y: centre.y - height / 2,
      width,
      height,
    },
    image,
  )
}

const BAND = { idle: 4, selected: 8 } as const
const MAX_RADIUS = 20

/** Thickness of the border and radius of the corner, for a box in screen pixels. */
export function regionMetrics(
  { width, height }: Pick<RegionBox, 'width' | 'height'>,
  shape: ImagePinShape,
  selected: boolean,
) {
  const side = Math.min(width, height)
  return {
    band: Math.min(selected ? BAND.selected : BAND.idle, side / 6),
    radius: shape === 'circle' ? side / 2 : Math.min(MAX_RADIUS, side / 3),
  }
}
