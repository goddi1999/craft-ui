import { NEUTRALS } from '@/lib/colors'
import { FILM_FONT } from '@/lib/film'

import { ACTIONS, STAGE } from './tinted-glass.constants'
import { FLOWERS, petalCloseUp } from './tinted-glass.flowers'

type Ctx = CanvasRenderingContext2D

/** Pictures are drawn this much larger than the stage, to stay sharp when the glass enlarges them. */
const DETAIL = 2

/** A picture and where on the stage it lies. */
export type Picture = { canvas: HTMLCanvasElement; box: readonly [number, number, number, number] }

function sheet(box: Picture['box'], draw: (ctx: Ctx) => void, detail = DETAIL): Picture {
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(box[2] * detail)
  canvas.height = Math.round(box[3] * detail)
  const ctx = canvas.getContext('2d', { willReadFrequently: detail === 1 })
  if (ctx) {
    ctx.scale(detail, detail)
    ctx.translate(-box[0], -box[1])
    draw(ctx)
  }
  return { canvas, box }
}

type Words = {
  text: string
  x: number
  /** Middle of the capitals. */
  y: number
  size: number
  weight?: number
  align?: CanvasTextAlign
  /** Stretch or squeeze the type to this width, so every font lands in the same place. */
  width?: number
}

function write(ctx: Ctx, { text, x, y, size, weight = 450, align = 'center', width }: Words) {
  ctx.font = `${weight} ${size}px ${FILM_FONT}`
  ctx.textAlign = align
  ctx.textBaseline = 'alphabetic'
  const fit = width ? width / ctx.measureText(text).width : 1
  ctx.save()
  ctx.translate(x, y + size * 0.355)
  ctx.scale(fit, 1)
  ctx.fillText(text, 0, 0)
  ctx.restore()
}

function icon(ctx: Ctx, [x, y, scale]: readonly [number, number, number], paths: readonly string[], line = 2) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(scale, scale)
  ctx.lineWidth = line
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  for (const path of paths) ctx.stroke(new Path2D(path))
  ctx.restore()
}

/** A round badge with a plus cut out of it. */
function badge(ctx: Ctx, [x, y, radius]: readonly [number, number, number]) {
  ctx.save()
  ctx.globalCompositeOperation = 'destination-out'
  ctx.beginPath()
  ctx.arc(x, y, radius * 1.22, 0, 7)
  ctx.fill()
  ctx.restore()
  ctx.beginPath()
  ctx.arc(x, y, radius, 0, 7)
  ctx.fill()
  ctx.save()
  ctx.globalCompositeOperation = 'destination-out'
  ctx.lineWidth = radius * 0.26
  ctx.lineCap = 'round'
  ctx.stroke(new Path2D(`M${x - radius * 0.55} ${y}h${radius * 1.1}M${x} ${y - radius * 0.55}v${radius * 1.1}`))
  ctx.restore()
}

const WHOLE = [0, 0, STAGE.width, STAGE.height] as const

const dialogInk = () =>
  sheet(WHOLE, (ctx) => {
    ctx.fillStyle = '#fff'
    write(ctx, { text: 'Explore new tools that will let', x: 330, y: 180, size: 39.5, weight: 400, align: 'left', width: 519 })
    write(ctx, { text: 'your apps flourish.', x: 331, y: 233, size: 39.5, weight: 400, align: 'left', width: 329 })
    write(ctx, { text: 'Cancel', x: 460, y: 361, size: 39.5, width: 125 })
    write(ctx, { text: 'Accept', x: 812, y: 361, size: 39.5, width: 128 })
    write(ctx, { text: 'Play', x: 354, y: 550, size: 39.5, align: 'left', width: 73 })
    write(ctx, { text: 'Plant Seed', x: 770, y: 550, size: 39.5, width: 196 })
    ctx.lineJoin = 'round'
    ctx.lineWidth = 4
    const play = new Path2D('M315 537 L315 564 L340 550.5 Z')
    ctx.stroke(play)
    ctx.fill(play)
  })

