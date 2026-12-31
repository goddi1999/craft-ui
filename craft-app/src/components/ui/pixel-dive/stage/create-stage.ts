import * as THREE from 'three'
import { DisplayP3ColorSpace, DisplayP3ColorSpaceImpl } from 'three/addons/math/ColorSpaces.js'

import { CUTS, FOCUS } from '../pixel-dive.rig'
import { DURATION, GATHER, LIGHT, LOOP_HOLD, sample, zoomAt } from '../pixel-dive.timeline'
import type { DiveEase } from '../pixel-dive.types'
import { createBeads } from './beads'
import { createCutMaterial } from './cut-material'
import { coverScreen, createRoom } from './room'
import { createMoment, SIZE, toScene } from './shared'

/** Field of view inside the picture: enough for a turned object to have depth. */
const DEPTH_VIEW = 30
const MAX_STEP = 1 / 20
/** The floor only shows a soft mirror image, so a small copy of the picture will do. */
const MIRROR = { width: 512, height: 334 }

type StageOptions = {
  host: HTMLElement
  src: string
  /** Off, the picture covers the canvas by itself. */
  hasRoom: boolean
  onFrame: (canvas: HTMLCanvasElement) => void
  onProgress: (share: number) => void
  onTime: (second: number) => void
  onPlaying: (playing: boolean) => void
}

export type DiveStage = Awaited<ReturnType<typeof createStage>>

/**
 * The picture is drawn straight onto the part of the screen the panel covers, never through a
 * texture. So it has the full sharpness of the screen at every zoom. Every frame is worked out from
 * one number, the second. Rejects without WebGL or when an object cannot be loaded.
 */
