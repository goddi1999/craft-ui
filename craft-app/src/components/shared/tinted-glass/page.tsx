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
import type { FilmHandle } from '@/hooks/use-film'
import {
  TINTED_GLASS_SCENES,
  TintedGlass,
  type TintedGlassScene,
} from '@/components/ui/tinted-glass'

const DEFAULTS = { scene: 'all' as TintedGlassScene | 'all', speed: 1 }
const OPTIONS = ['all', ...TINTED_GLASS_SCENES.map(({ name }) => name)] as const
const labelOf = (scene: TintedGlassScene | 'all') =>
  TINTED_GLASS_SCENES.find(({ name }) => name === scene)?.label ?? 'Whole film'
const startOf = (scene: TintedGlassScene | 'all') => TINTED_GLASS_SCENES.find(({ name }) => name === scene)?.from ?? 0

const PROPS: DemoPropDoc[] = [
  {
    name: 'scene',
    type: "'all' | 'dialog' | 'clock' | 'wheel' | 'action' | 'toolbar'",
    default: "'all'",
    description: 'One scene on repeat, or the whole film of 46 seconds.',
  },
  { name: 'playing', type: 'boolean', default: 'true', description: 'Stop at the moment that is shown, or go on.' },
  { name: 'speed', type: 'number', default: '1', description: '0.25 is slow motion.' },
  {
    name: 'photos',
    type: 'readonly string[]',
    description: 'Up to six pictures behind the clock. Painted flowers fill the rest.',
  },
  { name: 'onSceneChange', type: '(scene) => void', description: 'Told each time another scene begins.' },
  {
    name: 'ref',
    type: '{ seek(seconds): void; play(): void }',
    description: 'Show one exact moment, or go on from it.',
  },
]

export function TintedGlassPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { scene, speed } = settings.values
  const [playing, setPlaying] = useState(true)
  const film = useRef<FilmHandle>(null)

  return (
    <DemoPage
      eyebrow="ui / tinted-glass"
      title="Tinted Glass"
      description="Coloured glass that bends and tints what lies behind it. Colour runs into a dialog, fills a clock, rolls round a wheel and unrolls into a button, changes shape in a corner and drips off a toolbar. Every moment is a function of time."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoControlGroup
            title="Scene"
            options={OPTIONS}
            value={scene}
            onChange={(next) => settings.set('scene', next)}
            format={labelOf}
          />
          <DemoSlider
            label="Speed"
            value={speed}
            min={0.1}
            max={2}
            step={0.1}
            unit="×"
            onValueChange={(next) => settings.set('speed', next)}
          />
          <DemoSwitch label="Play" checked={playing} onCheckedChange={setPlaying} />
          <DemoAction
            onClick={() => {
              film.current?.seek(startOf(scene))
              film.current?.play()
            }}
          >
            Replay
          </DemoAction>
        </DemoSettings>
      }
      docs={{
        paths: ['src/components/ui/tinted-glass/'],
        usage: toUsageSnippet({
          component: 'TintedGlass',
          from: '@/components/ui/tinted-glass',
          props: { scene, speed, playing },
          defaults: { scene: 'all', speed: 1, playing: true },
        }),
        props: PROPS,
      }}
    >
      <TintedGlass ref={film} scene={scene} speed={speed} playing={playing} className="max-w-5xl" />
    </DemoPage>
  )
}
