import type { ComponentProps } from 'react'

export type PointCloudShape = 'building' | 'tower' | 'hall' | 'terrain'

export type PointCloudMorphProps = Omit<ComponentProps<'div'>, 'children'> & {
  /** The scenes, in order; autoplay and the arrow keys walk through them. @default all four */
  shapes?: readonly PointCloudShape[]
  /** The scene to show (controlled). */
  shape?: PointCloudShape
  /** The first scene when uncontrolled. @default shapes[0] */
  defaultShape?: PointCloudShape
  onShapeChange?: (shape: PointCloudShape) => void
  /** Time on each scene before morphing to the next, in ms; 0 stays put. @default 3200 */
  autoPlay?: number
  /** Holds the current scene: no autoplay and no idle orbit (controlled). Space toggles it. */
  paused?: boolean
  /** @default false */
  defaultPaused?: boolean
  onPausedChange?: (paused: boolean) => void
  /** Points per scene. @default 12000 */
  particles?: number
  /** Point colour and the hot-spot colour. @default '#ffffff' / '#9db8ff' */
  color?: string
  accent?: string
  /** Scene label, readouts, scene and zoom controls, play/pause and the hint. @default true */
  hud?: boolean
  /** A label per scene for the HUD. */
  labels?: Partial<Record<PointCloudShape, string>>
  /** Stage height in px. @default 560 */
  height?: number
}

/** A scene as points: `positions` holds x, y, z per point, `tone` 0 for plain and 1 for accent. */
export type PointCloud = {
  positions: Float32Array
  tone: Uint8Array
  /** Glowing hot spots: x, y, z and a radius, in scene units. */
  hotspots: readonly [number, number, number, number][]
  /** How points arrive here: out of a swirling cloud, or falling like rain, centre first. */
  arrive: 'cloud' | 'rain'
}
