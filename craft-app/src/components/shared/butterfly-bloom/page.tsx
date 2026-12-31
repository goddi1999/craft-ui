import { useRef, useState } from 'react'

import {
  DemoAction,
  DemoControlGroup,
  DemoSettings,
  DemoSlider,
  DemoSwitch,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import {
  BUTTERFLY_BLOOM_DURATION,
  ButterflyBloom,
  type ButterflyBloomHandle,
} from '@/components/ui/butterfly-bloom'

/** The scrubber steps through the sequence the way a GIF is stored: frame by frame. */
const FRAME_RATE = 30
const LAST_FRAME = Math.round(BUTTERFLY_BLOOM_DURATION * FRAME_RATE)

const SPEEDS = ['0.25', '0.5', '1'] as const
const DEFAULTS = { speed: '1' as (typeof SPEEDS)[number], loop: false, breathe: true }

const PROPS: DemoPropDoc[] = [
  {
    name: 'autoPlay',
    type: 'boolean',
    default: 'true',
    description:
      'Starts by itself the first time it is on screen. Off, it shows the open butterfly until `play` is called.',
  },
  {
    name: 'loop',
    type: 'boolean',
    default: 'false',
    description: 'Starts again after the last picture has stood for a while.',
  },
  {
    name: 'speed',
    type: 'number',
    default: '1',
    description: '1 is the speed of the reference: 3.8 seconds.',
  },
  {
    name: 'room',
    type: 'boolean',
    default: 'true',
    description: 'Off, only the picture is drawn, over the whole element, without the display and the floor.',
  },
  {
    name: 'onFrame',
    type: '(canvas: HTMLCanvasElement) => void',
    description: 'Called right after each frame is drawn, so that the picture can be shown somewhere else.',
  },
  {
    name: 'breathe',
    type: 'boolean',
    default: 'true',
    description: 'The open wings keep breathing after the end. Off, nothing is drawn once it rests.',
  },
  {
    name: 'src',
    type: 'string',
    default: "'/butterfly-bloom'",
    description:
      'Folder with the cut-out parts of the picture. Where they lie and how they move is in `butterfly-bloom.rig.ts`.',
  },
  {
    name: 'label',
    type: 'string',
    description: 'What the picture shows, for screen readers.',
  },
  {
    name: 'onTimeChange',
    type: '(second: number) => void',
    description: 'Called with the second on screen, for every drawn frame of the sequence.',
  },
  {
    name: 'onPlayingChange',
    type: '(playing: boolean) => void',
    description: 'Called when it starts, and when it ends or is paused.',
  },
  {
    name: 'ref',
    type: 'Ref<ButterflyBloomHandle>',
    description: '`play()`, `pause()` and `seek(second)`.',
  },
]

export function ButterflyBloomPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { speed, loop, breathe } = settings.values
  const bloom = useRef<ButterflyBloomHandle>(null)
  const [playing, setPlaying] = useState(false)
  const [frame, setFrame] = useState(0)

  const usage = toUsageSnippet({
    component: 'ButterflyBloom',
    from: '@/components/ui/butterfly-bloom',
    props: { speed: Number(speed), loop, breathe },
    defaults: { ...DEFAULTS, speed: Number(DEFAULTS.speed) },
  })

  return (
    <DemoPage
      eyebrow="ui / butterfly-bloom"
      title="Butterfly Bloom"
      description="One still picture, brought to life in three.js. A panel swings up out of the dark, a butterfly tumbles out of its bud and unrolls its wings, and the ground lights up line by line. It is worked out live, not played from a video, so every single frame can be stopped at."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoSlider
            label="Frame"
            value={frame}
            min={0}
            max={LAST_FRAME}
            unit={` / ${LAST_FRAME}`}
            onValueChange={(next) => bloom.current?.seek(next / FRAME_RATE)}
          />
          <DemoControlGroup
            title="Speed"
            options={SPEEDS}
            value={speed}
            onChange={(next) => settings.set('speed', next)}
            format={(option) => `${option}×`}
          />
          <DemoSwitch
            label="Loop"
            checked={loop}
            onCheckedChange={(next) => settings.set('loop', next)}
          />
          <DemoSwitch
            label="Breathe at the end"
            checked={breathe}
            onCheckedChange={(next) => settings.set('breathe', next)}
          />
          <DemoAction onClick={() => (playing ? bloom.current?.pause() : bloom.current?.play())}>
            {playing ? 'Pause' : 'Play'}
          </DemoAction>
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/butterfly-bloom/', 'public/butterfly-bloom/'], usage, props: PROPS }}
    >
      <ButterflyBloom
        ref={bloom}
        speed={Number(speed)}
        loop={loop}
        breathe={breathe}
        onPlayingChange={setPlaying}
        onTimeChange={(second) => setFrame(Math.round(second * FRAME_RATE))}
        className="rounded-3xl"
      />
    </DemoPage>
  )
}
