import type { FilmStage } from '@/hooks/use-film'
import { FILM_FONT, paint } from '@/lib/film'
import { createShaderStage } from '@/lib/shader-stage'

import { frameAt } from './iris-shutter.motion'
import type { ShutterContent } from './iris-shutter.types'

/** The film is laid out on a stage of this size. */
const WIDTH = 1920
const HEIGHT = 1080

export const DEFAULT_CONTENT: ShutterContent = {
  words: ['', 'Extra', 'layers', 'of security'],
  sentence: ['Lost Device Protection', 'adds extra layers of security', 'for your account in case your', 'phone is lost or taken.'],
  tagline: 'There’s more to craft',
}

const SHADER = `#version 300 es
precision highp float;
uniform vec2 size;
uniform sampler2D front, next;
uniform float slide, zoom, fade, behind, last;
out vec4 result;
#define BLADES 11
const float R = 387.;         // the opening of the ring
const float BOW = 1500.;      // radius of a blade's edge
const float STEP = 6.2831853/float(BLADES);

float dice(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233)))*43758.5453); }
// the room: light falls from above
vec3 room(vec2 p) {
  vec2 q = p/vec2(960., 540.);
  float top = exp(-dot((q - vec2(0., -1.25))*vec2(1.25, .95), (q - vec2(0., -1.25))*vec2(1.25, .95))*1.15);
  return mix(vec3(.072, .062, .084), vec3(.40, .385, .445), top) * (1. - .35*smoothstep(.2, 1.1, q.y));
}
vec3 bare(vec2 p) {
  vec2 q = (p - vec2(-120., -720.))/vec2(1150., 900.);
  return mix(vec3(.004), vec3(.40, .39, .45), exp(-dot(q, q)*2.1));
}
// where a point lay on blade i before the blade slid aside; z is how far it is from the blade's edge
vec3 blade(vec2 p, int i, float open) {
  float a = float(i)*STEP + .35;
  vec2 across = vec2(-sin(a), -cos(a));
  // the print keeps its upright place on the blade: blades slide, they do not turn
  vec2 q = p - across*open*R;
  return vec3(q, BOW - length(q - across*BOW));
}
// a closed or opening lens; a is 0 where one can look through
vec4 lens(vec2 p, sampler2D words, float open, float shown, float px) {
  float r = length(p);
  vec3 c = room(p);
  // the ring: a step down with a bright lip, and two scored lines
  float up = -p.y/max(r, 1.);
  c *= 1. - .5*(1. - smoothstep(0., 20., abs(r - R - 8.)))*(.6 + .4*up);
  c += .045*(1. - smoothstep(0., 8., abs(r - R - 3.)))*max(-up, 0.);
  c = mix(c, vec3(.02), smoothstep(px*1.2 + .8, 0., abs(r - 416.))*.75 + smoothstep(px*1.2 + .8, 0., abs(r - 445.))*.55);
  c += .05*smoothstep(3., 0., abs(r - 419.))*(.4 + .6*up);
  // two small notches to line the ring up with
  vec2 m = vec2(abs(p.x) - 411., p.y);
  c = mix(c, vec3(.01), step(abs(m.y), 10. - abs(m.x)*1.1)*step(0., m.x)*step(m.x, 9.));
  if (r > R) return vec4(c, 1.);

  vec3 mine = vec3(0.), over = vec3(0.);
  int which = -1;
  for (int i = 0; i < BLADES; i++) {
    vec3 b = blade(p, i, open);
    vec3 n = blade(p, (i + 1) % BLADES, open);
    // each blade lies on the one before it, and under the one after it
    if (b.z >= 0. && n.z < 0.) { mine = b; over = n; which = i; break; }
  }
  if (which < 0) return vec4(0.);
  float a = float(which)*STEP + .35 + STEP*.5;
  float facing = .5 + .5*sin(a + .5);
  vec3 steel = room(p*.82 + vec2(0., 60.))*mix(.62, .86, facing);
  steel *= .86 + .14*smoothstep(0., 160., mine.z);
  // a thin light along its own edge, the shadow of the next blade along the other
  float far = smoothstep(30., 140., r);
  steel += mix(.10, .035, facing)*smoothstep(3.5, 0., mine.z)*mix(.25, 1., far);
  steel *= 1. - .72*smoothstep(13., 0., -over.z)*mix(.25, 1., far);
  steel *= 1. - .55*smoothstep(26., 0., R - r);
  vec2 uv = mine.xy/vec2(1920., 1080.) + .5;
  float ink = texture(words, uv).a;
  // printed on the blades, so their shade lies on the letters as well
  float paper = mix(.97, 1., facing) - .09*smoothstep(26., 0., -over.z) - (1. - shown)*.45;
  c = mix(steel, vec3(paper, paper, paper*1.012), ink);
  return vec4(c, 1.);
}
void main() {
  float px = 1920./size.x;
  vec2 p = (vec2(gl_FragCoord.x, size.y - gl_FragCoord.y)*px) - vec2(960., 540.);
  vec3 c = vec3(0.);
  vec4 near = vec4(0.);
  float covers = fade;
  if (fade > 0.) near = lens(p/zoom, front, slide, fade, px/zoom);
  if (near.a*covers < 1.) {
    vec2 q = p/behind;
    if (last > .5) {
      c = bare(q);
      vec2 uv = q/vec2(1920., 1080.) + .5;
      float shadow = textureLod(next, uv - vec2(.0035, .009), 3.5).a;
      c *= 1. - .75*shadow;
      float ink = texture(next, uv).a;
      c = mix(c, vec3(mix(.95, .80, smoothstep(-260., 260., q.y))), ink);
    } else c = lens(q, next, 0., 1., px/behind).rgb;
    // the blades in front keep the light out
    c *= mix(.85, 1., smoothstep(.05, .35, slide));
  }
  c = mix(c, near.rgb, near.a*covers);
  result = vec4(c + (dice(gl_FragCoord.xy) - .5)/255., 1.);
}`

