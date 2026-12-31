import { gsap } from 'gsap'
import { useReducedMotion } from 'motion/react'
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
import { EaseVisualizer } from '@/components/ui/ease-visualizer'
import {
  PIXEL_DIVE_DURATION,
  PixelDive,
  type DiveEase,
  type PixelDiveHandle,
} from '@/components/ui/pixel-dive'

/** The scrubber steps through the sequence the way a GIF is stored: frame by frame. */
const FRAME_RATE = 60
const LAST_FRAME = PIXEL_DIVE_DURATION * FRAME_RATE
/** Just before the camera starts to fall. */
const BEFORE_DIVE = 3.6

const SPEEDS = ['0.25', '0.5', '1'] as const
const EASINGS = ['measured', 'picked'] as const
const DEFAULTS = {
  speed: '1' as (typeof SPEEDS)[number],
  easing: 'measured' as (typeof EASINGS)[number],
  loop: true,
  fade: true,
}
/** Of the ready-made eases, the closest to the measured dive. */
const FIRST_PICK = { family: 'sine', type: 'in' } as const

const PROPS: DemoPropDoc[] = [
  {
    name: 'autoPlay',
    type: 'boolean',
    default: 'true',
    description:
      'Starts by itself the first time it is on screen. Off, it shows the whole picture until `play` is called.',
  },
  {
    name: 'loop',
    type: 'boolean',
    default: 'true',
    description: 'Starts again after the end.',
  },
  {
    name: 'speed',
    type: 'number',
    default: '1',
    description: '1 is the speed of the reference: 6 seconds.',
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
    name: 'fade',
    type: 'boolean',
    default: 'true',
    description:
      'Goes dark at the end, like the reference. Off, the close-up stays and its beads keep floating.',
  },
  {
    name: 'ease',
    type: '(progress: number) => number',
    description:
      'The easing of the dive, for example `gsap.parseEase("sine.in")`. Left out, it is the curve measured in the reference.',
  },
  {
    name: 'src',
    type: 'string',
    default: "'/pixel-dive'",
    description:
      'Folder with the cut-out objects. Where they lie and how they start is in `pixel-dive.rig.ts`.',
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
    type: 'Ref<PixelDiveHandle>',
    description: '`play()`, `pause()` and `seek(second)`.',
  },
]

export function PixelDivePage() {
  const settings = useDemoSettings(DEFAULTS)
  const { speed, easing, loop, fade } = settings.values
  const dive = useRef<PixelDiveHandle>(null)
  const preview = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  const [playing, setPlaying] = useState(false)
  const [frame, setFrame] = useState(0)
  const [picked, setPicked] = useState<{ ease: DiveEase }>(() => ({
    ease: gsap.parseEase(`${FIRST_PICK.family}.${FIRST_PICK.type}`),
  }))

  const replayDive = () => {
    // off screen the sequence rests, so the picture has to be in view to show the ease
    preview.current?.scrollIntoView({ block: 'nearest', behavior: reduced ? 'auto' : 'smooth' })
    dive.current?.seek(BEFORE_DIVE)
    dive.current?.play()
  }

  const usage = toUsageSnippet({
    component: 'PixelDive',
    from: '@/components/ui/pixel-dive',
    props: { speed: Number(speed), loop, fade },
    defaults: { speed: Number(DEFAULTS.speed), loop: DEFAULTS.loop, fade: DEFAULTS.fade },
  })

  return (
    <DemoPage
      eyebrow="ui / pixel-dive"
      title="Pixel Dive"
      description="One still picture, brought to life in three.js. Its objects drift apart until they fill a display in a dark room, then the camera falls fourteen times closer, down to beads and drops. It is worked out live, not played from a video, so every single frame can be stopped at."
      settings={
        <div className="flex flex-col gap-6">
          <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
            <DemoSlider
              label="Frame"
              value={frame}
              min={0}
              max={LAST_FRAME}
              unit={` / ${LAST_FRAME}`}
              onValueChange={(next) => dive.current?.seek(next / FRAME_RATE)}
            />
            <DemoControlGroup
              title="Speed"
              options={SPEEDS}
              value={speed}
              onChange={(next) => settings.set('speed', next)}
              format={(option) => `${option}×`}
            />
            <DemoControlGroup
              title="Dive easing"
              options={EASINGS}
              value={easing}
              onChange={(next) => {
                settings.set('easing', next)
                replayDive()
              }}
              format={(option) => (option === 'measured' ? 'From the clip' : 'Picked below')}
            />
            <DemoSwitch
              label="Loop"
              checked={loop}
              onCheckedChange={(next) => settings.set('loop', next)}
            />
            <DemoSwitch
              label="Fade out at the end"
              checked={fade}
              onCheckedChange={(next) => settings.set('fade', next)}
            />
            <DemoAction onClick={() => (playing ? dive.current?.pause() : dive.current?.play())}>
              {playing ? 'Pause' : 'Play'}
            </DemoAction>
          </DemoSettings>
          <EaseVisualizer
            defaultEase={FIRST_PICK}
            autoPlay={false}
            onEaseChange={(ease) => {
              setPicked({ ease: gsap.parseEase(ease) })
              settings.set('easing', 'picked')
              replayDive()
            }}
          />
        </div>
      }
      docs={{ paths: ['src/components/ui/pixel-dive/', 'public/pixel-dive/'], usage, props: PROPS }}
    >
      <div ref={preview} className="w-full scroll-m-6">
        <PixelDive
          ref={dive}
          speed={Number(speed)}
          loop={loop}
          fade={fade}
          ease={easing === 'picked' ? picked.ease : undefined}
          onPlayingChange={setPlaying}
          onTimeChange={(second) => setFrame(Math.round(second * FRAME_RATE))}
          className="rounded-3xl"
        />
      </div>
    </DemoPage>
  )
}
