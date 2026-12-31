import { CanvasTexture, LinearFilter, LinearMipmapLinearFilter, type Texture } from 'three'

/** Letters per side of the picture. */
export const GRID = 12
const CELL = 64

/** The different characters of a text, as many as the picture holds. */
export const alphabetOf = (text: string) => [...new Set(text)].slice(0, GRID * GRID).join('')

/** All letters in one picture, white on clear. */
export function paintAlphabet(alphabet: string): Texture {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = GRID * CELL
  const context = canvas.getContext('2d')
  if (!context) throw new Error('No 2D canvas')
  context.font = `600 ${CELL * 0.86}px ui-monospace, Menlo, Consolas, monospace`
  context.textAlign = 'center'
  context.textBaseline = 'middle'
  context.fillStyle = 'white'
  ;[...alphabet].forEach((letter, index) => {
    const x = ((index % GRID) + 0.5) * CELL
    const y = (Math.floor(index / GRID) + 0.5) * CELL
    context.fillText(letter, x, y)
  })
  const texture = new CanvasTexture(canvas)
  texture.minFilter = LinearMipmapLinearFilter
  texture.magFilter = LinearFilter
  return texture
}
