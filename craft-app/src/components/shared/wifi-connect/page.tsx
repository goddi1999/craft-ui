import { useEffect, useRef } from 'react'

import {
  DemoControlGroup,
  DemoSettings,
  DemoSwitch,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { WifiConnect } from '@/components/ui/wifi-connect'

const SPEEDS = [0.25, 0.5, 1, 1.5] as const

const COLORS = {
  ink: 'text-foreground',
  blue: 'text-blue-500',
  green: 'text-emerald-500',
  orange: 'text-orange-500',
  violet: 'text-violet-500',
} as const

type ColorName = keyof typeof COLORS
const COLOR_NAMES = Object.keys(COLORS) as ColorName[]

/** How long the loop rests in each state before it turns around, in milliseconds. */
const LOOP_REST = { connecting: 1600, idle: 700 } as const

const DEFAULTS = {
  connecting: true,
  loop: false,
  speed: 1 as (typeof SPEEDS)[number],
  color: 'ink' as ColorName,
  pulse: true,
}

const PROPS: DemoPropDoc[] = [
  {
    name: 'connecting',
    type: 'boolean',
    description:
      'False shows signal, Wi-Fi and battery. True folds them into the ring with the dots.',
  },
  {
    name: 'speed',
    type: 'number',
    default: '1',
    description: '1 is the speed of the original, about two seconds. 0.5 plays it at half speed.',
  },
  {
    name: 'pulse',
    type: 'boolean',
    default: 'true',
    description: 'The dots breathe one after the other while it is connecting.',
  },
  {
    name: 'animated',
    type: 'boolean',
    default: 'true',
    description: 'False jumps to the end pose. Reduced motion does the same.',
  },
  {
    name: 'label',
    type: 'string',
    description: 'What a screen reader says. Without it there is a text for each state.',
  },
  {
    name: 'onSettled',
    type: '(connecting: boolean) => void',
    description: 'Called when the motion has reached the new state.',
  },
  {
    name: 'className',
    type: 'string',
    description: 'A height such as h-24 sets the size, a text colour sets the colour.',
  },
]

export function WifiConnectPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { connecting, loop, speed, color, pulse } = settings.values

  const rest = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(rest.current), [])

  const handleLoopChange = (next: boolean) => {
    window.clearTimeout(rest.current)
    settings.set('loop', next)
    if (next) settings.set('connecting', !connecting)
  }

  const handleSettled = (isConnecting: boolean) => {
    if (!loop) return

    window.clearTimeout(rest.current)
    rest.current = window.setTimeout(
      () => settings.set('connecting', !isConnecting),
      isConnecting ? LOOP_REST.connecting : LOOP_REST.idle,
    )
  }

  const usage = toUsageSnippet({
    component: 'WifiConnect',
    from: '@/components/ui/wifi-connect',
    props: {
      connecting,
      speed,
      pulse,
      className: color === DEFAULTS.color ? 'h-24' : `h-24 ${COLORS[color]}`,
    },
    defaults: { speed: DEFAULTS.speed, pulse: DEFAULTS.pulse },
  })

  return (
    <DemoPage
      eyebrow="ui / wifi-connect"
      title="Wi-Fi Connect"
      description="The status icons of a phone fold into a connecting sign. The signal bars shrink to dots, the battery thins to a line that drops, whips around the Wi-Fi fan and closes into a ring, and the dots swing into the gap it leaves. Switch it off and the same motion runs back, quicker."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoSwitch
            label="Connecting"
            checked={connecting}
            onCheckedChange={(next) => settings.set('connecting', next)}
          />
          <DemoSwitch label="Loop" checked={loop} onCheckedChange={handleLoopChange} />
          <DemoControlGroup
            title="Speed"
            options={SPEEDS}
            value={speed}
            onChange={(next) => settings.set('speed', next)}
            format={(option) => `${option}×`}
          />
          <DemoControlGroup
            title="Colour"
            options={COLOR_NAMES}
            value={color}
            onChange={(next) => settings.set('color', next)}
          />
          <DemoSwitch
            label="Dots breathe"
            checked={pulse}
            onCheckedChange={(next) => settings.set('pulse', next)}
          />
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/wifi-connect/'], usage, props: PROPS }}
    >
      <WifiConnect
        connecting={connecting}
        speed={speed}
        pulse={pulse}
        onSettled={handleSettled}
        className={`h-40 max-w-full sm:h-56 ${COLORS[color]}`}
      />
    </DemoPage>
  )
}
