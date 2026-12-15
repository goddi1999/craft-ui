import { ChartNoAxesColumnIncreasing, CircleUserRound } from 'lucide-react'
import { useState } from 'react'

import { DemoControlGroup, DemoSettings } from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { GlideHeader, type GlideHeaderPage as HeaderPage } from '@/components/ui/glide-header'

const PAGES = ['start', 'home', 'end'] as const
const PERIODS = ['Today', 'This week', 'This month']

const PROPS: DemoPropDoc[] = [
  {
    name: 'start',
    type: 'GlideHeaderItem',
    description: 'The page on the left: its label and a lucide icon.',
  },
  {
    name: 'end',
    type: 'GlideHeaderItem',
    description: 'The page on the right: its label and a lucide icon.',
  },
  { name: 'options', type: 'string[]', description: 'The choices in the middle pill.' },
  { name: 'option', type: 'string', description: 'The picked choice, when controlled.' },
  {
    name: 'onOptionChange',
    type: '(option: string) => void',
    description: 'Called when another choice is picked.',
  },
  {
    name: 'page',
    type: "'start' | 'home' | 'end'",
    description: 'The page shown, when controlled.',
  },
  {
    name: 'defaultPage',
    type: "'start' | 'home' | 'end'",
    default: "'home'",
    description: 'The first page, when uncontrolled.',
  },
  {
    name: 'onPageChange',
    type: '(page: GlideHeaderPage) => void',
    description: 'Called by the icons and the back chevron.',
  },
  {
    name: '...props',
    type: "ComponentProps<'header'>",
    description: 'Any other header attribute, merged onto the root.',
  },
]

export function GlideHeaderPage() {
  const [page, setPage] = useState<HeaderPage>('home')

  const usage = toUsageSnippet({
    component: 'GlideHeader',
    from: '@/components/ui/glide-header',
    props: {
      start: { expression: "{ label: 'Statistics', icon: ChartNoAxesColumnIncreasing }" },
      end: { expression: "{ label: 'Profile', icon: CircleUserRound }" },
      options: { expression: "['Today', 'This week', 'This month']" },
    },
  })

  return (
    <DemoPage
      eyebrow="ui / glide-header"
      title="Glide Header"
      align="stretch"
      description="A header for three pages side by side. Tap the icon at either edge and it glides to the centre to become the title, while the pill slides out the other way and a back chevron arrives at the far edge."
      settings={
        <DemoSettings onReset={() => setPage('home')} canReset={page !== 'home'}>
          <DemoControlGroup title="Page" options={PAGES} value={page} onChange={setPage} />
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/glide-header/'], usage, props: PROPS }}
    >
      <div className="flex w-full justify-center py-6">
        <div className="flex h-56 w-full max-w-md items-center rounded-[2.5rem] border bg-background px-2 shadow-sm">
          <GlideHeader
            start={{ label: 'Statistics', icon: ChartNoAxesColumnIncreasing }}
            end={{ label: 'Profile', icon: CircleUserRound }}
            options={PERIODS}
            page={page}
            onPageChange={setPage}
          />
        </div>
      </div>
    </DemoPage>
  )
}
