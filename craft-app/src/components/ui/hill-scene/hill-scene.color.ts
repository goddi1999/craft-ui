/*
 * Colours as the eye sorts them (OKLCH): `l` is how light, 0 to 1, `c` how strong, 0 to about 0.3,
 * and `h` the hue in degrees. A theme can be worked out in it: the same step looks the same size
 * in yellow and in blue.
 */
export type Oklch = { l: number; c: number; h: number }

const toLinear = (value: number) =>
  value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
const toGamma = (value: number) =>
  value <= 0.0031308 ? value * 12.92 : 1.055 * value ** (1 / 2.4) - 0.055

export const clamp = (value: number, least: number, most: number) =>
  Math.min(most, Math.max(least, value))

/** Reads `#rrggbb`. */
export function toOklch(hex: string): Oklch {
  const [r, g, b] = [1, 3, 5].map((at) =>
    toLinear(Number.parseInt(hex.slice(at, at + 2), 16) / 255),
  )
  const long = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const middle = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const short = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  const l = 0.2104542553 * long + 0.793617785 * middle - 0.0040720468 * short
  const a = 1.9779984951 * long - 2.428592205 * middle + 0.4505937099 * short
  const d = 0.0259040371 * long + 0.7827717662 * middle - 0.808675766 * short
  return { l, c: Math.hypot(a, d), h: ((Math.atan2(d, a) * 180) / Math.PI + 360) % 360 }
}

function toChannels({ l, c, h }: Oklch) {
  const angle = (h * Math.PI) / 180
  const [a, b] = [c * Math.cos(angle), c * Math.sin(angle)]
  const long = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const middle = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const short = (l - 0.0894841775 * a - 1.291485548 * b) ** 3
  return [
    4.0767416621 * long - 3.3077115913 * middle + 0.2309699292 * short,
    -1.2684380046 * long + 2.6097574011 * middle - 0.3413193965 * short,
    -0.0041960863 * long - 0.7034186147 * middle + 1.707614701 * short,
  ]
}

/** `#rrggbb`. A colour no screen can show gets paler, not another hue. */
export function toHex(color: Oklch) {
  const l = clamp(color.l, 0, 1)
  let c = color.c
  const fits = () => toChannels({ l, c, h: color.h }).every((v) => v > -0.0005 && v < 1.0005)
  while (c > 0.001 && !fits()) c *= 0.95
  const channels = toChannels({ l, c, h: color.h }).map((value) =>
    Math.round(toGamma(clamp(value, 0, 1)) * 255)
      .toString(16)
      .padStart(2, '0'),
  )
  return `#${channels.join('')}`
}

/** Any CSS colour as `#rrggbb`, or null when the browser cannot read it. */
export function readColor(css: string) {
  if (/^#[\da-f]{6}$/i.test(css)) return css
  if (typeof CSS === 'undefined' || !CSS.supports('color', css)) return null
  const context = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
  if (!context) return null
  context.fillStyle = css
  context.fillRect(0, 0, 1, 1)
  const [r, g, b] = context.getImageData(0, 0, 1, 1).data
  return `#${[r, g, b].map((value) => value.toString(16).padStart(2, '0')).join('')}`
}
