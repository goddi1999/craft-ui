import { type ReactNode, useId, useRef } from 'react'

import { colorAt, FilmPlayer, usePart, write } from '@/components/ui/hello-film'
import { ease } from '@/lib/film'

import { LightSweep } from './LightSweep'
import { Lockup } from './Lockup'
import { DEFAULT_HALVES, DEFAULT_TAGLINE, DEFAULT_WORD, GATE_AT, HALF_STAGE, INKS, RANGES } from './logo-gate.constants'
import { gatePose, lockupPose, openness } from './logo-gate.motion'
import type { LogoGateProps } from './logo-gate.types'
import { RisingText } from './RisingText'
import { SwingingHalves } from './SwingingHalves'
import { TileWall } from './TileWall'

function Ground() {
  const id = useId()
  const floor = useRef<SVGRectElement>(null)
  const glow = useRef<SVGRectElement>(null)
  const root = usePart(0, Infinity, (frame) => {
    write(floor.current, {
      fill: colorAt(frame, [
        [0, '#0c0c0c'], [18, '#080808'], [40, '#0c0d0d'], [48, '#17181b'], [54, '#1c1d20'], [62, '#101213'], [76, '#0f1213'],
        [GATE_AT + 28, '#080808'], [GATE_AT + 34, '#1d1d1d'], [GATE_AT + 44, '#1f2225'], [GATE_AT + 66, '#191e26'],
      ]),
    })
    write(glow.current, { opacity: 0.32 * openness(frame) ** 0.6 })
  })
  return (
    <g ref={root}>
      <radialGradient id={id}>
        <stop offset={0} stopColor="#fff" />
        <stop offset={1} stopColor="#fff" stopOpacity={0} />
      </radialGradient>
      <rect ref={floor} {...HALF_STAGE} />
      <rect ref={glow} x={350} y={130} width={260} height={270} fill={`url(#${id})`} />
    </g>
  )
}

/** The scene comes up behind the finished logo, and goes dark once the gate is nearly shut. */
function Scene({ children }: { children: ReactNode }) {
  const shade = useRef<SVGRectElement>(null)
  const root = usePart(77, GATE_AT + 28, (frame, group) => {
    write(group, { opacity: ease(frame, 77, 82) })
    write(shade.current, { opacity: ease(frame, GATE_AT + 12.5, GATE_AT + 16) })
  })
  return (
    <g ref={root} data-slot="logo-gate-scene">
      <g transform="scale(0.5)">{children}</g>
      <rect ref={shade} {...HALF_STAGE} fill="#080808" />
    </g>
  )
}

/**
 * A logo that opens a film and closes it. Its two halves swing shut, light takes them apart and puts
 * them together again, and the word rises next to them. Later the same halves, as big as the stage,
 * close over the scene like a gate and shrink back into the logo.
 */
export function LogoGate({
  label = 'A logo builds itself, then its two halves close over the scene like a gate',
  show = 'film',
  word = DEFAULT_WORD,
  tagline = DEFAULT_TAGLINE,
  halves = DEFAULT_HALVES,
  scene = <TileWall />,
  ...props
}: LogoGateProps) {
  return (
    <FilmPlayer key={show} data-slot="logo-gate" label={label} {...RANGES[show]} {...props}>
      <g transform="scale(2)" fill={INKS.white}>
        <Ground />
        <Scene>{scene}</Scene>
        <SwingingHalves halves={halves} kind="logo" />
        <LightSweep halves={halves} />
        <Lockup halves={halves} word={word} from={57} to={83} wordAt={56.3} stagger={1.5} pose={lockupPose} />
        <SwingingHalves halves={halves} kind="gate" />
        <Lockup
          halves={halves}
          word={word}
          from={GATE_AT + 21}
          to={Infinity}
          wordAt={GATE_AT + 31}
          stagger={1.1}
          pose={(frame) => gatePose(frame - GATE_AT)}
        />
        {tagline && (
          <RisingText text={tagline} x={480} y={350} size={24} start={GATE_AT + 38.5} stagger={0} length={4} anchor="middle" weight={500} />
        )}
      </g>
    </FilmPlayer>
  )
}
