import * as THREE from 'three'

import { createParts, type StageModel } from '@/components/ui/model-stage/stage'

import type { Materials, Role } from '../stage/materials'
import { addNozzle, NOZZLE, turned } from './nozzle'
import { createSmear, SMEAR } from './smear'

/** How much larger than the tube's own the tip is here: about as wide as the stroke it draws. */
const TIP_SIZE = 1.35
/** How much of the tube is on the tip. */
const STUB = 1

/** A small lamp over the dollop, for the bright spot that makes gloss look wet. */
export const GLINT = { rest: new THREE.Vector3(0.02, 0.5, -0.2), brightness: 0.55 }

/** What the smear lies in: a flat thing has no height for the light and the camera to go by. */
const ROOM = { width: 1.72, height: 0.95 }

/**
 * The tip lies with its cut flat on the ground and the tube leans the way it is drawn, along +X.
 * So the cut's own direction points down, and the way across the cut points along the stroke.
 */
function drawingPose() {
  const slant = THREE.MathUtils.degToRad(NOZZLE.slant)
  const cut = new THREE.Vector3(0, Math.cos(slant), Math.sin(slant))
  const along = new THREE.Vector3(0, -Math.sin(slant), Math.cos(slant))
  const own = new THREE.Matrix4().makeBasis(
    new THREE.Vector3().crossVectors(cut, along),
    cut,
    along,
  )
  const down = new THREE.Vector3(0, -1, 0)
  const ahead = new THREE.Vector3(1, 0, 0)
  const wanted = new THREE.Matrix4().makeBasis(
    new THREE.Vector3().crossVectors(down, ahead),
    down,
    ahead,
  )
  return new THREE.Quaternion().setFromRotationMatrix(wanted.multiply(own.transpose()))
}

/**
 * A smear of gloss as named parts, in `rig`: the `smear`, the `applicator` that draws it, whose
 * origin is the opening of its tip, and a light called `glint`. At rest only the smear is there.
 */
export function createGlossSmear(materials: Materials): StageModel {
  const { part, group, finish } = createParts<Role>(materials)
  const object = new THREE.Group()
  const rig = group('rig', object)
  rig.position.set(-0.66, 0, 0.13)

  const surface = createSmear()
  const smear = part('smear', 'sheer', surface.geometry, rig, surface.lines)
  // see-through: a full shadow under it would look like dirt
  smear.castShadow = false

  const applicator = group('applicator', rig)
  applicator.scale.setScalar(TIP_SIZE)
  applicator.quaternion.copy(drawingPose())
  applicator.position.set(SMEAR.length, 1, 0)
  applicator.visible = false
  const foot = -NOZZLE.opening.height
  const shoulder = foot - NOZZLE.neck.height
  part(
    'stub',
    'tube',
    turned(
      [
        [0, shoulder - STUB],
        [NOZZLE.tube, shoulder - STUB],
        [NOZZLE.tube, shoulder - 0.07],
        [NOZZLE.tube * 0.97, shoulder - 0.035],
        [NOZZLE.tube * 0.86, shoulder - 0.01],
        [NOZZLE.neck.radius + 0.008, shoulder],
      ],
      64,
    ),
    applicator,
  )
  addNozzle(part, applicator, foot)

  const glint = new THREE.PointLight('#ffffff', GLINT.brightness)
  glint.name = 'glint'
  glint.position.copy(GLINT.rest)
  rig.add(glint)

  return { ...finish(object), ...ROOM, bottom: 0 }
}
