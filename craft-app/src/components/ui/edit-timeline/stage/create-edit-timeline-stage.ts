import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'

import {
  CLIP_HEIGHT,
  EDIT_PALETTES,
  ENDING_TIME,
  FLIGHT_START,
  HEADER_WIDTH,
  MONITOR_SHARE,
  PER_SECOND,
  PICTURE_WIDTH,
  RULER_HEIGHT,
  SHUTTER,
  VIEW_WIDTH,
} from '../edit-timeline.constants'
import type { EditClip, EditPalette, EditSound, EditStageHandle } from '../edit-timeline.types'
import { boardMoment, clamp01, climbed, clipMoment, mix, noise } from '../edit-timeline.utils'
import { planFlight, SPACE_SCALE } from './flight'
import { createPicture } from './picture'
import { createShutter } from './shutter'
import { createSlab, SLAB_FRONT } from './slab'
import { paintHeaders, paintRuler, paintText, paintWave, type Track } from './textures'

const ROOM = new THREE.Color('#161618')
const SPACE = new THREE.Color('#08080a')
const TRACK = '#131316'
const EMPTY = new THREE.Color('#2c2c31')
const WHITE = new THREE.Color('#ffffff')
const INK = '#14141a'

const BOARD_END = 26
/** The lens gets wider while the board leans back: near clips grow, far ones shrink. */
const LENS = { flat: 24, open: 47 }
/** How far the camera swings while the board leans back, in radians. */
const LEAN = { pitch: 0.92, yaw: 0.3, roll: -0.13 }
/** How far a clip lifts off its track while the board leans back. */
const LIFT = 0.34
/** Opening of the lens: how soft things get that are nearer or farther than the focus. */
const SOFT = { near: 0.42, far: 0.085 }
/** The focus runs this far ahead of the camera. */
const FOCUS = 7.5
/** Tracks per second that the camera keeps moving after the flight, so that the end never freezes. */
const CREEP = 0.06

type StageOptions = {
  host: HTMLElement
  clips: readonly EditClip[]
  sounds: readonly EditSound[]
  palette: EditPalette
}

