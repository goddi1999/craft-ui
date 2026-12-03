import { DemoSettings, DemoSlider, DemoSwitch, useDemoSettings } from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { ProximityGlowWindow } from '@/components/ui/proximity-glow-window'

const DEFAULTS = { reach: 170, snapBack: true, draggableWindow: true }

const PROPS: DemoPropDoc[] = [
  { name: 'icons', type: 'GlowIconItem[]', default: 'chat, music, ring, alert', description: '{ id, label, color, icon, tileClassName?, x, y } with x / y as a 0–1 share of the stage.' },
  { name: 'reach', type: 'number', default: '170', description: 'How far, in px, an icon’s light reaches the border.' },
  { name: 'snapBack', type: 'boolean', default: 'true', description: 'Spring icons back to their places when released.' },
  { name: 'draggableWindow', type: 'boolean', default: 'true', description: 'Let the window be dragged too.' },
  { name: 'children', type: 'ReactNode', description: 'Content inside the window, under the traffic lights.' },
  { name: 'className', type: 'string', description: 'Merged onto the 4 / 3 stage. Set a width.' },
]

export function ProximityGlowWindowPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { reach, snapBack, draggableWindow } = settings.values

  const usage = toUsageSnippet({
    component: 'ProximityGlowWindow',
    from: '@/components/ui/proximity-glow-window',
    props: { reach, snapBack, draggableWindow },
    defaults: DEFAULTS,
  })

  return (
    <DemoPage
      eyebrow="ui / proximity-glow-window"
      title="Proximity Glow Window"
      description="A dark window ringed by app icons. Each icon lights the stretch of the window border nearest to it in its own colour, brighter and longer the closer it gets. Drag an icon up to the window and let go to watch it spring home, or drag the window into the icons. Focus one and use the arrow keys to do the same."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoSlider label="Reach" value={reach} min={80} max={400} step={10} unit="px" onValueChange={(next) => settings.set('reach', next)} />
          <DemoSwitch label="Snap back" checked={snapBack} onCheckedChange={(next) => settings.set('snapBack', next)} />
          <DemoSwitch label="Drag window" checked={draggableWindow} onCheckedChange={(next) => settings.set('draggableWindow', next)} />
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/proximity-glow-window/'], usage, props: PROPS }}
    >
      <div data-testid="stage" className="flex w-full justify-center">
        <ProximityGlowWindow
          reach={reach}
          snapBack={snapBack}
          draggableWindow={draggableWindow}
          className="max-w-[40rem]"
        />
      </div>
    </DemoPage>
  )
}
