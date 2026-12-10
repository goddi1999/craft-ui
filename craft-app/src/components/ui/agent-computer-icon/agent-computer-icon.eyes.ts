import type { BotEye, EyeForm, EyeKind } from './agent-computer-icon.types'

/* Eye kinds. Data only, no imports, so the constants can build faces from it. */

// what each kind means when its knobs are left out
const FORMS: Record<EyeKind, EyeForm> = {
  pill: { bend: 0 },
  arc: { bend: 0.06 },
}

/** The knobs an eye is drawn from, with its kind's defaults filled in. */
export function eyeForm(eye: BotEye): EyeForm {
  return { bend: eye.bend ?? FORMS[eye.kind ?? 'pill'].bend }
}

/** A plain pill, drawn with the exact path the bot has always used. */
export function isPillEye(eye: BotEye) {
  return eyeForm(eye).bend === 0
}

/** The box an eye covers once bent, for keeping it inside the outline. */
export function eyeBox(eye: BotEye) {
  return { w: eye.w, h: eye.h + Math.abs(eyeForm(eye).bend) }
}

/** A pill `w` wide and `h` tall. */
export const eye = (w: number, h: number, tilt = 0, open = 1): BotEye => ({ w, h, tilt, open })

/** Two pills; the right one mirrors the left one's tilt. */
export const pair = (w: number, h: number, tilt = 0, open = 1) =>
  [eye(w, h, tilt, open), eye(w, h, -tilt, open)] as const

/** A closed curved eye `w` wide and `thickness` thick: `bend` > 0 arches it (^), < 0 cups it (u). */
export const arcEye = (w: number, thickness: number, bend: number, tilt = 0): BotEye => ({
  kind: 'arc',
  w,
  h: thickness,
  bend,
  tilt,
  open: 1,
})
