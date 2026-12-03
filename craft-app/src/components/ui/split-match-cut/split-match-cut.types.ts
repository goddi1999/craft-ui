/** One shot in the match cut: an image, an .mp4 clip, or a CSS background such as a gradient. */
export type SplitMatchCutClip = {
  /** Image or video URL. A src ending in .mp4 or .webm plays as a muted looping video. */
  src?: string
  /** Any CSS background, used when there is no src, e.g. 'linear-gradient(…)'. */
  background?: string
  alt: string
  /** CSS object-position, to line the subject up with the seam. @default 'center' */
  position?: string
}

/**
 * The match-cut split screen: the left half shows shot A and the right half shot B, with a hard
 * vertical seam. Playing, the seam wipes across so B takes the frame, then the next shot slides
 * in from the right, and it loops. Paused, drag the seam or use the arrow keys.
 */
export type SplitMatchCutProps = {
  /** Shots in order. Each one arrives on the right half, then takes over the left. */
  clips: readonly SplitMatchCutClip[]
  /** Where the seam rests, 0 (left edge) to 1 (right edge). @default 0.5 */
  seam?: number
  /** Run the match-cut loop. Off, the seam stays put and can be dragged. @default true */
  autoPlay?: boolean
  /** Milliseconds both halves hold side by side before the handover. @default 1400 */
  hold?: number
  /** Width / height of the frame. Leave out to fill the parent. */
  ratio?: number
  /** Draw a hairline on the seam. @default false */
  seamLine?: boolean
  /** Called with the index of the shot on the left after each cut. */
  onCut?: (index: number) => void
  /** Called with the new seam position while it is dragged or moved with the keys. */
  onSeamChange?: (seam: number) => void
  className?: string
}
