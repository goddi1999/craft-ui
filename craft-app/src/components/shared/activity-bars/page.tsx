import { Bike, Footprints, Moon, Mountain } from 'lucide-react'
import { useState } from 'react'

import { DemoSettings, DemoSlider, DemoSwitch, useDemoSettings } from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { ActivityBars, type ActivityBarsDatum, type ActivityBarsLine } from '@/components/ui/activity-bars'

const DAYS = 132
const PLANNED = 12

const ordinal = (day: number) => {
  if (day % 100 >= 11 && day % 100 <= 13) return `${day}th`
  return `${day}${['th', 'st', 'nd', 'rd'][day % 10] ?? 'th'}`
}

// a small seeded generator so the chart looks the same on every load
function seeded(seed: number) {
  let state = seed
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296
    return state / 4294967296
  }
}

const pace = (rand: () => number, base: number) => {
  const total = Math.round((base + rand() * 1.4) * 60)
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`
}

const clock = (minutes: number) => {
  const h = Math.floor(minutes / 60)
  const m = Math.floor(minutes % 60)
  const s = Math.floor((minutes * 60) % 60)
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

function makeActivities(): ActivityBarsDatum[] {
  const rand = seeded(7)
  const start = new Date(2026, 0, 1)
  return Array.from({ length: DAYS }, (_, index) => {
    const date = new Date(start)
    date.setDate(start.getDate() + index)
    const label = `${date.toLocaleString('en-US', { month: 'short' })} ${ordinal(date.getDate())}`
    // the season builds: later weeks carry more volume
    const build = 0.55 + (index / DAYS) * 0.9
    const roll = rand()
    const planned = index >= DAYS - PLANNED

    if (roll < 0.14) {
      return { label, values: [], lines: [{ icon: <Moon />, text: 'Rest' }], faded: planned }
    }

    const sessions: { value: number; line: ActivityBarsLine }[] = []
    const addRun = () => {
      const km = (3 + rand() * 9 * build) * (rand() < 0.08 ? 1.8 : 1)
      sessions.push({ value: km, line: { icon: <Footprints />, text: `${km.toFixed(2)}km · ${pace(rand, 4.4)}m/km` } })
    }
    const addRide = () => {
      const km = 10 + rand() * 30 * build
      const speed = (12 + rand() * 20).toFixed(1)
      sessions.push({ value: km / 3, line: { icon: <Bike />, text: `${km.toFixed(2)}km · ${speed}km/h` } })
    }
    const addHike = () => {
      const minutes = 20 + rand() * 60
      sessions.push({
        value: minutes / 9,
        line: { icon: <Mountain />, text: `${Math.round(70 + rand() * 30)}bpm · ${clock(minutes)}` },
      })
    }

    if (roll < 0.62) addRun()
    else if (roll < 0.78) addRide()
    else addHike()
    // some days stack a second session on top
    if (rand() < 0.22) (rand() < 0.5 ? addRun : addHike)()

    return {
      label,
      values: sessions.map((session) => session.value),
      lines: sessions.map((session) => session.line),
      accent: !planned && rand() < 0.035,
      faded: planned,
    }
  })
}

const DATA = makeActivities()

const DEFAULTS = { height: 160, liveClock: true }

const PROPS: DemoPropDoc[] = [
  { name: 'data', type: 'ActivityBarsDatum[]', description: '{ label, values, lines?, accent?, faded? } per day. values stack bottom-up; [] is a rest day.' },
  { name: 'height', type: 'number', default: '160', description: 'Height of the bar area in px.' },
  { name: 'color', type: 'string', default: "'#e5532b'", description: 'Marker colour. The dot is a lighter wash of it.' },
  { name: 'idleLabel', type: '{ top: string; bottom: string }', description: 'Text around the dot. Defaults to the live clock and today’s date.' },
  { name: 'label', type: 'string', default: "'Activity per day'", description: 'Accessible name of the chart.' },
  { name: 'onActiveChange', type: '(index: number | null) => void', description: 'Called with the scrubbed day, or null when the marker becomes the dot.' },
  { name: 'className', type: 'string', description: 'Merged onto the root.' },
]

export function ActivityBarsPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { height, liveClock } = settings.values
  const data = DATA
  const [active, setActive] = useState<number | null>(null)

  const usage = toUsageSnippet({
    component: 'ActivityBars',
    from: '@/components/ui/activity-bars',
    props: {
      data: { expression: 'days' },
      height,
      idleLabel: liveClock ? undefined : { expression: "{ top: 'Now', bottom: 'Today' }" },
    },
    defaults: { height: 160 },
  })

  return (
    <DemoPage
      eyebrow="ui / activity-bars"
      title="Activity Bars"
      description="A dense chart of thin bars with one orange marker. Over the bars it is a scrub line with the day’s distance and pace; move off them and the line pulls up through a capsule into a dot that follows your pointer and shows the live time. Arrow keys, Page Up/Down, Home and End scrub from the keyboard; Escape lets go."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoSlider label="Height" value={height} min={100} max={240} step={10} unit="px" onValueChange={(next) => settings.set('height', next)} />
          <DemoSwitch label="Live clock on the dot" checked={liveClock} onCheckedChange={(next) => settings.set('liveClock', next)} />
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/activity-bars/'], usage, props: PROPS }}
    >
      <div data-testid="stage" className="flex w-full max-w-[44rem] flex-col gap-1">
        <ActivityBars
          data={data}
          height={height}
          idleLabel={liveClock ? undefined : { top: 'Now', bottom: 'Today' }}
          onActiveChange={setActive}
        />
        <p className="m-0 h-5 text-center text-xs text-muted-foreground">
          {active === null ? `${DAYS - PLANNED} days logged · ${PLANNED} planned` : `${data[active].label}`}
        </p>
      </div>
    </DemoPage>
  )
}
