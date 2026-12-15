import { TextAlignStart } from 'lucide-react'

import {
  DemoSettings,
  DemoSlider,
  DemoSwitch,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { SoftTextarea } from '@/components/ui/soft-field'

import { FIELD_PROPS, NOTES_SAMPLE, SOFT_FIELD_FROM, SOFT_FIELD_PATHS } from './soft-field.docs'

const DEFAULTS = { icon: true, raised: false, clearable: true, rows: 5 }

const PROPS: DemoPropDoc[] = [
  ...FIELD_PROPS,
  {
    name: 'rows',
    type: 'number',
    default: '5',
    description: 'Lines shown at once. The height stays fixed and longer text scrolls.',
  },
  {
    name: '...props',
    type: "ComponentProps<'textarea'>",
    description: 'Any other textarea attribute, set on the textarea. className goes on the row.',
  },
]

export function SoftTextareaPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { icon, raised, clearable, rows } = settings.values

  const usage = toUsageSnippet({
    component: 'SoftTextarea',
    from: SOFT_FIELD_FROM,
    props: {
      label: 'Add description',
      icon: icon ? { expression: 'TextAlignStart' } : undefined,
      raised: icon && raised,
      clearable,
      rows,
    },
    defaults: { raised: false, clearable: true, rows: 5 },
  })

  return (
    <DemoPage
      eyebrow="ui / soft-field"
      title="Soft Textarea"
      description="The many-line soft field. Its height is fixed, and longer text scrolls inside the app's own scroll area."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoSlider
            label="Rows"
            min={2}
            max={10}
            value={rows}
            onValueChange={(next) => settings.set('rows', next)}
          />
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
      <SoftTextarea
        label="Add description"
        icon={icon ? TextAlignStart : undefined}
        raised={raised}
        clearable={clearable}
        rows={rows}
        defaultValue={NOTES_SAMPLE}
        className="max-w-73"
      />
    </DemoPage>
  )
}
