import { useState } from 'react'

import {
  DemoSettings,
  DemoSlider,
  DemoSwitch,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import type { DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { PointCloudMorph, type PointCloudShape } from '@/components/ui/point-cloud-morph'
import { cn } from '@/lib/utils'

const SCENES: { shape: PointCloudShape; label: string }[] = [
  { shape: 'building', label: 'Building' },
  { shape: 'tower', label: 'Tower' },
  { shape: 'hall', label: 'Hall' },
  { shape: 'terrain', label: 'Terrain' },
]

const DEFAULTS = { autoPlay: 3200, particles: 12000, hud: true, paused: false }

const PROPS: DemoPropDoc[] = [
  {
    name: 'shapes',
    type: "('building' | 'tower' | 'hall' | 'terrain')[]",
    default: 'all four',
    description: 'The scenes and their order; autoplay and the arrow keys walk through them.',
  },
  {
    name: 'shape / defaultShape / onShapeChange',
    type: 'PointCloudShape',
    description:
      'Control the scene, or let it run on its own. Changing it mid-morph starts the next morph from where the points are.',
  },
  {
    name: 'autoPlay',
    type: 'number',
    default: '3200',
    description: 'Time on each scene before morphing to the next, in ms. 0 stays put.',
  },
  {
    name: 'paused / defaultPaused / onPausedChange',
    type: 'boolean',
    default: 'false',
    description:
      'Holds the current scene: it stops morphing to the next and the idle orbit rests. The play/pause button and Space toggle it; the scene numbers and arrow keys still switch by hand.',
  },
  {
    name: 'particles',
    type: 'number',
    default: '12000',
    description:
      'Points per scene. Every scene is built to exactly this many, so each point has a place in every shape.',
  },
  {
    name: 'color / accent',
    type: 'string',
    default: "'#ffffff' / '#9db8ff'",
    description: 'Point colour, and the colour of the glowing hot spots.',
  },
  {
    name: 'hud',
    type: 'boolean',
    default: 'true',
    description:
      'Scene label, yaw / pitch / zoom readout, scan progress, play/pause, scene numbers, zoom buttons and the hint.',
  },
  {
    name: 'labels',
    type: 'Partial<Record<PointCloudShape, string>>',
    description: 'HUD label per scene.',
  },
  { name: 'height', type: 'number', default: '560', description: 'Stage height in px.' },
]

const USAGE = `import { PointCloudMorph } from '@/components/ui/point-cloud-morph'

const [paused, setPaused] = useState(false)

<PointCloudMorph autoPlay={3200} paused={paused} onPausedChange={setPaused} />`

export function PointCloudMorphPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { autoPlay, particles, hud, paused } = settings.values
  const [shape, setShape] = useState<PointCloudShape>('building')

  return (
    <DemoPage
      eyebrow="ui / point-cloud-morph"
      title="Point Cloud Morph"
      description="A lidar-style point cloud that morphs between scenes. A building is scanned in, then its points break up into a swirling cloud and gather into a tower, a truss hall and finally a terrain that rains down centre first. Drag to orbit (the cloud follows your pointer and a flick glides on), pinch or ⌘-scroll to zoom, arrow keys or the numbers to change scene, and pause to hold the one you are on. Canvas 2D and plain math, no 3D library."
      align="stretch"
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoSlider
            label="Time per scene"
            value={autoPlay}
            onValueChange={(next) => settings.set('autoPlay', next)}
            min={0}
            max={8000}
            step={200}
            unit="ms"
          />
          <DemoSlider
            label="Points"
            value={particles}
            onValueChange={(next) => settings.set('particles', next)}
            min={3000}
            max={16000}
            step={1000}
          />
          <DemoSwitch
            label="Hold scene"
            checked={paused}
            onCheckedChange={(next) => settings.set('paused', next)}
          />
          <DemoSwitch
            label="HUD"
            checked={hud}
            onCheckedChange={(next) => settings.set('hud', next)}
          />
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/point-cloud-morph/'], usage: USAGE, props: PROPS }}
    >
      <div className="flex w-full flex-col gap-3">
        <PointCloudMorph
          shape={shape}
          onShapeChange={setShape}
          autoPlay={autoPlay}
          paused={paused}
          onPausedChange={(next) => settings.set('paused', next)}
          particles={particles}
          hud={hud}
          className="w-full"
        />
        <div className="flex flex-wrap justify-center gap-2">
          {SCENES.map((scene) => (
            <button
              key={scene.shape}
              type="button"
              onClick={() => setShape(scene.shape)}
              aria-pressed={shape === scene.shape}
              className={cn(
                'rounded-full px-4 py-2 text-sm font-semibold outline-none transition-[background-color,color,scale] duration-150 ease-out focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.97]',
                shape === scene.shape
                  ? 'bg-foreground text-background'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground',
              )}
            >
              {scene.label}
            </button>
          ))}
        </div>
      </div>
    </DemoPage>
  )
}
