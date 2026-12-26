import { PICTURE } from '../hill-scene.constants'

/** The part of the picture that a box of this shape shows, in picture units. */
export type HillWindow = { width: number; height: number; top: number; left: number }

/**
 * A narrow box does not just cut the sides off, and a wide one not just the top: half of the
 * difference is made up by showing more world, which goes on past every edge of the picture.
 */
export function windowFor(aspect: number): HillWindow {
  const wanted = PICTURE.width * Math.sqrt(aspect / (PICTURE.width / PICTURE.height))
  const width = Math.min(wanted, PICTURE.widest)
  const height = width / aspect
  const extra = height - PICTURE.height
  return {
    width,
    height,
    // spare height is mostly sky, where text goes; missing height is mostly taken from the front
    top: -extra * (extra > 0 ? 0.7 : 0.35),
    left: (PICTURE.width - width) / 2,
  }
}
