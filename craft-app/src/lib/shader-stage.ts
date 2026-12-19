/** Draws one full-screen fragment shader at a time, with painted canvases as its pictures. */

/** What a shader is told: one number, or 2, 3, 4 or 9 of them, or a list of colours. */
export type Uniforms = Record<string, number | readonly number[]>

export type ShaderStage = {
  resize: (width: number, height: number, density: number) => void
  /** Sends a canvas or image to the graphics card under a name. */
  upload: (name: string, source: TexImageSource) => void
  has: (name: string) => boolean
  /** Draws with a shader. `pictures` says which upload each sampler reads. */
  draw: (shader: string, uniforms: Uniforms, pictures: Record<string, string>) => void
  destroy: () => void
}

type Program = { program: WebGLProgram; at: Map<string, WebGLUniformLocation> }

const CORNERS = `#version 300 es
in vec2 corner;
void main() { gl_Position = vec4(corner, 0., 1.); }`

function link(gl: WebGL2RenderingContext, fragment: string): Program {
  const program = gl.createProgram()
  for (const [type, source] of [[gl.VERTEX_SHADER, CORNERS], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type)
    if (!shader) break
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
    gl.deleteShader(shader)
  }
  gl.bindAttribLocation(program, 0, 'corner')
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS) && !gl.isContextLost()) {
    const logs = gl.getAttachedShaders(program)?.map((shader) => gl.getShaderInfoLog(shader))
    throw new Error(`Shader does not compile\n${logs?.join('\n')}`)
  }
  const at = new Map<string, WebGLUniformLocation>()
  const count: number = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS) ?? 0
  for (let i = 0; i < count; i++) {
    const name = gl.getActiveUniform(program, i)?.name
    const place = name && gl.getUniformLocation(program, name)
    if (name && place) at.set(name.replace('[0]', ''), place)
  }
  return { program, at }
}

function tell(gl: WebGL2RenderingContext, { at }: Program, uniforms: Uniforms) {
  for (const [name, value] of Object.entries(uniforms)) {
    const place = at.get(name)
    if (!place) continue
    if (typeof value === 'number') gl.uniform1f(place, value)
    else if (value.length === 2) gl.uniform2fv(place, value)
    else if (value.length === 4) gl.uniform4fv(place, value)
    else if (value.length === 9) gl.uniformMatrix3fv(place, false, value)
    else gl.uniform3fv(place, value)
  }
}

/** Every shader also gets `size`, the canvas in device pixels. Null where there is no WebGL2. */
export function createShaderStage(canvas: HTMLCanvasElement): ShaderStage | null {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false })
  if (!gl) return null
  const programs = new Map<string, Program>()
  const textures = new Map<string, WebGLTexture>()
  const sharp = gl.getExtension('EXT_texture_filter_anisotropic')

  const corners = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, corners)
  // one triangle that covers the canvas
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)

  return {
    resize(width, height, density) {
      canvas.width = Math.max(1, Math.round(width * density))
      canvas.height = Math.max(1, Math.round(height * density))
      gl.viewport(0, 0, canvas.width, canvas.height)
    },
    has: (name) => textures.has(name),
    upload(name, source) {
      const texture = textures.get(name) ?? gl.createTexture()
      textures.set(name, texture)
      gl.bindTexture(gl.TEXTURE_2D, texture)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source)
      gl.generateMipmap(gl.TEXTURE_2D)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
      if (sharp) gl.texParameterf(gl.TEXTURE_2D, sharp.TEXTURE_MAX_ANISOTROPY_EXT, 4)
    },
    draw(shader, uniforms, pictures) {
      if (gl.isContextLost()) return
      const current = programs.get(shader) ?? link(gl, shader)
      programs.set(shader, current)
      gl.useProgram(current.program)
      for (const [unit, [sampler, name]] of Object.entries(pictures).entries()) {
        gl.activeTexture(gl.TEXTURE0 + unit)
        gl.bindTexture(gl.TEXTURE_2D, textures.get(name) ?? null)
        const place = current.at.get(sampler)
        if (place) gl.uniform1i(place, unit)
      }
      tell(gl, current, { ...uniforms, size: [canvas.width, canvas.height] })
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
    destroy() {
      for (const texture of textures.values()) gl.deleteTexture(texture)
      for (const { program } of programs.values()) gl.deleteProgram(program)
      gl.deleteBuffer(corners)
    },
  }
}
