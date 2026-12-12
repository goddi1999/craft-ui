import { useState, type ReactNode } from 'react'

import {
  TERMINAL_BARS,
  TERMINAL_BORDERS,
  TERMINAL_SPINNERS,
  TerminalAlert,
  TerminalBadge,
  TerminalBarChart,
  TerminalSpinner,
  TerminalTable,
  TerminalToolCall,
  TerminalWindow,
  type TerminalBadgeVariant,
  type TerminalBarStyle,
  type TerminalBorder,
  type TerminalSpinnerType,
  type TerminalToolCallStatus,
} from '@/components/ui/terminal'

const BORDERS = Object.keys(TERMINAL_BORDERS) as TerminalBorder[]
const BARS = Object.keys(TERMINAL_BARS) as TerminalBarStyle[]
const SPINNERS = Object.keys(TERMINAL_SPINNERS) as TerminalSpinnerType[]
const STATUSES: TerminalToolCallStatus[] = ['success', 'running', 'error']
const BADGES: TerminalBadgeVariant[] = ['box', 'bracket', 'dot']

const TRAFFIC = [
  { label: 'Mon', value: 12 },
  { label: 'Tue', value: 18 },
  { label: 'Wed', value: 9 },
  { label: 'Thu', value: 24 },
]

function VariantSelect<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: T
  options: readonly T[]
  onChange: (value: T) => void
}) {
  return (
    <select
      aria-label={`${label} variant`}
      value={value}
      onChange={(event) => onChange(event.target.value as T)}
      className="h-7 rounded-lg bg-[#2C2C2E] px-2 text-xs text-white/85 capitalize shadow-[0_0_0_1px_rgb(255_255_255/0.1)] outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]"
    >
      {options.map((option) => (
        <option key={option} value={option}>
          {option}
        </option>
      ))}
    </select>
  )
}

function Demo<T extends string>({
  title,
  options,
  initial,
  className,
  children,
}: {
  title: string
  options: readonly T[]
  initial: T
  className?: string
  children: (variant: T) => ReactNode
}) {
  const [variant, setVariant] = useState(initial)
  return (
    <TerminalWindow
      title={title}
      className={className}
      actions={
        <VariantSelect<T> label={title} value={variant} options={options} onChange={setVariant} />
      }
    >
      {children(variant)}
    </TerminalWindow>
  )
}

/** Every terminal component in its own window, each with a variant picker. */
export function TerminalApp() {
  return (
    <div className="grid w-full auto-rows-[minmax(14rem,auto)] gap-4 lg:grid-cols-2">
      <Demo title="Table" options={BORDERS} initial="single">
        {(border) => (
          <TerminalTable
            border={border}
            columns={['Name', 'Status', 'Version']}
            rows={[
              ['termcn', 'ready', '0.1.0'],
              ['cli-utils', 'upstream', '1.4.3'],
              ['ink-web', 'ready', '0.2.0'],
            ]}
          />
        )}
      </Demo>
      <Demo title="Bar Chart" options={BARS} initial="block">
        {(barStyle) => <TerminalBarChart title="Traffic" data={TRAFFIC} barStyle={barStyle} />}
      </Demo>
      <Demo title="Spinner" options={SPINNERS} initial="dots">
        {(type) => (
          <div className="flex flex-col gap-3">
            <TerminalSpinner type={type} label="Loading components..." />
            <TerminalSpinner type={type} tone="purple" label="Building registry..." />
          </div>
        )}
      </Demo>
      <Demo title="Alert" options={BORDERS} initial="rounded">
        {(border) => (
          <div className="flex flex-col gap-4">
            <TerminalAlert
              border={border}
              status="success"
              title="Build complete"
              message="Everything is ready to publish."
            />
            <TerminalAlert
              border={border}
              status="info"
              title="New feature available"
              message="Dark mode support has been added to the theme provider."
            />
          </div>
        )}
      </Demo>
      <Demo title="Tool Call" options={STATUSES} initial="success">
        {(status) => (
          <TerminalToolCall
            name="search_codebase"
            status={status}
            duration={245}
            args={{ query: '"auth middleware"', path: 'src/' }}
            result={status === 'error' ? 'permission denied' : '12 matches in 4 files'}
          />
        )}
      </Demo>
      <Demo title="Badge" options={BADGES} initial="box">
        {(variant) => (
          <div className="flex flex-wrap gap-3">
            <TerminalBadge variant={variant} tone="green" label="Active" />
            <TerminalBadge variant={variant} tone="red" label="Failed" />
            <TerminalBadge variant={variant} tone="yellow" label="Pending" />
            <TerminalBadge variant={variant} tone="blue" label="Note" />
          </div>
        )}
      </Demo>
    </div>
  )
}
