import {
  DemoControlGroup,
  DemoSettings,
  DemoSwitch,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { JellyCompare } from '@/components/ui/jelly-compare'

/** One photo in two states, so both halves line up exactly. */
const LOOKS = {
  'X-ray': 'grayscale invert contrast-125',
  Raw: 'saturate-40 brightness-75 contrast-90',
  Mono: 'grayscale',
} as const
type Look = keyof typeof LOOKS

const DEFAULTS = { look: 'X-ray' as Look, labels: true }

const PROPS: DemoPropDoc[] = [
  {
    name: 'before',
    type: 'ReactNode',
    description: 'Left of the line. An image or video fills the frame.',
  },
  { name: 'after', type: 'ReactNode', description: 'Right of the line, with the same framing.' },
  {
    name: 'defaultPosition',
    type: 'number',
    default: '50',
    description: 'Where the line starts, in percent from the left.',
  },
  {
    name: 'labels',
    type: '[string, string] | false',
    default: "['Before', 'After']",
    description: 'The two tags. Each goes as soon as the line comes close to it.',
  },
  {
    name: '...props',
    type: "ComponentProps<'div'>",
    description: 'Any other div attribute, such as aria-label. Size it with className.',
  },
]

const PHOTO = '/lightbox/7-2048w.webp'

export function JellyComparePage() {
  const settings = useDemoSettings(DEFAULTS)
  const { look, labels } = settings.values

  const usage = toUsageSnippet({
    component: 'JellyCompare',
    from: '@/components/ui/jelly-compare',
    props: {
      before: { expression: '<img src="/raw.jpg" alt="" />' },
      after: { expression: '<img src="/edit.jpg" alt="" />' },
      labels: labels ? undefined : false,
    },
  })

  return (
    <DemoPage
      eyebrow="ui / jelly-compare"
      title="Jelly Compare"
      description="Two states of one picture and a line to drag across. The line is jelly: swing it hard and it bows, and the picture is cut along the same curve. Drag slowly and it stays; flick it and it glides to the edge."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoControlGroup
            title="Before"
            options={Object.keys(LOOKS) as Look[]}
            value={look}
            onChange={(next) => settings.set('look', next)}
          />
          <DemoSwitch
            label="Tags"
            checked={labels}
            onCheckedChange={(next) => settings.set('labels', next)}
          />
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/jelly-compare/'], usage, props: PROPS }}
    >
      <div className="flex w-full justify-center py-4">
        <JellyCompare
          before={<img src={PHOTO} alt="" draggable={false} className={LOOKS[look]} />}
          after={<img src={PHOTO} alt="" draggable={false} />}
          labels={labels ? [look, 'Colour'] : false}
          aria-label={`Bridge at dusk, ${look} and colour`}
        />
      </div>
    </DemoPage>
  )
}
