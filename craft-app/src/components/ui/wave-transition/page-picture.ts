import { drawDom } from './dom-snapshot'
import { IMAGE_WAIT_MS, MOST_PIXELS } from './wave-transition.constants'

const CLEAR = /^(transparent|rgba\(.*,\s*0\)|.*\/\s*0\))$/

/** The colour behind everything: that of the body, or of the document. */
function toGround() {
  const colours = [document.body, document.documentElement].map(
    (element) => getComputedStyle(element).backgroundColor,
  )
  return colours.find((colour) => !CLEAR.test(colour)) ?? 'white'
}

/** Device pixels for each CSS pixel, less on a very large screen. */
export function toPictureScale() {
  const pixels = window.innerWidth * window.innerHeight
  return Math.min(window.devicePixelRatio, 2, Math.sqrt(MOST_PIXELS / pixels))
}

const TYPED = 'input:not([type=password]):not([type=checkbox]):not([type=radio]):not([type=range])'

/** What was typed into the fields on the screen, which is no text of the page. */
function drawFields(context: CanvasRenderingContext2D) {
  for (const field of Array.from(document.querySelectorAll<HTMLInputElement>(TYPED))) {
    const box = field.getBoundingClientRect()
    const text = field.value || field.placeholder
    if (!text || !box.width || box.bottom < 0 || box.top > window.innerHeight) continue
    const style = getComputedStyle(field, field.value ? undefined : '::placeholder')
    const { paddingLeft, borderLeftWidth } = getComputedStyle(field)
    context.save()
    context.beginPath()
    context.rect(box.x, box.y, box.width, box.height)
    context.clip()
    context.globalAlpha = 1
    context.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`
    context.fillStyle = style.color
    context.textBaseline = 'middle'
    const inset = parseFloat(paddingLeft) + parseFloat(borderLeftWidth)
    context.fillText(text, box.x + inset, box.y + box.height / 2)
    context.restore()
  }
}

/** Until the images on the screen are there to be drawn, or for as long as it may take. */
export async function whenImagesLoad() {
  const missing = Array.from(document.images).filter((image) => {
    const { top, bottom } = image.getBoundingClientRect()
    return !image.complete && bottom > 0 && top < window.innerHeight
  })
  if (!missing.length) return
  await Promise.race([
    Promise.allSettled(missing.map((image) => image.decode())),
    new Promise((resolve) => window.setTimeout(resolve, IMAGE_WAIT_MS)),
  ])
}

/** Loads the icons on the page for the next picture: they are only in it once they are there. */
export function warmPicture() {
  takePicture(document.createElement('canvas'), 0.1)
}

/** Draws what is on the screen now, so that a shader can read it. */
export function takePicture(canvas: HTMLCanvasElement, scale: number, onStale?: () => void) {
  const { innerWidth: width, innerHeight: height } = window
  canvas.width = Math.round(width * scale)
  canvas.height = Math.round(height * scale)
  const context = canvas.getContext('2d', { alpha: false })
  if (!context) return
  context.setTransform(scale, 0, 0, scale, 0, 0)
  context.fillStyle = toGround()
  context.fillRect(0, 0, width, height)
  drawDom(context, document.body, {
    origin: { left: 0, top: 0 },
    region: { left: 0, top: 0, right: width, bottom: height },
    onStale,
  })
  drawFields(context)
}