const clockInk = () =>
  sheet([560, 60, 340, 180], (ctx) => {
    ctx.fillStyle = '#fff'
    write(ctx, { text: 'Wed Apr 1', x: 642, y: 198, size: 29, weight: 600, width: 136 })
    ctx.fillStyle = '#fff'
    for (const [i, height] of [5, 8, 12, 16].entries()) {
      ctx.beginPath()
      ctx.roundRect(757 + i * 6.6, 127 - height, 4.8, height, 1.4)
      ctx.fill()
    }
    ctx.strokeStyle = '#fff'
    ctx.lineWidth = 3.6
    for (const radius of [15.5, 9.5]) {
      ctx.beginPath()
      ctx.arc(804, 127, radius, -Math.PI * 0.76, -Math.PI * 0.24)
      ctx.stroke()
    }
    ctx.beginPath()
    ctx.moveTo(804, 127.5)
    ctx.arc(804, 127, 5, -Math.PI * 0.76, -Math.PI * 0.24)
    ctx.fill()
    ctx.beginPath()
    ctx.roundRect(827, 111, 29, 15.5, 5)
    ctx.roundRect(857.5, 116, 2.4, 6, 1.2)
    ctx.fill()
  })

/** Distance to the edge of the strokes, for every pixel: the thickness of the glass comes from it. */
function distances(inside: Uint8Array, width: number, height: number) {
  const far = width + height
  const result = Float32Array.from(inside, (value) => (value ? far : 0))
  const near = (i: number, j: number, step: number) => {
    if (result[j] + step < result[i]) result[i] = result[j] + step
  }
  const pass = (from: number, by: 1 | -1) => {
    for (let n = 0; n < width * height; n++) {
      const i = from + n * by
      const x = i % width
      if (x > 0 && x < width - 1 && i >= width && i < width * (height - 1)) {
        near(i, i - by, 1)
        near(i, i - by * width, 1)
        near(i, i - by * (width + 1), Math.SQRT2)
        near(i, i - by * (width - 1), Math.SQRT2)
      }
    }
  }
  pass(0, 1)
  pass(width * height - 1, -1)
  return result
}

/** The digits as a field of distances: 128 is the edge, above it is inside, 4 steps for each stage px. */
function clockField(): Picture {
  const box = [420, 200, 420, 500] as const
  const detail = 1
  const drawn = sheet(
    box,
    (ctx) => {
      ctx.strokeStyle = '#fff'
      ctx.fillStyle = '#fff'
      ctx.lineWidth = 25
      ctx.lineCap = 'butt'
      ctx.lineJoin = 'round'
      // 9
      ctx.stroke(new Path2D('M548.5 432 a41.5 41.5 0 0 1 -83 0 V294 a41.5 41.5 0 0 1 83 0 V600 a41.5 41.5 0 0 1 -83 0 V536'))
      // 4
      ctx.lineJoin = 'miter'
      // the point of the 4 and the 1 is cut off flat
      ctx.miterLimit = 2
      ctx.stroke(new Path2D('M736 563 H637 L704 254 V652'))
      // 1
      ctx.stroke(new Path2D('M741 291 L790 254 V652'))
      for (const y of [368, 526]) {
        ctx.beginPath()
        ctx.arc(592, y, 14.5, 0, 7)
        ctx.fill()
      }
    },
    detail,
  )
  const ctx = drawn.canvas.getContext('2d')
  if (!ctx) return drawn
  const { width, height } = drawn.canvas
  const image = ctx.getImageData(0, 0, width, height)
  const inside = new Uint8Array(width * height)
  for (let i = 0; i < inside.length; i++) inside[i] = image.data[i * 4 + 3] > 127 ? 1 : 0
  const within = distances(inside, width, height)
  const without = distances(inside.map((value) => 1 - value), width, height)
  for (let i = 0; i < inside.length; i++) {
    const value = 128 + ((within[i] - without[i]) / detail) * 4
    image.data[i * 4] = value
    image.data[i * 4 + 1] = value
    image.data[i * 4 + 2] = value
    image.data[i * 4 + 3] = 255
  }
  ctx.putImageData(image, 0, 0)
  return drawn
}

