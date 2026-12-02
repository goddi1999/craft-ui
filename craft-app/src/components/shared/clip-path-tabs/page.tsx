import { Landmark, ReceiptText, UserRound, Wallet } from 'lucide-react'

import { DemoSettings, DemoSwitch, useDemoSettings } from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { ClipPathTabs, type ClipPathTab } from '@/components/ui/clip-path-tabs'

const TABS: ClipPathTab[] = [
  { id: 'payments', label: 'Payments', icon: Wallet },
  { id: 'balances', label: 'Balances', icon: Landmark },
  { id: 'customers', label: 'Customers', icon: UserRound },
  { id: 'billing', label: 'Billing', icon: ReceiptText },
]

const PANELS: Record<string, string> = {
  payments: '12 payments came in today.',
  balances: 'Your available balance updates every hour.',
  customers: '3 new customers signed up this week.',
  billing: 'The next invoice goes out on the 1st.',
}

const DEFAULTS = { icons: true, tab: 'payments' }

const PROPS: DemoPropDoc[] = [
  { name: 'tabs', type: 'ClipPathTab[]', description: '{ id, label, icon? } for each tab, in order.' },
  { name: 'value', type: 'string', description: 'Controlled active tab id. Pair with onValueChange.' },
  { name: 'defaultValue', type: 'string', description: 'Starting tab when uncontrolled. Defaults to the first.' },
  { name: 'onValueChange', type: '(id: string) => void', description: 'Called with the picked tab id.' },
  { name: 'aria-label', type: 'string', default: "'Sections'", description: 'Accessible name of the tab list.' },
  { name: 'className', type: 'string', description: 'Merged onto the wrapper.' },
]

export function ClipPathTabsPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { icons, tab } = settings.values
  const tabs = icons ? TABS : TABS.map(({ id, label }) => ({ id, label }))

  const usage = toUsageSnippet({
    component: 'ClipPathTabs',
    from: '@/components/ui/clip-path-tabs',
    props: { tabs: { expression: 'tabs' }, value: { expression: 'tab' }, onValueChange: { expression: 'setTab' } },
  })

  return (
    <DemoPage
      eyebrow="ui / clip-path-tabs"
      title="Clip-path Tabs"
      description="A blue pill slides between tabs and the labels turn white exactly where it covers them. The pill is a blue copy of the whole row clipped down to the active tab, so the colour flips at its edge mid-flight instead of fading. Click a tab or use the arrow keys."
      previewClassName="min-h-[18rem]"
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoSwitch label="Icons" checked={icons} onCheckedChange={(next) => settings.set('icons', next)} />
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/clip-path-tabs/'], usage, props: PROPS }}
    >
      <div data-testid="stage" className="flex flex-col items-center gap-6 px-2">
        <ClipPathTabs tabs={tabs} value={tab} onValueChange={(next) => settings.set('tab', next)} aria-label="Dashboard" />
        <p role="tabpanel" aria-labelledby={`clip-tab-${tab}`} className="m-0 text-sm text-muted-foreground">
          {PANELS[tab]}
        </p>
      </div>
    </DemoPage>
  )
}
