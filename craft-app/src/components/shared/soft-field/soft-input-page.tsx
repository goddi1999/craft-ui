import { ImagePlus } from 'lucide-react'

import { DemoSettings, DemoSwitch, useDemoSettings } from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { SoftInput } from '@/components/ui/soft-field'

import { FIELD_PROPS, SOFT_FIELD_FROM, SOFT_FIELD_PATHS } from './soft-field.docs'

const DEFAULTS = { icon: true, raised: true, clearable: true }

const PROPS: DemoPropDoc[] = [
  ...FIELD_PROPS,
  {
    name: '...props',
    type: "ComponentProps<'input'>",
    description: 'Any other input attribute, set on the input. className goes on the row.',
  },
]

export function SoftInputPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { icon, raised, clearable } = settings.values

  const usage = toUsageSnippet({
    component: 'SoftInput',
    from: SOFT_FIELD_FROM,
    props: {
      label: 'Room name',
      icon: icon ? { expression: 'ImagePlus' } : undefined,
      raised: icon && raised,
      clearable,
    },
    defaults: { raised: false, clearable: true },
  })

  return (
    <DemoPage
      eyebrow="ui / soft-field"
      title="Soft Input"
      description="A soft grey one-line field. The plus starts it, then turns into a cross that clears it once there is text."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoSwitch
            label="Icon"
            checked={icon}
            onCheckedChange={(next) => settings.set('icon', next)}
          />
          <DemoSwitch
            label="White disc"
            checked={raised}
            onCheckedChange={(next) => settings.set('raised', next)}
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
      <SoftInput
        label="Room name"
        icon={icon ? ImagePlus : undefined}
        raised={raised}
        clearable={clearable}
        className="max-w-73"
      />
    </DemoPage>
  )
}
