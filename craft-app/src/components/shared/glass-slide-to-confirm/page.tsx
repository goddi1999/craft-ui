import { AlarmClock } from 'lucide-react'
import { useEffect, useState } from 'react'

import {
  DemoControlGroup,
  DemoSettings,
  DemoSwitch,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { GlassSlideToConfirm, type GlassSlideSize } from '@/components/ui/glass-slide-to-confirm'

const SIZES: readonly GlassSlideSize[] = ['md', 'lg', 'xl']
const DEFAULTS = { size: 'xl' as GlassSlideSize, fill: false, mirror: true }
const COMPONENT_DEFAULTS = { size: 'lg', fill: true, mirror: false }

const PROPS: DemoPropDoc[] = [
  { name: 'children', type: 'ReactNode', description: 'The label, read through the glass thumb.' },
  {
    name: 'onConfirm',
    type: '() => void',
    description: 'Called once the thumb reaches the end, or on Enter / Space.',
  },
  {
    name: 'size',
    type: "'md' | 'lg' | 'xl'",
    default: "'lg'",
    description: 'Track height: 56, 64 or 96 px.',
  },
  {
    name: 'fill',
    type: 'boolean',
    default: 'true',
    description: 'A fill trails the thumb. Off, the thumb bends the label alone.',
  },
  {
    name: 'fillClassName',
    type: 'string',
    default: "'bg-foreground text-background'",
    description: 'Classes for the trailing fill.',
  },
  {
    name: 'mirror',
    type: 'boolean | string',
    default: 'false',
    description:
      'While held, the rim picks up the colour of the element above (true) or the given colour.',
  },
  { name: 'icon', type: 'ReactNode', default: 'a chevron', description: 'Inside the thumb.' },
  { name: 'successLabel', type: 'ReactNode', description: 'Replaces the label once confirmed.' },
  {
    name: 'resetAfter',
    type: 'number',
    default: '0',
    description: 'Ms before the thumb slides back; 0 keeps it at the end.',
  },
  { name: 'disabled', type: 'boolean', default: 'false', description: 'Greyed out, no dragging.' },
]

const clock = () =>
  new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })

/** Your own clock, ticking each second. */
function useClock() {
  const [time, setTime] = useState(clock)
  useEffect(() => {
    const id = setInterval(() => setTime(clock()), 1000)
    return () => clearInterval(id)
  }, [])
  return time
}

export function GlassSlideToConfirmPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { size, fill, mirror } = settings.values
  const time = useClock()

  const usage = toUsageSnippet({
    component: 'GlassSlideToConfirm',
    from: '@/components/ui/glass-slide-to-confirm',
    props: {
      size,
      fill,
      mirror,
      successLabel: 'Stopped',
      resetAfter: 2600,
      onConfirm: { expression: 'stopAlarm' },
    },
    defaults: COMPONENT_DEFAULTS,
    children: 'Slide to stop',
  })

  return (
    <DemoPage
      eyebrow="ui / glass-slide-to-confirm"
      title="Glass Slide to Confirm"
      description="An alarm laid on its side: your clock on the left, Snooze and a slide to stop on the right. The thumb is clear glass that magnifies the label as it passes; held, its rim catches the orange of Snooze above it. On a phone the clock moves on top."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoControlGroup
            title="Size"
            options={SIZES}
            value={size}
            onChange={(next) => settings.set('size', next)}
          />
          <DemoSwitch
            label="Fill"
            checked={fill}
            onCheckedChange={(v) => settings.set('fill', v)}
          />
          <DemoSwitch
            label="Mirror"
            checked={mirror}
            onCheckedChange={(v) => settings.set('mirror', v)}
          />
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/glass-slide-to-confirm/'], usage, props: PROPS }}
    >
      <div className="@container w-full max-w-2xl">
        <div className="flex flex-col items-center gap-8 @lg:flex-row @lg:justify-between">
          <div className="flex flex-col items-center @lg:items-start">
            <p className="flex items-center gap-2 text-lg text-muted-foreground">
              <AlarmClock aria-hidden className="size-5" />
              <span>
                <span className="font-light">Time to</span>{' '}
                <span className="font-medium">wake up</span>
              </span>
            </p>
            <p className="mt-1 text-7xl font-semibold tracking-tight text-foreground tabular-nums">
              {time}
            </p>
          </div>
          <div className="flex w-full max-w-72 flex-col gap-3">
            <button
              type="button"
              className="h-24 w-full cursor-pointer rounded-full bg-orange-500 text-xl font-semibold text-white transition-transform duration-150 outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2 motion-safe:active:scale-[0.97]"
            >
              Snooze
            </button>
            <GlassSlideToConfirm
              size={size}
              fill={fill}
              mirror={mirror}
              icon={<span className="size-7 rounded-md bg-current" />}
              successLabel="Stopped"
              resetAfter={2600}
              onConfirm={() => {}}
            >
              Slide to stop
            </GlassSlideToConfirm>
          </div>
        </div>
      </div>
    </DemoPage>
  )
}
