import { ArrowLeft, ArrowRight, Moon, Sun } from 'lucide-react'
import { useTheme } from 'next-themes'
import { useEffect, useState, type MouseEvent } from 'react'

import {
  DemoControlGroup,
  DemoSettings,
  DemoSlider,
  DemoTextField,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { Button } from '@/components/ui/button'
import {
  prepareWaveTransition,
  WAVE_EASES,
  WAVE_MOTIONS,
  waveTransition,
  type WaveEaseName,
  type WaveMotion,
  type WaveTint,
} from '@/components/ui/wave-transition'

const TINTS: readonly WaveTint[] = ['sky', 'aurora', 'ember']
const MOTIONS = Object.keys(WAVE_MOTIONS) as WaveMotion[]
const EASES = Object.keys(WAVE_EASES) as WaveEaseName[]

/** The settings of a motion as the controls hold them: the curve is four numbers to type in. */
const toControls = (motion: WaveMotion) => {
  const { ease, ...settings } = WAVE_MOTIONS[motion]
  return { ...settings, curve: toText(ease) }
}

const toText = (ease: WaveEaseName | readonly number[]) =>
  (typeof ease === 'string' ? WAVE_EASES[ease] : ease).join(', ')

/** The four numbers, or undefined while they are not a curve: x has to stay from 0 to 1. */
function toCurve(text: string) {
  const [x1, y1, x2, y2, ...rest] = text.split(',').map((part) => (part.trim() ? Number(part) : NaN))
  const isShare = (x: number) => x >= 0 && x <= 1
  if (rest.length || !isShare(x1) || !isShare(x2) || !isFinite(y1) || !isFinite(y2)) return undefined
  return [x1, y1, x2, y2] as const
}

const DEFAULTS = { tint: 'sky' as WaveTint, ...toControls('glass') }

const SLIDERS = [
  { name: 'duration', label: 'Duration', min: 400, max: 5000, step: 100, unit: ' ms' },
  { name: 'pull', label: 'Pull before it leaves', min: 0, max: 60, step: 1, unit: ' px' },
  { name: 'bend', label: 'Bend', min: 0, max: 100, step: 2, unit: ' px' },
  { name: 'bounce', label: 'Bounce', min: 0, max: 1, step: 0.05, unit: '' },
  { name: 'blur', label: 'Blur', min: 0, max: 40, step: 1, unit: ' px' },
  { name: 'colour', label: 'Colour', min: 0, max: 1, step: 0.05, unit: '' },
  { name: 'dust', label: 'Specks', min: 0, max: 300, step: 10, unit: '' },
] as const

const PROPS: DemoPropDoc[] = [
  {
    name: 'change',
    type: '() => void',
    description: 'Turns the page: a state update or a navigation. Done when it returns.',
  },
  {
    name: 'trigger',
    type: 'Element',
    description: 'What was pressed. The wave starts there, or in line with it.',
  },
  {
    name: 'from',
    type: "'trigger' | 'top'",
    default: "'trigger'",
    description: 'A ring that opens from the trigger, or a wave down from the top.',
  },
  {
    name: 'motion',
    type: "'glass' | 'bouncy' | 'calm' | 'sharp'",
    default: "'glass'",
    description: 'Settings that go together. Any of those below can still be set on its own.',
  },
  {
    name: 'ease',
    type: "'quint' | 'expo' | 'drawer' | 'in-out' | 'linear' | [x1, y1, x2, y2]",
    default: "'quint'",
    description: "How the front travels: a name or your own cubic-bezier. 'quint' is 0.22, 1, 0.36, 1.",
  },
  {
    name: 'duration',
    type: 'number',
    default: '1700',
    description: 'How long the front takes across the screen, in ms.',
  },
  {
    name: 'pull',
    type: 'number',
    default: '16',
    description: 'How far the page is drawn towards the trigger first, in px. 0 leaves at once.',
  },
  {
    name: 'bend',
    type: 'number',
    default: '36',
    description: 'How far the page bends at the front, in px.',
  },
  {
    name: 'bounce',
    type: 'number',
    default: '0.15',
    description: 'How much the page swings back after it was bent, from 0 to 1.',
  },
  {
    name: 'blur',
    type: 'number',
    default: '14',
    description: 'How soft the page is at the front, in px.',
  },
  {
    name: 'colour',
    type: 'number',
    default: '0.8',
    description: 'How strong the colour is, from 0 to 1.',
  },
  {
    name: 'dust',
    type: 'number',
    default: '90',
    description: 'How many specks fly out with the ring, up to 300.',
  },
  {
    name: 'tint',
    type: "'sky' | 'aurora' | 'ember'",
    default: "'sky'",
    description: 'The colours of the wave.',
  },
  {
    name: 'prepareWaveTransition',
    type: '() => void',
    description: 'Optional. Starts the GPU ahead of time, so that the first wave does not wait.',
  },
]

const USAGE = `${toUsageSnippet({
  component: 'waveTransition',
  from: '@/components/ui/wave-transition',
  props: {},
}).split('\n')[0]}

// once, when the page is idle: the first press then starts at once
prepareWaveTransition()

// another page
<button onClick={(event) =>
  waveTransition({
    trigger: event.currentTarget,
    change: () => setPage('trip'),
    motion: 'bouncy',
    // any setting on its own
    ease: [0.22, 1, 0.36, 1],
    blur: 10,
  })
} />

// another theme
<button onClick={(event) =>
  waveTransition({
    trigger: event.currentTarget,
    from: 'top',
    tint: 'aurora',
    change: () => setTheme('dark'),
  })
} />`

export function WaveTransitionPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { tint, curve, ...controls } = settings.values
  const [page, setPage] = useState<'start' | 'trip'>('start')
  const ease = toCurve(curve)
  // what the controls add up to: nothing is marked once one of them differs
  const motion = MOTIONS.find((name) =>
    Object.entries(toControls(name)).every(
      ([key, value]) => settings.values[key as keyof typeof DEFAULTS] === value,
    ),
  )
  const { resolvedTheme, setTheme } = useTheme()
  const dark = resolvedTheme === 'dark'

  useEffect(() => {
    // after the page has come to rest, so that it does not hold up its first paint
    const timer = window.setTimeout(prepareWaveTransition, 600)
    return () => window.clearTimeout(timer)
  }, [])

  const handleMotion = (next: WaveMotion) => {
    const values = toControls(next)
    settings.set('curve', values.curve)
    for (const { name } of SLIDERS) settings.set(name, values[name])
  }

  const handleTurn = (event: MouseEvent<HTMLButtonElement>) =>
    waveTransition({
      trigger: event.currentTarget,
      tint,
      ...controls,
      ease: ease ?? 'quint',
      change: () => setPage(page === 'start' ? 'trip' : 'start'),
    })

  const handleTheme = (event: MouseEvent<HTMLButtonElement>) =>
    waveTransition({
      trigger: event.currentTarget,
      from: 'top',
      tint: 'aurora',
      change: () => setTheme(dark ? 'light' : 'dark'),
    })

  return (
    <DemoPage
      eyebrow="ui / wave-transition"
      title="Wave Transition"
      description="A page turns behind a wave of colour. The old page is drawn in, then it bends, blurs and dissolves along the front, and the new one is already there. For the one moment that matters, not for every link."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoControlGroup
            title="Motion"
            options={MOTIONS}
            value={motion ?? ''}
            onChange={(next) => handleMotion(next as WaveMotion)}
          />
          <DemoControlGroup
            title="Curve"
            options={EASES}
            value={EASES.find((name) => toText(name) === curve) ?? ''}
            onChange={(next) => settings.set('curve', toText(next as WaveEaseName))}
          />
          <DemoTextField
            label={ease ? 'cubic-bezier' : 'cubic-bezier: four numbers, x from 0 to 1'}
            value={curve}
            onValueChange={(next) => settings.set('curve', next)}
          />
          {SLIDERS.map(({ name, ...slider }) => (
            <DemoSlider
              key={name}
              {...slider}
              value={controls[name]}
              onValueChange={(next) => settings.set(name, next)}
            />
          ))}
          <DemoControlGroup
            title="Page colours"
            options={TINTS}
            value={tint}
            onChange={(next) => settings.set('tint', next)}
          />
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/wave-transition/'], usage: USAGE, props: PROPS }}
    >
      <div className="flex min-h-96 w-full flex-col items-center justify-center gap-8 py-4">
        {page === 'start' ? (
          <div className="flex flex-col items-center gap-4 text-center">
            <h2 className="text-4xl font-semibold tracking-tight text-balance sm:text-6xl">
              Go somewhere new.
            </h2>
            <p className="text-muted-foreground">Four days, one river, a bridge that breathes fire.</p>
            <Button size="lg" className="mt-2 rounded-full" onClick={handleTurn}>
              Open the trip <ArrowRight />
            </Button>
          </div>
        ) : (
          <article className="grid w-full max-w-2xl items-center gap-6 sm:grid-cols-2">
            <img
              src="/lightbox/7-640w.webp"
              alt="The Dragon Bridge in Da Nang at dusk"
              className="aspect-4/3 w-full rounded-2xl object-cover"
            />
            <div className="flex flex-col items-start gap-3">
              <h2 className="text-2xl font-semibold tracking-tight">Da Nang at dusk</h2>
              <p className="text-sm text-muted-foreground">
                Start at the market, walk down the river and be at the bridge when the lights come
                on.
              </p>
              <Button variant="secondary" className="rounded-full" onClick={handleTurn}>
                <ArrowLeft /> Back
              </Button>
            </div>
          </article>
        )}
        <Button variant="outline" className="rounded-full" onClick={handleTheme}>
          {dark ? <Sun /> : <Moon />} {dark ? 'Light' : 'Dark'} theme
        </Button>
      </div>
    </DemoPage>
  )
}
