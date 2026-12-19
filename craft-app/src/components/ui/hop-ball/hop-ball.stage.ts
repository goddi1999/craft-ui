import {
  BoxGeometry,
  CanvasTexture,
  CircleGeometry,
  Color,
  CylinderGeometry,
  DirectionalLight,
  Fog,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  OrthographicCamera,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  SphereGeometry,
  SRGBColorSpace,
  VSMShadowMap,
  WebGLRenderer,
} from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'

import type { FilmStage } from '@/hooks/use-film'
import { FILM_FONT, paint } from '@/lib/film'
import { glyphGeometry } from '@/lib/glyph-geometry'

import { CUTS, dotAt, hop, HOPS, pulseAt, wordAt } from './hop-ball.motion'
import type { HopBallContent } from './hop-ball.types'

const WIDTH = 1920
const HEIGHT = 1080

export const DEFAULT_CONTENT: HopBallContent = {
  words: ['Find me', 'on phone'],
  sentence: ['Find me on phone lets you', 'see where your kid is if', 'you need to.'],
  tagline: 'There’s more to craft',
}

// Seen from above at equal angles to all three axes, so nothing gets smaller with distance.
const ACROSS = Math.SQRT1_2
const DOWN = 1 / Math.sqrt(6)
const UP = Math.sqrt(2 / 3)
/** The point on the floor that lies under a px of the picture. */
function floorAt(x: number, y: number): [number, number] {
  const [a, b] = [(x - WIDTH / 2) / ACROSS, (y - HEIGHT / 2) / DOWN]
  return [(a + b) / 2, (b - a) / 2]
}

const BALL = 16
const LETTER = { size: 505, depth: 130 }
/** Where each word begins on the floor, in px of the picture, and how long it may get. */
const WORDS = [
  { at: [488, 979], length: 1600 },
  { at: [322, 1072], length: 1830 },
] as const

const matte = (colour: string) => new MeshStandardMaterial({ color: colour, roughness: 0.85 })
const shade = <Body extends Mesh>(mesh: Body) => {
  mesh.castShadow = true
  mesh.receiveShadow = true
  return mesh
}

function sun(from: readonly [number, number, number], reach: number, power: number, blur: number) {
  const light = new DirectionalLight('#ffffff', power)
  light.position.set(from[0], from[1], from[2])
  light.castShadow = true
  light.shadow.mapSize.set(2048, 2048)
  light.shadow.radius = blur
  light.shadow.blurSamples = 20
  light.shadow.bias = -0.0004
  Object.assign(light.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: 1, far: reach * 6 })
  return light
}

function ballAndMarks(radius: number) {
  const ball = shade(
    new Mesh(new SphereGeometry(radius, 64, 48), new MeshStandardMaterial({ color: '#12161d', roughness: 0.38, metalness: 0.5 })),
  )
  const marks = [0, 1].map(() => {
    const mark = new Mesh(new CircleGeometry(radius, 48), new MeshBasicMaterial({ color: '#4a525c', transparent: true, depthWrite: false }))
    mark.rotation.x = -Math.PI / 2
    return mark
  })
  return { ball, marks }
}

/** A word lying on the floor, seen from above. */
function wordScene(word: string, { at, length }: (typeof WORDS)[number], path: (typeof HOPS)['first' | 'second']) {
  const scene = new Scene()
  scene.background = new Color('#dfe1e6')
  const floor = new Mesh(new PlaneGeometry(6000, 6000), matte('#dcdee4'))
  floor.rotation.x = -Math.PI / 2
  floor.receiveShadow = true

  const { geometry, width } = glyphGeometry(word, { depth: LETTER.depth / LETTER.size, spacing: -0.045, bevel: 0.006 })
  const letters = shade(new Mesh(geometry, matte('#f4f5f8')))
  // reading runs away to the right, the tops of the letters away to the left
  letters.rotation.set(-Math.PI / 2, 0, Math.PI / 2)
  const fit = Math.min(1.12, length / (width * LETTER.size))
  letters.scale.set(LETTER.size * fit, LETTER.size * Math.max(fit, 0.85), LETTER.size)
  const [x, z] = floorAt(at[0], at[1])
  letters.position.set(x, 0, z)

  const light = sun([-900, 1500, 780], 1500, 1.75, 9)
  // a second light without shadows, so the sides in front do not go grey
  const fill = new DirectionalLight('#ffffff', 2.1)
  fill.position.set(1000, 600, 600)
  const { ball, marks } = ballAndMarks(BALL)
  scene.add(floor, letters, light, light.target, fill, new HemisphereLight('#ffffff', '#b9bfcc', 1.02), ball, ...marks)

  const camera = new OrthographicCamera(-WIDTH / 2, WIDTH / 2, HEIGHT / 2, -HEIGHT / 2, 1, 9000)
  camera.position.set(2600, 2600, 2600)
  camera.lookAt(0, 0, 0)
  return {
    scene,
    camera,
    ball,
    pose(time: number) {
      const now = hop(path, time)
      const onFloor = ([px, py]: readonly [number, number]) => floorAt(px, py + BALL * UP)
      const [bx, bz] = onFloor(now.at)
      ball.position.set(bx, now.up + BALL, bz)
      for (const [i, { at: landed, size, alpha }] of now.marks.entries()) {
        const [mx, mz] = onFloor(landed)
        marks[i].position.set(mx, 1 + i * 0.2, mz)
        marks[i].scale.setScalar(size)
        marks[i].material.opacity = alpha
      }
    },
  }
}

