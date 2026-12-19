import { ease, track } from '@/lib/film'

import { ACTIONS, CLOCK_FILL, CLOCK_LOOKS, FILM, SCENES, WHEEL } from './tinted-glass.constants'
import type { Frame, TintedGlassScene } from './tinted-glass.types'

const unit = (colour: readonly number[]) => colour.map((part) => part / 255)

// Dialog: glass swells while colour runs into it, then settles.
const dialogCamera = track([0, 1], [0.75, 0.981], [2, 0.969], [3, 0.946], [4, 0.925], [5, 0.911], [6, 0.9], [7.25, 0.891])
const swell = track([0, 1], [0.1, 1.015], [0.2, 1.031], [0.35, 1.045], [0.43, 1.043], [0.53, 1.034], [0.63, 1.021], [0.73, 1.01], [0.83, 1.005], [1.03, 1])
const TINTED_AT = { accept: 0.75, play: 2.13, plant: 3.75 }

function dialog(time: number): Frame {
  const tint = Object.values(TINTED_AT).map((from) => ease(time, from, from + 0.25))
  const size = Object.values(TINTED_AT).map((from) => swell(time - from))
  return { scene: 'dialog', uniforms: { camera: dialogCamera(time), tint, swell: size }, pictures: { ink: 'dialog' } }
}

// Clock: a slow pull back, and a hard cut each second.
const clockCamera = track([7.25, 1], [8.5, 0.99], [10, 0.968], [12.5, 0.935], [14.47, 0.924])

function clock(time: number): Frame {
  const index = CLOCK_LOOKS.findLastIndex(({ from }) => time >= from)
  const { tint, date } = CLOCK_LOOKS[Math.max(0, index)]
  return {
    scene: 'clock',
    uniforms: {
      camera: clockCamera(time),
      fill: index > 0 ? 1 : ease(time, ...CLOCK_FILL),
      tint: unit(tint),
      date: unit(date),
    },
    pictures: { photo: `photo-${Math.max(0, index)}`, field: 'clock-field', ink: 'clock' },
  }
}

// Wheel: a ring swells into a lens, rolls round the wheel and unrolls into a button.
const lensX = track([15.1, 582], [15.37, 582], [15.6, 568], [15.95, 569], [16.03, 601], [16.1, 634], [16.17, 679], [16.23, 713], [16.3, 736], [16.36, 739], [16.4, 724], [16.47, 702], [16.53, 672], [16.6, 642], [16.667, 622], [16.733, 611], [16.8, 610], [16.867, 615], [16.933, 622], [17, 628.4], [17.067, 633.8], [17.133, 636.5], [17.2, 640], [17.333, 641.5], [17.6, 639])
const lensY = track([15.1, 304], [15.37, 290], [15.6, 288], [15.95, 280], [16.03, 260], [16.1, 252], [16.17, 264], [16.23, 290], [16.3, 325], [16.36, 366], [16.4, 403], [16.47, 432], [16.53, 448], [16.6, 446], [16.667, 432], [16.733, 413], [16.8, 394], [16.867, 380], [16.933, 371], [17, 365], [17.067, 362], [17.133, 361], [17.6, 361])
const pillHeight = track([15.1, 64], [15.2, 80], [15.3, 126], [15.4, 137], [15.6, 130], [16.5, 126], [16.667, 126], [16.733, 130], [16.8, 144], [16.867, 162.7], [16.933, 180.5], [17, 194], [17.067, 202], [17.133, 205], [17.2, 206.4], [17.333, 203], [17.467, 199.5], [17.7, 198])
/** Width minus height: 0 is a circle. */
const pillStretch = track([16.69, 0], [16.733, 8], [16.8, 46], [16.867, 92.6], [16.933, 135], [17, 166], [17.067, 186], [17.133, 194], [17.2, 196], [17.333, 188], [17.467, 179], [17.7, 178])
const pillAngle = track([16.7, -62], [16.733, -59], [16.8, -50.6], [16.867, -40.7], [16.933, -32], [17, -25], [17.067, -19.3], [17.133, -15], [17.2, -10.7], [17.333, -5.2], [17.467, -2], [17.6, -0.1], [17.8, 1], [18.2, 1], [19, 0])
const wheelSize = track([16.48, 1], [16.567, 0.955], [16.633, 0.89], [16.7, 0.83], [16.8, 0.74])
const boardSize = track([18.58, 0.02], [18.7, 0.2], [18.817, 0.453], [18.85, 0.515], [18.917, 0.632], [18.983, 0.745], [19.05, 0.82], [19.15, 0.872], [19.25, 0.913], [19.35, 0.942], [19.483, 0.968], [19.65, 0.987], [19.98, 1])

