import * as THREE from 'three'

import { createPaint, HILL_BUILDERS, PROP_BUILDERS } from '../assets'
import type { Foliage, HillAsset, TreeAsset } from '../assets'
import type { AssetView, HillAssetName, HillTheme } from '../hill-scene.types'
import { createRenderer } from './create-renderer'
import { createLighting } from './lighting'

/** Air around an asset, as a share of its size. */
const MARGIN = 1.3

/** How far an asset is tipped towards the viewer and turned round, in radians. */
const TURNS: Record<AssetView, readonly [tip: number, turn: number]> = {
  front: [0, 0],
  'three-quarter': [0.36, 0.5],
  side: [0, -Math.PI / 2],
  top: [Math.PI / 2, 0],
  base: [-1.25, -0.35],
}

export type HillAssetStage = {
  setView: (view: AssetView) => void
  setTheme: (theme: HillTheme, night: boolean, animated: boolean) => void
  /** 1 is in full leaf, 0 is bare. */
  setFoliage: (amount: number) => void
  dispose: () => void
}

type AssetStageOptions = {
  host: HTMLElement
  /** One box per asset, in the same order. Each asset is drawn where its box is. */
  cells: readonly HTMLElement[]
  assets: readonly HillAssetName[]
  theme: HillTheme
  night: boolean
  view: AssetView
}

const isHill = (name: HillAssetName): name is keyof typeof HILL_BUILDERS => name in HILL_BUILDERS
const build = (name: HillAssetName) =>
  isHill(name) ? HILL_BUILDERS[name] : PROP_BUILDERS[name as keyof typeof PROP_BUILDERS]

/** Every asset on its own, in one canvas: a page may only hold a few WebGL canvases. */
export function createAssetStage({
  host,
  cells,
  assets,
  theme,
  night,
  view,
}: AssetStageOptions): HillAssetStage {
  const { renderer, ...canvas } = createRenderer(host)
  const scene = new THREE.Scene()
  const paint = createPaint(theme, night)
  const lighting = createLighting(scene, paint)
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 6000)
  camera.position.z = 3000
  const foliage: Foliage[] = []
  const made: (HillAsset & { stand: THREE.Group })[] = assets.map((name) => {
    const asset = build(name)(paint)
    if ('dress' in asset) foliage.push((asset as TreeAsset).dress(asset.object))
    // it turns about the middle of what is shown of it
    const stand = new THREE.Group()
    const { left, right, top, bottom } = asset.frame
    stand.position.set((left + right) / 2, (top + bottom) / 2, 0)
    asset.object.position.sub(stand.position)
    stand.add(asset.object)
    scene.add(stand)
    return { ...asset, stand }
  })
  const turn = (next: AssetView) => {
    made.forEach(({ stand }, index) => {
      if (!isHill(assets[index])) stand.rotation.set(...TURNS[next], 0)
    })
  }
  turn(view)

  const draw = () => {
    const whole = host.getBoundingClientRect()
    if (!whole.width || !whole.height) return
    lighting.update()
    renderer.setScissorTest(true)
    made.forEach(({ frame }, index) => {
      for (const [other, { stand }] of made.entries()) stand.visible = other === index
      const cell = cells[index].getBoundingClientRect()
      const x = cell.left - whole.left
      // the canvas counts from the bottom
      const y = whole.bottom - cell.bottom
      renderer.setViewport(x, y, cell.width, cell.height)
      renderer.setScissor(x, y, cell.width, cell.height)

      const aspect = cell.width / cell.height
      const wide = frame.right - frame.left
      const tall = frame.top - frame.bottom
      const height = Math.max(tall, wide / aspect) * MARGIN
      const middle = { x: (frame.left + frame.right) / 2, y: (frame.top + frame.bottom) / 2 }
      Object.assign(camera, {
        left: middle.x - (height * aspect) / 2,
        right: middle.x + (height * aspect) / 2,
        top: middle.y + height / 2,
        bottom: middle.y - height / 2,
      })
      camera.updateProjectionMatrix()
      renderer.shadowMap.needsUpdate = true
      renderer.render(scene, camera)
    })
  }

  let frame = 0
  let last = 0
  const loop = (now: number) => {
    const blending = paint.step(Math.min(1 / 30, Math.max(0, (now - last) / 1000)))
    last = now
    draw()
    frame = blending ? requestAnimationFrame(loop) : 0
  }
  const resize = new ResizeObserver(([{ contentRect }]) => {
    if (!contentRect.width || !contentRect.height) return
    canvas.resize(contentRect.width, contentRect.height)
    draw()
  })
  resize.observe(host)

  const wake = () => {
    if (frame) return
    last = performance.now()
    frame = requestAnimationFrame(loop)
  }

  return {
    setTheme: (next, dark, animated) => {
      paint.setTheme(next, dark, animated)
      wake()
    },
    setFoliage: (amount) => {
      for (const leaves of foliage) leaves.amount.value = amount
      wake()
    },
    setView: (next) => {
      turn(next)
      wake()
    },
    dispose: () => {
      cancelAnimationFrame(frame)
      resize.disconnect()
      for (const leaves of foliage) leaves.dispose()
      for (const asset of made) asset.dispose()
      lighting.dispose()
      paint.dispose()
      canvas.dispose()
    },
  }
}