/** Down between the letters: the ball is now 1 high from its middle, and everything is measured in that. */
function streetScene() {
  const scene = new Scene()
  scene.background = new Color('#dfe4e3')
  scene.fog = new Fog('#e4e8e8', 22, 70)
  const floor = new Mesh(new PlaneGeometry(400, 400), matte('#eceff1'))
  floor.rotation.x = -Math.PI / 2
  floor.receiveShadow = true
  const white = matte('#fafbfc')
  const block = (corner: readonly [number, number], along: readonly [number, number], deep: number) => {
    // a wall from one corner along a direction, `deep` thick to its right
    const length = Math.hypot(...along)
    const wall = shade(new Mesh(new BoxGeometry(deep, 5.46, length), white))
    const turn = Math.atan2(along[0], along[1])
    const [cx, cz] = [corner[0] + along[0] / 2, corner[1] + along[1] / 2]
    wall.position.set(cx + (Math.cos(turn) * -deep) / 2, 2.73, cz + (Math.sin(turn) * deep) / 2)
    wall.rotation.y = turn
    return wall
  }
  const column = shade(new Mesh(new CylinderGeometry(0.68, 0.68, 5.3, 48), white))
  column.position.set(-5.1, 2.65, -26.6)
  const light = sun([-20, 26, 6], 26, 1.6, 18)
  const fill = new DirectionalLight('#ffffff', 1.5)
  fill.position.set(4, 3, 10)
  light.target.position.set(0, 0, -18)
  light.position.add(light.target.position)
  const { ball, marks } = ballAndMarks(1)
  scene.add(
    floor, column, light, light.target, fill, new HemisphereLight('#ffffff', '#dfe4ea', 1.75), ball, ...marks,
    block([1.99, -14.35], [-6.04, -9.85], 2.5),
    block([6.1, -16.9], [-3.4, -5.6], 2.8),
    block([12.2, -20], [-3.4, -5.6], 2.8),
    block([-4.16, -10.4], [0, 8], 4),
  )
  const camera = new PerspectiveCamera(30.5, WIDTH / HEIGHT, 0.1, 200)
  camera.position.set(0, 2.64, 0)
  return {
    scene,
    camera,
    ball,
    pose(time: number) {
      const now = hop(HOPS.street, time)
      ball.position.set(now.at[0], now.up + 1, now.at[1])
      for (const [i, { at, size, alpha }] of now.marks.entries()) {
        marks[i].position.set(at[0], 0.02 + i * 0.01, at[1])
        marks[i].scale.setScalar(size)
        marks[i].material.opacity = alpha
      }
    },
  }
}

type Ctx = CanvasRenderingContext2D
type Word = { text: string; x: number; y: number; away: number }

