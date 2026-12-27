import * as THREE from 'three'

import { HILL_BUILDERS, PROP_BUILDERS } from '../assets'
import type { HillAsset, HillObject, Paint, TreeAsset } from '../assets'
import { toScene } from '../assets/hills/create-hill'
import { PICTURE } from '../hill-scene.constants'
import type { CloudName, HillName, HillPlacement, TreeName } from '../hill-scene.types'
import { createCloudFlight, type CloudFlight } from './clouds'
import { createFallenLeaves, createLeafMaterial, createLeafShape } from './fallen-leaves'
import { CLOUD_GAP, CLOUD_START, HILL_GAP, TREE_AFTER } from './motion'
import { createTreeCrown, type TreeCrown } from './tree-crown'

/** Scene units from one layer of hills to the next. */
const SPACING = 190
/** How far behind the ridge a tree stands: just enough for its crown to clear the hill. */
const BEHIND = -44
/** Where clouds are: behind every hill. */
export const CLOUD_DEPTH = -120
/** Seconds from the first tree that sheds to the last. */
export const SHED_SPREAD = 0.5

export type Hill = {
  made: HillObject
  group: THREE.Group
  x: number
  y: number
  /** Counted from the front. */
  layer: number
  delay: number
}
export type Tree = {
  object: THREE.Object3D
  crown: TreeCrown
  hill: Hill
  x: number
  y: number
  scale: number
  height: number
  delay: number
}
export type Cloud = {
  object: THREE.Object3D
  flight: CloudFlight
  x: number
  y: number
  scale: number
  /** Half its height, and how far its middle is above its origin. */
  half: number
  middle: number
  rise: number
  delay: number
}

/** Puts the assets of a layout into the scene. Each is built once; more of the same are clones. */
export function createArrangement(scene: THREE.Scene, paint: Paint) {
  const hillsMade = new Map<HillName, HillObject>()
  const treesMade = new Map<TreeName, TreeAsset>()
  const cloudsMade = new Map<CloudName, HillAsset>()
  const leafShape = createLeafShape()
  const leafMaterial = createLeafMaterial(paint)
  const place = new THREE.Group()
  scene.add(place)
  const stock = {
    hills: [] as Hill[],
    trees: [] as Tree[],
    clouds: [] as Cloud[],
  }

  /** The one that is there already, or a new one. */
  const take = <Name, Made>(from: Map<Name, Made>, name: Name, build: (paint: Paint) => Made) => {
    const made = from.get(name) ?? build(paint)
    from.set(name, made)
    return made
  }

  const addHills = (layout: readonly HillPlacement[]) => {
    const byName = new Map<HillName, Hill>()
    const layers = layout.flatMap((entry) => ('depth' in entry ? [entry] : []))
    layers.sort((a, b) => a.depth - b.depth)
    layers.forEach(({ asset, depth, x = 0, y = 0 }, order) => {
      const made = take(hillsMade, asset, HILL_BUILDERS[asset])
      const group = new THREE.Group()
      group.name = asset
      group.position.z = depth * SPACING
      group.add(made.object)
      place.add(group)
      const layer = layers.length - 1 - order
      const hill = { made, group, x, y: -y, layer, delay: order * HILL_GAP }
      stock.hills.push(hill)
      byName.set(asset, hill)
    })
    return byName
  }

  const addTree = (entry: Extract<HillPlacement, { on: HillName }>, hill: Hill) => {
    const [x, y] = toScene([entry.x, entry.y])
    const { scale = 1 } = entry
    const made = take(treesMade, entry.asset, PROP_BUILDERS[entry.asset])
    const object = made.object.clone()
    object.position.set(x, y, entry.behind ? BEHIND * scale : hill.made.depthAt(x, y))
    // from left to right within one hill
    const across = (x + PICTURE.width / 2) / PICTURE.width
    const fallen = createFallenLeaves({
      geometry: leafShape,
      material: leafMaterial,
      tufts: made.tufts,
      hill: hill.made,
      foot: object.position,
      scale,
      seed: 100 + stock.trees.length,
    })
    hill.group.add(object, fallen.mesh)
    stock.trees.push({
      object,
      crown: createTreeCrown(
        made.dress(object),
        fallen,
        THREE.MathUtils.clamp(across, 0, 1) * SHED_SPREAD,
      ),
      hill,
      x,
      y,
      scale,
      height: made.frame.top * scale,
      delay: hill.delay + TREE_AFTER + across * 0.22,
    })
  }

  const addCloud = (entry: Extract<HillPlacement, { asset: CloudName }>) => {
    const [x, y] = toScene([entry.x, entry.y])
    const { scale = 1, rise = 0.5 } = entry
    const { object: original, frame } = take(cloudsMade, entry.asset, PROP_BUILDERS[entry.asset])
    const object = original.clone()
    place.add(object)
    stock.clouds.push({
      object,
      flight: createCloudFlight(),
      x,
      y,
      scale,
      half: ((frame.top - frame.bottom) / 2) * scale,
      middle: ((frame.top + frame.bottom) / 2) * scale,
      rise,
      delay: CLOUD_START + stock.clouds.length * CLOUD_GAP,
    })
  }

  const clear = () => {
    for (const { crown } of stock.trees) crown.dispose()
    for (const { object } of stock.clouds) {
      // clones of an instanced mesh have a buffer of their own
      if (object instanceof THREE.InstancedMesh) object.dispose()
    }
    place.clear()
    for (const { group } of stock.hills) group.clear()
    stock.hills = []
    stock.trees = []
    stock.clouds = []
  }

  return {
    stock,
    arrange: (layout: readonly HillPlacement[]) => {
      clear()
      const byName = addHills(layout)
      for (const entry of layout) {
        if ('depth' in entry) continue
        if (!('on' in entry)) addCloud(entry)
        else {
          const hill = byName.get(entry.on)
          // a tree without its hill has nothing to stand on
          if (hill) addTree(entry, hill)
        }
      }
    },
    dispose: () => {
      clear()
      for (const made of [...hillsMade.values(), ...treesMade.values(), ...cloudsMade.values()]) {
        made.dispose()
      }
      leafShape.dispose()
      leafMaterial.dispose()
    },
  }
}

/** Where a cloud comes to lie at `x`: on one of the ridges that can be seen there. */
export function landingAt(hills: readonly Hill[], x: number, index: number) {
  const seen: { y: number; z: number }[] = []
  // from the front to the back: a ridge shows when it is higher than all before it
  for (let i = hills.length - 1; i >= 0; i--) {
    const { made, group, x: aside, y: up } = hills[i]
    const y = made.ridgeAt(x - aside) + up
    if (!seen.length || y > seen[seen.length - 1].y + 6) seen.push({ y, z: group.position.z })
  }
  if (!seen.length) return { y: -PICTURE.height / 2, z: CLOUD_DEPTH }
  // the front one is often at the lower edge, so it only counts when there is no other
  const free = seen.length > 1 ? seen.slice(1) : seen
  return free[free.length - 1 - (index % Math.min(2, free.length))]
}
