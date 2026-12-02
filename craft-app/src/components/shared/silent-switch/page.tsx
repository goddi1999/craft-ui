import { DemoSettings, DemoSwitch, DemoTextField, useDemoSettings } from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { SilentSwitch } from '@/components/ui/silent-switch'

const DEFAULTS = { silent: false, ringLabel: 'Ring', silentLabel: 'Silent' }

const PROPS: DemoPropDoc[] = [
  { name: 'checked', type: 'boolean', description: 'Controlled silent state. Pair with onCheckedChange.' },
  { name: 'defaultChecked', type: 'boolean', default: 'false', description: 'Starting state when uncontrolled.' },
  { name: 'onCheckedChange', type: '(checked: boolean) => void', description: 'Called with the new silent state.' },
  { name: 'ringLabel', type: 'string', default: "'Ring'", description: 'Label while ringing.' },
  { name: 'silentLabel', type: 'string', default: "'Silent'", description: 'Label while silent, in red.' },
  { name: 'aria-label', type: 'string', default: "'Silent mode'", description: 'Accessible name of the switch.' },
  { name: 'className', type: 'string', description: 'Merged onto the pill.' },
]

export function SilentSwitchPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { silent, ringLabel, silentLabel } = settings.values

  const usage = toUsageSnippet({
    component: 'SilentSwitch',
    from: '@/components/ui/silent-switch',
    props: {
      checked: { expression: 'silent' },
      onCheckedChange: { expression: 'setSilent' },
      ringLabel,
      silentLabel,
    },
    defaults: DEFAULTS,
  })

  return (
    <DemoPage
      eyebrow="ui / silent-switch"
      title="Silent Switch"
      description="The iPhone ring / silent indicator as a switch. Switching to silent widens the black pill with a little overshoot and grows a red knob around a crossed-out bell; switching back shrinks it and the bell swings. Click it, or press Space."
      previewClassName="min-h-[18rem]"
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoSwitch label="Silent" checked={silent} onCheckedChange={(next) => settings.set('silent', next)} />
          <DemoTextField label="Ring label" value={ringLabel} maxLength={8} onValueChange={(next) => settings.set('ringLabel', next)} />
          <DemoTextField label="Silent label" value={silentLabel} maxLength={8} onValueChange={(next) => settings.set('silentLabel', next)} />
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/silent-switch/'], usage, props: PROPS }}
    >
      <div data-testid="stage" className="flex flex-col items-center gap-4">
        <SilentSwitch
          checked={silent}
          onCheckedChange={(next) => settings.set('silent', next)}
          ringLabel={ringLabel}
          silentLabel={silentLabel}
        />
        <p className="m-0 text-sm text-muted-foreground">{silent ? 'Calls and alerts are silenced' : 'Calls and alerts will ring'}</p>
      </div>
    </DemoPage>
  )
}
