import { AppWindow, Rotate3d, Sofa, Tv, type LucideIcon } from 'lucide-react'

export type BrowserCamera = 'front' | 'side' | 'room' | 'tv'

type CameraView = {
  value: BrowserCamera
  label: string
  icon: LucideIcon
  /** Where the browser stands, in percent of its own size. */
  x: number
  y: number
  /** `fill` grows until the browser is as wide as its place. */
  scale: number | 'fill'
  /** Degrees. */
  angle: number
  curve: number
  /** It can be dragged to another place in the room. */
  isMovable?: boolean
  /** Wide and low like a film, with the controls out of sight until someone comes near. */
  isScreen?: boolean
}

/**
 * One spring for all that changes with the camera: place, size, turn, bend, height and lights. It
 * has no bounce: a wall of a screen that swings back looks light.
 */
export const CAMERA_SPRING = { type: 'spring', duration: 0.95, bounce: 0 } as const

export const BROWSER_CAMERAS: readonly CameraView[] = [
  { value: 'front', label: 'Front', icon: AppWindow, x: 0, y: 0, scale: 1, angle: 0, curve: 0 },
  { value: 'side', label: 'Side', icon: Rotate3d, x: 5, y: 0, scale: 0.92, angle: -24, curve: 0 },
  {
    value: 'room',
    label: 'Room',
    icon: Sofa,
    x: 0,
    y: -10,
    scale: 0.6,
    angle: 0,
    curve: 0,
    isMovable: true,
  },
  {
    value: 'tv',
    label: 'TV',
    icon: Tv,
    x: 0,
    y: -14,
    scale: 'fill',
    angle: 0,
    curve: 34,
    isScreen: true,
  },
]

export const cameraOf = (name: BrowserCamera) =>
  BROWSER_CAMERAS.find(({ value }) => value === name) ?? BROWSER_CAMERAS[0]
