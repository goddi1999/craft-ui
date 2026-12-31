import { LINE, REACH, SLOPE, TIMES, slantsOf } from './evenlearn-logo.constants'
import type { PlayProps } from './evenlearn-logo.motion'
import { EVENLEARN } from './evenlearn-logo.paths'

const across = (y: number) => `M${-REACH} ${y}H${REACH}`
const down = (x: number) => `M${x} ${-REACH}V${REACH}`
const slant = (y: number) =>
  `M${-REACH} ${y + SLOPE * REACH}L${REACH} ${y - SLOPE * REACH}`

type LinesProps = {
  paths: readonly string[]
  opacity: number
  scale: number
  play: PlayProps
  delay?: number
}

function Lines({ paths, opacity, scale, play, delay = 0 }: LinesProps) {
  return (
    <g fill="none" stroke="currentColor" strokeWidth={LINE / scale} strokeOpacity={opacity}>
      {paths.map((d) => (
        <path key={d} d={d} pathLength={1} {...play('draw', delay, TIMES.lines)} />
      ))}
    </g>
  )
}

type GuidesProps = { scale: number; play: PlayProps }

/** The lines that stand still: top and bottom of the logo, and the slant. */
export function StageGuides({ width, scale, play }: GuidesProps & { width: number }) {
  return (
    <g data-slot="evenlearn-logo-guides">
      <Lines paths={slantsOf(width).map(slant)} opacity={0.2} scale={scale} play={play} />
      <Lines paths={[0, EVENLEARN.height].map(across)} opacity={0.42} scale={scale} play={play} />
    </g>
  )
}

/** Stem, gap and bars of the E. The upright lines belong to the E and move with it. */
export function MarkGuides({ scale, play }: GuidesProps) {
  const { x = [], y = [] } = EVENLEARN.markLines ?? {}
  return (
    <>
      <Lines
        paths={[...x.map(down), ...y.map(across)]}
        opacity={0.24}
        scale={scale}
        play={play}
        delay={TIMES.innerLinesAt}
      />
      <Lines paths={[down(EVENLEARN.markWidth)]} opacity={0.42} scale={scale} play={play} />
    </>
  )
}

/** The left edge of the E, which is also the left edge of the word. */
export function LeftGuide({ scale, play }: GuidesProps) {
  return <Lines paths={[down(0)]} opacity={0.42} scale={scale} play={play} />
}

/** The height of the small letters and the end of the word. */
export function WordGuides({ scale, play, delay }: GuidesProps & { delay: number }) {
  return (
    <>
      <Lines
        paths={(EVENLEARN.wordLines?.y ?? []).map(across)}
        opacity={0.24}
        scale={scale}
        play={play}
        delay={delay}
      />
      <Lines
        paths={[down(EVENLEARN.width)]}
        opacity={0.42}
        scale={scale}
        play={play}
        delay={delay}
      />
    </>
  )
}
