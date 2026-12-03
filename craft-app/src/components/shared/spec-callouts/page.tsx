import { DemoSettings, DemoSwitch, DemoTextField, useDemoSettings } from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { SpecCallouts } from '@/components/ui/spec-callouts'

const DEFAULTS = { label: 'Button', pinned: false }

const PROPS: DemoPropDoc[] = [
  { name: 'children', type: 'ReactNode', default: "'Button'", description: 'The button label.' },
  { name: 'specs', type: 'SpecCallout[]', default: 'DEFAULT_SPECS', description: '{ id, placement, rows: { property, value, swatch? }[] }, one per placement: left, top-right, right, bottom-left.' },
  { name: 'open', type: 'boolean', description: 'Force the callouts open or shut instead of following hover, focus and tap.' },
  { name: 'buttonClassName', type: 'string', description: 'Merged onto the button.' },
  { name: 'className', type: 'string', description: 'Merged onto the wrapper.' },
  { name: '...button props', type: 'ButtonHTMLAttributes', description: 'Passed to the button (onClick, disabled, …).' },
]

export function SpecCalloutsPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { label, pinned } = settings.values

  const usage = toUsageSnippet({
    component: 'SpecCallouts',
    from: '@/components/ui/spec-callouts',
    props: { open: pinned ? true : undefined },
    children: label,
  })

  return (
    <DemoPage
      eyebrow="ui / spec-callouts"
      title="Spec Callouts"
      description="A button that shows its own spec. Hover it (or tab to it) and four elbow lines draw out of dots on the button, then chips with its font, corner shape, padding and background fade in at their ends one after another. Move away and they pull back in."
      previewClassName="min-h-[24rem] bg-white dark:bg-zinc-950"
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoTextField label="Label" value={label} maxLength={14} onValueChange={(next) => settings.set('label', next)} />
          <DemoSwitch label="Keep open" checked={pinned} onCheckedChange={(next) => settings.set('pinned', next)} />
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/spec-callouts/'], usage, props: PROPS }}
    >
      <div data-testid="stage" className="flex flex-col items-center gap-24 px-[13.5rem] py-24 max-sm:scale-75">
        <SpecCallouts open={pinned ? true : undefined}>{label}</SpecCallouts>
      </div>
    </DemoPage>
  )
}
