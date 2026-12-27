import type { Foliage } from '../assets'
import type { FallenLeaves } from './fallen-leaves'
import { FLUTTER_TIME, REGROW_TIME, SHED_TIME, shiver } from './motion'

/** The leaves of one tree over time: those that are on it, and those on their way down. */
export function createTreeCrown(foliage: Foliage, fallen: FallenLeaves, delay: number) {
  let clock = 0
  let goal = foliage.amount.value
  /** Seconds since the goal last changed. */
  let since = Infinity

  return {
    /** Lean from the tremble before the leaves come off. */
    get lean() {
      return goal < foliage.amount.value ? shiver(since - delay) : 0
    },
    get moving() {
      return since < delay + SHED_TIME + FLUTTER_TIME + 0.6
    },
    step: (delta: number, wanted: number, wind: number) => {
      clock += delta
      since += delta
      if (wanted !== goal) {
        goal = wanted
        since = 0
      }
      const { amount } = foliage
      if (since > delay && amount.value !== goal) {
        const step = delta / (goal < amount.value ? SHED_TIME : REGROW_TIME)
        amount.value =
          goal < amount.value
            ? Math.max(goal, amount.value - step)
            : Math.min(goal, amount.value + step)
      }
      fallen.update(clock, amount.value, wind)
    },
    jump: (wanted: number) => {
      goal = wanted
      since = Infinity
      foliage.amount.value = wanted
      fallen.settle(clock, wanted)
    },
    dispose: () => {
      foliage.dispose()
      fallen.dispose()
    },
  }
}
export type TreeCrown = ReturnType<typeof createTreeCrown>
