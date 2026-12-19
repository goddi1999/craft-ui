import type { FilmStage } from '@/hooks/use-film'
import { FILM_FONT, paint } from '@/lib/film'
import { createShaderStage } from '@/lib/shader-stage'

import { frameAt } from './noise-scanner.motion'
import type { ScannerContent } from './noise-scanner.types'

/** The film is laid out on a stage of this size. */
const WIDTH = 1920
const HEIGHT = 1080

export const DEFAULT_CONTENT: ScannerContent = {
  word: 'Craft Store',
  tile: 'app',
  sentence: ['Every app in the gallery', 'is scanned for mistakes through', 'automated and human review', 'so your build stays secure.'],
  accent: 'mistakes',
  tagline: 'There’s more to craft',
}

const SHADER = `#version 300 es
precision highp float;
uniform vec2 size;
uniform sampler2D page, pageBefore;
uniform vec2 beam;      // its left and right edge
uniform float frame, kind, shift;
uniform float before;   // right edge of the pass that is still leaving
out vec4 result;
float dice(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973));
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
float edge(float x) { return 1./(1. + exp(-x/23.)); }
// how likely a grain is to be lit at x
float glow(float x, vec2 b) { return edge(x - b.x) * edge(b.y - x) * 1.08; }
void main() {
  vec2 p = vec2(gl_FragCoord.x, size.y - gl_FragCoord.y) * ${WIDTH}. / size.x;
  vec2 grain = floor(p/3.);
  // each grain row is a little ahead or behind, so the edge frays in streaks
  float row = (dice(vec2(grain.y, frame)) - .5) * 26.;
  float chance = dice(grain + frame*vec2(17.3, 9.1));
  float x = p.x + row;
  float ink = texture(page, p/vec2(${WIDTH}., ${HEIGHT}.)).a;
  float lit = smoothstep(0., .07, glow(x, beam) - chance);
  // letters are cut out of the beam: inside them it runs ahead, or leaves them behind it
  float inside = kind < .5 ? smoothstep(0., .07, glow(x - shift, beam) - chance)
                           : smoothstep(0., .07, edge(beam.x + shift - x)*1.08 - chance);
  float c = mix(lit, inside, ink);
  if (before < 4000.) {
    vec2 old = vec2(before - 555., before);
    float last = texture(pageBefore, p/vec2(${WIDTH}., ${HEIGHT}.)).a;
    c = max(c, smoothstep(0., .07, glow(x - shift*last, old) - chance));
  }
  result = vec4(vec3(c*.992), 1.);
}`

type Ctx = CanvasRenderingContext2D

function write(ctx: Ctx, text: string, [x, y]: readonly [number, number], size: number, align: CanvasTextAlign = 'left') {
  ctx.font = `600 ${size}px ${FILM_FONT}`
  ctx.letterSpacing = `${-size * 0.022}px`
  ctx.textAlign = align
  ctx.fillText(text, x, y)
}

/** The largest size, up to `most`, at which every line fits the width. */
function sizeFor(ctx: Ctx, lines: readonly string[], width: number, most: number) {
  ctx.font = `600 100px ${FILM_FONT}`
  ctx.letterSpacing = '-2.2px'
  return Math.min(most, (width / Math.max(...lines.map((line) => ctx.measureText(line).width))) * 100)
}

const PAGES = {
  word: (ctx: Ctx, { word }: ScannerContent) => {
    const size = sizeFor(ctx, [word], 1560, 290)
    write(ctx, word, [WIDTH / 2, HEIGHT / 2 + size * 0.35], size, 'center')
  },
  tiles: (ctx: Ctx, { tile }: ScannerContent) => {
    const step = sizeFor(ctx, [tile], 400, 190) * 2.5
    for (let row = 0; row < 5; row++)
      for (let x = row % 2 ? -step / 2 : 0; x < WIDTH + step; x += step) write(ctx, tile, [x, 188 + row * 202], step / 2.5)
  },
  sentence: (ctx: Ctx, { sentence }: ScannerContent) => {
    const size = sizeFor(ctx, sentence, 1570, 124)
    const top = HEIGHT / 2 - ((sentence.length - 1) / 2) * size * 0.95 + size * 0.36
    for (const [i, line] of sentence.entries()) write(ctx, line, [175, top + i * size * 0.95], size)
  },
  /** The sentence again, with the marked word cut into strips that slipped sideways. */
  glitch: (ctx: Ctx, content: ScannerContent) => {
    PAGES.sentence(ctx, content)
    const { sentence, accent } = content
    const row = sentence.findIndex((line) => accent !== '' && line.includes(accent))
    if (row < 0) return
    const size = sizeFor(ctx, sentence, 1570, 124)
    write(ctx, '', [0, 0], size)
    const left = 175 + ctx.measureText(sentence[row].slice(0, sentence[row].indexOf(accent))).width
    const width = ctx.measureText(accent).width
    const top = HEIGHT / 2 + (row - (sentence.length - 1) / 2) * size * 0.95 - size / 2
    const copy = paint(WIDTH, HEIGHT, (other) => other.drawImage(ctx.canvas, 0, 0))
    ctx.clearRect(left - 4, top, width + 8, size * 1.05)
    for (const [i, slip] of [-9, 13, -5, 18, -14, 6].entries()) {
      const [y, height] = [top + (i * size * 1.05) / 6, (size * 1.05) / 6]
      ctx.drawImage(copy, left - 4, y, width + 8, height, left - 4 + slip, y, width + 8, height)
    }
  },
  tagline: (ctx: Ctx, { tagline }: ScannerContent) => write(ctx, tagline, [WIDTH / 2, HEIGHT / 2 + 18], 52, 'center'),
  mark: (ctx: Ctx) => {
    // four petals around a centre
    ctx.translate(WIDTH / 2, HEIGHT / 2)
    for (let i = 0; i < 4; i++) {
      ctx.rotate(Math.PI / 2)
      ctx.fill(new Path2D('M0 0C-64 -18 -62 -84 0 -84C62 -84 64 -18 0 0Z'))
    }
  },
}

export function createStage(canvas: HTMLCanvasElement, content: ScannerContent): FilmStage | null {
  const stage = createShaderStage(canvas)
  if (!stage) return null
  const painted = (name: keyof typeof PAGES) =>
    paint(WIDTH, HEIGHT, (ctx) => {
      ctx.fillStyle = '#fff'
      PAGES[name](ctx, content)
    })
  return {
    ...stage,
    draw(time) {
      const { page, pageBefore, uniforms } = frameAt(time)
      for (const name of [page, pageBefore]) if (!stage.has(name)) stage.upload(name, painted(name))
      stage.draw(SHADER, uniforms, { page, pageBefore })
    },
  }
}