const TAGLINE = `#version 300 es
precision highp float;
uniform vec2 size;
uniform sampler2D front;
out vec4 result;
void main() { result = vec4(vec3(texture(front, vec2(gl_FragCoord.x, size.y - gl_FragCoord.y)/size).a), 1.); }`

type Ctx = CanvasRenderingContext2D

function write(ctx: Ctx, lines: readonly string[], width: number, most: number) {
  ctx.textAlign = 'center'
  ctx.font = `600 100px ${FILM_FONT}`
  ctx.letterSpacing = '-2px'
  const size = Math.min(most, (width / Math.max(...lines.map((line) => ctx.measureText(line).width))) * 100)
  ctx.font = `600 ${size}px ${FILM_FONT}`
  ctx.letterSpacing = `${-size * 0.02}px`
  for (const [i, line] of lines.entries())
    ctx.fillText(line, WIDTH / 2, HEIGHT / 2 + size * 0.35 + (i - (lines.length - 1) / 2) * size * 0.98)
}

/** A solid flower: a shape that still reads when the blades cut it up. */
function mark(ctx: Ctx) {
  ctx.translate(WIDTH / 2, HEIGHT / 2)
  ctx.scale(0.82, 0.82)
  for (let i = 0; i < 6; i++) {
    ctx.rotate(Math.PI / 3)
    ctx.fill(new Path2D('M0 0C-72 -30 -62 -108 0 -108C62 -108 72 -30 0 0Z'))
  }
}

export function createStage(canvas: HTMLCanvasElement, content: ShutterContent): FilmStage | null {
  const stage = createShaderStage(canvas)
  if (!stage) return null
  const { words, sentence, tagline } = content
  const keep = (name: string, draw: (ctx: Ctx) => void) =>
    stage.upload(
      name,
      paint(WIDTH, HEIGHT, (ctx) => {
        ctx.fillStyle = '#fff'
        draw(ctx)
      }),
    )
  for (const [i, word] of words.entries())
    keep(`lens-${i}`, word === '' ? mark : (ctx) => write(ctx, [word], 525, 196))
  keep(`lens-${words.length}`, (ctx) => write(ctx, sentence, 1570, 124))
  keep('tagline', (ctx) => write(ctx, [tagline], 1200, 52))
  return {
    ...stage,
    draw(time) {
      const { tagline: ending, lens, uniforms } = frameAt(time, words.length)
      if (ending) return stage.draw(TAGLINE, {}, { front: 'tagline' })
      stage.draw(
        SHADER,
        { ...uniforms, last: lens === words.length - 1 ? 1 : 0 },
        { front: `lens-${lens}`, next: `lens-${lens + 1}` },
      )
    },
  }
}
