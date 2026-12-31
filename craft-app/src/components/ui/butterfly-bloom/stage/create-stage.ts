import * as THREE from 'three'
import { DisplayP3ColorSpace, DisplayP3ColorSpaceImpl } from 'three/addons/math/ColorSpaces.js'

import { BODY, flatPose, PARTS, PICTURE } from '../butterfly-bloom.rig'
import {
  DURATION,
  LOOP_HOLD,
  sample,
  sampleAll,
  SCENE_TRACKS,
} from '../butterfly-bloom.timeline'
import type { PartPose } from '../butterfly-bloom.types'
import { createBackdropMaterial } from './backdrop-material'
import { coverCamera, createPanel, placeCamera } from './panel'
import { createPartMaterial, setPartPose, toScene } from './part-material'

/** Field of view inside the picture: enough for a wing to come towards us. */
const DEPTH_VIEW = 34
const MAX_STEP = 1 / 20
/** Seconds of one breath. */
const BREATH = 5.2

type StageOptions = {
  host: HTMLElement
  src: string
  /** Off, the picture covers the canvas by itself. */
  hasRoom: boolean
  onFrame: (canvas: HTMLCanvasElement) => void
  onTime: (second: number) => void
  onPlaying: (playing: boolean) => void
}

export type BloomStage = Awaited<ReturnType<typeof createStage>>

/**
 * Two scenes: the butterfly is drawn into a texture, and the panel and the floor show that texture.
 * Every frame is worked out from one number, the second, so any moment can be drawn by itself.
 * Rejects without WebGL or when a part cannot be loaded.
 */
