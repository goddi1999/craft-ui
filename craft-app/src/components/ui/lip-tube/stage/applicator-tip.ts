import type { ModelSplit } from '@/components/ui/model-stage'
import { createModelStage } from '@/components/ui/model-stage/stage'

import { TIP_ANGLES } from '../lip-tube.constants'
import type { TipState, TubeColor } from '../lip-tube.types'
import { createApplicatorTip } from '../model/applicator-tip'
import { dispenseClip, dripClip } from '../motion/tip-clips'
import { createMaterials } from './materials'

type Options = { host: HTMLElement; color: TubeColor; split: ModelSplit }

/** The scene behind `ApplicatorTip`. It draws only while something moves. Throws without WebGL. */
export function createStage({ host, color, split }: Options) {
  const materials = createMaterials(color)
  return createModelStage<TubeColor, TipState>({
    host,
    model: createApplicatorTip(materials),
    materials,
    split,
    angles: TIP_ANGLES,
    hover: 0.004,
    moves: {
      dispense: { clip: dispenseClip(), loops: true, room: { height: 1.1, rise: 0.04 } },
      // turned over it hangs high enough for the drop to fall; nothing stands on the floor then,
      // and past 1 the dark spot of a standing model is gone altogether
      drip: {
        clip: dripClip(),
        loops: true,
        room: { width: 1.9, height: 1.85, rise: 0.42, loose: 1.65 },
      },
    },
  })
}
