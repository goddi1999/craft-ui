import { MathUtils, Matrix4, PerspectiveCamera, Quaternion, Vector3 } from 'three'

import type { Gesture } from '../geometry/hand-gestures'

const FIELD_OF_VIEW = 20
const HALF_VIEW = Math.tan(MathUtils.degToRad(FIELD_OF_VIEW / 2))
const SKIN = 1.3
const MARGIN = 1.18

export const createCamera = () => new PerspectiveCamera(FIELD_OF_VIEW, 1, 1, 400)

/** Moves the camera back until `height` centimetres fill the canvas. */
export function frameHeight(camera: PerspectiveCamera, height: number) {
  camera.position.z = height / 2 / HALF_VIEW
  return camera.position.z
}

/** The turn that points the resting hand the way the gesture asks for. */
export function turnTo({ fingers, back }: Gesture['view']) {
  const up = new Vector3(...fingers).normalize()
  const out = new Vector3(...back)
  out.addScaledVector(up, -out.dot(up)).normalize()
  const side = new Vector3().crossVectors(up, out)
  return new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(side, up, out))
}

/** The box around the joints after `turn`: its centre, and the height that shows all of it. */
export function fitJoints(joints: Vector3[], turn: Quaternion, aspect: number, spins: boolean) {
  const points = joints.map((joint) => joint.clone().applyQuaternion(turn))
  const low = points.reduce((box, point) => box.min(point), points[0].clone())
  const high = points.reduce((box, point) => box.max(point), points[0].clone())
  const center = low.clone().add(high).multiplyScalar(0.5)
  const halfWidth = spins
    ? Math.max(...points.map((point) => Math.hypot(point.x - center.x, point.z - center.z)))
    : (high.x - low.x) / 2
  const height = high.y - low.y + SKIN * 2
  return { center, height: Math.max(height, ((halfWidth + SKIN) * 2) / aspect) * MARGIN }
}
