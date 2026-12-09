import type { PointCloudShape } from './point-cloud-morph.types'

export const SHAPES: readonly PointCloudShape[] = ['building', 'tower', 'hall', 'terrain']

export const LABELS: Record<PointCloudShape, string> = {
  building: 'Live lidar',
  tower: 'Thermal twin',
  hall: 'Occupancy model',
  terrain: 'Cold storage',
}

/** Camera: distance from the scene centre and focal length as a share of the stage's short side. */
export const CAMERA = { distance: 4.6, focal: 0.9, pitch: 30, yaw: 39 }
/** Idle orbit in degrees per second, back in a moment after a drag. */
export const ORBIT_SPEED = 5
export const ORBIT_IDLE_MS = 1500
/** Pitch stays inside these degrees; a drag past them stretches with a rubber band. */
export const PITCH_RANGE = [8, 62] as const
/** How far past the pitch range a drag can stretch at most, in degrees. */
export const PITCH_STRETCH = 10
/** Glide after a drag: velocity halves about every 0.25 s. */
export const ORBIT_FRICTION_MS = 360
/** A flick is measured over the last this many ms of the drag; older than `FLICK_STALE_MS` at release and it is a stop. */
export const FLICK_WINDOW_MS = 80
export const FLICK_STALE_MS = 60

/** Zoom: camera distance range, the step per key or button, and the smoothing time constant. */
export const ZOOM_RANGE = [2.4, 9] as const
export const ZOOM_STEP = 1.25
export const ZOOM_EASE_MS = 90

/** A morph: the shape dissolves into a swirling cloud and gathers into the next. */
export const MORPH_MS = 640
/** Rain takes a little longer: the points have further to fall. */
export const RAIN_STRETCH = 1.2
/** How far the cloud spreads at its peak, in scene units, and how far it swirls (radians). */
export const SCATTER = 0.3
export const SWIRL = 0.7
/** How far the flow field carries points at the peak, in scene units. */
export const FLOW = 0.2
/** Each point starts up to this share of the morph late, so the shape breaks up unevenly. */
export const STAGGER = 0.25
/** Rain: how high points fall from, and how far towards the middle they gather while falling (a cone). */
export const RAIN_DROP = 1.3
export const RAIN_GATHER = 0.6

/** The first reveal: a diagonal scan sweeps across the scene. */
export const SCAN_MS = 480
export const SCAN_FRONT = 0.05

/** Share of points that twinkle. */
export const SPARKLE_SHARE = 0.012
/** Depth shading: alpha buckets drawn as one path each. */
export const ALPHA_BUCKETS = 8