function wheel(time: number): Frame {
  const height = pillHeight(time)
  return {
    scene: 'wheel',
    uniforms: {
      wheelSize: wheelSize(time),
      wheelFade: 1 - ease(time, 16.5, 16.84),
      centre: [lensX(time), lensY(time)],
      extent: [(height + pillStretch(time)) / 2, height / 2],
      angle: (pillAngle(time) * Math.PI) / 180,
      ring: 1 - ease(time, 15.13, 15.28),
      lens: ease(time, 15.14, 15.34),
      fill: ease(time, 16.48, 16.7),
      redden: ease(time, 16.6, 17),
      label: ease(time, 16.74, 17.02),
      blur: 13 * (1 - ease(time, 16.78, 17.06)),
      board: time < 18.58 ? 0 : boardSize(time),
      colours: WHEEL.flatMap((colour) => unit(colour)),
    },
    pictures: { ink: 'add' },
  }
}

// Action button: it springs to the width of the next label while the page scrolls under it.
const squash = track([0, 200], [0.1, 207], [0.18, 217], [0.22, 222], [0.28, 218], [0.35, 208], [0.45, 196], [0.52, 192], [0.58, 194], [0.68, 200])
const widths = [
  track([0, 376], [0.05, 382], [0.083, 394], [0.117, 405], [0.15, 418], [0.183, 431], [0.217, 443], [0.25, 452], [0.283, 458], [0.317, 460], [0.383, 458], [0.45, 455], [0.55, 449], [0.75, 448], [0.95, 454], [1.4, 452]),
  track([0, 452], [0.033, 444], [0.067, 427], [0.1, 406], [0.133, 384], [0.167, 363], [0.2, 343], [0.233, 324], [0.267, 307], [0.333, 278], [0.367, 255], [0.4, 240], [0.433, 228], [0.467, 218], [0.5, 210], [0.567, 199], [0.633, 194], [0.75, 194], [0.85, 198], [1, 200]),
  track([0, 200], [0.033, 222], [0.067, 254], [0.1, 290], [0.133, 322], [0.167, 350], [0.2, 382], [0.233, 409], [0.267, 429], [0.3, 443], [0.333, 452], [0.4, 458], [0.5, 465], [0.633, 471], [0.8, 477], [1, 480], [1.3, 477]),
  track([0, 478], [0.05, 476], [0.1, 472], [0.167, 468], [0.233, 462], [0.267, 455], [0.333, 440], [0.4, 426], [0.467, 416], [0.55, 409], [0.7, 407], [0.8, 411], [0.95, 415], [1.2, 412]),
]
const rightEdges = [
  track([0, 826], [0.1, 830], [0.183, 837], [0.25, 842], [0.317, 843], [0.4, 839], [0.5, 832], [0.583, 828], [0.783, 829], [0.95, 832], [1.4, 830]),
  track([0, 830], [0.1, 834], [0.2, 838], [0.3, 838], [0.367, 833], [0.433, 828], [0.533, 821], [0.65, 820], [0.85, 823], [1, 824]),
  track([0, 824], [0.067, 825], [0.133, 828], [0.2, 832], [0.233, 836], [0.3, 834], [0.367, 829], [0.433, 825], [0.533, 820], [0.7, 820], [0.85, 822], [1, 824]),
  track([0, 824], [0.067, 830], [0.133, 836], [0.2, 841], [0.25, 841], [0.333, 839], [0.4, 835], [0.483, 830], [0.6, 828], [0.8, 831], [1.2, 830]),
]

