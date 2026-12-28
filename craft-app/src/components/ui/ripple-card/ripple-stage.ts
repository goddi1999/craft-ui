import { drawDom } from '@/components/ui/wave-transition'

import { FRAGMENT, VERTEX } from './ripple-shaders'
import type { RippleMoment } from './ripple-card.types'

export type RippleLook = { bend: number; fringe: number; blur: number; glow: number }

/** Marks what stays sharp above the ripple: it is left out of the picture that bends. */
export const ABOVE = 'data-ripple-above'

function build(gl: WebGL2RenderingContext) {
  const program = gl.createProgram()
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type)
    if (!shader) return null
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null
}

/** Dark ground, dark-ground light: read from what the card is painted with. */
function isDark(context: CanvasRenderingContext2D) {
  const [red, green, blue] = context.getImageData(4, context.canvas.height >> 1, 1, 1).data
  return red * 0.3 + green * 0.59 + blue * 0.11 < 128
}

/** Draws the card, bent and lit, on a canvas that lies over it. Null without WebGL2. */
export function createRippleStage(card: HTMLElement, canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl2', { antialias: false, premultipliedAlpha: true })
  const program = gl && build(gl)
  if (!gl || !program) return null

  gl.useProgram(program)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
  for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) {
    gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE)
  }
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
  const at = (name: string) => gl.getUniformLocation(program, name)
  const places = {
    size: at('size'),
    scale: at('scale'),
    origin: at('origin'),
    radius: at('radius'),
    pull: at('pull'),
    glow: at('glow'),
    hold: at('hold'),
    travel: at('travel'),
    bend: at('bend'),
    fringe: at('fringe'),
    blur: at('blur'),
    dark: at('dark'),
  }

  return {
    lost: () => gl.isContextLost(),
    /** Takes a picture of the card as it is now. */
    capture({ bend, fringe, blur }: RippleLook) {
      const box = card.getBoundingClientRect()
      const scale = Math.min(window.devicePixelRatio, 2)
      const picture = document.createElement('canvas')
      picture.width = canvas.width = Math.round(box.width * scale)
      picture.height = canvas.height = Math.round(box.height * scale)
      const context = picture.getContext('2d')
      if (!context) return
      context.scale(scale, scale)
      drawDom(context, card, {
        origin: box,
        skip: (element) => element === canvas || element.hasAttribute(ABOVE),
      })
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, picture)
      gl.generateMipmap(gl.TEXTURE_2D)
      gl.uniform2f(places.size, box.width, box.height)
      gl.uniform1f(places.scale, scale)
      gl.uniform1f(places.bend, bend)
      gl.uniform1f(places.fringe, fringe)
      gl.uniform1f(places.blur, blur)
      gl.uniform1f(places.dark, isDark(context) ? 1 : 0)
    },
    draw({ x, y, radius, pull, glow, hold, travel }: RippleMoment) {
      gl.uniform2f(places.origin, x, y)
      gl.uniform1f(places.radius, radius)
      gl.uniform1f(places.pull, pull)
      gl.uniform1f(places.glow, glow)
      gl.uniform1f(places.hold, hold)
      gl.uniform1f(places.travel, travel)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
    clear() {
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)
    },
  }
}