export async function createStage({
  host,
  src,
  hasRoom,
  onFrame,
  onProgress,
  onTime,
  onPlaying,
}: StageOptions) {
  const renderer = new THREE.WebGLRenderer({ antialias: true })
  const manager = new THREE.LoadingManager()
  manager.onProgress = (_url, loaded, total) => onProgress(loaded / total)
  const loader = new THREE.TextureLoader(manager)
  const names = ['relief', 'base', ...CUTS.map((cut) => cut.name)]
  const loaded = await Promise.allSettled(names.map((name) => loader.loadAsync(`${src}/${name}.webp`)))
  const textures = loaded.flatMap((one) => (one.status === 'fulfilled' ? [one.value] : []))
  if (textures.length < names.length) {
    for (const texture of textures) texture.dispose()
    renderer.dispose()
    throw new Error(`Pixel Dive: objects are missing in ${src}`)
  }

  // screens that show more than sRGB get the wider colours
  const isWide = window.matchMedia('(color-gamut: p3)').matches
  if (isWide) {
    THREE.ColorManagement.define({ [DisplayP3ColorSpace]: DisplayP3ColorSpaceImpl })
    renderer.outputColorSpace = DisplayP3ColorSpace
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.setClearColor('#000000', 1)
  renderer.autoClear = false
  renderer.domElement.className = 'absolute inset-0 size-full'

  const [relief, ground, ...maps] = textures
  for (const texture of [ground, ...maps]) {
    texture.colorSpace = THREE.SRGBColorSpace
    texture.anisotropy = 8
  }

  // --- the picture -------------------------------------------------------------------------------
  const moment = createMoment(isWide ? 0.22 : 0)
  const inner = new THREE.PerspectiveCamera(DEPTH_VIEW, SIZE.width / SIZE.height, 0.1, 20)
  inner.position.z = SIZE.height / 2 / Math.tan(THREE.MathUtils.degToRad(DEPTH_VIEW / 2))
  const picture = new THREE.Scene()

  const backdrop = new THREE.Mesh(
    new THREE.PlaneGeometry(SIZE.width, SIZE.height),
    createCutMaterial(moment, relief),
  )
  backdrop.material.uniforms.uMap.value = ground
  backdrop.renderOrder = -1
  picture.add(backdrop)

  const objects = CUTS.map((cut, index) => {
    const [left, top, width, height] = cut.rect
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(
        width / 1000,
        height / 1000,
        Math.ceil(width / 14),
        Math.ceil(height / 14),
      ),
      createCutMaterial(moment, relief, cut),
    )
    mesh.material.uniforms.uMap.value = maps[index]
    mesh.renderOrder = index
    mesh.frustumCulled = false
    mesh.rotation.order = 'ZXY'
    picture.add(mesh)
    return { cut, mesh, home: toScene([left + width / 2, top + height / 2]), start: toScene(cut.start.at) }
  })

  const mirror = new THREE.WebGLRenderTarget(MIRROR.width, MIRROR.height, {
    type: THREE.HalfFloatType,
    generateMipmaps: true,
    minFilter: THREE.LinearMipmapLinearFilter,
  })
  const beads = createBeads(moment, mirror.texture)
  picture.add(beads)

  // --- the room ----------------------------------------------------------------------------------
  const room = createRoom(moment, mirror.texture)
  const below = new THREE.Scene().add(room.floor)
  const above = new THREE.Scene().add(room.frame)
  const focus = toScene(FOCUS)

  // --- one moment --------------------------------------------------------------------------------
  let second = 0
  let resting = 0
  let speed = 1
  let ease: DiveEase | undefined
  let loops = false
  let fades = true
  let again = false
  let playing = false
  let visible = false
  const size = { width: 0, height: 0 }

  const pose = (zoom: number) => {
    const clock = second + resting
    const dive = Math.log(zoom)
    moment.uTime.value = clock
    moment.uDive.value = dive
    moment.uGather.value = sample(GATHER, second)
    // after a loop it comes up out of the dark it ended in
    const rise = again && fades ? Math.min(second / 0.4, 1) ** 2 : 1
    moment.uLight.value = (fades ? sample(LIGHT, second) : 1) * rise

    for (const { cut, mesh, home, start } of objects) {
      const own = sample(GATHER, second - cut.delay * (1 - moment.uGather.value))
      const nearer = Math.exp(dive * cut.depth)
      const sway = Math.sin(clock * 0.8 + home.x * 5) * 0.12 * own
      mesh.position.set(
        focus.x + (THREE.MathUtils.lerp(home.x, start.x, own) - focus.x) * nearer,
        focus.y + (THREE.MathUtils.lerp(home.y, start.y, own) - focus.y) * nearer,
        0,
      )
      mesh.scale.setScalar(THREE.MathUtils.lerp(1, cut.start.scale, own) * nearer)
      mesh.rotation.set(cut.start.pitch * own, cut.start.yaw * own + sway, cut.start.roll * own)
      mesh.material.uniforms.uOwn.value = own
    }
  }

  const draw = () => {
    const { width, height } = size
    if (!width) return
    const zoom = zoomAt(second, ease)
    pose(zoom)
    const panel = hasRoom ? room.place(width, height, zoom) : coverScreen(width, height, zoom)

    // the beads look through this copy, so it may not hold them while they are drawn into it
    beads.visible = false
    inner.clearViewOffset()
    renderer.setRenderTarget(mirror)
    renderer.clear()
    renderer.render(picture, inner)
    renderer.setRenderTarget(null)
    beads.visible = true

    renderer.clear()
    if (hasRoom) renderer.render(below, room.camera)

    const [left, top] = [Math.max(panel.left, 0), Math.max(panel.top, 0)]
    const [right, bottom] = [
      Math.min(panel.left + panel.width, width),
      Math.min(panel.top + panel.height, height),
    ]
    inner.setViewOffset(panel.width, panel.height, -panel.left, -panel.top, width, height)
    renderer.setScissorTest(true)
    renderer.setScissor(left, height - bottom, Math.max(right - left, 0), Math.max(bottom - top, 0))
    renderer.render(picture, inner)
    renderer.setScissorTest(false)
    if (hasRoom) renderer.render(above, room.camera)
    onFrame(renderer.domElement)
  }

  let frame = 0
  let last = 0
  const finish = () => {
    playing = false
    onPlaying(false)
  }
  const tick = (time: number) => {
    frame = 0
    const delta = THREE.MathUtils.clamp((time - last) / 1000, 0, MAX_STEP) * speed
    last = time
    if (playing) {
      if (second >= DURATION) resting += delta
      second = Math.min(second + delta, DURATION)
      if (second >= DURATION && !loops) finish()
      else if (resting > (fades ? LOOP_HOLD.dark : LOOP_HOLD.lit)) {
        second = resting = 0
        again = true
      }
      onTime(second)
    } else if (second >= DURATION) resting += delta
    draw()
    request()
  }
  /** Draws on only while something moves. */
  const request = () => {
    if (frame || !visible || !(playing || (!fades && second >= DURATION))) return
    frame = requestAnimationFrame(tick)
  }
  const wake = () => {
    if (!frame) last = performance.now()
    request()
  }

  const resize = new ResizeObserver(([{ contentRect }]) => {
    const { width, height } = contentRect
    if (!width || !height) return
    Object.assign(size, { width, height })
    renderer.setSize(width, height, false)
    draw()
  })
  resize.observe(host)
  const onScreen = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    if (visible) wake()
    else {
      cancelAnimationFrame(frame)
      frame = 0
    }
  })
  onScreen.observe(host)
  host.append(renderer.domElement)

  return {
    play() {
      if (second >= DURATION) {
        second = resting = 0
        again = true
      }
      if (!playing) onPlaying(true)
      playing = true
      wake()
    },
    pause() {
      if (playing) finish()
    },
    seek(next: number) {
      if (playing) finish()
      second = THREE.MathUtils.clamp(next, 0, DURATION)
      resting = 0
      again = false
      onTime(second)
      draw()
      wake()
    },
    setSpeed: (next: number) => {
      speed = next
    },
    setLoop: (next: boolean) => {
      loops = next
    },
    setFade: (next: boolean) => {
      fades = next
      draw()
      wake()
    },
    setEase: (next: DiveEase | undefined) => {
      ease = next
      draw()
    },
    dispose() {
      cancelAnimationFrame(frame)
      resize.disconnect()
      onScreen.disconnect()
      for (const mesh of [backdrop, beads, ...objects.map((object) => object.mesh)]) {
        mesh.geometry.dispose()
        mesh.material.dispose()
      }
      room.dispose()
      mirror.dispose()
      for (const texture of textures) texture.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    },
  }
}
