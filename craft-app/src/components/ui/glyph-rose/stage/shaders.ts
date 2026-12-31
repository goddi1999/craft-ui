import { GRID } from './alphabet'
import { DRIFT, FLIGHT } from '../glyph-rose.constants'
import { LETTER } from './lay-text'
import { COLUMNS, ROWS } from './sheets'

const float = (value: number) => value.toFixed(4)

/** Reads the curved sheets, and lights them from above. Shared by the letters and their ground. */
const SURFACE = /* glsl */ `
  uniform sampler2D points;
  uniform float time;
  uniform float bloom;
  uniform vec3 petalColor;
  uniform vec3 leafColor;

  const vec2 CELL = vec2(${float(1 / (COLUMNS - 1))}, ${float(1 / (ROWS - 1))});

  vec3 pointAt(float sheet, vec2 place) {
    vec2 grid = clamp(place, 0.0, 1.0) / CELL;
    ivec2 cell = ivec2(min(floor(grid), vec2(${COLUMNS - 2}.0, ${ROWS - 2}.0)));
    vec2 part = grid - vec2(cell);
    ivec2 at = ivec2(cell.x, int(sheet) * ${ROWS} + cell.y);
    vec3 a = mix(texelFetch(points, at, 0).xyz, texelFetch(points, at + ivec2(1, 0), 0).xyz, part.x);
    vec3 b = mix(texelFetch(points, at + ivec2(0, 1), 0).xyz, texelFetch(points, at + ivec2(1, 1), 0).xyz, part.x);
    return mix(a, b, part.y);
  }

  vec3 unit(vec3 v, vec3 otherwise) {
    float size = length(v);
    return size > 1e-5 ? v / size : otherwise;
  }

  /** The way along the text and the way across it, over two cells. */
  void slopes(float sheet, vec2 place, out vec3 along, out vec3 across) {
    vec2 low = max(place - CELL, 0.0);
    vec2 high = min(place + CELL, 1.0);
    along = (pointAt(sheet, vec2(high.x, place.y)) - pointAt(sheet, vec2(low.x, place.y))) / (high.x - low.x);
    across = (pointAt(sheet, vec2(place.x, high.y)) - pointAt(sheet, vec2(place.x, low.y))) / (high.y - low.y);
  }

  /** The whole plant leans in the air, most at the top; the flower breathes. */
  vec3 alive(vec3 p, float isPetal) {
    p.xz *= 1.0 + isPetal * 0.008 * sin(time * 1.6);
    float lever = smoothstep(-2.0, 0.9, p.y);
    p.x += lever * 0.035 * sin(time * 0.9);
    p.z += lever * 0.02 * sin(time * 0.63 + 1.0);
    return p;
  }

  vec3 lit(vec3 home, vec3 normal, vec3 toEye, vec2 place, float isPetal) {
    if (dot(normal, toEye) < 0.0) normal = -normal;
    float light = dot(normal, normalize(vec3(-0.4, 0.8, 0.95))) * 0.5 + 0.5;
    // deep inside a flower there is little light
    float depth = mix(1.0, smoothstep(0.0, 0.8, place.y), isPetal);
    float amount = (0.04 + 0.96 * pow(light, 2.4)) * mix(0.16, 1.0, depth);
    // the edge of a petal catches the light, which tells the layers apart
    amount += isPetal * 0.42 * smoothstep(0.84, 1.0, place.y);
    // the open flower keeps the light from what is right under it
    float under = smoothstep(-1.1, -0.15, home.y) * (1.0 - smoothstep(0.9, 1.5, length(home.xz)));
    amount *= 1.0 - (1.0 - isPetal) * bloom * under * 0.8;
    vec3 base = mix(leafColor, petalColor, isPetal);
    vec3 bright = mix(base, vec3(1.0), 0.18);
    return mix(base * amount, bright, smoothstep(0.6, 1.05, amount) * 0.8);
  }
`

