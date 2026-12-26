import type {
  DashboardBar,
  DashboardEvent,
  DashboardMetric,
  DashboardProject,
  DashboardTrend,
} from '@/components/ui/swarm-dashboard'

export const NAV = ['Overview', 'Projects', 'Agents', 'Settings'] as const

export const PERIODS = ['Week', 'Month', 'Year'] as const
export type Period = (typeof PERIODS)[number]

const dollars = (value: number) => `$${Math.round(value).toLocaleString('en-US')}`
const percent = (value: number) => `${value.toFixed(1)}%`
const seconds = (value: number) => `${value.toFixed(1)} s`

type Reading = Pick<DashboardMetric, 'value' | 'change' | 'history'>

const metrics = (
  runs: Reading,
  passed: Reading,
  time: Reading,
  cost: Reading,
): DashboardMetric[] => [
  { id: 'runs', label: 'Runs', ...runs },
  { id: 'passed', label: 'Passed', format: percent, ...passed },
  { id: 'time', label: 'Time per run', format: seconds, ...time },
  { id: 'cost', label: 'Cost', format: dollars, ...cost },
]

const bars = (labels: readonly string[], values: readonly number[]): DashboardBar[] =>
  labels.map((label, index) => ({ label, value: values[index] }))

const total = (list: readonly DashboardBar[]) => list.reduce((sum, { value }) => sum + value, 0)

const WEEK = ['Mon', 'Mon pm', 'Tue', 'Tue pm', 'Wed', 'Wed pm', 'Thu', 'Thu pm', 'Fri', 'Fri pm']
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/** Twelve bars in every period, so they grow and shrink in place instead of being swapped. */
const BARS: Record<Period, DashboardBar[]> = {
  Week: bars([...WEEK, 'Sat', 'Sun'], [186, 242, 208, 291, 264, 318, 287, 342, 305, 226, 94, 71]),
  Month: bars(
    ['1', '3', '6', '8', '11', '13', '16', '18', '21', '23', '26', '28'],
    [742, 811, 694, 902, 968, 877, 1034, 1121, 986, 1093, 1187, 1242],
  ),
  Year: bars(MONTHS, [4820, 5160, 6040, 5870, 6930, 7410, 7180, 8260, 9040, 9630, 10480, 11657]),
}

const runsOf = (period: Period, change: number): Reading => ({
  value: total(BARS[period]),
  change,
  history: BARS[period].map(({ value }) => value),
})

export const METRICS: Record<Period, DashboardMetric[]> = {
  Week: metrics(
    runsOf('Week', 8.4),
    { value: 97.2, change: 1.1, history: [94, 95, 94.6, 96, 95.8, 96.9, 97.2] },
    { value: 3.8, change: -6.3, history: [4.4, 4.3, 4.5, 4.1, 4, 3.9, 3.8] },
    { value: 418, change: 4.7, history: [52, 58, 61, 66, 71, 60, 50] },
  ),
  Month: metrics(
    runsOf('Month', 12.6),
    { value: 96.4, change: 0.8, history: [94.1, 95, 94.8, 95.7, 96, 95.9, 96.4] },
    { value: 4.1, change: -9.2, history: [4.9, 4.7, 4.8, 4.5, 4.3, 4.2, 4.1] },
    { value: 1746, change: 7.9, history: [360, 392, 405, 431, 428, 452, 470] },
  ),
  Year: metrics(
    runsOf('Year', 64.3),
    { value: 94.9, change: 3.5, history: [89, 90.4, 92, 91.6, 93.5, 94.2, 94.9] },
    { value: 5.2, change: -21.8, history: [7.4, 7, 6.3, 6.1, 5.8, 5.4, 5.2] },
    { value: 15380, change: 41.2, history: [810, 960, 1120, 1240, 1390, 1510, 1730] },
  ),
}

export const TRENDS: Record<Period, DashboardTrend> = {
  Week: { title: 'Runs this week', unit: 'runs', bars: BARS.Week },
  Month: { title: 'Runs this month', unit: 'runs', bars: BARS.Month },
  Year: { title: 'Runs this year', unit: 'runs', bars: BARS.Year },
}

export const EVENTS: DashboardEvent[] = [
  { id: 'routing', person: 'Amara', text: 'shipped Routing', time: '4 min ago' },
  { id: 'budget', person: 'Jonas', text: 'raised the budget', time: '26 min ago' },
  { id: 'trace', person: 'Lena', text: 'shared a trace', time: '1 h ago' },
  { id: 'agent', person: 'Kwame', text: 'added an agent', time: '3 h ago' },
]

export const PROJECTS: DashboardProject[] = [
  {
    id: 'routing',
    tag: 'New',
    title: 'Routing',
    text: 'Picks the right agent for every task that comes in.',
  },
  {
    id: 'memory',
    tag: 'Beta',
    title: 'Memory',
    text: 'Gives the whole team the same notes to work from.',
  },
  {
    id: 'tracing',
    tag: 'Stable',
    title: 'Tracing',
    text: 'Plays a run back, one decision after the other.',
  },
]
