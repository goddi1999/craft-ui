import { Bell, Compass, Heart, House, UserRound } from 'lucide-react'
import { useEffect, useState } from 'react'

import {
  DemoControlGroup,
  DemoSettings,
  DemoSwitch,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { DropTabBar, type DropTabColor, type DropTabItem } from '@/components/ui/drop-tab-bar'

const TABS = [
  { id: 'home', label: 'Home', icon: House },
  { id: 'explore', label: 'Explore', icon: Compass },
  { id: 'likes', label: 'Likes', icon: Heart },
  { id: 'alerts', label: 'Alerts', icon: Bell },
  { id: 'profile', label: 'Profile', icon: UserRound },
]

/** Our 18 bright colours, five at a time. */
const PALETTES: Record<string, DropTabColor[]> = {
  A: ['purple', 'blue', 'rose', 'amber', 'green'],
  B: ['indigo', 'cyan', 'pink', 'orange', 'lime'],
  C: ['lavender', 'turquoise', 'coral', 'red', 'mint'],
  D: ['orchid', 'navy', 'moss', 'brown', 'purple'],
}
const PALETTE_NAMES = Object.keys(PALETTES)
const AUTOPLAY_MS = 1500

const DEFAULTS = { palette: 'A', autoplay: true, field: true }

const PROPS: DemoPropDoc[] = [
  {
    name: 'items',
    type: 'DropTabItem[]',
    description:
      '{ id, label, icon, color } for each tab. color is one of our colour names and is the colour of its drop.',
  },
  {
    name: 'value',
    type: 'string',
    description: 'Controlled active item id. Pair with onValueChange.',
  },
  {
    name: 'defaultValue',
    type: 'string',
    description: 'Starting item when uncontrolled. Defaults to the first.',
  },
  {
    name: 'onValueChange',
    type: '(id: string) => void',
    description: 'Called with the picked item id.',
  },
  {
    name: 'field',
    type: 'boolean',
    default: 'true',
    description: 'The field of pale icons the colour runs through.',
  },
  {
    name: 'className',
    type: 'string',
    description: 'Merged onto the stage. Its size is the size of the field.',
  },
]

export function DropTabBarPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { palette, autoplay, field } = settings.values
  const [active, setActive] = useState(TABS[0].id)
  const items: DropTabItem[] = TABS.map((tab, index) => ({
    ...tab,
    color: PALETTES[palette][index],
  }))

  useEffect(() => {
    if (!autoplay) return
    const timer = window.setInterval(() => {
      setActive((id) => TABS[(TABS.findIndex((tab) => tab.id === id) + 1) % TABS.length].id)
    }, AUTOPLAY_MS)
    return () => window.clearInterval(timer)
  }, [autoplay])

  const usage = toUsageSnippet({
    component: 'DropTabBar',
    from: '@/components/ui/drop-tab-bar',
    props: {
      items: { expression: 'items' },
      value: { expression: 'active' },
      onValueChange: { expression: 'setActive' },
      field,
    },
    defaults: DEFAULTS,
  })

  return (
    <DemoPage
      eyebrow="ui / drop-tab-bar"
      title="Drop Tab Bar"
      description="A tab bar where the colour arrives as a drop. It falls into the icon you choose, the icon fills and gives way under it, and a ring of the same colour runs through the field of icons behind. The colour of the tab before is thrown out again. Click a tab or use the arrow keys. After a tab bar animation shared by zafarlab."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoControlGroup
            title="Colours"
            options={PALETTE_NAMES}
            value={palette}
            onChange={(next) => settings.set('palette', next)}
          />
          <DemoSwitch
            label="Play by itself"
            checked={autoplay}
            onCheckedChange={(next) => settings.set('autoplay', next)}
          />
          <DemoSwitch
            label="Icon field"
            checked={field}
            onCheckedChange={(next) => settings.set('field', next)}
          />
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/drop-tab-bar/'], usage, props: PROPS }}
    >
      <DropTabBar
        items={items}
        value={active}
        onValueChange={(id) => {
          settings.set('autoplay', false)
          setActive(id)
        }}
        field={field}
        className="min-h-[26rem] max-w-3xl"
      />
    </DemoPage>
  )
}
