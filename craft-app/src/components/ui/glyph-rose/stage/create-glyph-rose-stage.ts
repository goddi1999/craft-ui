import {
  BufferAttribute,
  BufferGeometry,
  Color,
  DataTexture,
  DoubleSide,
  FloatType,
  HalfFloatType,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  Mesh,
  PerspectiveCamera,
  PlaneGeometry,
  RGBAFormat,
  Scene,
  ShaderMaterial,
  Vector2,
  WebGLRenderer,
  WebGLRenderTarget,
} from 'three'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js'
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js'

import { BLOOM, DURATION, RISE } from '../glyph-rose.constants'
import type { RoseColors, RoseStageHandle } from '../glyph-rose.types'
import { mix, smooth } from '../glyph-rose.utils'
import { alphabetOf, paintAlphabet } from './alphabet'
import { flightOf, layText, startOf, type Letters } from './lay-text'
import { LETTER_FRAGMENT, LETTER_VERTEX, SHEET_FRAGMENT, SHEET_VERTEX } from './shaders'
import { COLUMNS, createPoints, ROWS, SHEETS, shapeSheets } from './sheets'

/** What has to fit into the picture, in the units of the flower. */
const FRAME = { width: 2.95, height: 3.5 } as const
const FIELD_OF_VIEW = 28
const RADIANS = Math.PI / 180

/** One quad per letter. */
function toLetterGeometry(letters: Letters) {
  const quad = new PlaneGeometry(1, 1)
  const geometry = new InstancedBufferGeometry()
  geometry.index = quad.index
  geometry.setAttribute('position', quad.getAttribute('position'))
  geometry.setAttribute('uv', quad.getAttribute('uv'))
  geometry.setAttribute('place', new InstancedBufferAttribute(letters.place, 4))
  geometry.setAttribute('life', new InstancedBufferAttribute(letters.life, 4))
  geometry.setAttribute('rest', new InstancedBufferAttribute(letters.rest, 1))
  geometry.instanceCount = letters.count
  return geometry
}

/** All sheets in one mesh. Each vertex only knows its place; the shader reads the point. */
function toSheetGeometry() {
  const places: number[] = []
  const kinds: number[] = []
  const corners: number[] = []
  SHEETS.forEach((sheet, index) => {
    for (let row = 0; row < ROWS; row++) {
      for (let column = 0; column < COLUMNS; column++) {
        const s = column / (COLUMNS - 1)
        const v = row / (ROWS - 1)
        const at = places.length / 4
        // the ground closes when most of its letters are there
        places.push(index, s, v, startOf(sheet, s, v, 0.75) + flightOf(sheet) * 0.6)
        kinds.push(sheet.part === 'petals' ? 1 : 0)
        if (row === ROWS - 1 || column === COLUMNS - 1) continue
        corners.push(at, at + 1, at + COLUMNS, at + 1, at + COLUMNS + 1, at + COLUMNS)
      }
    }
  })
  const geometry = new BufferGeometry()
  geometry.setAttribute('sheet', new BufferAttribute(new Float32Array(places), 4))
  geometry.setAttribute('isPetal', new BufferAttribute(new Float32Array(kinds), 1))
  geometry.setIndex(corners)
  return geometry
}

/** How many of the sorted moments are over. */
function countUntil(moments: Float32Array, time: number) {
  let low = 0
  let high = moments.length
  while (low < high) {
    const middle = (low + high) >> 1
    if (moments[middle] <= time) low = middle + 1
    else high = middle
  }
  return low
}

/** Light on black looks paler than the same colour on a page, so it gets a little more of itself. */
function setVivid(target: Color, color: string) {
  const { h, s, l } = target.set(color).getHSL({ h: 0, s: 0, l: 0 })
  target.setHSL(h, Math.min(1, s * 1.15), l)
}

type StageOptions = { host: HTMLElement; text: string; colors: RoseColors; turn: number }

