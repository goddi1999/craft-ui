import type { HillEffect } from '../../hill-scene.types'
import { CLOUD_RISE_TIME } from './cloud-fall'
import { FLUTTER_TIME, REGROW_TIME, SHED_TIME } from './leaf-fall'
import { QUAKE_REST } from './quake'

export type EffectPlan = {
  /** When each effect starts, in seconds. An effect that is not played starts never. */
  at: Record<HillEffect, number>
  /** When everything that falls or shakes lies still. */
  done: number
  /** When the clouds go back up and the leaves grow again. */
  turn: number
  end: number
}

type PlanOptions = {
  effects: readonly HillEffect[]
  /** One causes the next, or all start at once. */
  chained: boolean
  hold: number
  /** When the first cloud touches the ground, and when the last one lies still. */
  impact: number
  settled: number
  /** How much later the last tree starts than the first. */
  spread: number
}

/**
 * Several effects at once make one event: the clouds come down, their impact shakes the hills, and
 * that shakes the leaves off the trees. Without a cause, an effect starts at once.
 */
export function planEffects(options: PlanOptions): EffectPlan {
  const { effects, chained, hold, impact, settled, spread } = options
  const has = (effect: HillEffect) => effects.includes(effect)
  const at: EffectPlan['at'] = { 'cloud-fall': Infinity, shake: Infinity, shed: Infinity }
  if (has('cloud-fall')) at['cloud-fall'] = 0
  if (has('shake')) at.shake = chained && has('cloud-fall') ? impact : 0
  if (has('shed')) {
    const cause = has('shake') ? at.shake + 0.12 : has('cloud-fall') ? impact : 0
    at.shed = chained ? cause : 0
  }

  const done = Math.max(
    0,
    has('cloud-fall') ? settled : 0,
    has('shake') ? at.shake + QUAKE_REST : 0,
    has('shed') ? at.shed + spread + SHED_TIME + FLUTTER_TIME * 0.6 : 0,
  )
  const returns = has('cloud-fall') || has('shed')
  const turn = returns ? done + hold : done
  const back = Math.max(
    has('cloud-fall') ? CLOUD_RISE_TIME + 0.5 : 0,
    has('shed') ? REGROW_TIME + spread : 0,
  )
  return { at, done, turn, end: turn + back }
}
