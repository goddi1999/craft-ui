import { Glasses, RotateCw } from 'lucide-react'
import { useState } from 'react'

import {
  DemoControlGroup,
  DemoSettings,
  DemoSlider,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import type { DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { povOf, STAY_VIEWS } from '@/components/shared/vision-browser'
import { Button } from '@/components/ui/button'
import { CameraSwitch, VisionBrowser, type BrowserCamera } from '@/components/ui/vision-browser'
import { VISION_ROOMS, VisionRooms, type VisionRoom } from '@/components/ui/vision-rooms'
import { VrGlasses, VrPutOn } from '@/components/ui/vr-glasses'

const SHOWS = ['put on', 'glasses only'] as const
type Show = (typeof SHOWS)[number]
const ROOMS = VISION_ROOMS.map(({ value }) => value)
const DEFAULTS = {
  show: 'put on' as Show,
  room: 'loft' as VisionRoom,
  speed: 1,
}

const USAGE = `import { VisionBrowser } from '@/components/ui/vision-browser'
import { VisionRooms } from '@/components/ui/vision-rooms'
import { VrPutOn } from '@/components/ui/vr-glasses'

const [isOn, setIsOn] = useState(false)
const [opens, setOpens] = useState(0)

<VrPutOn
  isOn={isOn}
  onOpen={() => setOpens((count) => count + 1)}
  room={<VisionRooms />}
  className="h-svh"
>
  <VisionBrowser opens={opens}>
    <YourComponent />
  </VisionBrowser>
</VrPutOn>
<button onClick={() => setIsOn(true)}>Put on</button>`

const PROPS: DemoPropDoc[] = [
  {
    name: 'isOn',
    type: 'boolean',
    description:
      'VrPutOn. On, the glasses turn round and come to your eyes. Off, the same way back, quicker. It can change its mind halfway.',
  },
  {
    name: 'room',
    type: 'ReactNode',
    description:
      'VrPutOn. What stands around you: a picture, a video or a 3D scene. Seen past the glasses first, then through the lenses.',
  },
  {
    name: 'children',
    type: 'ReactNode',
    description: 'VrPutOn. Pops up once you look through the glasses, and is usable from then on.',
  },
  {
    name: 'speed',
    type: 'number',
    default: '1',
    description: 'VrPutOn. 1 is the speed of the film, 0.25 a quarter of it.',
  },
  {
    name: 'onOpen',
    type: '() => void',
    description:
      'VrPutOn. Called when the children start to show. Count up opens of the VisionBrowser here, and its page clears like water.',
  },
  {
    name: 'onSettle',
    type: '(isOn: boolean) => void',
    description: 'VrPutOn. Called when the glasses have arrived, on your eyes or back in the room.',
  },
  {
    name: 'spins',
    type: 'number',
    default: '0',
    description: 'VrGlasses and VrPutOn. Count it up to turn the glasses round once.',
  },
]

export function VrGlassesPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { show, room, speed } = settings.values
  const [isOn, setIsOn] = useState(false)
  const [spins, setSpins] = useState(0)
  const [opens, setOpens] = useState(0)
  const [camera, setCamera] = useState<BrowserCamera>('front')
  const [page, setPage] = useState(STAY_VIEWS[0].value)
  const isPutOn = show === 'put on'

  return (
    <DemoPage
      eyebrow="ui / vr-glasses"
      title="VR Glasses"
      description="Put on a pair of VR glasses and see it with your own eyes: they turn round, come to your face, the lenses light up and become one picture, and a browser rises out of the water in the room. The glasses and the animation are separate, so any room and any component fit in."
      layout="fullscreen"
      previewClassName="w-full"
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoControlGroup
            title="Show"
            options={SHOWS}
            value={show}
            onChange={(next) => {
              setIsOn(false)
              settings.set('show', next)
            }}
          />
          <DemoControlGroup
            title="Room"
            options={ROOMS}
            value={room}
            onChange={(next) => settings.set('room', next)}
          />
          <DemoSlider
            label="Speed"
            value={speed}
            onValueChange={(next) => settings.set('speed', next)}
            min={0.1}
            max={1.5}
            step={0.05}
            unit="×"
          />
        </DemoSettings>
      }
      docs={{
        packages: ['@dnd-kit/core'],
        paths: [
          'src/components/ui/vr-glasses/',
          'src/components/shared/vr-glasses/',
          'src/components/ui/vision-browser/',
          'src/components/ui/vision-rooms/',
          'public/vision-rooms/',
        ],
        usage: USAGE,
        props: PROPS,
      }}
    >
      <div className="relative">
        {isPutOn ? (
          <VrPutOn
            isOn={isOn}
            spins={spins}
            speed={speed}
            className="h-svh max-h-[60rem] w-full"
            onOpen={() => setOpens((count) => count + 1)}
            room={<VisionRooms room={room} pov={povOf(camera, page)} className="size-full" />}
          >
            <div className="grid size-full place-items-center px-4 pt-4 pb-20 sm:px-10">
              <VisionBrowser
                views={STAY_VIEWS}
                onViewChange={setPage}
                camera={camera}
                opens={opens}
              />
            </div>
          </VrPutOn>
        ) : (
          <VrGlasses spins={spins} className="aspect-auto h-svh max-h-[60rem] bg-muted" />
        )}
        <div className="absolute inset-x-0 bottom-5 flex flex-wrap items-center justify-center gap-2">
          {isPutOn && isOn && <CameraSwitch value={camera} onChange={setCamera} />}
          {isPutOn && (
            <Button size="lg" className="rounded-full" onClick={() => setIsOn(!isOn)}>
              <Glasses aria-hidden />
              {isOn ? 'Take off' : 'Put on'}
            </Button>
          )}
          {!isOn && (
            <Button
              size="lg"
              variant="secondary"
              className="rounded-full"
              onClick={() => setSpins((count) => count + 1)}
            >
              <RotateCw aria-hidden />
              Spin
            </Button>
          )}
        </div>
      </div>
    </DemoPage>
  )
}
