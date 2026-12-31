import type { MacBookSize } from '../macbook-pro.types'

/*
 * Everything is in millimetres. Width, depth, height and the display come from Apple's tech specs
 * (apple.com/de/macbook-pro/proled-xdr-display/specs, read on 31 December 2026): the display is
 * its pixel count at 254 ppi. The ports are measured on the side views of that page. The rest
 * (radii, thickness of the lid, keys, trackpad) is estimated from product pictures.
 */

export type Dimensions = {
  width: number
  depth: number
  height: number
  /** Corner radius seen from above. */
  corner: number
  lid: number
  display: { width: number; height: number; pixels: readonly [number, number]; inches: number }
  trackpad: { width: number; depth: number }
  /** From the back edge to the keyboard well, and from the well to the trackpad. */
  keyboardBack: number
  trackpadGap: number
}

export const DIMENSIONS: Record<MacBookSize, Dimensions> = {
  '14': {
    width: 310.8,
    depth: 216.3,
    height: 15,
    corner: 11.5,
    lid: 3.9,
    display: { width: 302.4, height: 198.6, pixels: [3024, 1986], inches: 14.2 },
    trackpad: { width: 130, depth: 80.5 },
    keyboardBack: 13.5,
    trackpadGap: 3.6,
  },
  '16': {
    width: 355.5,
    depth: 244.2,
    height: 16,
    corner: 12.5,
    lid: 4.1,
    display: { width: 347.2, height: 226.6, pixels: [3472, 2266], inches: 16.3 },
    trackpad: { width: 160, depth: 100 },
    keyboardBack: 22,
    trackpadGap: 4,
  },
}

/** The rubber feet, the air between closed lid and deck, and the frame around the display. */
export const FEET = 0.7
export const LID_GAP = 0.5
export const BEZEL = 4.2
/** Radius of the base's lower edge. */
export const BASE_EDGE = 3
/** The camera's cut-out in the display: a pill near its upper edge. */
export const CAMERA = { width: 10, height: 4.4, fromTop: 2.6 } as const

/** Height of the deck (the surface the keys sit in) over the table. */
export const deckHeight = (d: Dimensions) => d.height - d.lid - LID_GAP

/**
 * One port on a side wall. `from` is its middle's distance from the back edge, `up` its middle's
 * height over the table.
 */
export type Port = {
  name: string
  kind: 'magsafe' | 'usb-c' | 'jack' | 'hdmi' | 'sd'
  from: number
  width: number
  height: number
}

export const PORT_HEIGHT = 7.4
export const PORTS: Record<'left' | 'right', readonly Port[]> = {
  left: [
    { name: 'MagSafe 3', kind: 'magsafe', from: 27.5, width: 18, height: 3.6 },
    { name: 'Thunderbolt 5', kind: 'usb-c', from: 46.7, width: 8.8, height: 2.9 },
    { name: 'Thunderbolt 5', kind: 'usb-c', from: 61.8, width: 8.8, height: 2.9 },
    { name: '3.5 mm headphone jack', kind: 'jack', from: 75, width: 4, height: 4 },
  ],
  right: [
    { name: 'HDMI', kind: 'hdmi', from: 27.5, width: 15, height: 5 },
    { name: 'Thunderbolt 5', kind: 'usb-c', from: 46.3, width: 8.8, height: 2.9 },
    { name: 'SDXC card slot', kind: 'sd', from: 71, width: 26.5, height: 2.4 },
  ],
}
/** The air slit low on each side: where it starts from the back, and how long it is. */
export const VENT = { from: 92, length: 96, height: 1, up: FEET + BASE_EDGE + 0.5 } as const
