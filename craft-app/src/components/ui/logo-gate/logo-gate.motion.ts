import { clamp, track } from '@/lib/film'

/** How far the halves are still turned open. Most of the way is done in the first five frames. */
export const openness = (frame: number) => Math.exp(-0.165 * Math.max(0, frame - 1.7))

/** Size of the mark while it stands in the middle. It never stops: it shrinks by a hair each frame. */
const middleScale = (frame: number) => 1 + 0.0022 * Math.max(0, 56 - frame)

const middleX = track([30, 472.5], [56, 479])

const lockupScale = track(
  [56, 1], [57, 0.98], [58, 0.946], [59, 0.892], [60, 0.812], [61, 0.72], [62, 0.609], [63, 0.5],
  [64, 0.428], [65, 0.373], [66, 0.345], [67, 0.326], [68, 0.304], [70, 0.286], [72, 0.274], [75, 0.268], [92, 0.262],
)
const lockupLeft = track(
  [56, 365], [57, 358], [58, 347], [59, 325], [60, 303], [61, 280], [62, 259], [63, 251], [64, 251],
  [65, 254], [66, 258], [67, 262], [68, 266], [70, 272], [72, 275], [75, 277], [92, 288],
)
const lockupTop = track([56, 268], [62, 262], [68, 261], [75, 260])

export type Pose = { x: number; y: number; scale: number }

/** Middle of the mark and its size, from the first frame until the logo stands. */
export function lockupPose(frame: number): Pose {
  if (frame <= 56) return { x: middleX(frame), y: 268, scale: middleScale(frame) }
  const scale = lockupScale(frame)
  return { x: lockupLeft(frame) + 115 * scale, y: lockupTop(frame), scale }
}

/** Where a sweep of light crosses the middle of the stage. It rises to the right. */
export const SWEEP_SLOPE = -0.45
export const firstSweep = track([27, -75], [28, 0], [30, 45], [32, 206], [34, 393], [36, 442], [38, 494], [41, 532], [43, 550])
export const secondSweep = track([43, -60], [44, -7], [46, 95], [48, 270], [50, 440], [52, 497], [54, 530], [56, 552])

/** The gate, in frames of its own: size, middle, and how far each half stands off its place. */
const gateScale = track(
  [16, 4.96], [18, 4.93], [20, 4.55], [21, 4.3], [22, 3.87], [23, 3.3], [24, 2.53], [25, 1.84], [26, 1.19],
  [27, 0.71], [28, 0.53], [29, 0.42], [30, 0.37], [31, 0.33], [33, 0.315], [36, 0.305], [66, 0.302], [90, 0.302],
)
const gateX = track(
  [16, 480], [18, 480], [20, 468], [21, 457], [22, 441], [23, 416], [24, 381], [25, 357], [26, 339],
  [27, 320], [28, 309.5], [29, 301], [30, 295], [31, 290], [33, 286], [66, 281], [90, 280],
)
const gateY = track([23, 268], [25, 252], [26, 234], [28, 224], [30, 220], [32, 218], [66, 216.5])
export const gateSpread = track([4, 150], [6, 100], [8, 80], [10, 65], [11, 50], [12, 28], [13, 2], [14, -25], [15, -35], [16, -2], [17, 0])
export const gatePose = (frame: number): Pose => ({ x: gateX(frame), y: gateY(frame), scale: gateScale(frame) })

/** Share of its way that a letter has risen. */
export const rise = (frame: number, start: number, length: number) => 1 - (1 - clamp((frame - start) / length)) ** 3
