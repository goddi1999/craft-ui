import * as THREE from 'three'

import { createParts } from '@/components/ui/model-stage/stage'

import type { Materials, Role } from '../stage/materials'
import { addNozzle, NOZZLE, turned } from './nozzle'
import { createTubeBody } from './tube-body'

/*
 * The tube is built nozzle up, with Y along it and its wide face towards Z: the sealed end is at
 * 0 and the tip at 1.84, which is the 94 mm of the drawing. A round tube of 16 mm pressed flat is
 * 25 mm wide, so the width of the seal follows from the radius.
 */
export const TUBE = {
  radius: NOZZLE.tube,
  /** Heights: the seal's end, the first round ring, the shoulder's top, and the tip's foot. */
  seal: 0.1,
  round: 1.4,
  shoulder: 1.62 - NOZZLE.neck.height,
  tip: 1.62,
  /** The middle of the tube, which it turns around when it is lifted. */
  middle: 0.85,
} as const

export const CAP = { radius: 0.15, height: 0.42, floor: 0.035, bore: 0.116 } as const

/** The height of the whole thing, standing on its cap with the seal up. */
export const STANDING = TUBE.shoulder + CAP.height

/** The outline of the cap from the middle of its closed end, up the outside and down the inside. */
const CAP_OUTLINE: [number, number][] = [
  [0, 0],
  [0.126, 0],
  [0.143, 0.006],
  [CAP.radius, 0.024],
  [CAP.radius, CAP.height - 0.014],
  [0.146, CAP.height],
  [0.121, CAP.height],
  [CAP.bore, CAP.height - 0.01],
  [CAP.bore, CAP.floor],
  [0, CAP.floor],
]

/** The seal: a flat strip with ribs pressed into both faces, each a flat ridge and a flat groove. */
function createSeal(halfWidth: number, height: number, half: number) {
  const ribs = 18
  const groove = 0.45
  const strip = new THREE.BoxGeometry(halfWidth * 2, height, half * 2, ribs * 4, 1, 1)
  const position = strip.getAttribute('position')
  for (let i = 0; i < position.count; i++) {
    const line = Math.round((position.getX(i) / (halfWidth * 2) + 0.5) * ribs * 4)
    // of every four lines of points, two stand as the ridge and two lie in the groove
    if (line % 4 >= 2) position.setZ(i, position.getZ(i) * groove)
  }
  strip.computeVertexNormals()
  return strip.translate(0, height / 2, 0)
}

/**
 * A lip gloss tube as named parts, so that clips can move each one: `rig` holds the `cap` and the
 * `tube`; the tube turns around its middle and holds `twist`, which turns around the tube's own
 * axis and holds `body`, `seal`, `neck`, `thread`, `tip`, `gel` and `bead`. At rest the tube
 * stands upside down in its cap.
 */
export function createLipTube(materials: Materials) {
  const { part, group, finish } = createParts<Role>(materials)
  const object = new THREE.Group()
  const rig = group('rig', object)

  part('cap', 'cap', turned(CAP_OUTLINE), rig)

  const tube = group('tube', rig)
  tube.position.y = STANDING - TUBE.middle
  tube.rotation.z = Math.PI
  const twist = group('twist', tube)
  /** Everything of the tube is placed from its sealed end, the group from its middle. */
  const place = (mesh: THREE.Mesh, height = 0) => {
    mesh.position.y = height - TUBE.middle
    return mesh
  }

  const sealHalf = 0.012
  const body = createTubeBody({
    radius: TUBE.radius,
    neck: NOZZLE.neck.radius + 0.008,
    from: TUBE.seal,
    round: TUBE.round,
    to: TUBE.shoulder,
    seal: sealHalf,
    press: { at: 0.5, reach: 0.24, depth: 0.62 },
  })
  place(part('body', 'tube', body.geometry, twist, body.lines))
  const sealWidth = sealHalf + (Math.PI / 2) * (TUBE.radius - sealHalf)
  place(
    part('seal', 'crimp', createSeal(sealWidth + 0.002, TUBE.seal + 0.01, sealHalf + 0.004), twist),
  )
  addNozzle(part, twist, TUBE.tip - TUBE.middle)

  return finish(object)
}
