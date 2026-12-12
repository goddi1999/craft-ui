import type { DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'

import { TerminalApp } from './App'

const USAGE = `import { TerminalAlert, TerminalWindow } from '@/components/ui/terminal'

<TerminalWindow title="Alert">
  <TerminalAlert status="success" title="Build complete" message="Everything is ready to publish." />
</TerminalWindow>`

const PROPS: DemoPropDoc[] = [
  {
    name: 'TerminalWindow',
    type: '{ title?, actions?, controls? }',
    description: 'Title bar with traffic lights; monospace body.',
  },
  {
    name: 'TerminalTable',
    type: '{ columns, rows, border?, headerTone?, borderTone? }',
    description:
      'Box-drawn table; columns fit their widest cell. Borders: single, rounded, double, heavy.',
  },
  {
    name: 'TerminalBarChart',
    type: '{ data, title?, max?, width?, barStyle?, tone? }',
    description: 'Bars of █░, ▓░, ●· or ━─, with labels and right-aligned values.',
  },
  {
    name: 'TerminalSpinner',
    type: '{ label?, type?, tone? }',
    description: 'dots ⠋, line -\\|/, arc ◜, pulse ●. Holds still under reduced motion.',
  },
  {
    name: 'TerminalAlert',
    type: '{ title, message?, status?, border?, width? }',
    description:
      'Boxed message; success ✓, info i, warning !, error ✗. The message wraps to width.',
  },
  {
    name: 'TerminalToolCall',
    type: '{ name, status?, duration?, args?, result?, defaultOpen? }',
    description: '▶ opens the arguments and result as a ├ └ tree. Running shows a spinner.',
  },
  {
    name: 'TerminalBadge',
    type: '{ label, tone?, variant?, border? }',
    description: 'box, [ bracket ] or ● dot.',
  },
  {
    name: 'tone',
    type: "'default' | 'muted' | 'green' | 'red' | 'yellow' | 'blue' | 'purple' | 'cyan'",
    description: 'Named terminal colours; no raw hex.',
  },
]

export function TerminalPage() {
  return (
    <DemoPage
      eyebrow="ui / terminal"
      title="Terminal"
      description="Terminal UI drawn with characters only: box-drawing tables and alerts, block bar charts, text spinners, tool calls and badges, each in a macOS-style window. Pick a variant in each title bar."
      align="stretch"
      docs={{
        paths: ['src/components/ui/terminal/', 'src/components/shared/terminal/App.tsx'],
        usage: USAGE,
        props: PROPS,
      }}
    >
      <TerminalApp />
    </DemoPage>
  )
}
