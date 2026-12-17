import { DUST, SCREEN, SPECK, WAVE } from './wave-shaders'
import { PULL_RADIUS, SOFT } from './wave-transition.constants'
import type { WaveFront, WaveMoment, WavePalette, WaveSettings } from './wave-transition.types'

/** The most specks there is room for, and how large they are in px. */
const MOST_SPECKS = 300
const SPECK_SIZE = 1.9

export type WaveSetup = {
  front: WaveFront
  settings: WaveSettings
  palette: WavePalette
  banded: boolean
  dark: boolean
  /** Device pixels for each CSS pixel. */
  scale: number
}

type Uniforms = Record<string, WebGLUniformLocation | null>

/** A program with the places of its uniforms, or null when it does not compile. */
function link(gl: WebGL2RenderingContext, vertex: string, fragment: string) {
  const program = gl.createProgram()
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type)
    if (!shader) return null
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null
  const at: Uniforms = {}
  const count: number = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS)
  for (let i = 0; i < count; i++) {
    const name = gl.getActiveUniform(program, i)?.name
    if (name) at[name.replace('[0]', '')] = gl.getUniformLocation(program, name)
  }
  return { program, at }
}

type ShapeOptions = { name: string; points: number[]; each: number }

/** A list of points in a buffer of its own, with how to read it. */
function shape(
  gl: WebGL2RenderingContext,
  program: WebGLProgram,
  { name, points, each }: ShapeOptions,
) {
  const list = gl.createVertexArray()
  gl.bindVertexArray(list)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(points), gl.STATIC_DRAW)
  const at = gl.getAttribLocation(program, name)
  gl.enableVertexAttribArray(at)
  gl.vertexAttribPointer(at, each, gl.FLOAT, false, 0, 0)
  return list
}

const toSpecks = () =>
  Array.from({ length: MOST_SPECKS }, () => [
    Math.random() * Math.PI * 2,
    0.3 + Math.random() * 0.75,
    0.75 + Math.random() * 0.25,
    SPECK_SIZE * (0.5 + Math.random() * 0.7),
  ]).flat()

function createStage() {
  const canvas = document.createElement('canvas')
  canvas.dataset.slot = 'wave-canvas'
  canvas.ariaHidden = 'true'
  const gl = canvas.getContext('webgl2', { antialias: false, powerPreference: 'high-performance' })
  const wave = gl && link(gl, SCREEN, WAVE)
  const dust = gl && link(gl, DUST, SPECK)
  if (!gl || !wave || !dust) return null

  gl.enable(gl.BLEND)
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
  // one triangle that covers the screen
  const screen = shape(gl, wave.program, { name: 'corner', points: [-1, -1, 3, -1, -1, 3], each: 2 })
  const specks = shape(gl, dust.program, { name: 'speck', points: toSpecks(), each: 4 })
  const pages = [0, 1].map(() => {
    const texture = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, texture)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
    return texture
  })
  let count = 0

  return {
    canvas,
    lost: () => gl.isContextLost(),
    setUp({ front, settings, palette, banded, dark, scale }: WaveSetup) {
      canvas.width = Math.round(window.innerWidth * scale)
      canvas.height = Math.round(window.innerHeight * scale)
      gl.viewport(0, 0, canvas.width, canvas.height)
      for (const { program, at } of [wave, dust]) {
        gl.useProgram(program)
        gl.uniform2f(at.size, window.innerWidth, window.innerHeight)
        gl.uniform1f(at.scale, scale)
        gl.uniform2f(at.origin, front.x, front.y)
      }
      gl.uniform1f(dust.at.ink, dark ? 1 : 0)
      gl.useProgram(wave.program)
      gl.uniform1i(wave.at.before, 0)
      gl.uniform1i(wave.at.after, 1)
      gl.uniform1f(wave.at.soft, SOFT)
      gl.uniform1f(wave.at.pullRadius, PULL_RADIUS)
      gl.uniform1f(wave.at.banded, banded ? 1 : 0)
      gl.uniform1f(wave.at.bounce, settings.bounce)
      gl.uniform1f(wave.at.strength, settings.colour)
      gl.uniform3fv(wave.at.palette, palette.flat())
      count = Math.min(MOST_SPECKS, settings.dust)
    },
    /** Takes a picture of the old page or of the new one. */
    show(picture: HTMLCanvasElement, page: 'before' | 'after') {
      const slot = page === 'before' ? 0 : 1
      gl.activeTexture(gl.TEXTURE0 + slot)
      gl.bindTexture(gl.TEXTURE_2D, pages[slot])
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, picture)
      gl.generateMipmap(gl.TEXTURE_2D)
    },
    draw({ radius, travel, glow, blur, bend, pull }: WaveMoment) {
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.useProgram(wave.program)
      gl.uniform1f(wave.at.radius, radius)
      gl.uniform1f(wave.at.travel, travel)
      gl.uniform1f(wave.at.glow, glow)
      gl.uniform1f(wave.at.blur, blur)
      gl.uniform1f(wave.at.bend, bend)
      gl.uniform1f(wave.at.pull, pull)
      gl.bindVertexArray(screen)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      if (!count || !glow) return
      gl.useProgram(dust.program)
      gl.uniform1f(dust.at.radius, radius)
      gl.uniform1f(dust.at.travel, travel)
      gl.bindVertexArray(specks)
      gl.drawArrays(gl.POINTS, 0, count)
    },
  }
}

let stage: ReturnType<typeof createStage> | undefined

/** The canvas that waves are drawn on: one for all of them. Null without WebGL2. */
export function getStage() {
  if (stage === undefined || stage?.lost()) stage = createStage()
  return stage
}
