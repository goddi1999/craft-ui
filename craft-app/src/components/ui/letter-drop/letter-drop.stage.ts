import {
  CanvasTexture,
  Color,
  DirectionalLight,
  Group,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  SRGBColorSpace,
  WebGLRenderer,
  type BufferGeometry,
} from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'

import type { FilmStage } from '@/hooks/use-film'
import { FILM_FONT, paint } from '@/lib/film'
import { glyphGeometry } from '@/lib/glyph-geometry'

import { accentAt, BELOW, HIGH, letterAt, pan, TAGLINE, throwsOf } from './letter-drop.motion'
import type { LetterDropContent } from './letter-drop.types'

const WIDTH = 1920
const HEIGHT = 1080
const WIDE = (HIGH * WIDTH) / HEIGHT
/** One length of the scene, in px of the picture. */
const UNIT = HEIGHT / HIGH
const BLACK = new Color('#0a0a0b')
const LIGHT = new Color('#e8e8e8')
const PAPER = '#f0f0f0'

export const DEFAULT_CONTENT: LetterDropContent = {
  word: 'screen',
  letters: 'ource',
  burst: 'imaehldtngonrfuy6s1ex2m',
  sentence: ['Our ceramic layer on this', 'screen is 2x tougher than', 'any other phone glass.'],
  accent: '2x',
  tagline: 'There’s more to craft',
}

const LETTER = { single: 6, burst: 5, depth: 0.115 }

function panel(draw: (ctx: CanvasRenderingContext2D) => void) {
  const picture = new CanvasTexture(paint(WIDTH, HEIGHT, draw))
  picture.colorSpace = SRGBColorSpace
  picture.anisotropy = 4
  return new Mesh(new PlaneGeometry(WIDE, HIGH), new MeshBasicMaterial({ map: picture, transparent: true, toneMapped: false }))
}

const font = (ctx: CanvasRenderingContext2D, size: number) => {
  ctx.font = `600 ${size}px ${FILM_FONT}`
  ctx.letterSpacing = `${-size * 0.02}px`
  ctx.fillStyle = '#0a0a0b'
}

/** The sentence without its accent, and where each letter of the accent belongs. */
function sentencePanel({ sentence, accent }: LetterDropContent) {
  const places: { letter: string; x: number; y: number }[] = []
  let size = 122
  const card = panel((ctx) => {
    font(ctx, 100)
    size = Math.min(size, 161000 / Math.max(...sentence.map((line) => ctx.measureText(line).width)))
    font(ctx, size)
    let found = accent === ''
    for (const [row, line] of sentence.entries()) {
      const x = (WIDTH - ctx.measureText(line).width) / 2
      const y = HEIGHT / 2 + (row - (sentence.length - 1) / 2) * size + size * 0.36
      const at = found ? -1 : line.indexOf(accent)
      if (at < 0) {
        ctx.fillText(line, x, y)
        continue
      }
      found = true
      const start = x + ctx.measureText(line.slice(0, at)).width
      ctx.fillText(line.slice(0, at), x, y)
      ctx.fillText(line.slice(at + accent.length), start + ctx.measureText(accent).width, y)
      for (const [i, letter] of [...accent].entries())
        places.push({ letter, x: (start + ctx.measureText(accent.slice(0, i)).width - WIDTH / 2) / UNIT, y: (HEIGHT / 2 - y) / UNIT })
    }
  })
  return { card, places, size: size / UNIT }
}

/** A letter that turns round its own middle. */
function centred(geometry: BufferGeometry) {
  geometry.computeBoundingBox()
  const middle = geometry.boundingBox?.getCenter(new Mesh().position) ?? new Mesh().position
  geometry.translate(-middle.x, -middle.y, -middle.z)
  return middle
}

