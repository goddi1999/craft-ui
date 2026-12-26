import * as THREE from 'three'

import type { PopPose } from '../motion/shock-take'
import type { BuddyMaterials } from '../stage/materials'
import { headFront } from './body'
import type { Side } from './face'
import { createSurface } from './surface'

/*
 * The eyes of a shock take: each one leaves the face on a stalk and swells into a ball with a
 * pupil. They are made of the eye's own colour and are not drawn at all while the eyes are in.
 */

/** Where an eye sits on the face, and where the middle of its ball ends up, around the head's middle. */
const SOCKET = { x: 0.45, y: 0.13 } as const
const REACH = { x: 0.64, y: 0.5, z: 2.0 } as const
/** The ball as it leaves the face, flat and the size of the eye, and fully grown. */
const FLAT = { width: 0.34, height: 0.6, depth: 0.06 } as const
const BALL = { width: 0.95, height: 1.3, depth: 0.75 } as const
/** Like the eye on the face, the ball is rounder than an ellipse. */
const ROUND = 2.8
/** Radius of the stalk at the ball, as a share of the ball's width, and at the face as a share of that. */
const STALK = { radius: 0.3, root: 0.45, tall: 1.4 } as const
/** Half the pupil, as a share of the ball: round as it comes out, then a slit. */
const PUPIL = { round: [0.4, 0.32], slit: [0.13, 0.62], from: 0.2, full: 0.6 } as const

const AHEAD = new THREE.Vector3(0, 0, 1)
const power = (value: number, exponent: number) => Math.sign(value) * Math.abs(value) ** exponent
const ballFront = (x: number, y: number) =>
  Math.max(1 - Math.abs(x) ** ROUND - Math.abs(y) ** ROUND, 0) ** (1 / ROUND)

function ballGeometry() {
  const surface = createSurface({ columns: 40, rows: 24, lines: [8, 6], closed: true })
  surface.shape((u, v) => {
    const [around, down] = [u * Math.PI * 2, v * Math.PI]
    const ring = power(Math.sin(down), 2 / ROUND)
    return [
      power(Math.sin(around), 2 / ROUND) * ring,
      power(Math.cos(down), 2 / ROUND),
      power(Math.cos(around), 2 / ROUND) * ring,
    ]
  })
  return surface.geometry
}

/** 1 long, and 1 across where it meets the ball. */
function stalkGeometry() {
  const surface = createSurface({ columns: 24, rows: 8, lines: [6, 2], closed: true })
  surface.shape((u, v) => {
    const radius = THREE.MathUtils.lerp(STALK.root, 1, v ** 2)
    return [Math.sin(u * Math.PI * 2) * radius, Math.cos(u * Math.PI * 2) * radius, v]
  })
  return surface.geometry
}

export function createPopEyes(materials: BuddyMaterials, sides: readonly Side[]) {
  const object = new THREE.Group()
  object.visible = false
  const part = (geometry: THREE.BufferGeometry, material: THREE.Material) => {
    const mesh = new THREE.Mesh(geometry, material)
    mesh.frustumCulled = false
    return mesh
  }
  const ballShape = ballGeometry()
  const stalkShape = stalkGeometry()
  const pupilSurface = createSurface({ columns: 12, rows: 16, lines: [1, 1] })

  const eyes = sides.map((side) => {
    const socket = new THREE.Vector3(side * SOCKET.x, SOCKET.y, headFront(SOCKET.x, SOCKET.y))
    const reach = new THREE.Vector3(side * REACH.x, REACH.y, REACH.z)
    const group = new THREE.Group()
    group.position.copy(socket)
    const stalk = part(stalkShape, materials.eye)
    const ball = part(ballShape, materials.eye)
    ball.castShadow = true
    ball.add(part(pupilSurface.geometry, materials.body))
    group.add(stalk, ball)
    object.add(group)
    return { group, stalk, ball, socket, reach }
  })

  const way = new THREE.Vector3()
  return {
    object,
    set: (pop: PopPose | undefined) => {
      object.visible = pop !== undefined && pop.out > 0.001
      if (!pop || !object.visible) return
      const grown = Math.min(pop.out, 1.2)
      const size = (key: keyof typeof BALL) => THREE.MathUtils.lerp(FLAT[key], BALL[key], grown)
      const [width, height, depth] = [size('width'), size('height'), size('depth')]

      const shown = THREE.MathUtils.smoothstep(grown, PUPIL.from, PUPIL.full)
      const half = [0, 1].map(
        (i) => THREE.MathUtils.lerp(PUPIL.round[i], PUPIL.slit[i], pop.slit) * shown,
      )
      pupilSurface.shape((u, v) => {
        const across = u * 2 - 1
        const x = across * half[0]
        const y = (1 - v * 2) * half[1] * (1 - Math.abs(across) ** ROUND) ** (1 / ROUND)
        return [x, y, ballFront(x, y) + 0.015]
      })

      eyes.forEach(({ group, stalk, ball, socket, reach }) => {
        way.copy(reach).sub(socket).multiplyScalar(pop.out)
        way.x += pop.x
        way.y += pop.y
        const length = way.length()
        group.quaternion.setFromUnitVectors(AHEAD, way.normalize())
        const radius = width * STALK.radius
        stalk.scale.set(radius, radius * STALK.tall, Math.max(length - depth * 0.3, 0.001))
        ball.position.z = length
        ball.scale.set(width / 2, height / 2, depth / 2)
      })
    },
  }
}
