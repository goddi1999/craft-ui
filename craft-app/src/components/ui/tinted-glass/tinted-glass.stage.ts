import type { FilmStage } from '@/hooks/use-film'
import { createShaderStage } from '@/lib/shader-stage'

import { frameAt } from './tinted-glass.motion'
import { PHOTO_BOX, PICTURES, type Picture } from './tinted-glass.paint'
import { SHADERS } from './tinted-glass.shaders'

export type Stage = FilmStage & {
  /** Puts someone's own picture behind the clock. */
  setPhoto: (index: number, image: HTMLImageElement) => void
}

/** Scales a picture so it fills the box, and cuts off what is too much. */
function covered(image: HTMLImageElement) {
  const canvas = document.createElement('canvas')
  canvas.width = PHOTO_BOX[2] * 2
  canvas.height = PHOTO_BOX[3] * 2
  const scale = Math.max(canvas.width / image.naturalWidth, canvas.height / image.naturalHeight)
  const [width, height] = [image.naturalWidth * scale, image.naturalHeight * scale]
  canvas.getContext('2d')?.drawImage(image, (canvas.width - width) / 2, (canvas.height - height) / 2, width, height)
  return canvas
}

/** Draws the film on a canvas. Null where there is no WebGL2. */
export function createStage(canvas: HTMLCanvasElement): Stage | null {
  const stage = createShaderStage(canvas)
  if (!stage) return null
  const boxes = new Map<string, Picture['box']>()
  const keep = (name: string, picture: Picture) => {
    stage.upload(name, picture.canvas)
    boxes.set(name, picture.box)
  }
  const ready = (name: string) => {
    if (!boxes.has(name)) keep(name, PICTURES[name]())
  }
  // painted one by one while the first scene still rests, so no later scene has to wait for its picture
  const waiting = Object.keys(PICTURES)
  let next = 0
  const prepare = () => {
    const name = waiting.shift()
    if (!name) return
    ready(name)
    next = window.setTimeout(prepare)
  }
  next = window.setTimeout(prepare)
  return {
    ...stage,
    destroy() {
      window.clearTimeout(next)
      stage.destroy()
    },
    draw(time) {
      const { scene, uniforms, pictures } = frameAt(time)
      const places = Object.entries(pictures).map(([slot, name]) => {
        ready(name)
        return [`${slot}Box`, boxes.get(name) ?? PHOTO_BOX] as const
      })
      stage.draw(SHADERS[scene], { ...uniforms, ...Object.fromEntries(places) }, pictures)
    },
    setPhoto: (index, image) => keep(`photo-${index}`, { canvas: covered(image), box: PHOTO_BOX }),
  }
}