export function createGlyphRoseStage({
  host,
  text,
  colors,
  turn: firstTurn,
}: StageOptions): RoseStageHandle {
  const renderer = new WebGLRenderer({ antialias: false, powerPreference: 'high-performance' })
  renderer.setClearColor('#000000')
  renderer.domElement.style.cssText = 'display:block;width:100%;height:100%'
  host.append(renderer.domElement)

  const points = createPoints()
  shapeSheets(points, 1, true)
  // spaces would be holes in the petals
  const words = text.replace(/\s+/g, '') || '*'
  const alphabet = alphabetOf(words)
  const letters = layText(points, words, alphabet)

  const pointTexture = new DataTexture(points, COLUMNS, SHEETS.length * ROWS, RGBAFormat, FloatType)
  const alphabetTexture = paintAlphabet(alphabet)
  const uniforms = {
    points: { value: pointTexture },
    alphabet: { value: alphabetTexture },
    time: { value: 0 },
    bloom: { value: 1 },
    petalColor: { value: new Color() },
    leafColor: { value: new Color() },
  }
  const letterMaterial = new ShaderMaterial({
    uniforms,
    vertexShader: LETTER_VERTEX,
    fragmentShader: LETTER_FRAGMENT,
    transparent: true,
    depthWrite: false,
    side: DoubleSide,
  })
  const sheetMaterial = new ShaderMaterial({
    uniforms,
    vertexShader: SHEET_VERTEX,
    fragmentShader: SHEET_FRAGMENT,
    side: DoubleSide,
  })
  const letterMesh = new Mesh(toLetterGeometry(letters), letterMaterial)
  const sheetMesh = new Mesh(toSheetGeometry(), sheetMaterial)
  letterMesh.frustumCulled = sheetMesh.frustumCulled = false
  const scene = new Scene()
  scene.add(sheetMesh, letterMesh)

  const camera = new PerspectiveCamera(FIELD_OF_VIEW, 1, 0.1, 40)
  const target = new WebGLRenderTarget(1, 1, { type: HalfFloatType, samples: 4 })
  const composer = new EffectComposer(renderer, target)
  const glow = new UnrealBloomPass(new Vector2(1, 1), 0.17, 0.2, 0.15)
  composer.addPass(new RenderPass(scene, camera))
  composer.addPass(glow)
  composer.addPass(new OutputPass())

  let time = 0
  let shapedBloom = 1
  let distance = 8
  let turn = firstTurn

  const placeCamera = () => {
    const rise = smooth(RISE.from, RISE.to, time)
    const height = mix(3, 27, rise) * RADIANS
    // a slow walk around the plant, all the way through
    const side = (mix(-16, 14, time / DURATION) + turn) * RADIANS
    const lookAt = mix(-0.32, -0.38, rise)
    camera.position.set(
      Math.sin(side) * Math.cos(height) * distance,
      lookAt + Math.sin(height) * distance,
      Math.cos(side) * Math.cos(height) * distance,
    )
    camera.lookAt(0, lookAt, 0)
  }

  const draw = (next: number) => {
    time = next
    const bloom = smooth(BLOOM.from, BLOOM.to, time)
    if (bloom !== shapedBloom) {
      shapeSheets(points, bloom, false)
      pointTexture.needsUpdate = true
      shapedBloom = bloom
    }
    uniforms.time.value = time
    uniforms.bloom.value = bloom
    placeCamera()
    composer.render()
    return countUntil(letters.landings, time)
  }

  const takeColors = ({ petals, leaves }: RoseColors) => {
    setVivid(uniforms.petalColor.value, petals)
    setVivid(uniforms.leafColor.value, leaves)
  }

  const resize = () => {
    const width = Math.max(1, host.clientWidth)
    const height = Math.max(1, host.clientHeight)
    const ratio = Math.min(window.devicePixelRatio, 2)
    renderer.setPixelRatio(ratio)
    renderer.setSize(width, height, false)
    composer.setPixelRatio(ratio)
    composer.setSize(width, height)
    camera.aspect = width / height
    camera.updateProjectionMatrix()
    const needed = Math.max(FRAME.height, FRAME.width / camera.aspect)
    distance = needed / 2 / Math.tan((FIELD_OF_VIEW / 2) * RADIANS)
    draw(time)
  }
  takeColors(colors)
  pointTexture.needsUpdate = true
  const observer = new ResizeObserver(resize)
  observer.observe(host)
  resize()

  return {
    total: letters.total,
    draw,
    setColors: (next) => {
      takeColors(next)
      draw(time)
    },
    setTurn: (degrees) => {
      turn = degrees
      draw(time)
    },
    dispose: () => {
      observer.disconnect()
      letterMesh.geometry.dispose()
      sheetMesh.geometry.dispose()
      letterMaterial.dispose()
      sheetMaterial.dispose()
      pointTexture.dispose()
      alphabetTexture.dispose()
      glow.dispose()
      composer.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    },
  }
}