export const LETTER_VERTEX = /* glsl */ `
  ${SURFACE}
  attribute vec4 place;
  attribute vec4 life;
  attribute float rest;
  varying vec2 vUv;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec2 at = place.yz;
    vec3 along, across;
    vec3 home = pointAt(place.x, at);
    slopes(place.x, at, along, across);
    vec3 right = unit(along, vec3(1.0, 0.0, 0.0));
    vec3 normal = unit(cross(right, across), vec3(0.0, 0.0, 1.0));
    vec3 up = cross(normal, right);
    float isPetal = step(0.5, life.w);
    float isLoose = step(1.5, life.w);

    // letters of a closed bud stand closer, so they are smaller
    float size = ${float(LETTER)} * clamp(length(along) / max(rest, 1e-4), 0.45, 1.0);
    vec3 color = lit(home, normal, cameraPosition - home, at, isPetal);
    vec3 position3;
    float settled;

    if (isLoose > 0.5) {
      // peel off, rise and fade, again and again
      float since = time - life.x;
      float age = mod(since, ${float(DRIFT.life)});
      float share = age / ${float(DRIFT.life)};
      vec3 wind = vec3(sin(age * 1.6 + life.y * 6.3), 0.0, cos(age * 1.3 + life.z * 6.3)) * 0.09 * age;
      position3 = home + normal * (0.04 + 0.2 * age) + wind + vec3(0.0, (0.06 + 0.05 * age) * age, 0.0);
      settled = 1.0 - smoothstep(0.0, 0.35, share);
      vAlpha = step(0.0, since) * smoothstep(0.0, 0.06, share) * (1.0 - smoothstep(0.55, 1.0, share));
      color = mix(petalColor, color, settled);
    } else {
      float flight = mix(${float(FLIGHT.green)}, ${float(FLIGHT.petals)}, isPetal);
      float share = clamp((time - life.x) / flight, 0.0, 1.0);
      float eased = 1.0 - pow(1.0 - share, 3.0);
      float turn = life.y * 6.2832;

      // petals come up around the stem, green letters gather from close by
      float y = mix(-1.9, -0.35, life.z);
      vec3 stream = vec3(0.22 * sin(0.9 * y), y, 0.0) + vec3(sin(turn), 0.0, cos(turn)) * mix(0.12, 0.5, fract(life.z * 7.0));
      vec3 near = home + vec3(sin(turn) * 0.2, -0.22 * life.z - 0.05, cos(turn) * 0.2);
      vec3 start = mix(near, stream, isPetal);
      position3 = mix(start, home, eased);
      // an arc instead of a straight line
      float swing = sin(3.1416 * eased) * mix(0.05, 0.22, isPetal);
      position3 += vec3(cos(turn), 0.0, -sin(turn)) * swing;
      settled = smoothstep(0.75, 1.0, eased);
      vAlpha = smoothstep(0.0, 0.25, share);
      color = mix(mix(leafColor, petalColor, isPetal) * 0.42, color, settled);
    }

    // in the air a letter tumbles, on the sheet it lies flat
    float spin = life.z * 6.2832 + time * mix(-2.0, 2.0, life.y) * (1.0 - settled);
    vec3 screenRight = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
    vec3 screenUp = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
    vec3 freeRight = screenRight * cos(spin) + screenUp * sin(spin);
    vec3 freeUp = screenUp * cos(spin) - screenRight * sin(spin);
    right = unit(mix(freeRight, right, settled), freeRight);
    up = unit(mix(freeUp, up, settled), freeUp);

    vec3 world = alive(position3, isPetal) + (right * position.x + up * position.y) * size;
    vec4 view = viewMatrix * vec4(world, 1.0);
    // a hair in front of its own sheet
    view.xyz *= 1.0 - 0.012 / length(view.xyz);
    gl_Position = vAlpha <= 0.0 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * view;

    float letter = place.w;
    vec2 cell = vec2(mod(letter, ${GRID}.0), ${GRID - 1}.0 - floor(letter / ${GRID}.0));
    vUv = (cell + uv) / ${GRID}.0;
    vColor = color;
  }
`

export const LETTER_FRAGMENT = /* glsl */ `
  uniform sampler2D alphabet;
  varying vec2 vUv;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    // small letters come from a small copy of the picture, which is paler
    float ink = clamp(texture2D(alphabet, vUv).a * 1.25, 0.0, 1.0) * vAlpha;
    if (ink < 0.02) discard;
    gl_FragColor = vec4(vColor, ink);
  }
`

/** The ground under the letters: nearly black, and what hides the far side of the flower. */
export const SHEET_VERTEX = /* glsl */ `
  ${SURFACE}
  attribute vec4 sheet;
  attribute float isPetal;
  varying vec3 vColor;
  varying float vShown;

  void main() {
    vec3 along, across;
    vec3 home = pointAt(sheet.x, sheet.yz);
    slopes(sheet.x, sheet.yz, along, across);
    vec3 normal = unit(cross(along, across), vec3(0.0, 0.0, 1.0));
    vColor = lit(home, normal, cameraPosition - home, sheet.yz, isPetal);
    vShown = smoothstep(0.0, 0.5, time - sheet.w);
    gl_Position = projectionMatrix * viewMatrix * vec4(alive(home, isPetal), 1.0);
  }
`

export const SHEET_FRAGMENT = /* glsl */ `
  varying vec3 vColor;
  varying float vShown;

  void main() {
    if (vShown < 0.5) discard;
    gl_FragColor = vec4(vColor * 0.09, 1.0);
  }
`