/** How far the page has moved: first a slow pull, later a throw that runs out. */
const scrolls = [
  track([0, 0], [0.35, 2.7], [0.68, 9.9], [1.02, 20.7], [1.35, 34.5], [1.85, 59.6], [2.35, 88.4], [3.02, 130.4], [3.65, 172]),
  track([0, 0], [1.02, 64.9], [2.02, 129.9], [3.02, 191.1], [4, 245]),
  track([0, 0], [0.68, 42.8], [1.52, 93.1], [2.52, 147.8], [3.57, 198]),
  track([0, 0], [0.68, 36.9], [1.52, 78.6], [2.52, 121.8], [3.52, 157.9], [4.52, 187.4], [5.42, 209]),
]

function action(time: number): Frame {
  const index = Math.max(0, ACTIONS.findLastIndex(({ from }) => time >= from))
  const { page, from, tint, ink, dark, fade } = ACTIONS[index]
  const since = time - from
  const width = widths[index](since)
  return {
    scene: 'action',
    uniforms: {
      centre: [rightEdges[index](since) - width / 2, 361],
      extent: [width / 2, squash(since) / 2],
      scroll: scrolls[index](since),
      blur: 17 * (1 - ease(since, -0.1, 0.46)),
      tint: unit(tint),
      inkColour: unit(ink),
      dark,
      fade,
    },
    pictures: { page: `page-${page}`, ink: `label-${page}` },
  }
}

// Toolbar: a camera that flies from a low angle to the front. Fitted to the film within half a pixel.
const lookX = track([38.2, -0.5512], [39.2, -0.5512], [40.2, -0.5739], [41.2, -0.5543], [42.2, -0.3617], [43.2, -0.1386], [44.5, -0.0658], [45.9, -0.0577])
const lookY = track([38.2, 0.1448], [39.2, 0.1087], [40.2, 0.1446], [41.2, 0.1446], [42.2, 0.0503], [43.2, -0.0643], [44.5, -0.1073], [45.9, -0.1369])
const roll = track([38.2, -0.0099], [39.2, 0.0272], [40.2, 0.0105], [41.2, 0.0149], [42.2, 0.0101], [43.2, 0.0058], [44.5, 0.0074], [45.9, 0.008])
const zoom = track([38.2, 1.2844], [39.2, 1.3242], [40.2, 1.3382], [41.2, 1.3489], [42.2, 1.1803], [43.2, 1.0588], [44.5, 0.9652], [45.9, 0.9525])
const moveX = track([38.2, 72.6], [38.8, 61.5], [39.4, 48.4], [39.9, 33.8], [40.22, 23.5], [40.3, -0.1], [40.4, -57.8], [40.5, -114.8], [40.6, -157.8], [40.7, -179.8], [40.82, -182.1], [41, -170.7], [41.2, -164.6], [41.5, -162.5], [41.9, -139.8], [42.4, -118], [42.9, -110.1], [43.25, -105.3], [43.6, -110.8], [44.1, -103.3], [44.8, -100.4], [45.9, -100.6])
const moveY = track([38.2, 48.9], [38.8, 50], [39.4, 52.3], [39.9, 53.9], [40.22, 54.8], [40.6, 54.8], [40.82, 54], [41.2, 52.6], [41.5, 50.8], [41.9, 43.3], [42.4, 35.8], [42.9, 24.6], [43.25, 20.2], [43.6, 18.7], [44.1, 16.5], [44.8, 15.7], [45.9, 15.3])
const FOCUS = 1800
const PIVOT = [550, 368] as const
/** How far the toolbar floats above the phone. */
const FLOAT = 110.4

/** Right end of the pill, and the middle of the drop that leaves it. */
const pillEnd = track([40.24, 775], [40.3, 758], [40.38, 728], [40.46, 694], [40.54, 671], [40.62, 656], [40.75, 653], [41, 666], [43.22, 666], [43.3, 674], [43.38, 692], [43.46, 722], [43.56, 758], [43.7, 779], [43.9, 775])
const dropX = track([40.24, 700], [40.3, 704], [40.38, 719], [40.46, 751], [40.54, 780], [40.66, 795], [40.85, 787], [41.1, 779], [43.22, 780], [43.3, 764], [43.38, 738], [43.46, 716], [43.6, 702])