const NOTES = 'M8.2 17.6V5.1L18.4 3.2V15.8'

const addInk = () =>
  sheet([-200, -110, 400, 220], (ctx) => {
    ctx.fillStyle = '#fff'
    ctx.strokeStyle = '#fff'
    ctx.save()
    ctx.translate(-141, -47)
    ctx.scale(4.35, 4.35)
    ctx.lineWidth = 2.5
    ctx.lineJoin = 'round'
    ctx.stroke(new Path2D(NOTES))
    ctx.beginPath()
    ctx.moveTo(8.2, 5.1)
    ctx.lineTo(18.4, 3.2)
    ctx.lineTo(18.4, 7.6)
    ctx.lineTo(8.2, 9.5)
    ctx.fill()
    for (const [x, y] of [[5.6, 18], [15.8, 16.2]]) {
      ctx.beginPath()
      ctx.ellipse(x, y, 3.5, 2.9, -0.35, 0, 7)
      ctx.fill()
    }
    ctx.restore()
    badge(ctx, [-57, -34, 21])
    write(ctx, { text: 'Add', x: -20, y: 2, size: 74, weight: 400, align: 'left', width: 143 })
  })

const LABELS: Record<string, (ctx: Ctx) => void> = {
  mail: (ctx) => {
    ctx.fill(new Path2D('M-155 3 L-111 -37 Q-105 -41 -105 -33 V-15 C-78 -14 -66 8 -66 38 Q-67 44 -71 39 C-79 23 -88 19 -105 20 V38 Q-105 46 -111 41 Z'))
    write(ctx, { text: 'Reply', x: -38, y: -1, size: 74, weight: 500, align: 'left', width: 196 })
  },
  photos: (ctx) => {
    ctx.lineWidth = 7.5
    ctx.lineCap = 'round'
    ctx.stroke(new Path2D('M-30 0H30M0 -30V30'))
  },
  flights: (ctx) => write(ctx, { text: 'Check In', x: 0, y: 2, size: 74, weight: 500, width: 306 }),
  stocks: (ctx) => {
    write(ctx, { text: 'Buy', x: -121, y: 2, size: 74, weight: 500, align: 'left', width: 133 })
    write(ctx, { text: '16', x: 37, y: 2, size: 74, weight: 500, align: 'left', width: 87 })
  },
}

const label = (page: string) =>
  sheet([-250, -110, 500, 220], (ctx) => {
    ctx.fillStyle = '#fff'
    ctx.strokeStyle = '#fff'
    LABELS[page](ctx)
  })

/** A rounded tag with its text. */
function tag(ctx: Ctx, [x, y, w, h]: readonly number[], fill: string, radius = 20) {
  ctx.fillStyle = fill
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, radius)
  ctx.fill()
}

