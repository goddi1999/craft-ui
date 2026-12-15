import { ImagePlus, TextAlignStart } from 'lucide-react'

import {
  DemoControlGroup,
  DemoSettings,
  DemoSwitch,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { SoftFieldGroup, SoftInput, SoftTextarea } from '@/components/ui/soft-field'

import { SOFT_FIELD_FROM, SOFT_FIELD_PATHS } from './soft-field.docs'

const LAYOUTS = ['two inputs', 'input + textarea'] as const
type Layout = (typeof LAYOUTS)[number]

const DEFAULTS = { layout: 'two inputs' as Layout, icons: true, clearable: true }

const PROPS: DemoPropDoc[] = [
  {
    name: 'children',
    type: 'ReactNode',
    description: 'Any mix of SoftInput and SoftTextarea, in order, with a hairline between them.',
  },
  {
    name: '...props',
    type: "ComponentProps<'div'>",
    description: 'Any other div attribute. Give it an aria-label to name the group.',
  },
]

export function SoftFieldGroupPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { layout, icons, clearable } = settings.values
  const Second = layout === 'two inputs' ? SoftInput : SoftTextarea
  const secondName = layout === 'two inputs' ? 'SoftInput' : 'SoftTextarea'
  const plain = clearable ? '' : ' clearable={false}'

  const usage = toUsageSnippet({
    component: 'SoftFieldGroup',
    from: SOFT_FIELD_FROM,
    imports: [...new Set(['SoftInput', secondName])],
    props: { 'aria-label': 'Room' },
    children: `<SoftInput label="Room name"${icons ? ' icon={ImagePlus} raised' : ''}${plain} />
<${secondName} label="Add description"${icons ? ' icon={TextAlignStart}' : ''}${plain} />`,
  })

  return (
    <DemoPage
      eyebrow="ui / soft-field"
      title="Soft Field Group"
      description="Fields stacked in one soft grey card. Put two inputs together, or an input over a taller textarea, with icons or plain."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoControlGroup
            title="Fields"
            options={LAYOUTS}
            value={layout}
            onChange={(next) => settings.set('layout', next)}
          />
          <DemoSwitch
            label="Icons"
            checked={icons}
            onCheckedChange={(next) => settings.set('icons', next)}
          />
          <DemoSwitch
            label="Clear button"
            checked={clearable}
            onCheckedChange={(next) => settings.set('clearable', next)}
          />
        </DemoSettings>
      }
      docs={{ paths: SOFT_FIELD_PATHS, usage, props: PROPS }}
    >
      <SoftFieldGroup aria-label="Room" className="max-w-73">
        <SoftInput
          label="Room name"
          icon={icons ? ImagePlus : undefined}
          raised
          clearable={clearable}
        />
        <Second
          label="Add description"
          icon={icons ? TextAlignStart : undefined}
          clearable={clearable}
        />
      </SoftFieldGroup>
    </DemoPage>
  )
}
