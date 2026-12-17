import {
  BEATS,
  CAMERA,
  COVER,
  CURL,
  DRAG,
  FAN,
  FLIPS,
  FPS,
  PAGE,
  SQUASH,
} from './magic-book.constants'
import type { BookPose } from './magic-book.types'

/** Length of one run, in seconds. */
export const RUN = BEATS.end / FPS
/** A moment where the book is open and still, in seconds. */
export const OPEN_MOMENT = 30 / FPS

const RADIANS = Math.PI / 180

const clamp01 = (u: number) => Math.min(1, Math.max(0, u))
const lerp = (a: number, b: number, u: number) => a + (b - a) * u
const during = (frame: number, from: number, to: number) => clamp01((frame - from) / (to - from))
const smooth = (u: number) => u * u * (3 - 2 * u)

/** S-curve that is fastest at `peak`: early snaps, late takes effort. */
const easeInOut = (u: number, peak: number, power: number) =>
  u < peak
    ? peak * (u / peak) ** power
    : 1 - (1 - peak) * ((1 - u) / (1 - peak)) ** power

/** A swing that dies away, for what is left over after a stop. */
const swing = (frames: number, rate: number, damping: number) =>
  frames <= 0 ? 0 : Math.sin((frames / FPS) * rate * 2 * Math.PI) * Math.exp((-frames / FPS) * damping)

const hop = (u: number, height: number) => 4 * height * u * (1 - u)

/** A smooth path through uneven keys: each key's speed comes from its neighbours. */
function cameraAt(frame: number) {
  const last = CAMERA.length - 1
  const found = CAMERA.findLastIndex(({ at }) => frame >= at)
  const i = Math.min(last - 1, Math.max(0, found))
  const [a, b, c, d] = [i - 1, i, i + 1, i + 2].map((k) => CAMERA[Math.min(last, Math.max(0, k))])
  const span = c.at - b.at
  const u = clamp01((frame - b.at) / span)
  const along = (key: 'turn' | 'lift' | 'roll') => {
    const m1 = a === b ? 0 : ((c[key] - a[key]) / (c.at - a.at)) * span
    const m2 = c === d ? 0 : ((d[key] - b[key]) / (d.at - b.at)) * span
    return (
      (2 * u ** 3 - 3 * u ** 2 + 1) * b[key] +
      (u ** 3 - 2 * u ** 2 + u) * m1 +
      (3 * u ** 2 - 2 * u ** 3) * c[key] +
      (u ** 3 - u ** 2) * m2
    )
  }
  return { turn: along('turn') * RADIANS, lift: along('lift') * RADIANS, roll: along('roll') * RADIANS }
}

function squashAt(frame: number) {
  const i = SQUASH.findLastIndex(([at]) => frame >= at)
  if (i < 0) return 1
  if (i === SQUASH.length - 1) return SQUASH[i][1]
  const [from, a] = SQUASH[i]
  const [to, b] = SQUASH[i + 1]
  return lerp(a, b, smooth((frame - from) / (to - from)))
}

/** How far a page has turned, 0 right to 1 left. Pages turn from the top of the stack down. */
function flipAt(index: number, frame: number) {
  const flip = FLIPS[COVER - 1 - index]
  return flip ? easeInOut(during(frame, flip.at, flip.at + flip.length), 0.44, 2.4) : 0
}

/** The closing only ever gains speed: no ease before the hit. */
const shutAt = (frame: number) => during(frame, BEATS.shut[0], BEATS.shut[1]) ** 2.8

function coverAt(frame: number) {
  const [from, to] = BEATS.open
  // it goes a little too far, and comes back
  return easeInOut(during(frame, from, to), 0.42, 2.6) + 0.035 * swing(frame - to + 3, 1.7, 6)
}

function spinAt(frame: number) {
  const [twist, wound] = BEATS.twist
  const [from, to] = BEATS.spin
  const back = -0.42 * smooth(during(frame, twist, wound))
  const u = easeInOut(during(frame, from, to), 0.24, 2.7)
  return lerp(back, 2 * Math.PI, u) + 0.09 * swing(frame - to + 1.5, 1.6, 5)
}