const PAGES: Record<string, (ctx: Ctx) => void> = {
  mail: (ctx) => {
    ctx.fillStyle = NEUTRALS.jet
    const lines: [string, number, number][] = [
      ['Our initial meeting with the', 14, 546],
      ['the client to discuss changes', 101, 664],
      ['to the current layout.', 188, 226],
      ['Please share with the interior design', 364, 666],
      ['team the furniture layouts for a luxury', 451, 700],
      ['waterfront project.', 537, 204],
      ['We also need structural engineers to', 653, 608],
      ['sign off on the new openings.', 740, 560],
    ]
    for (const [text, y, right] of lines) write(ctx, { text, x: right, y, size: 61, weight: 400, align: 'right' })
  },
  photos: (ctx) => {
    ctx.fillStyle = '#000'
    ctx.fillRect(0, -20, 940, 1000)
    const blue = ctx.createLinearGradient(0, -20, 400, 250)
    blue.addColorStop(0, '#1b3346')
    blue.addColorStop(1, '#050b12')
    ctx.fillStyle = blue
    ctx.fill(new Path2D('M130 60 Q250 110 330 60 L300 245 Q220 270 180 245 Z'))
    ctx.fill(new Path2D('M420 260 Q600 60 900 30 L915 90 Q700 130 560 260 Z'))
    ctx.fillStyle = '#26060f'
    ctx.fillRect(60, -20, 260, 50)
    petalCloseUp(ctx, [0, 258, 787, 620])
    ctx.save()
    ctx.shadowColor = 'rgb(60 0 60 / 0.35)'
    ctx.shadowBlur = 16
    ctx.fillStyle = 'rgb(255 255 255 / 0.95)'
    write(ctx, { text: 'Cupertino', x: 805, y: 336, size: 68, weight: 400, align: 'right', width: 318 })
    ctx.fillStyle = 'rgb(255 255 255 / 0.8)'
    write(ctx, { text: '2w ago', x: 803, y: 406, size: 56, weight: 400, align: 'right', width: 188 })
    ctx.restore()
  },
  flights: (ctx) => {
    const arrow = (x: number, y: number, down: boolean) => {
      ctx.lineWidth = 11
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      ctx.strokeStyle = '#15130a'
      const way = down ? 1 : -1
      ctx.stroke(new Path2D(`M${x} ${y - 24 * way}L${x + 48} ${y + 24 * way}M${x + 8} ${y + 24 * way}H${x + 48}V${y - 16 * way}`))
    }
    tag(ctx, [435, 20, 311, 125], '#ecd133')
    arrow(478, 83, false)
    ctx.fillStyle = '#15130a'
    write(ctx, { text: 'A94', x: 709, y: 84, size: 84, weight: 600, align: 'right', width: 164 })
    ctx.fillStyle = '#8e8e93'
    write(ctx, { text: 'SFO • Terminal 1', x: 746, y: 210, size: 57, weight: 400, align: 'right', width: 415 })
    ctx.fillStyle = 'rgb(60 60 67 / 0.16)'
    ctx.fillRect(0, 273, 792, 3)
    tag(ctx, [214, 327, 206, 128], '#c5e2ea')
    ctx.fillStyle = '#15130a'
    ctx.beginPath()
    ctx.roundRect(250, 362, 15, 62, 8)
    ctx.roundRect(271, 357, 45, 69, 4)
    ctx.roundRect(322, 362, 15, 62, 8)
    ctx.fill()
    ctx.lineWidth = 6
    ctx.strokeStyle = '#15130a'
    ctx.strokeRect(281, 345, 25, 14)
    write(ctx, { text: '1', x: 374, y: 391, size: 78, weight: 600 })
    tag(ctx, [443, 327, 303, 124], '#ecd133')
    arrow(484, 392, true)
    ctx.fillStyle = '#15130a'
    write(ctx, { text: 'B22', x: 709, y: 391, size: 84, weight: 600, align: 'right', width: 160 })
    ctx.fillStyle = '#8e8e93'
    write(ctx, { text: 'OAX • Terminal 2', x: 746, y: 518, size: 57, weight: 400, align: 'right', width: 428 })
    ctx.fillStyle = 'rgb(60 60 67 / 0.12)'
    ctx.fillRect(0, 590, 792, 3)
  },
  stocks: (ctx) => {
    ctx.fillStyle = '#000'
    ctx.fillRect(0, -20, 940, 1000)
    const rows = [['62.52', '-0.24'], ['98.11', '-2.10'], ['27.52', '+1.62']]
    for (const [i, [price, change]] of rows.entries()) {
      const y = 97 + i * 285
      ctx.fillStyle = '#fff'
      write(ctx, { text: price, x: 746, y, size: 58, weight: 600, align: 'right', width: 136 })
      tag(ctx, [525, y + 43, 229, 88], change.startsWith('-') ? '#d10f3d' : '#1fd13d', 14)
      ctx.fillStyle = '#fff'
      write(ctx, { text: change, x: 740, y: y + 87, size: 58, weight: 600, align: 'right', width: 148 })
      ctx.fillStyle = 'rgb(255 255 255 / 0.1)'
      ctx.fillRect(0, y + 169, 784, 2)
    }
  },
}

