/*
 * Everything here needs three.js. Load it with `import()`, so that only pages that show
 * the controller pay for it.
 */
import type { ModelSplit } from '@/components/ui/model-stage'
import { createModelStage } from '@/components/ui/model-stage/stage'

import { CONTROLLER_ANGLES } from '../game-controller.constants'
import type { ControllerColor, ControllerState } from '../game-controller.types'
import { createController } from '../model/game-controller'
import { apartClip, playingClip, rumbleClip } from '../motion/clips'
import { createMaterials } from './materials'

/** How far the controller hangs over the floor. */
const HOVER = 0.14
/** How much wider and taller the picture is when the parts are pulled off, and they leave the floor. */
const APART = { width: 1.45, height: 1.5, loose: 1 }

/** The scene behind `GameController`. It draws only while something moves. Throws without WebGL. */
export function createStage({
  host,
  color,
  split,
}: {
  host: HTMLElement
  color: ControllerColor
  split: ModelSplit
}) {
  const materials = createMaterials(color)
  const model = createController(materials)
  return createModelStage<ControllerColor, ControllerState>({
    host,
    model,
    materials,
    split,
    angles: CONTROLLER_ANGLES,
    hover: HOVER,
    moves: {
      apart: { clip: apartClip(model.object), leave: -1.6, room: APART },
      playing: { clip: playingClip(model.object), loops: true },
      rumble: { clip: rumbleClip(), loops: true },
    },
  })
}
