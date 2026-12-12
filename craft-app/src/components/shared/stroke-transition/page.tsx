import { useState } from 'react'

import {
  DemoControlLabel,
  DemoSettings,
  DemoSlider,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import {
  STROKE_COLOR_NAMES,
  STROKE_COLORS,
  StrokeTransition,
  type StrokeColor,
} from '@/components/ui/stroke-transition'
import { cn } from '@/lib/utils'

const PAGES = [
  { id: 'a', nav: 'Page A', title: ['Brush Stroke', 'Transition'], bg: 'bg-[#F1E8D2] text-[#1C1A17]' },
  { id: 'b', nav: 'Page B', title: ['And here is', 'page two!'], bg: 'bg-[#7A57B3] text-[#F4EEFF]' },
  { id: 'c', nav: 'Page C', title: ['One more,', 'for luck.'], bg: 'bg-[#1F2B24] text-[#D9F99D]' },
] as const

const DEFAULTS = { color: 'lavender' as StrokeColor, duration: 0.85 }

const PROPS: DemoPropDoc[] = [
  {
    name: 'transitionKey',
    type: 'React.Key',
    description: 'Change it to transition — usually the route or page id.',
  },
  { name: 'children', type: 'ReactNode', description: 'The current page. It keeps rendering live between transitions.' },
  {
    name: 'direction',
    type: "'forward' | 'backward'",
    default: "'forward'",
    description: 'Backward mirrors the stroke so it sweeps in from the other side.',
  },
  {
    name: 'duration',
    type: 'number',
    default: '0.85',
    description: 'Seconds for each half: drawing over the page, then clearing off it.',
  },
  {
    name: 'color',
    type: STROKE_COLOR_NAMES.map((name) => `'${name}'`).join(' | '),
    default: "'lavender'",
    description: "Colour of the stroke: the agent bot's 36. The hexes are in STROKE_COLORS.",
  },
  {
    name: 'strokeClassName',
    type: 'string',
    description: 'Extra classes for the stroke. For a colour of your own, use an important one: `text-[#b6f36b]!`.',
  },
  { name: 'onTransitionEnd', type: '() => void', description: 'Called once the new page is fully revealed.' },
]

export function StrokeTransitionPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { color, duration } = settings.values
  const [index, setIndex] = useState(0)
  const [direction, setDirection] = useState<'forward' | 'backward'>('forward')
  const page = PAGES[index]

  const go = (next: number) => {
    if (next === index) return
    setDirection(next > index ? 'forward' : 'backward')
    setIndex(next)
  }

  // paints it straight away, so the new colour is seen
  const handleColor = (next: StrokeColor) => {
    settings.set('color', next)
    go((index + 1) % PAGES.length)
  }

  const usage = toUsageSnippet({
    component: 'StrokeTransition',
    from: '@/components/ui/stroke-transition',
    props: {
      transitionKey: { expression: 'pathname' },
      duration,
      color,
    },
    defaults: { color: 'lavender', duration: 0.85 },
    children: '<Outlet />',
  })

  return (
    <DemoPage
      eyebrow="ui / stroke-transition"
      title="Stroke Transition"
      description="A page transition painted with one fat brush stroke. It spirals in until the page is covered, the next page swaps in underneath, then the stroke's tail chases its head off screen. Going back mirrors it; with reduced motion it is a quick fade."
      bleed
      align="stretch"
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <div className="flex flex-col gap-2.5">
            <DemoControlLabel>Stroke colour</DemoControlLabel>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Stroke colour">
              {STROKE_COLOR_NAMES.map((name) => (
                <button
                  key={name}
                  type="button"
                  title={name}
                  aria-label={name}
                  aria-pressed={name === color}
                  onClick={() => handleColor(name)}
                  className={cn(
                    'size-7 rounded-full ring-1 ring-foreground/10 transition-transform active:scale-95',
                    'outline-none focus-visible:ring-2 focus-visible:ring-ring',
                    name === color && 'ring-2 ring-foreground ring-offset-2 ring-offset-background',
                  )}
                  style={{ backgroundColor: STROKE_COLORS[name] }}
                />
              ))}
            </div>
          </div>
          <DemoSlider
            label="Each half"
            value={duration}
            onValueChange={(next) => settings.set('duration', next)}
            min={0.4}
            max={1.6}
            step={0.05}
            unit="s"
          />
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/stroke-transition/'], usage, props: PROPS }}
    >
      <div className="relative h-[420px] w-full sm:h-[480px]">
        <nav
          aria-label="Pages"
          className="absolute top-4 left-1/2 z-30 flex -translate-x-1/2 items-center gap-1 rounded-xl bg-[#141414] p-1 shadow-lg"
        >
          {PAGES.map((item, i) => (
            <button
              key={item.id}
              type="button"
              aria-current={i === index ? 'page' : undefined}
              onClick={() => go(i)}
              className={cn(
                'min-h-11 rounded-lg px-3.5 text-xs font-semibold transition-colors duration-150 outline-none select-none [-webkit-tap-highlight-color:transparent] [touch-action:manipulation] focus-visible:ring-2 focus-visible:ring-[#B6F36B] active:scale-[0.97] sm:min-h-8 sm:px-3',
                i === index ? 'bg-[#B6F36B] text-[#141414]' : 'text-white/70 hover:text-white',
              )}
            >
              {item.nav}
            </button>
          ))}
        </nav>

        <StrokeTransition
          transitionKey={page.id}
          direction={direction}
          duration={duration}
          color={color}
          className="size-full"
        >
          <section className={cn('grid size-full place-items-center', page.bg)}>
            <h2 className="text-center text-4xl leading-[1.05] font-medium tracking-tight sm:text-6xl">
              {page.title[0]}
              <br />
              {page.title[1]}
            </h2>
          </section>
        </StrokeTransition>
      </div>
    </DemoPage>
  )
}
