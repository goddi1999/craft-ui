import { GLOW_COLORS, LENS_CUT } from '../vr-glasses.constants'

const number = (value: number) => value.toFixed(4)

/** `#rrggbb` as a GLSL colour, as it is on the screen. */
const color = (hex: string) =>
  `vec3(${[1, 3, 5].map((at) => number(parseInt(hex.slice(at, at + 2), 16) / 255)).join(', ')})`

/** Colours that flow round a border. `at` is seen from the middle, `clock` in seconds. */
export const GLOW_GLSL = /* glsl */ `
  vec3 flowingGlow(vec2 at, float clock) {
    float turn = atan(at.y, at.x);
    float place = turn + clock * 1.5 + 0.5 * sin(turn * 2.0 - clock * 1.1);
    vec3 cool = mix(${color(GLOW_COLORS[0])}, ${color(GLOW_COLORS[1])}, 0.5 + 0.5 * sin(place));
    vec3 warm = mix(${color(GLOW_COLORS[2])}, ${color(GLOW_COLORS[3])}, 0.5 + 0.5 * sin(place + 1.6));
    // brighter on one side, and that side travels
    float power = 0.55 + 0.45 * sin(turn - clock * 2.2);
    return mix(cool, warm, 0.5 + 0.5 * sin(place + 3.1)) * power;
  }
`

/** The same lens as in the model, for both shaders that draw one. `p.x` points away from the nose. */
export const LENS_GLSL = /* glsl */ `
  float lensRadius(vec2 p) {
    vec2 way = p / max(length(p), 1e-4);
    float off = acos(clamp(dot(way, vec2(${number(LENS_CUT.x)}, ${number(LENS_CUT.y)})), -1.0, 1.0));
    return 1.0 - ${number(LENS_CUT.depth)} * exp(-pow(off / ${number(LENS_CUT.width)}, 2.0));
  }

  /** Light the lens adds to the picture behind it: split colours at the edge and a pale glare. */
  vec3 lensLight(vec2 screen, float inside) {
    float rim = smoothstep(0.16, 0.0, inside);
    vec3 split = mix(vec3(0.0, 0.42, 0.46), vec3(0.5, 0.1, 0.08), smoothstep(-0.7, 0.7, screen.x));
    float glare = smoothstep(0.02, -0.02, screen.x * 0.9 + screen.y * 0.35 + 0.15)
      * smoothstep(-0.75, -0.7, screen.x * 0.9 + screen.y * 0.35);
    return split * rim * rim * 0.45 + vec3(0.05, 0.06, 0.065) * glare;
  }
`
