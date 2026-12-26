/*
 * Everything here needs three.js. Load it with `import()`, so that only pages that show
 * the clock pay for it.
 */
import type { ModelSplit } from '@/components/ui/model-stage'
import { createModelStage } from '@/components/ui/model-stage/stage'

import { CLOCK_ANGLES } from '../alarm-clock.constants'
import type { ClockColor, ClockState } from '../alarm-clock.types'
import { createClock } from '../model/alarm-clock'
import { apartClip, ringingClip, tickingClip } from '../motion/clips'
import { createMaterials } from './materials'

/** The clock stands on the floor: only a hair over it, so that the two never fight. */
const HOVER = 0.012
/** How much wider and taller the picture is when the parts are pulled off, and they leave the floor. */
const APART = { width: 1.5, height: 1.4, loose: 1 }

/** The scene behind `AlarmClock`. It draws only while something moves. Throws without WebGL. */
export function createStage({
  host,
  color,
  split,
}: {
  host: HTMLElement
  color: ClockColor
  split: ModelSplit
}) {
  const materials = createMaterials(color)
  const model = createClock(materials)
  return createModelStage<ClockColor, ClockState>({
    host,
    model,
    materials,
    split,
    angles: CLOCK_ANGLES,
    hover: HOVER,
    moves: {
      apart: { clip: apartClip(model.object), leave: -1.6, room: APART },
      ticking: { clip: tickingClip(), loops: true },
      ringing: { clip: ringingClip(model.object), loops: true },
    },
  })
}