export async function createStage({
  host,
  src,
  hasRoom,
  onFrame,
  onTime,
  onPlaying,
}: StageOptions) {
  const loader = new THREE.TextureLoader()
  const load = (name: string) => loader.loadAsync(`${src}/${name}.webp`)
  const names = ['backdrop', 'veil', ...PARTS.map((part) => part.name)]

  const renderer = new THREE.WebGLRenderer({ antialias: true })
  const loaded = await Promise.allSettled(names.map(load))
  const textures = loaded.flatMap((one) => (one.status === 'fulfilled' ? [one.value] : []))
  if (textures.length < names.length) {
    for (const texture of textures) texture.dispose()
    renderer.dispose()
    throw new Error(`Butterfly Bloom: parts are missing in ${src}`)
  }

  // screens that show more than sRGB get the wider colours
  const isWide = window.matchMedia('(color-gamut: p3)').matches
  if (isWide) {
    THREE.ColorManagement.define({ [DisplayP3ColorSpace]: DisplayP3ColorSpaceImpl })
    renderer.outputColorSpace = DisplayP3ColorSpace
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.setClearColor('#000000', 1)
  renderer.domElement.className = 'absolute inset-0 size-full'

  const [ground, veil, ...cuts] = textures
  for (const texture of [ground, ...cuts]) {
    texture.colorSpace = THREE.SRGBColorSpace
    texture.anisotropy = 8
  }

  // --- the picture -------------------------------------------------------------------------------
  const picture = new THREE.WebGLRenderTarget(PICTURE.width, PICTURE.height, {
    type: THREE.HalfFloatType,
    samples: 4,
    generateMipmaps: true,
    minFilter: THREE.LinearMipmapLinearFilter,
  })
  picture.texture.anisotropy = 8
  const tall = PICTURE.height / 1000
  const inner = new THREE.PerspectiveCamera(DEPTH_VIEW, PICTURE.width / PICTURE.height, 0.1, 20)
  inner.position.z = tall / 2 / Math.tan(THREE.MathUtils.degToRad(DEPTH_VIEW / 2))

  const meadow = new THREE.Scene()
  const backdrop = new THREE.Mesh(
    new THREE.PlaneGeometry(PICTURE.width / 1000, tall),
    createBackdropMaterial(),
  )
  backdrop.material.uniforms.uMap.value = ground
  backdrop.material.uniforms.uVeil.value = veil
  backdrop.renderOrder = -1
  // it is drawn first and behind everything, whatever comes towards or goes away from us
  backdrop.material.depthTest = false
  const body = toScene(BODY)
  const butterfly = new THREE.Group()
  butterfly.rotation.order = 'ZXY'
  meadow.add(backdrop, butterfly)

  const parts = PARTS.map((part, index) => {
    const [left, top, width, height] = part.rect
    const middle = toScene([left + width / 2, top + height / 2])
    const geometry = new THREE.PlaneGeometry(
      width / 1000,
      height / 1000,
      Math.ceil(width / 9),
      Math.ceil(height / 9),
    ).translate(middle.x, middle.y, 0)
    const material = createPartMaterial(part, part.front ? 150 : index)
    material.uniforms.uMap.value = cuts[index]
    const mesh = new THREE.Mesh(geometry, material)
    mesh.position.set(-body.x, -body.y, 0)
    mesh.renderOrder = index
    // the shader moves it, so its box says nothing
    mesh.frustumCulled = false
    butterfly.add(mesh)
    return { part, mesh, pose: flatPose() }
  })

  // --- the room ----------------------------------------------------------------------------------
  const room = new THREE.Scene()
  const outer = new THREE.PerspectiveCamera(13, 1, 0.1, 60)
  const panel = createPanel(picture.texture, isWide ? 0.22 : 0)
  room.add(panel.object)

  // --- one moment --------------------------------------------------------------------------------
  let second = 0
  let resting = 0
  let speed = 1
  let breathe = true
  let loops = false
  let playing = false
  let visible = false
  let sized = false

  const draw = () => {
    if (!sized) return
    const scene = sampleAll(SCENE_TRACKS, second)
    butterfly.position.set(body.x + scene.shiftX, body.y + scene.shiftY, 0)
    butterfly.scale.setScalar(scene.size)
    butterfly.rotation.set(scene.pitch, 0, scene.roll)

    // the breath grows out of the last pose, so the end has no seam
    const depth = breathe ? 1 - Math.exp(-resting * 0.8) : 0
    for (const { part, mesh, pose } of parts) {
      for (const name in part.tracks) {
        const key = name as keyof PartPose
        const track = part.tracks[key]
        if (track) pose[key] = sample(track, second)
      }
      const [amount, delay] = part.breath
      const wave = 0.5 - 0.5 * Math.cos((Math.max(resting - delay, 0) / BREATH) * Math.PI * 2)
      const curl = pose.curl
      pose.curl += amount * wave * depth
      setPartPose(mesh.material, pose)
      pose.curl = curl
    }

    const { uniforms } = backdrop.material
    uniforms.uGlow.value = scene.glow
    uniforms.uGround.value = scene.ground
    uniforms.uField.value = scene.field
    uniforms.uWarm.value = scene.warm
    uniforms.uTime.value = second
    if (hasRoom) panel.set(scene.lid, scene.power, scene.rim)
    else panel.set(90, scene.power, 0)

    // shut, the panel hides the picture: nothing to draw yet
    if (scene.power > 0) {
      renderer.setRenderTarget(picture)
      renderer.render(meadow, inner)
      renderer.setRenderTarget(null)
    }
    renderer.render(room, outer)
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
      second = Math.min(second + delta, DURATION)
      onTime(second)
      if (second >= DURATION && !loops) finish()
      else if (second >= DURATION) {
        resting += delta
        if (resting > LOOP_HOLD) second = resting = 0
      }
    } else if (second >= DURATION) resting += delta
    draw()
    request()
  }
  /** Draws on only while something moves. */
  const request = () => {
    if (frame || !visible || !(playing || (breathe && second >= DURATION))) return
    frame = requestAnimationFrame(tick)
  }
  const wake = () => {
    if (!frame) last = performance.now()
    request()
  }

  const resize = new ResizeObserver(([{ contentRect }]) => {
    const { width, height } = contentRect
    if (!width || !height) return
    sized = true
    renderer.setSize(width, height, false)
    if (hasRoom) placeCamera(outer, width / height)
    else coverCamera(outer, width / height)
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
      if (second >= DURATION) second = resting = 0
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
    setBreathe: (next: boolean) => {
      breathe = next
      draw()
      wake()
    },
    dispose() {
      cancelAnimationFrame(frame)
      resize.disconnect()
      onScreen.disconnect()
      for (const { mesh } of parts) {
        mesh.geometry.dispose()
        mesh.material.dispose()
      }
      backdrop.geometry.dispose()
      backdrop.material.dispose()
      panel.dispose()
      picture.dispose()
      for (const texture of textures) texture.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    },
  }
}
