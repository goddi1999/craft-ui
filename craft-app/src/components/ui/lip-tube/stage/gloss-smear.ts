import type { ModelSplit } from '@/components/ui/model-stage'
import { createModelStage } from '@/components/ui/model-stage/stage'

import { SMEAR_ANGLES } from '../lip-tube.constants'
import type { SmearState, TubeColor } from '../lip-tube.types'
import { createGlossSmear } from '../model/gloss-smear'
import { shineClip, swipeClip } from '../motion/smear-clips'
import { createMaterials } from './materials'

type Options = { host: HTMLElement; color: TubeColor; split: ModelSplit }

/** The scene behind `GlossSmear`. It draws only while something moves. Throws without WebGL. */
export function createStage({ host, color, split }: Options) {
  const materials = createMaterials(color)
  const model = createGlossSmear(materials)
  return createModelStage<TubeColor, SmearState>({
    host,
    model,
    materials,
    split,
    angles: SMEAR_ANGLES,
    hover: 0.002,
    // it lies on the floor, so the picture looks at the floor
    rest: { rise: -0.47 },
    contactShadow: false,
    moves: {
      swipe: {
        clip: swipeClip(model.object),
        loops: true,
        room: { width: 1.2, height: 1.55, rise: -0.24 },
      },
      shine: { clip: shineClip(), loops: true },
    },
  })
}
