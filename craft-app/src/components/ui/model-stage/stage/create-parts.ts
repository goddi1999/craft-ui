import * as THREE from 'three'

import type { SurfaceLook } from '../model-stage.types'
import { createQuadLines } from './quad-lines'

/** What a part can be drawn with: its paint by role, plain clay, or paper with ink lines. */
export type PartMaterials<Role extends string> = {
  painted: Record<Role, THREE.Material>
  clay: THREE.Material
  paper: THREE.Material
  ink: THREE.LineBasicMaterial
}

type Part<Role> = { mesh: THREE.Mesh; role: Role; lines: THREE.LineSegments }

export type StageModel = {
  object: THREE.Object3D
  /** Its size at rest, and how far its lowest point is under the origin. */
  width: number
  height: number
  bottom: number
  setLook: (look: SurfaceLook) => void
  dispose: () => void
}

/**
 * Builds a model out of named parts, so that clips can move each one by its name. Every part can
 * be drawn painted, as clay, or as paper with its quads in ink.
 */
export function createParts<Role extends string>(materials: PartMaterials<Role>) {
  const parts: Part<Role>[] = []

  return {
    /**
     * A mesh called `name`, under `parent`. Its mesh lines are worked out from the geometry; a
     * part that changes shape passes `lines` that change with it, and they are called `nameLines`.
     */
    part: (
      name: string,
      role: Role,
      geometry: THREE.BufferGeometry,
      parent: THREE.Object3D,
      lines: THREE.BufferGeometry = createQuadLines(geometry),
    ) => {
      const mesh = new THREE.Mesh(geometry, materials.painted[role])
      mesh.name = name
      mesh.castShadow = true
      const drawn = new THREE.LineSegments(lines, materials.ink)
      drawn.name = `${name}Lines`
      drawn.visible = false
      mesh.add(drawn)
      parent.add(mesh)
      parts.push({ mesh, role, lines: drawn })
      return mesh
    },
    group: (name: string, parent: THREE.Object3D) => {
      const made = new THREE.Group()
      made.name = name
      parent.add(made)
      return made
    },
    /** Call when every part is in place: measures `object` and hands the model to the stage. */
    finish: (object: THREE.Object3D): StageModel => {
      const box = new THREE.Box3().setFromObject(object)
      return {
        object,
        width: box.max.x - box.min.x,
        height: box.max.y - box.min.y,
        bottom: box.min.y,
        setLook: (look) => {
          for (const { mesh, role, lines } of parts) {
            mesh.material =
              look === 'colour'
                ? materials.painted[role]
                : look === 'clay'
                  ? materials.clay
                  : materials.paper
            lines.visible = look === 'wire'
          }
        },
        dispose: () => {
          for (const { mesh, lines } of parts) {
            mesh.geometry.dispose()
            lines.geometry.dispose()
          }
        },
      }
    },
  }
}
