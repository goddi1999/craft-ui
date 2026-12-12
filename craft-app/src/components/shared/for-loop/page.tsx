import { useRef, useState } from 'react'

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
  FOR_LOOP_COLORS,
  ForLoop,
  type ForLoopColor,
  type ForLoopHandle,
  type ForLoopRun,
} from '@/components/ui/for-loop'

const DEFAULTS = {
  accent: 'darkblue' as ForLoopColor,
  showConsole: true,
  lineNumbers: true,
  speed: 120,
  maxIterations: 100,
}

const PROPS: DemoPropDoc[] = [
  {
    name: 'start / defaultStart / onStartChange',
    type: 'number',
    default: '0',
    description: 'Where the counter starts. A badge in the code: click it and retype, or use ↑ ↓.',
  },
  {
    name: 'end / defaultEnd / onEndChange',
    type: 'number',
    default: '5',
    description: 'The loop runs while the counter is below this.',
  },
  {
    name: 'accent',
    type: FOR_LOOP_COLORS.map((color) => `'${color}'`).join(' | '),
    default: "'darkblue'",
    description: 'One of the 11 app accents: run button, badges, the running line and focus.',
  },
  {
    name: 'showConsole',
    type: 'boolean',
    default: 'true',
    description:
      'The terminal under the code. Without it Run still plays the i = n chip and calls onRun.',
  },
  { name: 'lineNumbers', type: 'boolean', default: 'true', description: 'Gutter numbers.' },
  {
    name: 'command',
    type: 'string',
    default: "'java Main'",
    description: 'First line of the console.',
  },
  { name: 'variable', type: 'string', default: "'i'", description: 'Name of the counter.' },
  {
    name: 'title',
    type: 'ReactNode',
    default: "'For loop'",
    description: 'Heading next to the icon.',
  },
  {
    name: 'speed',
    type: 'number',
    default: '120',
    description: 'Ms between printed lines. Long loops speed up so a run stays short.',
  },
  {
    name: 'maxIterations',
    type: 'number',
    default: '100',
    description: 'Most lines the console prints; the end line says how many the loop would run.',
  },
  {
    name: 'onRun',
    type: '(run: { lines, count, capped, stop }) => void',
    description: 'Called on each run with what was printed and where the counter stopped.',
  },
  {
    name: 'ref',
    type: '{ run(), clear() }',
    description: 'Run or clear from your own buttons. ⌘↵ / Ctrl+↵ inside the card runs it too.',
  },
]

export function ForLoopPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { accent, showConsole, lineNumbers, speed, maxIterations } = settings.values
  const loop = useRef<ForLoopHandle>(null)
  const [last, setLast] = useState<ForLoopRun | null>(null)

  const usage = toUsageSnippet({
    component: 'ForLoop',
    from: '@/components/ui/for-loop',
    props: {
      defaultStart: 0,
      defaultEnd: 5,
      accent,
      showConsole,
      lineNumbers,
      speed,
      maxIterations,
    },
    defaults: {
      defaultStart: 0,
      defaultEnd: 5,
      accent: 'darkblue',
      showConsole: true,
      lineNumbers: true,
      speed: 120,
      maxIterations: 100,
    },
  })

  return (
    <DemoPage
      eyebrow="ui / for-loop"
      title="For Loop"
      description="A Java for loop you can run. The start and end are badges in the code: click one and retype it. Run prints every value of i into a terminal, one line at a time, then says where the loop stopped and why."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoControlGroup
            title="Accent"
            options={FOR_LOOP_COLORS}
            value={accent}
            onChange={(next) => settings.set('accent', next)}
          />
          <DemoSwitch
            label="Console"
            checked={showConsole}
            onCheckedChange={(next) => settings.set('showConsole', next)}
          />
          <DemoSwitch
            label="Line numbers"
            checked={lineNumbers}
            onCheckedChange={(next) => settings.set('lineNumbers', next)}
          />
          <DemoSlider
            label="Line speed"
            value={speed}
            min={30}
            max={400}
            step={10}
            unit="ms"
            onValueChange={(next) => settings.set('speed', next)}
          />
          <DemoSlider
            label="Max lines"
            value={maxIterations}
            min={5}
            max={200}
            step={5}
            onValueChange={(next) => settings.set('maxIterations', next)}
          />
          <DemoAction onClick={() => loop.current?.run()}>Run from outside</DemoAction>
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/for-loop/'], usage, props: PROPS }}
    >
      <div className="flex w-full max-w-xl flex-col gap-3 py-4">
        <ForLoop
          ref={loop}
          accent={accent}
          showConsole={showConsole}
          lineNumbers={lineNumbers}
          speed={speed}
          maxIterations={maxIterations}
          onRun={setLast}
        />
        <p className="text-center text-xs text-muted-foreground">
          {last
            ? `onRun: ${last.count} ${last.count === 1 ? 'line' : 'lines'}, stopped at i = ${last.stop}`
            : 'Change 0 or 5, then Run'}
        </p>
      </div>
    </DemoPage>
  )
}
