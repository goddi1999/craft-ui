import { useRef } from 'react'

import { DemoControlGroup, DemoSettings, useDemoSettings } from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import {
  BLUEPRINT_THEMES,
  type BlueprintTheme,
  ControllerBlueprint,
  type ControllerBlueprintHandle,
  SHOTS,
} from '@/components/ui/controller-blueprint'

const DEFAULTS: { theme: BlueprintTheme; shot: string } = { theme: 'dark', shot: 'Full sheet' }

const SHOT_NAMES = SHOTS.filter((shot) => shot.kind !== 'flash').map((shot) => shot.name)

const PROPS: DemoPropDoc[] = [
  {
    name: 'theme',
    type: "'dark' | 'light' | 'qatar'",
    default: "'dark'",
    description: 'Colours of the sheet. Each theme is a set of CSS variables.',
  },
  {
    name: 'shots',
    type: 'Shot[]',
    default: 'SHOTS',
    description:
      'The reveal. Each shot has a camera pose to drift from and to, a duration, the parts to draw and an optional typed label.',
  },
  {
    name: 'buttonLabel',
    type: 'ReactNode',
    default: "'Play reveal'",
    description: 'Text on the grey button.',
  },
  {
    name: 'showButton',
    type: 'boolean',
    default: 'true',
    description: 'Hide it to start the reveal from your own control.',
  },
  {
    name: 'ref',
    type: '{ play(), goTo(shotId), reset() }',
    description: 'Play the reveal, hold the camera on one shot, or return to the full sheet.',
  },
  {
    name: 'onStateChange',
    type: "(state: 'idle' | 'playing' | 'done') => void",
    description: 'Follows the run.',
  },
]

export function ControllerBlueprintPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { theme, shot } = settings.values
  const blueprint = useRef<ControllerBlueprintHandle>(null)

  const handleShot = (name: string) => {
    settings.set('shot', name)
    const target = SHOTS.find((candidate) => candidate.name === name)
    if (target) blueprint.current?.goTo(target.id)
  }

  return (
    <DemoPage
      eyebrow="ui / controller-blueprint"
      title="Controller Blueprint"
      description="A controller as a technical sheet, with a trailer-style reveal: the camera cuts from part to part and drifts in fake depth while the lines draw themselves and the labels type in. Three themes."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoControlGroup
            title="Theme"
            options={BLUEPRINT_THEMES}
            value={theme}
            onChange={(next) => settings.set('theme', next)}
          />
          <DemoControlGroup
            title="Camera"
            options={SHOT_NAMES}
            value={shot}
            onChange={handleShot}
          />
        </DemoSettings>
      }
      docs={{
        paths: ['src/components/ui/controller-blueprint/'],
        usage: toUsageSnippet({
          component: 'ControllerBlueprint',
          from: '@/components/ui/controller-blueprint',
          props: { theme },
          defaults: { theme: 'dark' },
        }),
        props: PROPS,
      }}
    >
      <ControllerBlueprint ref={blueprint} theme={theme} className="py-4" />
    </DemoPage>
  )
}
