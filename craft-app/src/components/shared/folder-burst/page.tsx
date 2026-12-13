import { DemoSettings, DemoSlider, useDemoSettings } from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { FolderBurst } from '@/components/ui/folder-burst'

const DEFAULTS = { hold: 700 }

const PROPS: DemoPropDoc[] = [
  {
    name: 'label',
    type: 'ReactNode',
    default: "'Untitled folder'",
    description: 'Caption under the folder.',
  },
  {
    name: 'items',
    type: 'ReactNode[]',
    default: 'fruit emoji',
    description: 'What rides the beam out, up to 8. Emoji, icons or small images.',
  },
  {
    name: 'hold',
    type: 'number',
    default: '700',
    description: 'Ms the beam stays open before everything falls back in.',
  },
  {
    name: 'buttonLabel',
    type: 'ReactNode',
    default: "'Open folder'",
    description: 'Text on the grey button.',
  },
  {
    name: 'showButton',
    type: 'boolean',
    default: 'true',
    description: 'Hide it to start the burst from your own control.',
  },
  {
    name: 'ref',
    type: '{ play(): Promise<void> }',
    description: 'Play it from outside; resolves once the folder is closed.',
  },
  {
    name: 'onStateChange',
    type: "(state: 'idle' | 'playing' | 'done') => void",
    description: 'Follows the run.',
  },
]

export function FolderBurstPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { hold } = settings.values

  return (
    <DemoPage
      eyebrow="ui / folder-burst"
      title="Folder Burst"
      description="Press the button: the folder squashes like it was pushed, pops open and shoots a fan of colour with its contents riding up, then pulls everything back in and settles."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoSlider
            label="Hold"
            value={hold}
            min={300}
            max={4000}
            step={100}
            unit="ms"
            onValueChange={(next) => settings.set('hold', next)}
          />
        </DemoSettings>
      }
      docs={{
        paths: ['src/components/ui/folder-burst/'],
        usage: toUsageSnippet({
          component: 'FolderBurst',
          from: '@/components/ui/folder-burst',
          props: { hold },
          defaults: { hold: 700 },
        }),
        props: PROPS,
      }}
    >
      <FolderBurst hold={hold} className="py-4" />
    </DemoPage>
  )
}
