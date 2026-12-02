import { DemoSettings, DemoSlider, DemoSwitch, DemoTextField, useDemoSettings } from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { LeakAlert } from '@/components/ui/leak-alert'

const DEFAULTS = { heading: 'Leak detected', loop: 4, rate: 5, playing: true }

const PROPS: DemoPropDoc[] = [
  { name: 'title / status / meta', type: 'string / string / string[]', description: 'Machine name, the yellow status and the grey readings after it.' },
  { name: 'progress', type: 'number', default: '0.62', description: 'Progress line under the header, 0 to 1.' },
  { name: 'heading / description', type: 'string', description: 'Text under the illustration.' },
  { name: 'color', type: 'string', default: "'#ffd75e'", description: 'Particle, line and status colour.' },
  { name: 'loopMs', type: 'number', default: '4000', description: 'One open → leak → close cycle.' },
  { name: 'rate', type: 'number', default: '5', description: 'Particles spurting out each second.' },
  { name: 'playing', type: 'boolean', default: 'true', description: 'Run the loop; when false the pipe holds its open, packed frame.' },
  { name: 'LeakIllustration', type: 'component', description: 'The canvas on its own, with color, background, loopMs, rate and playing.' },
]

export function LeakAlertPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { heading, loop, rate, playing } = settings.values

  const usage = toUsageSnippet({
    component: 'LeakAlert',
    from: '@/components/ui/leak-alert',
    props: { heading, loopMs: loop * 1000, rate, playing },
    defaults: { heading: 'Leak detected', loopMs: 4000, rate: 5, playing: true },
  })

  return (
    <DemoPage
      eyebrow="ui / leak-alert"
      title="Leak Alert"
      description="A monospace alert panel around a line-art pipe. On a loop the joint slides open, yellow particles pack the gap and spurt out of it, then the pipe closes again. Drawn on a canvas that pauses off screen and holds a still frame under reduced motion."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoTextField label="Heading" value={heading} maxLength={28} onValueChange={(next) => settings.set('heading', next)} />
          <DemoSlider label="Loop" value={loop} min={2.5} max={8} step={0.5} unit="s" onValueChange={(next) => settings.set('loop', next)} />
          <DemoSlider label="Spurts per second" value={rate} min={1} max={12} onValueChange={(next) => settings.set('rate', next)} />
          <DemoSwitch label="Playing" checked={playing} onCheckedChange={(next) => settings.set('playing', next)} />
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/leak-alert/'], usage, props: PROPS }}
    >
      <div data-testid="stage" className="flex w-full justify-center rounded-2xl bg-[#161616] px-4 py-10">
        <LeakAlert heading={heading} loopMs={loop * 1000} rate={rate} playing={playing} />
      </div>
    </DemoPage>
  )
}
