import { DIMENSIONS, PORTS } from './geometry/dimensions'
import type { MacBookSize, MacBookView, SpecRow } from './macbook-pro.types'

/*
 * The spec sheets, in English, from Apple's tech specs for the MacBook Pro with PROLED XDR display
 * (apple.com/de/macbook-pro/proled-xdr-display/specs, read on 31 December 2026).
 */

type Part = Exclude<MacBookView, 'closing'>

export const PARTS: readonly { view: Part; label: string; title: string }[] = [
  { view: 'hero', label: 'Overview', title: 'Overview' },
  { view: 'display', label: 'Display', title: 'Display' },
  { view: 'keyboard', label: 'Keyboard', title: 'Keyboard and trackpad' },
  { view: 'ports-left', label: 'Left ports', title: 'Left side' },
  { view: 'ports-right', label: 'Right ports', title: 'Right side' },
  { view: 'lid', label: 'Lid', title: 'Finish' },
  { view: 'size', label: 'Size', title: 'Size and weight' },
]

const OWN: Record<MacBookSize, { chip: string; battery: string; weight: string; video: string }> = {
  '14': {
    chip: 'M5 Pro (15 or 18 cores) or M5 Max (18 cores)',
    battery: '72.6 Wh lithium-polymer',
    weight: '1.38 kg (M5 Pro), 1.40 kg (M5 Max)',
    video: 'Up to 22 hours of video streaming',
  },
  '16': {
    chip: 'M5 Pro or M5 Max, both with 18 cores',
    battery: '100 Wh lithium-polymer',
    weight: '1.82 kg (M5 Pro), 1.84 kg (M5 Max)',
    video: 'Up to 24 hours of video streaming',
  },
}

const centimetres = (millimetres: number) => `${(millimetres / 10).toFixed(2)} cm`
const row = (label: string, value: string): SpecRow => ({ label, value })
const ports = (side: 'left' | 'right') =>
  // listed from the back of the notebook to the front, as they sit on the wall
  PORTS[side].map((port, index) => row(`${index + 1}`, port.name))

/** The rows of one part's sheet, for one of the two sizes. */
export function specsOf(view: Part, size: MacBookSize): SpecRow[] {
  const d = DIMENSIONS[size]
  const own = OWN[size]
  const [across, down] = d.display.pixels

  switch (view) {
    case 'hero':
      return [
        row('Chip', own.chip),
        row('Storage', '2, 4, 8 or 16 TB SSD'),
        row('Battery', own.battery),
        row('Battery life', own.video),
        row('Wireless', 'Wi-Fi 7, Bluetooth 6, Thread'),
        row('Camera', '12 MP Center Stage, 1080p video'),
        row('Audio', 'Six speakers, three microphones'),
      ]
    case 'display':
      return [
        row('Panel', `${d.display.inches}″ tandem OLED`),
        row('Resolution', `${across} × ${down} at 254 ppi`),
        row('Picture area', `${centimetres(d.display.width)} × ${centimetres(d.display.height)}`),
        row('Brightness', '1,000 nits sustained, 2,000 nits peak'),
        row('Contrast', '10,000,000:1'),
        row('Colour', '1 billion colours, P3 and Adobe RGB'),
        row('Refresh rate', 'ProMotion, 10 to 120 Hz'),
        row('Touch', 'Multi-Touch gestures, Dynamic Island'),
      ]
    case 'keyboard':
      return [
        row('Keyboard', 'Backlit Magic Keyboard'),
        row('Keys', '78 (ANSI) or 79 (ISO)'),
        row('Function row', '12 full-height keys'),
        row('Sign-in', 'Touch ID'),
        row('Sensor', 'Ambient light'),
        row('Trackpad', 'Force Touch, pressure-sensitive'),
      ]
    case 'ports-left':
      return [...ports('left'), row('Charging', 'MagSafe 3 or any Thunderbolt port')]
    case 'ports-right':
      return [...ports('right'), row('Thunderbolt 5', 'Up to 120 Gbit/s, DisplayPort 2.1')]
    case 'lid':
      return [
        row('Finishes', 'Space Black, Silver'),
        row('Body', 'Aluminium'),
        row('Display glass', 'Anti-reflective, optional nano-texture'),
      ]
    case 'size':
      return [
        row('Height', centimetres(d.height)),
        row('Width', centimetres(d.width)),
        row('Depth', centimetres(d.depth)),
        row('Weight', own.weight),
      ]
  }
}
