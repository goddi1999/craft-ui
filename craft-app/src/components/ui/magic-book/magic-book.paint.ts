import { COVER, LEAVES, PAGE, PALETTES } from './magic-book.constants'
import { type Rib, ribsOf, type View, viewOf } from './magic-book.geometry'
import type { BookPose, MagicBookPalette, PageColors, Rgb } from './magic-book.types'

const ROWS = [0, 0.25, 0.5, 0.75, 1]
/** Strips of a leaf that can be seen whole, and of one that only shows its edge. */
const FINE = 30
const COARSE = 7
/** Copies of a picture that blur it together, as offsets in px. */
const TAPS = [-1, 0, 1].flatMap((x) => [-1, 0, 1].map((y) => [x, y] as const))
const HALF = PAGE.height / 2
const WHITE: Rgb = [255, 255, 255]

const clamp01 = (u: number) => Math.min(1, Math.max(0, u))
const mix = (a: Rgb, b: Rgb, u: number): Rgb => [
  a[0] + (b[0] - a[0]) * u,
  a[1] + (b[1] - a[1]) * u,
  a[2] + (b[2] - a[2]) * u,
]
const shade = ([r, g, b]: Rgb, by: number): Rgb => [r * by, g * by, b * by]
const css = ([r, g, b]: Rgb, alpha = 1) =>
  `rgb(${Math.min(255, r) | 0} ${Math.min(255, g) | 0} ${Math.min(255, b) | 0} / ${alpha})`

/** The colour of a page at `s` across and `v` up: one hue melts into the next. */
function colorAt(colors: PageColors, s: number, v: number): Rgb {
  const at = (list: readonly Rgb[], u: number) => {
    const place = clamp01(u) * 2
    const i = Math.min(1, Math.floor(place))
    return mix(list[i], list[i + 1], place - i)
  }
  return at(
    colors.map((row) => at(row, s)),
    v,
  )
}

type Layer = { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D }

function layer(width = 1, height = 1): Layer {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('MagicBook needs a 2D canvas')
  return { canvas, ctx }
}

/** Paper grain, the same on every visit. */
function createGrain() {
  const { canvas, ctx } = layer(192, 192)
  const image = ctx.createImageData(192, 192)
  let seed = 7
  for (let i = 0; i < image.data.length; i += 4) {
    seed = (seed * 16807) % 2147483647
    const value = 70 + (seed / 2147483647) * 116
    image.data.set([value, value, value, 255], i)
  }
  ctx.putImageData(image, 0, 0)
  return canvas
}

const SPECKS = [
  [0.08, 0.2, 1.1], [0.91, 0.27, 1.3], [0.96, 0.8, 1.6], [0.14, 0.78, 0.9], [0.77, 0.1, 0.8],
  [0.3, 0.09, 0.7], [0.86, 0.6, 0.7], [0.05, 0.52, 0.8], [0.62, 0.92, 0.9],
] as const

/** The star on the cover, in page widths from its middle: four points with hollow sides. */
const STAR = Array.from({ length: 48 }, (_, i) => {
  const angle = (i / 48) * Math.PI * 2
  return [0.19 * Math.sin(angle) ** 3, 0.27 * Math.cos(angle) ** 3] as const
})

