/**
 * A dark audio pill with play/pause, a thin progress track and a mute button. Press and drag the
 * track and the pill grows to show elapsed and remaining time over a thicker track, then
 * collapses on release. It keeps its own clock; wire the callbacks to a real player.
 */
export type AudioScrubberProps = {
  /** Length of the clip in seconds. @default 30 */
  duration?: number
  /** Starting position in seconds. @default 0 */
  defaultTime?: number
  /** Start playing on mount. @default false */
  defaultPlaying?: boolean
  /** Called on every seek, while dragging and from the keyboard. */
  onSeek?: (time: number) => void
  onPlayingChange?: (playing: boolean) => void
  onMutedChange?: (muted: boolean) => void
  /** Accessible name of the position slider. @default 'Seek' */
  label?: string
  className?: string
}
