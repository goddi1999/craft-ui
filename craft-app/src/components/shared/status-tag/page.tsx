import { useEffect, useState } from 'react'

import {
  DemoAction,
  DemoControlGroup,
  DemoSettings,
  DemoSlider,
  DemoSwitch,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import {
  STATUSES,
  StatusTag,
  type StatusTagSize,
  type StatusTagStatus,
} from '@/components/ui/status-tag'

const ALL = Object.keys(STATUSES) as StatusTagStatus[]
const DEFAULTS = { size: 'lg' as StatusTagSize, hold: 1.6, playing: true }

const PROPS: DemoPropDoc[] = [
  {
    name: 'status',
    type: 'StatusTagStatus',
    description: `One of ${ALL.length} steps, from draft to posted. Change it and the tag turns into the next one.`,
  },
  { name: 'label', type: 'string', description: 'Another text for the status, e.g. translated.' },
  {
    name: 'size',
    type: "'sm' | 'md' | 'lg'",
    default: "'md'",
    description: 'The size of the tag.',
  },
  {
    name: 'announce',
    type: 'boolean',
    default: 'false',
    description: 'Screen readers hear each new status. Leave it off in long lists.',
  },
  { name: '...props', type: "ComponentProps<'span'>", description: 'Any other span attribute.' },
]

export function StatusTagPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { size, hold, playing } = settings.values
  const [index, setIndex] = useState(ALL.indexOf('posted'))
  const status = ALL[index]

  useEffect(() => {
    if (!playing) return
    const timer = window.setTimeout(() => setIndex((index + 1) % ALL.length), hold * 1000)
    return () => window.clearTimeout(timer)
  }, [hold, index, playing])

  const pick = (next: StatusTagStatus) => {
    settings.set('playing', false)
    setIndex(ALL.indexOf(next))
  }

  return (
    <DemoPage
      eyebrow="ui / status-tag"
      title="Status Tag"
      description="One tag for every step of a post. When the step changes, the tag turns into the next one in place: its badge fills up or opens, the mark is drawn on, the text moves up, and the pill grows to fit."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoControlGroup
            title="Size"
            options={['sm', 'md', 'lg'] as const}
            value={size}
            onChange={(next) => settings.set('size', next)}
          />
          <DemoSlider
            label="Hold"
            value={hold}
            onValueChange={(next) => settings.set('hold', next)}
            min={0.6}
            max={3}
            step={0.2}
            unit="s"
          />
          <DemoSwitch
            label="Play through"
            checked={playing}
            onCheckedChange={(next) => settings.set('playing', next)}
          />
          <DemoAction onClick={() => pick(ALL[(index + 1) % ALL.length])}>Next status</DemoAction>
        </DemoSettings>
      }
      docs={{
        paths: ['src/components/ui/status-tag/'],
        usage: toUsageSnippet({
          component: 'StatusTag',
          from: '@/components/ui/status-tag',
          props: { status, size },
          defaults: { size: 'md' },
        }),
        props: PROPS,
      }}
    >
      <div className="flex w-full flex-col items-center gap-14 py-10">
        <div className="grid h-16 place-items-center">
          <StatusTag status={status} size={size} />
        </div>
        <ul className="flex max-w-2xl flex-wrap justify-center gap-2" aria-label="All statuses">
          {ALL.map((name) => (
            <li key={name}>
              <button
                type="button"
                aria-pressed={name === status}
                onClick={() => pick(name)}
                className="rounded-full p-1 transition-[background-color,transform] duration-150 outline-none hover:bg-foreground/5 focus-visible:ring-2 focus-visible:ring-foreground active:scale-[0.97] aria-pressed:bg-foreground/10"
              >
                <StatusTag status={name} size="sm" />
              </button>
            </li>
          ))}
        </ul>
      </div>
    </DemoPage>
  )
}
