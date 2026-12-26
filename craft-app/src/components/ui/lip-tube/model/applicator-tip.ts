import * as THREE from 'three'

import { createParts } from '@/components/ui/model-stage/stage'

import type { Materials, Role } from '../stage/materials'
import { addNozzle, NOZZLE, turned } from './nozzle'
import { createStrand, DROP } from './strand'

/*
 * The end of the tube on its own, cut off below the shoulder and standing on the cut. Heights are
 * the tube's; `size` makes the whole thing as large as the other models, so the light fits it.
 */
export const TIP = {
  size: 3,
  /** Heights: where the shoulder begins and the tip sits, and what the head turns around. */
  round: 0.2,
  foot: 0.42,
  pivot: 0.3,
} as const

/** Height of the opening over the point the head turns around. */
export const OPENING = TIP.foot + NOZZLE.opening.height - TIP.pivot

/** The cut end of the tube, up to where the neck begins. */
function createStub() {
  const top = TIP.foot - NOZZLE.neck.height
  const shoulder = Array.from({ length: 9 }, (_, index): [number, number] => {
    const angle = (index / 8) * (Math.PI / 2)
    return [
      THREE.MathUtils.lerp(NOZZLE.neck.radius + 0.008, NOZZLE.tube, Math.cos(angle)),
      THREE.MathUtils.lerp(TIP.round, top, Math.sin(angle)),
    ]
  })
  const [edge, wall] = [0.012, NOZZLE.tube]
  return turned([[0, 0], [wall - edge, 0], [wall - 0.003, 0.004], [wall, edge], ...shoulder], 64)
}

/**
 * The bevelled tip as named parts: `rig` holds the `head`, which turns over, and the gloss that
 * leaves it: `strand` hangs from the opening and `drop` falls. Both are out of sight at rest.
 */
export function createApplicatorTip(materials: Materials) {
  const { part, group, finish } = createParts<Role>(materials)
  const object = new THREE.Group()
  const rig = group('rig', object)
  rig.scale.setScalar(TIP.size)

  const head = group('head', rig)
  head.position.y = TIP.pivot
  part('stub', 'tube', createStub(), head).position.y = -TIP.pivot
  addNozzle(part, head, TIP.foot - TIP.pivot)
  const model = finish(object)

  // added after the model is measured: they only show while a drop is on its way
  const strand = createStrand()
  part('strand', 'gloss', strand.geometry, rig, strand.lines).visible = false
  part('drop', 'gloss', new THREE.SphereGeometry(DROP.radius, 32, 24), rig).visible = false
  return model
}
