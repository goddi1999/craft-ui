import type { EyeShape, MouthShape } from '@/components/ui/mushroom-buddy/stage'

import type { MouthValues } from '../buddy-lip-sync.types'

/** The buddy's own mouth at rest, as the rig draws it. */
const REST: MouthShape = {
  width: 0.4,
  curve: 0.05,
  skew: 0,
  open: 0,
  billWidth: 0.86,
  billHeight: 0.62,
}

const lerp = (from: number, to: number, share: number) => from + (to - from) * share
const clamp = (value: number, low = 0, high = 1) => Math.min(Math.max(value, low), high)

/**
 * Blends the sliders into the one mouth the buddy has: a hole in a soft ring. The ring grows with
 * the hole, so the lips never pass its rim.
 */
export function mouthOf(values: MouthValues, intensity = 1): MouthShape {
  const at = (name: keyof MouthValues) =>
    clamp(values[name] * intensity, name === 'leftRight' ? -1 : 0)
  const [smileLeft, smileRight] = [at('smileLeft'), at('smileRight')]
  const [frownLeft, frownRight] = [at('frownLeft'), at('frownRight')]
  const [jaw, wide, round, pucker, press] = [
    at('jaw'),
    at('wide'),
    at('round'),
    at('pucker'),
    at('press'),
  ]
  const side = at('leftRight')
  const up = (smileLeft + smileRight - frownLeft - frownRight) / 2

  let width = REST.width + wide * 0.16 + jaw * 0.1 + Math.max(up, 0) * 0.06
  width = lerp(width, 0.3, round)
  width = lerp(width, 0.15, pucker)
  width = lerp(width, REST.width - 0.03, press)
  const open = (jaw * 0.5 + round * 0.14 + pucker * 0.07) * (1 - press)
  const lift = at('upperLipUp') * 0.1 * (1 - press)
  const drop = at('lowerLipDown') * 0.11 * (1 - press)

  let billWidth = REST.billWidth + wide * 0.1 + jaw * 0.04
  billWidth = lerp(billWidth, 0.74, round * 0.8)
  billWidth = lerp(billWidth, 0.62, pucker * 0.85)
  // room for the lower lip, which takes most of the opening, and a rim around it
  const needed = 2 * (open * 0.65 + drop + 0.14)
  const billHeight = Math.max(
    REST.billHeight + jaw * 0.2 + round * 0.1 - press * 0.07 - wide * 0.03 * (1 - jaw),
    needed,
  )
  return {
    width,
    curve: lerp(REST.curve + up * 0.17, 0, Math.max(round, pucker, press * 0.6)),
    skew: (smileRight - smileLeft - frownRight + frownLeft) * 0.07 + side * 0.03,
    open,
    billWidth,
    billHeight,
    lift,
    drop,
    shift: side * 0.07,
  }
}

/** The eyes take part: wider on a big open, pinched by a smile or pressed lips. */
export function eyeWith(eye: EyeShape, values: MouthValues): EyeShape {
  // an eye that is shut, or an arc, stays as its mood drew it
  if (eye.lid - eye.lower < 0.6) return eye
  const smile = (values.smileLeft + values.smileRight) / 2
  return {
    ...eye,
    height: eye.height * (1 + values.jaw * 0.1 - values.wide * 0.06),
    lid: eye.lid - values.press * 0.22 - smile * 0.12,
    lower: eye.lower + smile * 0.3 + values.wide * 0.12,
    smile: eye.smile + smile * 0.05,
  }
}

/** What the head does with a mouth, in degrees, before the rig's springs soften it. */
export const headWith = (values: MouthValues, lean: number) => ({
  headPitch: values.jaw * -7 + values.press * 3.5 + values.pucker * 2,
  headRoll: lean * 4.5 + values.leftRight * 5 + (values.smileRight - values.smileLeft) * 3,
  headYaw: lean * -5,
  lift: values.jaw * 0.05,
})
