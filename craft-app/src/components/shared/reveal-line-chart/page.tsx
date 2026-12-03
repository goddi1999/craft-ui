import { useState } from 'react'

import { DemoAction, DemoSettings, DemoSlider, DemoSwitch, useDemoSettings } from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { RevealLineChart } from '@/components/ui/reveal-line-chart'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
// this year: flat through spring, then a steady climb that levels off
const THIS_YEAR = [212, 236, 240, 240, 240, 241, 268, 289, 318, 352, 368, 372]
// last year, for comparison: a step ahead the whole way
const LAST_YEAR = [276, 300, 304, 304, 306, 322, 346, 368, 396, 418, 422, 423]

const DEFAULTS = { height: 220, duration: 1.1, compare: true }

const PROPS: DemoPropDoc[] = [
  { name: 'data', type: 'number[]', description: 'Main series, drawn in the accent colour with a gradient area.' },
  { name: 'compare', type: 'number[]', description: 'Optional comparison series, drawn as a quiet grey line.' },
  { name: 'labels', type: 'string[]', description: 'A name per point, read out to screen readers.' },
  { name: 'height', type: 'number', default: '220', description: 'Height in px. Width fills the parent.' },
  { name: 'color', type: 'string', default: "'#f5d90a'", description: 'Accent of the main line, area and head.' },
  { name: 'compareColor', type: 'string', default: "'#5b5e63'", description: 'Colour of the comparison line.' },
  { name: 'autoPlay', type: 'boolean', default: 'true', description: 'Draw the chart in when it scrolls into view.' },
  { name: 'duration', type: 'number', default: '1.1', description: 'Length of the draw-in, in seconds.' },
  { name: 'formatValue', type: '(value: number) => string', description: 'Formats values for the screen-reader read-out.' },
  { name: 'label', type: 'string', default: "'Line chart'", description: 'Accessible name.' },
  { name: 'className', type: 'string', description: 'Merged onto the root.' },
]

export function RevealLineChartPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { height, duration, compare } = settings.values
  const [run, setRun] = useState(0)

  const usage = toUsageSnippet({
    component: 'RevealLineChart',
    from: '@/components/ui/reveal-line-chart',
    props: {
      data: { expression: 'thisYear' },
      compare: compare ? { expression: 'lastYear' } : undefined,
      labels: { expression: 'months' },
      height,
      duration,
    },
    defaults: { height: 220, duration: 1.1 },
  })

  return (
    <DemoPage
      eyebrow="ui / reveal-line-chart"
      title="Reveal Line Chart"
      description="A dark line chart that only exists up to its head. It draws itself in from the left, then the head trails your pointer: the yellow line, its glowing area and the grey comparison line all end where you point, with a dot riding each curve. Move off the chart and it springs back to the full year. Arrow keys, Home and End step through the months."
      previewClassName="bg-[#0b0d0f] dark:bg-[#0b0d0f]"
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoSlider label="Height" value={height} min={140} max={320} step={10} unit="px" onValueChange={(next) => settings.set('height', next)} />
          <DemoSlider label="Draw-in" value={duration} min={0.4} max={2.4} step={0.1} unit="s" onValueChange={(next) => settings.set('duration', next)} />
          <DemoSwitch label="Comparison line" checked={compare} onCheckedChange={(next) => settings.set('compare', next)} />
          <DemoAction onClick={() => setRun((n) => n + 1)}>Replay</DemoAction>
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/reveal-line-chart/'], usage, props: PROPS }}
    >
      <div data-testid="stage" className="w-full max-w-[40rem] px-2 py-6">
        <RevealLineChart
          key={run}
          data={THIS_YEAR}
          compare={compare ? LAST_YEAR : undefined}
          labels={MONTHS}
          height={height}
          duration={duration}
          formatValue={(value) => `${value} active users`}
          label="Active users this year against last year"
        />
      </div>
    </DemoPage>
  )
}
