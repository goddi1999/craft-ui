import {
  DemoControlGroup,
  DemoSettings,
  DemoSwitch,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { CurriculumHoursCard } from '@/components/ui/curriculum-hours-card'

import {
  SAMPLE_CURRICULA,
  SAMPLE_CURRICULUM_NAMES,
  type SampleCurriculum,
  type SampleCurriculumName,
} from './curriculum.data'

const DEFAULTS = {
  curriculum: 'Pflegefach (PflAPrV)' as SampleCurriculumName,
  showProgress: true,
}

const PROPS: DemoPropDoc[] = [
  {
    name: 'qualification',
    type: '{ id; title; legal_basis? }',
    description: 'Row of `qualifications`. The title is the overview headline.',
  },
  {
    name: 'version',
    type: '{ id; qualification_id; status; valid_from; valid_until; regulation_title; regulation_url }',
    description:
      "Row of `curriculum_versions`. `status` is 'draft' | 'published' | 'superseded' and shows as a chip under the bars.",
  },
  {
    name: 'items',
    type: '{ id; parent_id; kind; code; title; short_title?; hours; position; exam_relevant; wq_focus }[]',
    description:
      "Rows of `curriculum_items`, a tree through `parent_id`. `kind` is 'year' | 'area' | 'field'. `hours: null` sums the children; `code: null` marks hours outside the structure.",
  },
  {
    name: 'progress',
    type: '{ item_id; hours_done; level: 1–4 | null; fsrs: { cards; difficulty; stability; retrievability; reps; lapses } | null }[]',
    description:
      'The learner’s state per leaf item. Parents sum and average it. Leave it out to show planned hours only.',
  },
  {
    name: 'kindLabels',
    type: 'Partial<Record<kind, { one; many }>>',
    default: 'Jahrgang / Bereich / Schwerpunkt',
    description: 'What the kinds are called in this regulation, e.g. Lernbereich and Lernfeld.',
  },
  {
    name: 'defaultItemId',
    type: 'string | null',
    default: 'null',
    description: 'Item to open first. Null is the overview.',
  },
  {
    name: 'onItemChange',
    type: '(itemId: string | null) => void',
    description: 'Called when a level is opened or left.',
  },
  { name: 'className', type: 'string', description: 'Merged onto the wrapper around the card.' },
]

export function CurriculumHoursCardPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { curriculum, showProgress } = settings.values
  const sample: SampleCurriculum = SAMPLE_CURRICULA[curriculum]

  const usage = toUsageSnippet({
    component: 'CurriculumHoursCard',
    from: '@/components/ui/curriculum-hours-card',
    props: {
      qualification: { expression: 'qualification' },
      version: { expression: 'version' },
      items: { expression: 'items' },
      progress: showProgress ? { expression: 'progress' } : undefined,
      kindLabels: { expression: 'kindLabels' },
    },
    defaults: {},
  })

  return (
    <DemoPage
      eyebrow="ui / curriculum-hours-card"
      title="Curriculum Hours Card"
      description="A nursing curriculum as teaching hours per competence area, the darker run of each bar the hours already done. Click an area to open its competences on a radar of five measures (hours, level, Simplicity, recall, stability); open a competence to compare it with the area average and read its hours, level 1 to 4 and the FSRS values behind its Simplicity."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoControlGroup
            title="Curriculum"
            options={SAMPLE_CURRICULUM_NAMES}
            value={curriculum}
            onChange={(next) => settings.set('curriculum', next)}
          />
          <DemoSwitch
            label="Learner progress"
            checked={showProgress}
            onCheckedChange={(next) => settings.set('showProgress', next)}
          />
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/curriculum-hours-card/'], usage, props: PROPS }}
    >
      <CurriculumHoursCard
        key={curriculum}
        qualification={sample.qualification}
        version={sample.version}
        items={sample.items}
        progress={showProgress ? sample.progress : undefined}
        kindLabels={sample.kindLabels}
        className="max-w-4xl"
      />
    </DemoPage>
  )
}