/** Every leaf at one frame. */
function anglesAt(frame: number) {
  const opened = coverAt(frame)
  const shut = shutAt(frame)
  const open = clamp01(opened) * (1 - shut)
  const turned = FLIPS.reduce((sum, _, i) => sum + flipAt(COVER - 1 - i, frame), 0)
  // at the top of a stack a page stands away from it; each one below does less
  const proud = (depth: number) => 0.6 ** Math.max(0, depth)
  const wound = 0.07 * Math.sin(Math.PI * during(frame, 76, 83))
  const bounce = 0.2 * Math.abs(swing(frame - BEATS.shut[1], 3.4, 8))
  const cover = (opened * (Math.PI - 0.1) + wound) * (1 - shut) + bounce

  return (index: number, s: number) => {
    if (index === 0) return 0.07 * open
    if (index === COVER) return cover
    const share = index / COVER
    const stand = FAN + CURL * s ** 1.4
    const right = open * (0.07 + stand * proud(COVER - 1 - turned - index))
    const left = Math.PI - open * (0.14 + stand * proud(index - (COVER - turned)))
    const progress = flipAt(index, frame - s * DRAG)
    const flip = FLIPS[COVER - 1 - index]
    // the corner whips over last and needs a moment to lie still
    const whip = flip
      ? 0.2 * s * s * swing(frame - s * DRAG - flip.at - flip.length + 2, 2.6, 7) * (1 - shut)
      : 0
    // pages nearer the right stack lead, the cover pushes from behind
    const gathered = shut ** lerp(0.55, 1, share)
    const free = lerp(right, left, progress) * (progress > 0 ? 1 - gathered : 1) - whip
    return Math.max(0, Math.min(free + bounce * share, cover * lerp(share, 1, progress > 0 ? 0.8 : 0.4) + (1 - shut) * 0.02))
  }
}

/** The whole book at `time` seconds. Any moment can be drawn on its own. */
export function bookAt(time: number, breath = time): BookPose {
  const frame = Math.max(0, time) * FPS
  const camera = cameraAt(frame)
  const angle = anglesAt(frame)
  const open = clamp01(coverAt(frame)) * (1 - shutAt(frame))

  const dip = -0.11 * smooth(during(frame, 0, 5.5)) * (1 - smooth(during(frame, 6, 12)))
  const rise = 0.03 * Math.sin(Math.PI * during(frame, 82, 92) ** 1.6)
  const hops = BEATS.hops.reduce((sum, { from, to, height }) => {
    const u = during(frame, from, to)
    return sum + hop(u, height)
  }, 0)
  const sink = -0.06 * smooth(during(frame, 106, 110)) * (1 - smooth(during(frame, 110, 113)))
  const pop = hop(easeInOut(during(frame, 110, 127), 0.4, 1.4), 0.2)
  // two rates that never meet, so no loop shows; busy beats are left alone
  const calm = 1 - smooth(during(frame, 76, 82)) * (1 - smooth(during(frame, 122, 136)))
  const float = calm * (0.016 * Math.sin(breath * 1.9) + 0.007 * Math.sin(breath * 3.1 + 1))

  const speed = Math.abs(spinAt(frame + 0.5) - spinAt(frame - 0.5)) / 0.62
  const hit = frame < BEATS.shut[1] ? 0 : Math.exp(-(frame - BEATS.shut[1]) / 4)
  const out = during(frame, 13, 25)

  return {
    turn: camera.turn + spinAt(frame) + calm * 0.03 * Math.sin(breath * 0.9),
    lift: camera.lift,
    roll: camera.roll + calm * 0.012 * Math.sin(breath * 1.3 + 2),
    // closed, the middle of the book is half a page right of its spine
    x: (-PAGE.width / 2) * (1 - (1 - Math.cos(Math.min(Math.PI, angle(COVER, 0)))) / 2),
    // the book sits lower while it is open, and lower still while its cover stands up
    y: dip + rise + hops + sink + pop + float - 0.16 * smooth(open) - 0.17 * Math.sin(Math.min(Math.PI, angle(COVER, 0))),
    squash: squashAt(frame),
    open,
    glow: Math.min(1, 0.2 + 0.72 * open + 0.6 * hit),
    // only the spin leaves light behind, not the twist before it
    speed: clamp01(speed) * during(frame, 111, 113),
    reveal:
      (easeInOut(out, 0.35, 2.4) + 0.12 * swing(frame - 23, 2, 6)) *
      (1 - during(frame, 75, 84) ** 1.8),
    angle,
  }
}