export function createStage(canvas: HTMLCanvasElement, content: LetterDropContent): FilmStage | null {
  if (!canvas.getContext('webgl2', { antialias: true })) return null
  const renderer = new WebGLRenderer({ canvas, antialias: true })
  const softbox = new PMREMGenerator(renderer)
  const room = softbox.fromScene(new RoomEnvironment(), 0.03)
  const scene = new Scene()
  scene.background = new Color(PAPER)
  scene.environment = room.texture
  scene.environmentIntensity = 0.75
  const key = new DirectionalLight('#ffffff', 2.2)
  key.position.set(-5, 8, 7)
  const side = new DirectionalLight('#ffe9dc', 1.6)
  side.position.set(9, -3, 3)
  scene.add(key, side, new HemisphereLight('#ffffff', '#c8ced4', 0.5))

  // the wall, lit from above, fades into the paper of the sentence
  const wall = panel((ctx) => {
    const light = ctx.createLinearGradient(WIDTH * 0.55, 0, WIDTH * 0.3, HEIGHT)
    light.addColorStop(0, '#f1f3f4')
    light.addColorStop(0.45, '#e2e5e8')
    light.addColorStop(1, '#d3d8dc')
    ctx.fillStyle = light
    ctx.fillRect(0, 0, WIDTH, HEIGHT)
  })
  wall.renderOrder = -1
  wall.material.depthWrite = false
  wall.scale.set(1.1, 1.1, 1)
  wall.position.z = -0.3

  const ink = new MeshStandardMaterial({ color: '#101012', roughness: 0.3, metalness: 0.15 })
  const pale = new MeshPhysicalMaterial({ color: '#6d747b', roughness: 0.5, metalness: 0.2, clearcoat: 0.3, clearcoatRoughness: 0.35, transparent: true, opacity: 0.8 })
  const { geometry, width } = glyphGeometry(content.word, { depth: 0.035, bevel: 0.01 })
  const word = new Mesh(geometry, pale)
  const size = Math.min(4.65, 12.7 / width)
  word.scale.setScalar(size)
  word.position.set((-width * size) / 2, 0.35 - size * 0.36, -0.1)

  // each letter is traced once, however often it is thrown
  const solids = new Map<string, BufferGeometry>()
  const solid = (letter: string) => {
    const known = solids.get(letter)
    if (known) return known
    const { geometry: made } = glyphGeometry(letter, { depth: LETTER.depth, bevel: 0.006 })
    centred(made)
    solids.set(letter, made)
    return made
  }
  const thrown = throwsOf(content.letters, content.burst).map((path, i) => {
    const mesh = new Mesh(solid(path.letter), ink)
    mesh.scale.setScalar(i < content.letters.length ? LETTER.single : LETTER.burst)
    scene.add(mesh)
    return { path, mesh }
  })

  const { card, places, size: lineSize } = sentencePanel(content)
  const below = new Group()
  below.position.y = -BELOW
  below.add(card)
  const accents = places.map(({ letter, x, y }) => {
    const { geometry: made } = glyphGeometry(letter, { depth: 0.12, bevel: 0 })
    const middle = centred(made)
    const mesh = new Mesh(made, new MeshBasicMaterial())
    mesh.scale.setScalar(lineSize)
    below.add(mesh)
    return { mesh, x: x + middle.x * lineSize, y: y + middle.y * lineSize }
  })
  scene.add(wall, word, below)

  const ending = new Scene()
  ending.background = new Color(PAPER)
  ending.add(
    panel((ctx) => {
      font(ctx, 52)
      ctx.textAlign = 'center'
      ctx.fillText(content.tagline, WIDTH / 2, HEIGHT / 2 + 18)
    }),
  )

  const camera = new PerspectiveCamera(38, WIDTH / HEIGHT, 0.2, 100)
  camera.position.z = HIGH / 2 / Math.tan((38 * Math.PI) / 360)

  return {
    resize(wide, high, density) {
      renderer.setPixelRatio(density)
      renderer.setSize(wide, high, false)
    },
    draw(time) {
      if (time >= TAGLINE) {
        camera.position.y = 0
        renderer.render(ending, camera)
        return
      }
      for (const { path, mesh } of thrown) {
        const pose = letterAt(path, time)
        mesh.visible = pose !== null
        if (!pose) continue
        mesh.position.set(...pose.at)
        mesh.rotation.set(pose.turned[0], pose.turned[1], pose.turned[2])
      }
      for (const [i, { mesh, x, y }] of accents.entries()) {
        const { visible, near, up, turn, glint } = accentAt(time, i)
        mesh.visible = visible
        mesh.material.color.lerpColors(BLACK, LIGHT, glint)
        mesh.position.set(x, y + up, near)
        mesh.rotation.set(turn[0], turn[1], turn[2])
      }
      const moved = pan(time)
      camera.position.y = -BELOW * moved
      wall.position.y = camera.position.y
      wall.material.opacity = 1 - moved
      renderer.render(scene, camera)
    },
    destroy() {
      for (const root of [scene, ending])
        root.traverse((part) => {
          if (!(part instanceof Mesh)) return
          part.geometry.dispose()
          if (part.material instanceof MeshBasicMaterial) part.material.map?.dispose()
          part.material.dispose()
        })
      room.dispose()
      softbox.dispose()
      renderer.dispose()
    },
  }
}