export function createEditTimelineStage({
  host,
  clips,
  sounds,
  palette,
}: StageOptions): EditStageHandle {
  // the shutter smooths the edges, so the canvas itself needs no antialiasing
  const renderer = new THREE.WebGLRenderer({ antialias: false })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.autoUpdate = false
  renderer.domElement.style.cssText = 'display:block;width:100%;height:100%'
  host.append(renderer.domElement)
  const shutter = createShutter(renderer)

  const scene = new THREE.Scene()
  const background = ROOM.clone()
  scene.background = background
  const camera = new THREE.PerspectiveCamera(LENS.flat, 1, 0.1, 120)

  const disposables: { dispose: () => void }[] = [shutter]
  const keep = <T extends { dispose: () => void }>(item: T) => {
    disposables.push(item)
    return item
  }

  // ── light ────────────────────────────────────────────────────────────────
  // a studio around the board: the bevels need something to mirror
  const pmrem = new THREE.PMREMGenerator(renderer)
  const studio = new RoomEnvironment()
  scene.environment = keep(pmrem.fromScene(studio, 0.04)).texture
  scene.environmentIntensity = 0.36
  studio.dispose()
  pmrem.dispose()

  const middleRow = clips.length / 2
  const lastStart = Math.max(0, ...clips.map((clip) => clip.start))
  const center = new THREE.Vector3((lastStart * PER_SECOND) / 2, middleRow, 0)

  const key = new THREE.DirectionalLight('#fff4e6', 2.1)
  key.castShadow = true
  key.shadow.mapSize.set(2048, 2048)
  key.shadow.radius = 5
  key.shadow.normalBias = 0.02
  key.shadow.bias = -0.0004
  key.shadow.intensity = 0.8
  const reach = Math.max(clips.length, 12) * 0.62 + 3
  Object.assign(key.shadow.camera, {
    left: -reach,
    right: reach * 1.3,
    top: reach,
    bottom: -reach,
    near: 1,
    far: 70,
  })
  key.target.position.copy(center)
  // from behind the board: only seen on the edges of the clips once it leans back
  const rim = new THREE.DirectionalLight('#8fb8ff', 0)
  rim.position.set(center.x - 6, center.y + 26, 7)
  rim.target.position.copy(center)
  scene.add(key, key.target, rim, rim.target)

  // ── the board: tracks, names, sound ──────────────────────────────────────
  const plane = keep(new THREE.PlaneGeometry(1, 1).translate(0.5, 0.5, 0))
  const boardMaterials: THREE.Material[] = []
  const ofBoard = <T extends THREE.Material>(material: T) => {
    material.transparent = true
    boardMaterials.push(material)
    return keep(material)
  }
  const add = (
    parent: THREE.Object3D,
    material: THREE.Material,
    [x, y, z]: readonly [number, number, number],
    [width, height]: readonly [number, number],
    order: number,
  ) => {
    const mesh = new THREE.Mesh(plane, material)
    mesh.position.set(x, y, z)
    mesh.scale.set(width, height, 1)
    mesh.renderOrder = order
    parent.add(mesh)
    return mesh
  }
  const print = (map: THREE.Texture) =>
    new THREE.MeshBasicMaterial({ map: keep(map), transparent: true, depthWrite: false })

  const rows = clips.length + 3
  const soundRow = (index: number) => -1.2 - index
  const boardHeight = rows + sounds.length + 0.2
  const tracks = new THREE.InstancedMesh(
    plane,
    ofBoard(new THREE.MeshLambertMaterial({ color: TRACK })),
    rows + sounds.length,
  )
  tracks.receiveShadow = true
  tracks.frustumCulled = false
  const spot = new THREE.Matrix4()
  const setTrack = (index: number, y: number) =>
    tracks.setMatrixAt(
      index,
      spot.makeScale(BOARD_END + HEADER_WIDTH, 0.965, 1).setPosition(-HEADER_WIDTH, y, 0),
    )
  for (let index = 0; index < rows; index += 1) setTrack(index, index)
  sounds.forEach((_, index) => setTrack(rows + index, soundRow(index)))
  scene.add(tracks)
  keep(tracks)

  const headers = new THREE.Group()
  scene.add(headers)
  const videoTracks = Array.from({ length: rows }, (_, index): Track => ({
    name: `V${rows - index}`,
    active: rows - index <= 2,
  }))
  add(
    headers,
    ofBoard(print(paintHeaders(videoTracks, HEADER_WIDTH))),
    [0, 0, 0.16],
    [HEADER_WIDTH, rows],
    2,
  )
  if (sounds.length > 0) {
    const names = sounds.map((_, index): Track => ({ name: `A${index + 1}`, active: index < 2 }))
    add(
      headers,
      ofBoard(print(paintHeaders(names, HEADER_WIDTH))),
      [0, soundRow(sounds.length - 1), 0.16],
      [HEADER_WIDTH, sounds.length],
      2,
    )
  }

  const slabMaterial = () =>
    keep(new THREE.MeshStandardMaterial({ roughness: 0.38, metalness: 0, envMapIntensity: 1 }))

  const soundMaterials = sounds.map((sound, index) => {
    const y = soundRow(index) + 0.03
    const width = BOARD_END - 1.5
    const material = slabMaterial()
    material.transparent = true
    boardMaterials.push(material)
    const slab = keep(createSlab(CLIP_HEIGHT, material))
    slab.setLength(width)
    slab.mesh.position.set(0, y, 0.01)
    scene.add(slab.mesh)
    const z = SLAB_FRONT + 0.03
    const wave = ofBoard(print(paintWave(index + 3, width, CLIP_HEIGHT)))
    add(scene, wave, [0, y, z], [width, CLIP_HEIGHT], 2)
    const name = paintText(sound.label, { width: 5, height: 0.4, size: 0.25, color: INK })
    add(scene, ofBoard(print(name)), [0, y + 0.5, z + 0.01], [5, 0.4], 3)
    return material
  })

  // ── the clips ────────────────────────────────────────────────────────────
  const parts = clips.map((clip, index) => {
    const group = new THREE.Group()
    const home = new THREE.Vector3(clip.start * PER_SECOND, index + 0.03, 0.01)
    scene.add(group)
    const length = Math.max(6, 15.5 + noise(index + 1) * 3 - index * 0.12)
    const material = slabMaterial()
    const slab = keep(createSlab(CLIP_HEIGHT, material))
    group.add(slab.mesh)

    const picture = keep(createPicture(PICTURE_WIDTH - 0.05, CLIP_HEIGHT - 0.05))
    picture.mesh.position.set(PICTURE_WIDTH / 2, CLIP_HEIGHT / 2, SLAB_FRONT + 0.012)
    picture.mesh.renderOrder = 5
    group.add(picture.mesh)

    const nameMaterial = keep(
      print(paintText(clip.label, { width: 6, height: 0.5, size: 0.3, color: INK })),
    )
    add(group, nameMaterial, [PICTURE_WIDTH + 0.05, 0.38, SLAB_FRONT + 0.012], [6, 0.5], 4)
    return { clip, group, home, length, material, slab, picture, nameMaterial }
  })
  /** The clips in the order the playhead reaches them, for the monitor. */
  const order = [...parts].sort((a, b) => a.clip.start - b.clip.start)

  // ── the monitor, the ruler and the playhead ──────────────────────────────
  const desk = new THREE.Group()
  scene.add(desk)
  const deskMaterial = ofBoard(new THREE.MeshLambertMaterial({ color: '#0e0e11' }))
  const deskBack = add(desk, deskMaterial, [0, RULER_HEIGHT, 0.3], [1, 1], 5)
  const frameMaterial = ofBoard(slabMaterial())
  frameMaterial.color.set('#1f1f24')
  const frame = keep(createSlab(1, frameMaterial))
  desk.add(frame.mesh)
  const screen = keep(createPicture(1, 1))
  screen.mesh.renderOrder = 7
  screen.uniforms.radius.value = 0.06
  desk.add(screen.mesh)

  const ruler = new THREE.Group()
  scene.add(ruler)
  add(
    ruler,
    ofBoard(print(paintRuler(BOARD_END, PER_SECOND))),
    [0, 0, 0.32],
    [BOARD_END, RULER_HEIGHT],
    6,
  )
  const head = new THREE.Group()
  ruler.add(head)
  const headMaterial = ofBoard(new THREE.MeshBasicMaterial({ color: '#43a5f5' }))
  const marker = new THREE.Shape()
    .moveTo(-0.17, 0.5)
    .lineTo(0.17, 0.5)
    .lineTo(0.17, 0.26)
    .lineTo(0, 0.08)
    .lineTo(-0.17, 0.26)
    .closePath() as THREE.Shape
  const markerMesh = new THREE.Mesh(keep(new THREE.ShapeGeometry(marker)), headMaterial)
  markerMesh.position.z = 0.6
  markerMesh.renderOrder = 8
  head.add(markerMesh)
  const line = add(head, headMaterial, [-0.02, 0, 0.6], [0.04, 1], 8)

  // ── colours ──────────────────────────────────────────────────────────────
  const colorsOf = (name: EditPalette, items: readonly { color?: string }[], offset = 0) =>
    items.map(({ color }, index) => {
      const run = EDIT_PALETTES[name]
      return new THREE.Color(color ?? run[(index + offset) % run.length])
    })
  // the sounds start at another colour, so that the first sound differs from the first clip
  const pick = (name: EditPalette) => [...colorsOf(name, clips), ...colorsOf(name, sounds, 1)]
  const colors = pick(palette)
  let blend = 0

  // ── one moment ───────────────────────────────────────────────────────────
  let now = 0
  let width = VIEW_WIDTH
  let height = 9
  let flight = planFlight(clips.length, 1.5, 3)
  const starts = clips.map((clip) => clip.start)
  const target = new THREE.Vector3()
  const place = new THREE.Vector3()
  const middle = new THREE.Vector3()
  const ahead = new THREE.Vector3()
  /** Where the flight starts: the camera when the board has leaned back. */
  const gateTurn = new THREE.Quaternion()
  const gate = new THREE.Vector3()
  const turn = new THREE.Euler()
  const tip = new THREE.Quaternion()
  const flat = new THREE.Quaternion()
  const seen = new THREE.Vector3()

  const lens = (tilt: number) => mix(LENS.flat, LENS.open, tilt)
  /** How far away the board has to be to fill the view with `size` tracks from top to bottom. */
  const distanceFor = (size: number, fov: number) =>
    size / 2 / Math.tan(THREE.MathUtils.degToRad(fov / 2))
  /** Tall enough for the staircase, wide enough on a phone. */
  const openSize = () =>
    Math.max(clips.length * 0.62, (lastStart * PER_SECOND + 7) / (width / height)) * 1.06

  /** Puts the camera where it is on the board, before any flight, for a `tilt` from 0 to 1. */
  const aim = (tilt: number, flatX: number, flatY: number) => {
    turn.set(LEAN.pitch * tilt, LEAN.yaw * tilt, LEAN.roll * tilt, 'YXZ')
    camera.quaternion.setFromEuler(turn)
    target.set(mix(flatX, center.x + 2.2, tilt), mix(flatY, center.y + 0.6, tilt), 0)
    const size = mix(height, openSize(), tilt)
    camera.position
      .set(0, 0, distanceFor(size, lens(tilt)))
      .applyQuaternion(camera.quaternion)
      .add(target)
  }

  function pose(time: number) {
    const board = boardMoment(time)
    const { tilt, gone } = board
    const monitor = height * MONITOR_SHARE
    const room = height - monitor - RULER_HEIGHT
    const base = room - Math.min(1.3, sounds.length * 1.3)
    const top = base + climbed(time, starts, Math.ceil(base - 1.4))
    const playhead = Math.max(0, time) * PER_SECOND
    const scroll = Math.max(0, playhead - (width - HEADER_WIDTH) * 0.46)

    // ── camera
    aim(tilt, scroll - HEADER_WIDTH + width / 2, top + RULER_HEIGHT + monitor - height / 2)
    camera.fov = lens(tilt)
    const travel = board.flight * flight.length + board.creep * CREEP
    if (board.flight > 0) {
      gate.copy(camera.position)
      gateTurn.copy(camera.quaternion)
      const calm = 1 - board.flight
      // a hand on the camera: it leans into the turns and comes to rest at the end
      turn.set(
        Math.sin(board.creep * 1.9) * 0.05 * calm,
        Math.sin(board.creep * 1.45) * 0.085 * calm,
        -Math.sin(board.creep * 1.45) * 0.1 * calm,
        'YXZ',
      )
      camera.quaternion.multiply(tip.setFromEuler(turn))
      ahead.set(0, 0, -travel).applyQuaternion(gateTurn)
      camera.position.add(ahead)
    } else {
      gate.copy(camera.position)
      gateTurn.copy(camera.quaternion)
    }
    camera.updateMatrixWorld()

    // ── light: the key light moves with the lean, so a gleam runs over the clips
    key.position.set(center.x + mix(-5, 13, tilt), center.y + mix(9, 13, tilt), mix(22, 15, tilt))
    key.intensity = mix(1.95, 2.4, tilt)
    rim.intensity = tilt * 2.6
    background.lerpColors(ROOM, SPACE, clamp01(tilt * 0.6 + gone * 0.4))

    // ── board
    headers.position.x = mix(scroll, 0, clamp01(tilt * 2.5)) - HEADER_WIDTH
    // leaning back, monitor and ruler ride up behind the last clip and free the staircase
    const deskY = mix(top, rows + 0.4, tilt)
    ruler.position.set(0, deskY, tilt * 0.3)
    head.position.x = playhead
    line.position.y = -(mix(height, boardHeight, tilt) + 2)
    line.scale.y = -line.position.y + 0.1
    desk.position.set(mix(scroll, 0, tilt) - HEADER_WIDTH, deskY, tilt * 0.9)
    boardMaterials.forEach((material) => {
      material.opacity = 1 - gone
      material.visible = gone < 1
    })
    screen.uniforms.opacity.value = 1 - gone
    screen.mesh.visible = gone < 1
    // the frame would shine through the fading picture
    frame.mesh.visible = gone === 0
    const live = order.findLast((part) => time >= part.clip.start)
    if (live) {
      const { map, crop } = live.picture.uniforms
      screen.show(map.value, crop.value)
      // each cut comes in a little too big and settles
      const settle = 1 - clamp01((time - live.clip.start) / 0.3)
      const zoom = 1 - settle ** 3 * 0.09
      const { x, y, z, w } = crop.value
      screen.uniforms.crop.value.set(
        x * zoom,
        y * zoom,
        z + (x * (1 - zoom)) / 2,
        w + (y * (1 - zoom)) / 2,
      )
    }

    // ── clips
    const focus = Math.min(FOCUS, flight.last - travel)
    parts.forEach((part, index) => {
      const moment = clipMoment(time, part.clip.start, index)
      const { group, slab, material, picture, home, nameMaterial } = part
      group.visible = moment.ghost > 0
      if (!group.visible) return

      // the empty clip rises out of its track, the lit one flashes and takes its colour
      if (moment.lit) material.color.copy(colors[index]).lerp(WHITE, moment.flash * 0.6)
      else material.color.copy(EMPTY).lerp(colors[index], 0.16)
      material.emissive.copy(colors[index]).lerp(WHITE, 0.6)
      material.emissiveIntensity = moment.flash * 0.22
      nameMaterial.opacity =
        (moment.lit ? 1 : 0.3) * moment.ghost * clamp01(1 - moment.shrink * 1.6)
      slab.setLength(mix(part.length, PICTURE_WIDTH, moment.shrink))
      // in space only the picture is left; its slab hides behind it and goes
      slab.mesh.visible = moment.fly < 0.35

      const { uniforms } = picture
      uniforms.opacity.value = moment.picture
      uniforms.flash.value = moment.flash * 0.45
      uniforms.gloss.value = mix(0.25, 1, moment.fly)

      const spotInSpace = flight.places[index]
      // all pictures float a little, only the last one waits exactly in the middle
      const sway = index === parts.length - 1 ? 0 : 0.06
      const { fly } = moment
      const scale = mix(1, SPACE_SCALE, fly)
      place
        .set(
          spotInSpace.x + Math.sin(time * 0.7 + index) * sway,
          spotInSpace.y + Math.cos(time * 0.6 + index * 2) * sway,
          -spotInSpace.depth,
        )
        .applyQuaternion(gateTurn)
        .add(gate)
      turn.set(spotInSpace.pitch, spotInSpace.yaw, spotInSpace.roll)
      tip.setFromEuler(turn).premultiply(gateTurn)
      group.quaternion.copy(flat).slerp(tip, fly)
      // a clip turns around its lower left corner; its place is meant for its middle
      middle.set((PICTURE_WIDTH * scale) / 2, (CLIP_HEIGHT * scale) / 2, 0)
      place.sub(middle.applyQuaternion(group.quaternion))
      group.position.copy(home)
      group.position.z += tilt * (LIFT + noise(index + 6) * 0.3) - (1 - moment.ghost) * SLAB_FRONT
      group.position.lerp(place, fly)
      group.scale.setScalar(scale)

      // ── focus and haze, from the distance to the lens
      seen.set(PICTURE_WIDTH / 2, CLIP_HEIGHT / 2, 0).multiplyScalar(scale)
      seen.applyQuaternion(group.quaternion).add(group.position)
      const away = -seen.applyMatrix4(camera.matrixWorldInverse).z
      picture.mesh.visible = away > 0.15 && moment.lit
      const off = (away - focus) / focus
      uniforms.blur.value = (fly * (off < 0 ? -off * SOFT.near : off * SOFT.far)) / scale
      uniforms.haze.value = fly * clamp01((away - 10) / 34) * 0.75
      uniforms.hazeColor.value.copy(background)
      // right at the lens it dissolves, so that nothing pops out of the picture
      uniforms.opacity.value *= mix(1, clamp01((away - 0.25) / 1.3), fly)
    })
    soundMaterials.forEach((material, index) => material.color.copy(colors[clips.length + index]))
  }

  /** How far from the last picture the flight ends, so that it nearly fills the view. */
  const landing = () => {
    const tan = Math.tan(THREE.MathUtils.degToRad(LENS.open / 2))
    const tall = (CLIP_HEIGHT * SPACE_SCALE) / 0.86
    const broad = (PICTURE_WIDTH * SPACE_SCALE) / 0.9 / (width / height)
    return Math.max(tall, broad) / 2 / tan + CREEP * (ENDING_TIME.space - FLIGHT_START)
  }

  function draw(time: number) {
    now = time
    const { tilt } = boardMoment(time)
    // on the flat board the names have to stay readable: a shorter exposure
    shutter.expose(time, SHUTTER * mix(0.3, 1, tilt), tilt * 0.55, scene, camera, pose)
  }

  // ── pictures ─────────────────────────────────────────────────────────────
  let disposed = false
  const loader = new THREE.TextureLoader()
  parts.forEach(({ clip, picture }) => {
    if (!clip.src) return
    loader
      .loadAsync(clip.src)
      .then((map) => {
        if (disposed) return map.dispose()
        map.colorSpace = THREE.SRGBColorSpace
        keep(map)
        // cover: cut the picture to 16:9 around its middle
        const image = map.image as { width: number; height: number }
        const fit = image.width / image.height / (16 / 9)
        const x = Math.min(1, 1 / fit)
        const y = Math.min(1, fit)
        picture.show(map, new THREE.Vector4(x, y, (1 - x) / 2, (1 - y) / 2))
        draw(now)
      })
      // a missing picture leaves its clip with a plain dark head
      .catch(() => undefined)
  })

  const resize = () => {
    const { clientWidth, clientHeight } = host
    if (!clientWidth || !clientHeight) return
    // a narrow screen shows less of the timeline instead of a tiny one
    width = THREE.MathUtils.clamp(VIEW_WIDTH * (clientWidth / 620), 8.5, VIEW_WIDTH)
    height = (width * clientHeight) / clientWidth
    flight = planFlight(clips.length, width / height, landing())

    const monitor = height * MONITOR_SHARE
    deskBack.scale.set(BOARD_END + HEADER_WIDTH, monitor, 1)
    const tall = Math.min(monitor - 0.6, (width - 0.8) * (9 / 16))
    const wide = (tall * 16) / 9
    const left = (width - wide) / 2
    const bottom = RULER_HEIGHT + (monitor - tall) / 2
    frame.mesh.scale.y = tall + 0.16
    frame.setLength(wide + 0.16)
    frame.mesh.position.set(left - 0.08, bottom - 0.08, 0.32)
    screen.uniforms.size.value.set(wide, tall)
    screen.mesh.position.set(left + wide / 2, bottom + tall / 2, 0.32 + SLAB_FRONT + 0.015)

    renderer.setSize(clientWidth, clientHeight, false)
    shutter.resize()
    camera.aspect = clientWidth / clientHeight
    draw(now)
  }
  const observer = new ResizeObserver(resize)
  observer.observe(host)
  resize()

  return {
    draw,
    setPalette(next) {
      cancelAnimationFrame(blend)
      const from = colors.map((color) => color.clone())
      const to = pick(next)
      const began = performance.now()
      const step = (at: number) => {
        const amount = clamp01((at - began) / 220)
        colors.forEach((color, index) => color.lerpColors(from[index], to[index], amount))
        draw(now)
        if (amount < 1) blend = requestAnimationFrame(step)
      }
      blend = requestAnimationFrame(step)
    },
    dispose() {
      disposed = true
      cancelAnimationFrame(blend)
      observer.disconnect()
      disposables.forEach((item) => item.dispose())
      renderer.dispose()
      renderer.domElement.remove()
    },
  }
}
