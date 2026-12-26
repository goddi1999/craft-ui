/*
 * Everything here needs three.js. Load it with `import()`, so that only pages that show
 * the headphones pay for it.
 */
import type { ModelSplit } from '@/components/ui/model-stage'
import { createModelStage } from '@/components/ui/model-stage/stage'

import { HEADPHONE_ANGLES } from '../headphones.constants'
import type { HeadphoneColor, HeadphoneState } from '../headphones.types'
import { createHeadphones } from '../model/headphones'
import { apartClip, flatClip, playingClip } from '../motion/clips'
import { createMaterials } from './materials'

/** How far the headphones hang over the floor. */
const HOVER = 0.14
/** How much wider and taller the picture is when the parts are pulled off, and they leave the floor. */
const APART = { width: 1.85, height: 1.22, loose: 1 }

/** The scene behind `Headphones`. It draws only while something moves. Throws without WebGL. */
export function createStage({
  host,
  color,
  split,
}: {
  host: HTMLElement
  color: HeadphoneColor
  split: ModelSplit
}) {
  const materials = createMaterials(color)
  const model = createHeadphones(materials)
  return createModelStage<HeadphoneColor, HeadphoneState>({
    host,
    model,
    materials,
    split,
    angles: HEADPHONE_ANGLES,
    hover: HOVER,
    moves: {
      flat: { clip: flatClip() },
      apart: { clip: apartClip(model.object), leave: -1.6, room: APART },
      playing: { clip: playingClip(), loops: true },
    },
  })
}