export function createPainter(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('MagicBook needs a 2D canvas')
  const book = layer()
  // each is half as large as the one before; the last three are the halo
  const shrunk = [layer(), layer(), layer(), layer(), layer()]
  const halos = shrunk.slice(2)
  const grain = ctx.createPattern(createGrain(), 'repeat')
  let width = 1
  let height = 1
  let ratio = 1
  let unit = 1

  const trace = (target: CanvasRenderingContext2D, points: (readonly [number, number])[]) => {
    target.beginPath()
    points.forEach(([x, y], i) => (i ? target.lineTo(x, y) : target.moveTo(x, y)))
  }

  /** The cut edges of a leaf, pushed away from the viewer, so a stack is solid. */
  function paintEdges(target: CanvasRenderingContext2D, view: View, ribs: Rib[], color: Rgb, thick: number) {
    const middle = ribs[ribs.length >> 1]
    const away = view.sees(middle) ? -thick : thick
    const behind = (rib: Rib, y: number) =>
      view.project(rib.x + rib.nx * away, y, rib.z + rib.nz * away)
    for (const y of [HALF, -HALF]) {
      trace(target, [
        ...ribs.map((rib) => view.project(rib.x, y, rib.z)),
        ...ribs.map((rib) => behind(rib, y)).reverse(),
      ])
      target.fillStyle = css(shade(color, y > 0 ? 0.5 : 0.8))
      target.fill()
    }
    for (const rib of [ribs[0], ribs[ribs.length - 1]]) {
      trace(target, [
        view.project(rib.x, -HALF, rib.z),
        view.project(rib.x, HALF, rib.z),
        behind(rib, HALF),
        behind(rib, -HALF),
      ])
      target.fillStyle = css(shade(color, 0.66))
      target.fill()
    }
  }

  function paintLeaf(
    draw: CanvasRenderingContext2D,
    view: View,
    pose: BookPose,
    index: number,
    steps: number,
    colors: PageColors,
    lining: PageColors,
    core: Rgb,
  ) {
    const ribs = ribsOf(pose, index, steps)
    const cover = index === 0 || index === COVER
    // the front cover faces up when it is closed, the back cover when it is open
    const up = view.sees(ribs[0])
    const inside = cover && up === (index === 0)
    const paper = inside ? lining : colors
    paintEdges(draw, view, ribs, colorAt(colors, 0.8, 0.5), cover ? 0.03 : PAGE.gap)

    for (let i = 0; i < steps; i++) {
      const a = ribs[i]
      const b = ribs[i + 1]
      const s = (a.s + b.s) / 2
      const facing = Math.abs(view.face((a.nx + b.nx) / 2, 0, (a.nz + b.nz) / 2)[2])
      const tall = cover ? HALF * 1.025 : HALF
      const [a0, a1] = [view.project(a.x, -tall, a.z), view.project(a.x, tall, a.z)]
      const [b0, b1] = [view.project(b.x, -tall, b.z), view.project(b.x, tall, b.z)]
      const gradient = draw.createLinearGradient(
        (a0[0] + b0[0]) / 2,
        (a0[1] + b0[1]) / 2,
        (a1[0] + b1[0]) / 2,
        (a1[1] + b1[1]) / 2,
      )
      for (const v of ROWS) {
        // the hue slides with the bend, so the eye reads the curve from the colour
        let color = colorAt(paper, s + (cover ? 0.2 : 0.55) * (facing - 0.75), v + 0.16 * (s - 0.5))
        color = shade(color, 0.6 + 0.44 * facing)
        if (!cover || inside) {
          color = mix(color, WHITE, 0.42 * (1 - facing) ** 3)
          const near = Math.exp(-s * 5.5) * (1 - 1.1 * Math.abs(v - 0.45))
          color = mix(color, core, clamp01(0.8 * pose.open * near))
        }
        gradient.addColorStop(v, css(color))
      }
      draw.fillStyle = gradient
      // a hair wider than the strip, or the background shows between two of them
      const [dx, dy] = [b0[0] - a0[0], b0[1] - a0[1]]
      const more = i < steps - 1 ? 0.8 / Math.max(1, Math.hypot(dx, dy)) : 0
      trace(draw, [a0, a1, [b1[0] + dx * more, b1[1] + dy * more], [b0[0] + dx * more, b0[1] + dy * more]])
      draw.fill()
    }

    const top = ribs.map((rib) => view.project(rib.x, HALF, rib.z))
    const bottom = ribs.map((rib) => view.project(rib.x, -HALF, rib.z))
    if (index === COVER && up) paintStar(draw, view, ribs, core)
    trace(draw, [...bottom, ...top.reverse()])
    draw.strokeStyle = css(mix(colorAt(colors, 1, 0.6), WHITE, 0.7), cover ? 0.5 : 0.75)
    draw.lineWidth = Math.max(0.6, unit * 0.0045)
    draw.lineJoin = 'round'
    draw.stroke()
  }

  function paintStar(draw: CanvasRenderingContext2D, view: View, ribs: Rib[], core: Rgb) {
    const end = ribs[ribs.length - 1]
    const lifted = 0.004
    trace(
      draw,
      STAR.map(([across, up]) => {
        const s = 0.52 + across
        return view.project(
          ribs[0].x + (end.x - ribs[0].x) * s + end.nx * lifted,
          up,
          ribs[0].z + (end.z - ribs[0].z) * s + end.nz * lifted,
        )
      }),
    )
    draw.closePath()
    draw.fillStyle = css(core)
    draw.fill()
  }

  /** The back of the binding, between the two covers. */
  function paintSpine(target: CanvasRenderingContext2D, view: View, pose: BookPose, colors: PageColors) {
    const [back, front] = [0, COVER].map((index) => ribsOf(pose, index, 1)[0])
    const tall = HALF * 1.025
    trace(target, [
      view.project(back.x, -tall, back.z - 0.03),
      view.project(back.x, tall, back.z - 0.03),
      view.project(front.x, tall, front.z + 0.03),
      view.project(front.x, -tall, front.z + 0.03),
    ])
    target.fillStyle = css(shade(colorAt(colors, 0.2, 0.4), 0.75))
    target.fill()
  }

  function paintBook(target: CanvasRenderingContext2D, pose: BookPose, palette: MagicBookPalette, sharp: boolean) {
    const { pages, cover, lining, core } = PALETTES[palette]
    const view = viewOf(pose, width, height, unit)
    const paint = (index: number, above: number) => {
      // under a leaf that lies close to it, only its edge shows
      const hidden = above >= 0 && above < LEAVES && Math.abs(pose.angle(index, 1) - pose.angle(above, 1)) < 0.12
      const steps = !sharp || hidden ? COARSE : FINE
      const bound = index === 0 || index === COVER
      const colors = bound ? cover : pages[(COVER - 1 - index) % pages.length]
      paintLeaf(target, view, pose, index, steps, colors, lining, core)
    }
    // Leaves never cross, so their order is known: those seen from the front cover each other from
    // the back of the book on, those seen from behind the other way round.
    const front = Array.from({ length: LEAVES }, (_, index) => {
      const [start, end] = ribsOf(pose, index, 1)
      const [dx, dz] = [end.x - start.x, end.z - start.z]
      return view.sees({ ...end, nx: -dz, nz: dx })
    })
    if (!view.fromSpine) paintSpine(target, view, pose, cover)
    for (let i = 0; i < LEAVES; i++) if (front[i]) paint(i, i + 1)
    for (let i = COVER; i >= 0; i--) if (!front[i]) paint(i, i - 1)
    if (view.fromSpine) paintSpine(target, view, pose, cover)
  }

  /** Light that the spin leaves behind, in front of the book or behind it. */
  function paintTrails(pose: BookPose, palette: MagicBookPalette, front: boolean) {
    if (!ctx || pose.speed < 0.04) return
    const view = viewOf({ ...pose, turn: 0, x: 0, squash: 1 }, width, height, unit)
    ctx.globalCompositeOperation = 'lighter'
    ctx.lineCap = 'round'
    PALETTES[palette].trails.forEach((color, i) => {
      const head = -pose.turn + i * 2.2
      const radius = 0.82 + i * 0.13
      const y = (i - 1) * 0.34
      const pieces = 40
      const path = Array.from({ length: pieces + 1 }, (_, k) => {
        const angle = head + (k / pieces) * 2.6 * pose.speed
        return { near: Math.sin(angle) > 0, at: view.project(Math.cos(angle) * radius, y, Math.sin(angle) * radius) }
      })
      // the same arc again and again, shorter, thicker and whiter: it gathers towards the head
      for (let pass = 0; pass < 9; pass++) {
        const u = pass / 8
        ctx.beginPath()
        path.slice(0, Math.ceil((pieces + 1) * (1 - u * 0.9))).forEach(({ near, at: [px, py] }, k, all) => {
          const joined = k > 0 && all[k - 1].near === front
          if (near !== front && !joined) return
          if (joined) ctx.lineTo(px, py)
          else ctx.moveTo(px, py)
        })
        ctx.strokeStyle = css(mix(color, WHITE, 0.6 * u), 0.2 * Math.min(1, pose.speed * 1.6))
        ctx.lineWidth = unit * (0.008 + 0.034 * u)
        ctx.stroke()
      }
    })
    ctx.globalCompositeOperation = 'source-over'
  }

  return {
    resize(cssWidth: number, cssHeight: number, density: number) {
      ratio = Math.min(2, density)
      width = Math.max(1, Math.round(cssWidth * ratio))
      height = Math.max(1, Math.round(cssHeight * ratio))
      unit = Math.min(width / 2.9, height / 2.5)
      for (const target of [canvas, book.canvas]) {
        target.width = width
        target.height = height
      }
      shrunk.forEach(({ canvas: small }, i) => {
        small.width = Math.max(1, Math.ceil(width / 2 ** (i + 1)))
        small.height = Math.max(1, Math.ceil(height / 2 ** (i + 1)))
      })
    },

    /** Where a point above the spine is, in CSS px, for what the book reveals. */
    above(pose: BookPose, height3d: number) {
      const [x, y] = viewOf(pose, width, height, unit).project(0, 0.05, height3d)
      return { x: x / ratio, y: y / ratio }
    },

    paint(pose: BookPose, palette: MagicBookPalette, blurred: readonly BookPose[] = []) {
      const { core } = PALETTES[palette]
      const night = ctx.createRadialGradient(width / 2, height * 0.46, 0, width / 2, height / 2, Math.hypot(width, height) * 0.56)
      night.addColorStop(0, '#171a3a')
      night.addColorStop(0.5, '#0d1026')
      night.addColorStop(1, '#070815')
      ctx.globalAlpha = 1
      ctx.fillStyle = night
      ctx.fillRect(0, 0, width, height)
      for (const [x, y, size] of SPECKS) {
        ctx.fillStyle = `rgb(200 215 255 / ${0.3 + size * 0.2})`
        ctx.beginPath()
        ctx.arc(x * width, y * height, size * ratio, 0, Math.PI * 2)
        ctx.fill()
      }

      book.ctx.clearRect(0, 0, width, height)
      // the shutter is open for a part of the frame: fast turns leave a soft copy behind
      blurred.forEach((before, i) => {
        paintBook(book.ctx, before, palette, false)
        book.ctx.globalCompositeOperation = 'destination-in'
        book.ctx.fillStyle = `rgb(0 0 0 / ${0.4 + 0.12 * i})`
        book.ctx.fillRect(0, 0, width, height)
        book.ctx.globalCompositeOperation = 'source-over'
      })
      paintBook(book.ctx, pose, palette, true)

      // Bloom: the book shrunk and stretched back. Halving step by step is as smooth as
      // `imageSmoothingQuality = 'high'`, which costs most of a frame. Copies for the halo are nudged
      // in nine directions, or it shows the squares it was made from.
      shrunk.reduce<HTMLCanvasElement>((source, { canvas: small, ctx: draw }, i) => {
        const taps = i < 2 ? [[0, 0] as const] : TAPS
        draw.clearRect(0, 0, small.width, small.height)
        draw.globalCompositeOperation = 'lighter'
        draw.globalAlpha = 1 / taps.length
        for (const [dx, dy] of taps) draw.drawImage(source, dx, dy, small.width, small.height)
        return small
      }, book.canvas)
      const shine = (strength: number) => {
        halos.forEach(({ canvas: small }, i) => {
          ctx.globalAlpha = strength * [0.3, 0.45, 0.6][i]
          ctx.drawImage(small, 0, 0, width, height)
        })
        ctx.globalAlpha = 1
      }

      ctx.globalCompositeOperation = 'lighter'
      shine(0.65 + 0.45 * pose.glow)
      ctx.globalCompositeOperation = 'source-over'
      paintTrails(pose, palette, false)
      ctx.drawImage(book.canvas, 0, 0)
      paintTrails(pose, palette, true)
      ctx.globalCompositeOperation = 'screen'
      shine(0.14 + 0.12 * pose.glow)

      // the light in the spine: warm and brightest in the middle, so the eye goes there
      const view = viewOf(pose, width, height, unit)
      const [x, y] = view.project(0, 0, 0.12)
      const strength = pose.open
      const light = ctx.createRadialGradient(x, y, 0, x, y, unit * 0.85)
      light.addColorStop(0, css(core, 0.5 * strength))
      light.addColorStop(0.2, css(core, 0.26 * strength))
      light.addColorStop(0.45, css(core, 0.07 * strength))
      light.addColorStop(0.7, css(core, 0.015 * strength))
      light.addColorStop(1, css(core, 0))
      ctx.fillStyle = light
      ctx.fillRect(0, 0, width, height)

      ctx.globalCompositeOperation = 'overlay'
      ctx.globalAlpha = 0.3
      if (grain) {
        ctx.fillStyle = grain
        ctx.fillRect(0, 0, width, height)
      }
      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = 'source-over'
    },
  }
}

export type Painter = ReturnType<typeof createPainter>
