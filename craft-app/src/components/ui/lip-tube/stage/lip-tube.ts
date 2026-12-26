import type { ModelSplit } from '@/components/ui/model-stage'
import { createModelStage } from '@/components/ui/model-stage/stage'

import { TUBE_ANGLES } from '../lip-tube.constants'
import type { TubeColor, TubeState } from '../lip-tube.types'
import { createLipTube } from '../model/lip-tube'
import { apartClip, openClip, pushClip, squeezeClip, tiltClip } from '../motion/clips'
import { createMaterials } from './materials'

/** The room the picture needs once the tube is out of its cap and stands over it. */
const LIFTED = { width: 2.2, height: 1.42, rise: 0.21 }

/** The scene behind `LipTube`. It draws only while something moves. Throws without WebGL. */
export function createStage({
  host,
  color,
  split,
}: {
  host: HTMLElement
  color: TubeColor
  split: ModelSplit
}) {
  const materials = createMaterials(color)
  const model = createLipTube(materials)
  return createModelStage<TubeColor, TubeState>({
    host,
    model,
    materials,
    split,
    angles: TUBE_ANGLES,
    // it stands on the floor: only a hair over it, so that the two never fight
    hover: 0.004,
    moves: {
      open: { clip: openClip(), room: LIFTED },
      tilt: {
        clip: tiltClip(),
        leave: -1.7,
        room: { width: 2.4, height: 1.22, rise: 0.1, loose: 0.8 },
      },
      squeeze: { clip: squeezeClip(), loops: true, room: LIFTED },
      push: { clip: pushClip(), loops: true, room: LIFTED },
      apart: {
        clip: apartClip(model.object),
        leave: -1.6,
        room: { width: 1.6, height: 1.62, rise: 0.31, loose: 0.5 },
      },
    },
  })
}
