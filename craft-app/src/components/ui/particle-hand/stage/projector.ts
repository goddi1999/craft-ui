import { type PerspectiveCamera, type Scene, Timer, WebGLRenderer } from 'three'

import { createLightFilm } from './light-film'

/** Something that can be shown on a canvas. */
export type Show = {
  scene: Scene
  camera: PerspectiveCamera
  glow: number
  /** The canvas size in device pixels changed. */
  resize: (width: number, height: number) => void
  /** Moves on by `delta` seconds. Returns false when the picture did not change. */
  update: (delta: number) => boolean
  /** The pointer moved, from -1 to 1 across the canvas, or left (0, 0). */
  point?: (x: number, y: number) => void
  dispose: () => void
}

type View = {
  canvas: HTMLCanvasElement
  context: CanvasRenderingContext2D
  film: ReturnType<typeof createLightFilm>
  show: Show
  visible: boolean
  /** Draw the next frame even if the show did not move. */
  stale: boolean
  color: string
}

const MAX_PIXEL_RATIO = 2

/**
 * One WebGL renderer for every hand on the page. Browsers allow only a few WebGL canvases,
 * so each hand has a plain canvas and gets its picture copied over.
 */
const views = new Set<View>()
const timer = new Timer()
let renderer: WebGLRenderer | undefined

function startRenderer() {
  if (renderer) return renderer
  try {
    renderer = new WebGLRenderer({ alpha: true, antialias: false })
  } catch {
    // Without WebGL the canvas stays empty and its label still describes the hand.
    return undefined
  }
  renderer.setClearColor(0x000000, 0)
  timer.connect(document)
  return renderer
}

function drawView(gl: WebGLRenderer, view: View) {
  const { canvas, context, film, show } = view
  const { width, height } = canvas
  const source = gl.domElement
  if (source.width < width || source.height < height)
    gl.setSize(Math.max(source.width, width), Math.max(source.height, height), false)

  film.render(gl, show.scene, show.camera, show.glow)
  context.globalCompositeOperation = 'copy'
  context.drawImage(source, 0, source.height - height, width, height, 0, 0, width, height)
  // The picture is only light; here it takes on the colour.
  context.globalCompositeOperation = 'source-in'
  context.fillStyle = view.color
  context.fillRect(0, 0, width, height)
}

function tick() {
  if (!renderer) return
  timer.update()
  const delta = Math.min(timer.getDelta(), 1 / 20)
  for (const view of views) {
    if (!view.visible || view.canvas.width < 2) continue
    const color = getComputedStyle(view.canvas).color
    const moved = view.show.update(delta)
    if (!moved && !view.stale && color === view.color) continue
    view.color = color
    view.stale = false
    drawView(renderer, view)
  }
}

const updateLoop = () =>
  renderer?.setAnimationLoop([...views].some((view) => view.visible) ? tick : null)

/** Plays `show` on `canvas` while it is on screen. Returns the clean-up. */
export function project(canvas: HTMLCanvasElement, show: Show) {
  const context = canvas.getContext('2d')
  if (!context || !startRenderer()) return { refresh: () => {}, stop: () => show.dispose() }

  const film = createLightFilm()
  const view: View = { canvas, context, film, show, visible: false, stale: true, color: '' }
  views.add(view)

  const resizing = new ResizeObserver(([entry]) => {
    const ratio = Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO)
    const width = Math.max(1, Math.round(entry.contentRect.width * ratio))
    const height = Math.max(1, Math.round(entry.contentRect.height * ratio))
    canvas.width = width
    canvas.height = height
    film.resize(width, height)
    show.resize(width, height)
    view.stale = true
  })
  const watching = new IntersectionObserver(([entry]) => {
    view.visible = entry.isIntersecting
    updateLoop()
  })
  resizing.observe(canvas)
  watching.observe(canvas)

  const handleMove = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse') return
    const box = canvas.getBoundingClientRect()
    show.point?.(
      ((event.clientX - box.left) / box.width) * 2 - 1,
      ((event.clientY - box.top) / box.height) * 2 - 1,
    )
  }
  const handleLeave = () => show.point?.(0, 0)
  canvas.addEventListener('pointermove', handleMove)
  canvas.addEventListener('pointerleave', handleLeave)

  return {
    /** Redraws after an option changed. */
    refresh() {
      view.stale = true
    },
    stop() {
      canvas.removeEventListener('pointermove', handleMove)
      canvas.removeEventListener('pointerleave', handleLeave)
      resizing.disconnect()
      watching.disconnect()
      views.delete(view)
      film.dispose()
      show.dispose()
      updateLoop()
    },
  }
}