/** Takes a point on a plane `height` above the phone to the screen, as a 3 by 3 matrix by columns. */
function projection(time: number, height: number) {
  const [a, b, c] = [lookX(time), lookY(time), roll(time)]
  const [sa, ca, sb, cb, sc, cc] = [Math.sin(a), Math.cos(a), Math.sin(b), Math.cos(b), Math.sin(c), Math.cos(c)]
  const size = zoom(time)
  // what one step along x, along y and the way up to the plane become once turned
  const turn = (x: number, y: number, z: number) => {
    const [x1, y1] = [cc * x - sc * y, sc * x + cc * y]
    const [y2, z2] = [ca * y1 - sa * z, sa * y1 + ca * z]
    return [cb * x1 + sb * z2, y2, -sb * x1 + cb * z2]
  }
  const [x, y] = [turn(1, 0, 0), turn(0, 1, 0)]
  const start = turn(-PIVOT[0], -PIVOT[1], -height)
  const [shiftX, shiftY] = [638 + moveX(time), 360 + moveY(time)]
  return [x, y, start].flatMap((v, i) => {
    const w = (v[2] * size) / FOCUS + (i === 2 ? 1 : 0)
    return [v[0] * size + shiftX * w, v[1] * size + shiftY * w, w]
  })
}

function invert([a, b, c, d, e, f, g, h, i]: number[]) {
  const [A, B, C] = [e * i - f * h, f * g - d * i, d * h - e * g]
  const size = a * A + b * B + c * C
  return [A, c * h - b * i, b * f - c * e, B, a * i - c * g, c * d - a * f, C, b * g - a * h, a * e - b * d].map((part) => part / size)
}

function toolbar(time: number): Frame {
  const out = ease(time, 40.24, 40.46)
  const back = ease(time, 43.24, 43.46)
  const apart = out * (1 - back)
  // only while the drop leaves or comes back does it hang on a thread
  const thread = ease(time, 40.24, 40.36) * (1 - ease(time, 40.5, 40.66)) + ease(time, 43.24, 43.36) * (1 - ease(time, 43.5, 43.68))
  return {
    scene: 'toolbar',
    uniforms: {
      toPhone: invert(projection(time, 0)),
      toGlass: invert(projection(time, FLOAT)),
      turned: ease(time, 41.2, 43.6),
      pillEnd: pillEnd(time),
      dropX: dropX(time),
      colour: ease(time, 40.2, 40.42) * (1 - ease(time, 43.4, 43.84)),
      deepen: ease(time, 40.34, 40.8) * (1 - ease(time, 43.24, 43.5)),
      split: apart,
      thread,
      bleed: ease(time, 40.44, 40.66) * (1 - ease(time, 43.24, 43.36)),
      folder: [1 - ease(time, 40.28, 40.42) + ease(time, 43.4, 43.52), 10 * ease(time, 40.22, 40.36) * (1 - ease(time, 43.4, 43.56))],
      trash: [ease(time, 40.42, 40.54) * (1 - ease(time, 43.28, 43.42)), 9 * (1 - ease(time, 40.38, 40.54) + ease(time, 43.22, 43.36))],
      nudge: 5 * apart,
    },
    pictures: { ink: 'toolbar' },
  }
}

const DRAW: Record<TintedGlassScene, (time: number) => Frame> = { dialog, clock, wheel, action, toolbar }

export const sceneAt = (time: number) => SCENES.findLast(({ from }) => time >= from) ?? SCENES[0]

/** The moments a scene, or the whole film, runs between. */
export function rangeOf(scene: TintedGlassScene | 'all') {
  const index = SCENES.findIndex(({ name }) => name === scene)
  return index < 0 ? { from: 0, to: FILM } : { from: SCENES[index].from, to: SCENES[index + 1]?.from ?? FILM }
}

/** The whole film as a function of time. */
export const frameAt = (time: number): Frame => DRAW[sceneAt(time).name](time)
