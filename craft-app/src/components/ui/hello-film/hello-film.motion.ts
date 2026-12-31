import { clamp, track, type Track } from '@/lib/film'

import { STAGE } from './hello-film.constants'
import { move } from './hello-film.utils'

/*
 * Movements that more than one part follows, read frame by frame from the reference.
 * What only one part does stands in that part.
 */

/** A zoom has to be even in its ratio, not in its size. */
const zoom = (...keys: (readonly [number, number])[]): Track => {
  const line = track(...keys.map(([frame, scale]) => [frame, Math.log(scale)] as const))
  return (frame) => Math.exp(line(frame))
}

const cameraX = track([0, 960], [12, 960], [16, 1099], [20, 1150], [28, 1172], [36, 1162], [44, 1142], [52, 1122], [56, 1119], [60, 1092], [64, 980], [68, 953], [166, 956], [170, 956], [174, 1006], [178, 1062], [182, 1096], [186, 1115], [190, 1122], [198, 1125], [241, 1125])
const cameraScale = zoom([0, 2.28], [4, 2.25], [12, 2.21], [13, 2.19], [16, 1.73], [20, 1.56], [28, 1.53], [29.5, 1.5], [32, 1.3], [36, 1.28], [40, 1.235], [44, 1.2], [48, 1.135], [52, 1.115], [56, 1.1], [57.5, 1.06], [60, 0.88], [62, 0.5], [64, 0.36], [68, 0.336], [72, 0.333], [92, 0.325], [112, 0.318], [166, 0.308], [168, 0.312], [170, 0.33], [174, 0.38], [178, 0.63], [182, 0.93], [186, 1.11], [190, 1.16], [198, 1.21], [206, 1.235], [214, 1.26], [222, 1.29], [230, 1.34], [241, 1.4])

/** The camera over the code. 0 is the middle of the selected line. */
export const camera = (frame: number) => ({
  x: cameraX(frame),
  y: STAGE.height / 2,
  scale: cameraScale(frame),
})
export const cameraTransform = (frame: number) => {
  const { x, y, scale } = camera(frame)
  return move(x, y, scale)
}

/** Which line of code stands in the selected row. Every step is short and settles softly. */
export const wheelStep = track([0, -0.3], [4, -0.12], [8, 0], [13, 0], [16, 0.72], [20, 0.98], [24, 1], [28, 1], [29, 1.13], [30, 1.53], [31, 1.82], [32, 1.92], [34, 1.99], [36, 2], [37.5, 2], [40, 2.95], [42.5, 3], [44, 3.28], [45, 3.71], [46, 3.87], [47, 4], [48, 4.45], [50, 5], [52, 5.55], [54, 6], [56, 6.67], [58, 7], [192, 7], [194, 7.7], [196, 7.95], [198, 8.02], [202, 8], [207, 8], [210, 8.85], [214, 8.99], [217, 9])
/** The frame on which each line sets off for the selected row. */
export const WHEEL_STOPS = [0, 14, 29, 36, 44, 47, 51, 55, 192, 207] as const

const pitch = track([0, 140], [58, 140], [64, 127], [170, 127], [186, 140], [241, 140])
/** Opens a gap for the sentence. */
const gap = track([0, 0], [114.6, 0], [116, 45], [117, 110], [119, 150], [170, 150], [178, 87], [184, 0], [241, 0])
/** Where a line stands that is `rows` away from the selected one. */
export const rowY = (rows: number, frame: number) =>
  rows * pitch(frame) + clamp(rows, -1, 1) * gap(frame)

/** The columns at the sides run up slowly while the one in the middle stands. In rows. */
export const sideRun = (frame: number) => Math.max(0, frame - 69) * 0.0566

/** 0 while the code is close, 1 while it is a wall. */
export const wallShare = track([57, 0], [64, 1], [172, 1], [184, 0])

const sentenceX = track([162, 1493], [170, 1493], [174, 1500], [178, 1516], [182, 1533])
const sentenceScale = track([162, 1], [166, 1.01], [170, 1.08], [174, 1.22], [178, 1.31], [184, 1.42])
/** The sentence grows around its caret, which stays almost where it is. */
export const sentenceCamera = (frame: number) => ({
  x: sentenceX(frame),
  y: STAGE.height / 2,
  scale: sentenceScale(frame),
})

const boxesX = track([166, 1165], [174, 1160], [178, 1150], [182, 1136], [186, 1118], [190, 1122], [198, 1125])
const boxesScale = track([166, 0.7], [172, 0.86], [178, 1.02], [182, 1.075], [186, 1.12], [190, 1.16], [198, 1.21], [206, 1.235], [214, 1.26], [222, 1.29], [230, 1.34], [241, 1.4])
export const boxesCamera = (frame: number) => ({
  x: boxesX(frame),
  y: STAGE.height / 2,
  scale: boxesScale(frame),
})

/** The page with the greeting runs up and away. */
export const pageScroll = track([231, 0], [259, 0], [260, -8], [261, -16], [262, -31], [263, -61], [264, -117], [265, -226], [266, -439], [267, -712], [268, -888], [270, -1180], [272, -1500])