/** The sentence, pressed out of the wall from behind, and the last card. */
function wallPainter({ sentence, tagline }: HopBallContent) {
  const left = 238
  const font = (ctx: Ctx, size: number) => {
    ctx.font = `600 ${size}px ${FILM_FONT}`
    ctx.letterSpacing = `${-size * 0.02}px`
  }
  // the ball takes the place of the last full stop
  const lines = sentence.map((line, i) => (i === sentence.length - 1 ? line.replace(/\.$/, '') : line))
  const words: Word[] = []
  const dot = { x: 0, y: 0 }
  let size = 124
  paint(1, 1, (ctx) => {
    font(ctx, 100)
    size = Math.min(size, 146000 / Math.max(...lines.map((line) => ctx.measureText(line).width)))
    font(ctx, size)
    for (const [row, line] of lines.entries()) {
      const y = HEIGHT / 2 + (row - (lines.length - 1) / 2) * size + size * 0.36
      for (const match of line.matchAll(/\S+/g))
        words.push({ text: match[0], x: left + ctx.measureText(line.slice(0, match.index)).width, y, away: 0 })
      dot.x = left + ctx.measureText(line).width + size * 0.12
      dot.y = y - size * 0.06
    }
  })
  for (const word of words) word.away = Math.min(1, Math.hypot(word.x + size - dot.x, (word.y - dot.y) * 1.6) / 1000)

  const wall = (ctx: Ctx) => {
    const light = ctx.createLinearGradient(0, 0, WIDTH, HEIGHT)
    light.addColorStop(0, '#e7eaed')
    light.addColorStop(0.5, '#d9dde1')
    light.addColorStop(1, '#d3d9dd')
    ctx.fillStyle = light
    ctx.fillRect(0, 0, WIDTH, HEIGHT)
  }
  const cast = (ctx: Ctx, colour: string, [x, y, blur]: readonly [number, number, number]) =>
    Object.assign(ctx, { shadowColor: colour, shadowOffsetX: x, shadowOffsetY: y, shadowBlur: blur })
  const ball = (ctx: Ctx, x: number, y: number, radius: number) => {
    ctx.beginPath()
    ctx.arc(x, y, radius, 0, 7)
    ctx.fill()
  }

  return (ctx: Ctx, time: number) => {
    if (time >= CUTS.tagline) {
      ctx.fillStyle = '#f0f0f0'
      ctx.fillRect(0, 0, WIDTH, HEIGHT)
      const pulse = pulseAt(time)
      if (pulse > 0) {
        ctx.fillStyle = `rgb(0 0 0 / ${0.2 * (1 - pulse)})`
        ball(ctx, WIDTH / 2, HEIGHT / 2, 62 + 46 * (1 - (1 - pulse) ** 3))
        ctx.fillStyle = '#050506'
        ball(ctx, WIDTH / 2, HEIGHT / 2, 62)
        return
      }
      font(ctx, 52)
      ctx.fillStyle = '#0a0a0b'
      ctx.textAlign = 'center'
      ctx.fillText(tagline, WIDTH / 2, HEIGHT / 2 + 18)
      ctx.textAlign = 'left'
      return
    }
    wall(ctx)
    font(ctx, size)
    for (const [i, { text, x, y, away }] of words.entries()) {
      const { raised, black } = wordAt(time, i, away)
      if (raised <= 0) continue
      ctx.save()
      ctx.fillStyle = '#dde1e5'
      cast(ctx, `rgb(255 255 255 / ${0.95 * raised})`, [-6 * raised, -5 * raised, 7])
      ctx.fillText(text, x, y)
      cast(ctx, `rgb(112 124 138 / ${0.62 * raised})`, [11 * raised, 9 * raised, 10])
      ctx.fillText(text, x, y)
      cast(ctx, 'transparent', [0, 0, 0])
      const face = ctx.createLinearGradient(0, y - size * 0.75, 0, y)
      face.addColorStop(0, '#eff1f3')
      face.addColorStop(1, '#dfe3e7')
      ctx.globalAlpha = raised
      ctx.fillStyle = face
      ctx.fillText(text, x, y)
      ctx.globalAlpha = black
      ctx.fillStyle = '#060608'
      ctx.fillText(text, x, y)
      ctx.restore()
    }
    const { up, aside } = dotAt(time)
    ctx.save()
    cast(ctx, 'rgb(90 100 115 / 0.55)', [9 + up * 0.8, 7 + up * 0.5, 8 + up * 0.3])
    ctx.fillStyle = '#060608'
    ball(ctx, dot.x + aside, dot.y - up, size * 0.072)
    ctx.restore()
  }
}

export function createStage(canvas: HTMLCanvasElement, content: HopBallContent): FilmStage | null {
  if (!canvas.getContext('webgl2', { antialias: true })) return null
  const renderer = new WebGLRenderer({ canvas, antialias: true })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = VSMShadowMap
  const softbox = new PMREMGenerator(renderer)
  const room = softbox.fromScene(new RoomEnvironment(), 0.04)

  const [first, street, second] = [
    wordScene(content.words[0], WORDS[0], HOPS.first),
    streetScene(),
    wordScene(content.words[1], WORDS[1], HOPS.second),
  ]
  // only the balls mirror the room: on the white walls it would wash out the shadows
  for (const { ball } of [first, street, second]) {
    ball.material.envMap = room.texture
    ball.material.envMapIntensity = 0.9
  }

  const drawWall = wallPainter(content)
  const surface = paint(WIDTH, HEIGHT, () => undefined)
  const surfaceInk = surface.getContext('2d')
  const picture = new CanvasTexture(surface)
  picture.colorSpace = SRGBColorSpace
  const wall = new Scene()
  wall.background = picture
  const flat = new OrthographicCamera()

  return {
    resize(width, height, density) {
      renderer.setPixelRatio(density)
      renderer.setSize(width, height, false)
    },
    draw(time) {
      if (time >= CUTS.sentence) {
        if (surfaceInk) drawWall(surfaceInk, time)
        picture.needsUpdate = true
        renderer.render(wall, flat)
        return
      }
      const shot = time < CUTS.street ? first : time < CUTS.second ? street : second
      shot.pose(time)
      renderer.render(shot.scene, shot.camera)
    },
    destroy() {
      for (const { scene } of [first, street, second])
        scene.traverse((part) => {
          if (part instanceof Mesh) {
            part.geometry.dispose()
            part.material.dispose()
          }
          if (part instanceof DirectionalLight) part.dispose()
        })
      picture.dispose()
      room.dispose()
      softbox.dispose()
      renderer.dispose()
    },
  }
}
