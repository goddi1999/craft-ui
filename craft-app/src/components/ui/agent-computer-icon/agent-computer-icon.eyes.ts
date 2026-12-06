import type { BotEye, EyeForm, EyeKind } from './agent-computer-icon.types'

/* Eye kinds. Data only, no imports, so the constants can build faces from it. */

// what each kind means when its knobs are left out
const FORMS: Record<EyeKind, EyeForm> = {
  pill: { bend: 0, fold: 0, corner: 1 },
  arc: { bend: 0.06, fold: 0, corner: 1 },
  chevron: { bend: 0, fold: 0.08, corner: 1 },
  block: { bend: 0, fold: 0, corner: 0.4 },
}

/** The knobs an eye is drawn from, with its kind's defaults filled in. */
export function eyeForm(eye: BotEye): EyeForm {
  const base = FORMS[eye.kind ?? 'pill']
  return {
    bend: eye.bend ?? base.bend,
    fold: eye.fold ?? base.fold,
    corner: eye.corner ?? base.corner,
  }
}

/** A plain pill, drawn with the exact path the bot has always used. */
export function isPillEye(eye: BotEye) {
  const form = eyeForm(eye)
  return form.bend === 0 && form.fold === 0 && form.corner >= 1
}

/** The box an eye covers once bent or folded, for keeping it inside the outline. */
export function eyeBox(eye: BotEye) {
  const form = eyeForm(eye)
  return { w: eye.w + Math.abs(form.fold), h: eye.h + Math.abs(form.bend) }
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

/** A chevron `h` tall and `thickness` thick: `fold` > 0 points it left (<), < 0 right (>). */
export const chevronEye = (h: number, thickness: number, fold: number, tilt = 0): BotEye => ({
  kind: 'chevron',
  w: thickness,
  h,
  fold,
  tilt,
  open: 1,
})

/** A square-ish block with `corner` rounding (1 = a pill). */
export const blockEye = (w: number, h: number, corner = 0.4, tilt = 0): BotEye => ({
  kind: 'block',
  w,
  h,
  corner,
  tilt,
  open: 1,
})
