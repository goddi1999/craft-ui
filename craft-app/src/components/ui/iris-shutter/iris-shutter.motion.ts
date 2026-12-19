import { clamp, track } from '@/lib/film'

export const FILM = 13.4
export const STILL = 7

/** When the first lens snaps open, and how long each lens takes until the next one does. */
const FIRST = 0.42
const STEP = 0.98
/** The first lens grows a little sooner than the others. */
const EARLY = [0.1, 0.08]
/** The whole way back, in one rush. */
const BACK = [9.4, 10.56] as const
const TAGLINE = 12.12

// One lens, from the moment it snaps: it opens a crack, holds, then flies past the viewer.
/** How far each blade has slid aside, as a share of the opening. */
const slide = track([0, 0], [0.08, 0.1], [0.14, 0.19], [0.26, 0.21], [0.42, 0.29], [0.54, 0.43], [0.7, 0.52])
const size = track([0, 1], [0.26, 1], [0.32, 1.08], [0.38, 1.28], [0.46, 1.55], [0.54, 2.2], [0.62, 3.7], [0.72, 7.5])
const fade = track([0.56, 1], [0.67, 0.5], [0.74, 0])
/** The next lens comes up from behind. */
const behind = track([0, 0.66], [0.3, 0.7], [0.42, 0.78], [0.5, 0.86], [0.6, 0.945], [0.7, 0.985], [0.9, 1])

/** Which lens is in front at a moment, and how open it is. `lenses` counts the words. */
export function frameAt(time: number, lenses: number) {
  if (time >= TAGLINE) return { tagline: true, lens: 0, uniforms: {} }
  const end = FIRST + (lenses - 1) * STEP + 1
  // on the way back the same film runs the other way, faster
  const at = time < BACK[0] ? Math.min(time, end) : end * (1 - clamp((time - BACK[0]) / (BACK[1] - BACK[0])))
  const lens = clamp(Math.floor((at - FIRST) / STEP), 0, lenses - 1)
  const since = at - FIRST - lens * STEP
  const flown = since + (since > 0 ? EARLY[Math.min(lens, 1)] : 0)
  return {
    tagline: false,
    lens,
    uniforms: { slide: slide(since), zoom: size(flown), fade: fade(flown), behind: behind(flown) },
  }
}