const page = (name: string) => sheet([0, -20, 940, 1000], PAGES[name])

/** Three masks in one: red the two icons that stay, green the folder, blue the bin. */
const toolbarInk = () =>
  sheet([300, 270, 600, 200], (ctx) => {
    ctx.globalCompositeOperation = 'lighter'
    ctx.strokeStyle = '#f00'
    icon(ctx, [378.5, 327, 3.38], ['M1.2 13.2h7c.7 0 .9.5 1.1 1.2a2.8 2.8 0 0 0 5.4 0c.2-.7.4-1.2 1.1-1.2h7', 'M5.6 4.2h12.8c.9 0 1.5.4 1.9 1.1l2.2 5.6c.3.7.4 1.4.4 2.2v5.2a2.2 2.2 0 0 1-2.2 2.2H3.3a2.2 2.2 0 0 1-2.2-2.2v-5.2c0-.8.1-1.5.4-2.2l2.2-5.6c.4-.7 1-1.1 1.9-1.1Z'], 1.75)
    icon(ctx, [513, 326, 3.5], ['M15.8 6.2 7.6 14.5a1.5 1.5 0 0 0 2.1 2.1l8.9-8.9a3.2 3.2 0 0 0-4.6-4.6L4.6 12.5a5.1 5.1 0 0 0 7.2 7.2l6.6-6.6'], 1.8)
    const folder = document.createElement('canvas')
    folder.width = 400
    folder.height = 400
    const own = folder.getContext('2d')
    if (own) {
      own.scale(DETAIL, DETAIL)
      own.strokeStyle = '#0f0'
      own.fillStyle = '#0f0'
      icon(own, [34, 52, 3.3], ['M22 13.6v4.3a2.1 2.1 0 0 1-2.1 2.1H4.1A2.1 2.1 0 0 1 2 17.9V4.9a2.1 2.1 0 0 1 2.1-2.1h4.2c.7 0 1.2.3 1.6.8l.6.8c.4.5.9.8 1.6.8h5', 'M2 9.6h14.5'], 1.8)
      badge(own, [107, 70, 17])
      ctx.drawImage(folder, 600, 270, 200, 200)
    }
    ctx.strokeStyle = '#00f'
    icon(ctx, [733, 325, 3.65], ['M2.6 5.8h18.8M8.2 5.6V3.9a1.5 1.5 0 0 1 1.5-1.5h4.6a1.5 1.5 0 0 1 1.5 1.5v1.7M4.7 6l1 13.6a2 2 0 0 0 2 1.9h8.6a2 2 0 0 0 2-1.9l1-13.6M8.9 9.4l.3 8.6M12 9.4V18M15.1 9.4l-.3 8.6'], 1.7)
  })

/** Where the pictures behind the clock lie. */
export const PHOTO_BOX = [360, 60, 556, 760] as const

const photo = (index: number) => sheet(PHOTO_BOX, (ctx) => {
  ctx.setTransform(1.2, 0, 0, 1.2, 0, 0)
  const own = document.createElement('canvas')
  own.width = 620
  own.height = 848
  const inner = own.getContext('2d')
  if (!inner) return
  FLOWERS[index](inner)
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(own, 0, 0, ctx.canvas.width, ctx.canvas.height)
})

/** Everything that has to be painted, by name. Each is painted when a scene first asks for it. */
export const PICTURES: Record<string, () => Picture> = {
  dialog: dialogInk,
  clock: clockInk,
  'clock-field': clockField,
  add: addInk,
  toolbar: toolbarInk,
  ...Object.fromEntries(ACTIONS.flatMap(({ page: name }) => [[`label-${name}`, () => label(name)], [`page-${name}`, () => page(name)]])),
  ...Object.fromEntries(FLOWERS.map((_, index) => [`photo-${index}`, () => photo(index)])),
}
