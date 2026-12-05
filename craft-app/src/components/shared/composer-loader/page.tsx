import { ArrowUp, Square } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'

import {
  DemoControlGroup,
  DemoSettings,
  DemoSlider,
  DemoSwitch,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { ComposerLoader, type ComposerLoaderColors } from '@/components/ui/composer-loader'
import { cn } from '@/lib/utils'

const PALETTES = {
  aurora: ['#5eead4', '#46baec', '#e633a4', '#00faa7'],
  sunset: ['#fb923c', '#f43f5e', '#a855f7', '#facc15'],
  ocean: ['#22d3ee', '#3b82f6', '#6366f1', '#2dd4bf'],
  citrus: ['#a3e635', '#facc15', '#fb923c', '#34d399'],
} satisfies Record<string, ComposerLoaderColors>

type PaletteName = keyof typeof PALETTES

const PALETTE_NAMES = Object.keys(PALETTES) as PaletteName[]

// roughly how long a short agent reply takes to come back
const REPLY_MS = 4000

const DEFAULTS = {
  active: true,
  speed: 4.5,
  arc: 120,
  bloom: 16,
  taper: 0,
  reverse: false,
  palette: 'aurora' as PaletteName,
}

const COMPONENT_DEFAULTS = {
  active: true,
  speed: 4.5,
  arc: 120,
  bloom: 16,
  taper: 0,
  reverse: false,
}

const PROPS: DemoPropDoc[] = [
  {
    name: 'children',
    type: 'ReactNode',
    description: 'The composer. It must not paint its own background.',
  },
  {
    name: 'active',
    type: 'boolean',
    default: 'true',
    description: 'Shows the light; fades in and out over 450 ms. Flip it while awaiting a reply.',
  },
  {
    name: 'colors',
    type: '[string, string, string, string]',
    default: 'aurora',
    description: 'Four `#rrggbb` colours spread across the pill left to right.',
  },
  { name: 'speed', type: 'number', default: '4.5', description: 'Seconds per full lap.' },
  {
    name: 'arc',
    type: 'number',
    default: '120',
    description: 'Band length, degrees of the 360° lap.',
  },
  {
    name: 'bloom',
    type: 'number',
    default: '16',
    description: 'How far the bloom bleeds inward, px.',
  },
  { name: 'bloomStrength', type: 'number', default: '0.3', description: 'Bloom layer opacity.' },
  { name: 'intensity', type: 'number', default: '0.7', description: 'Overall light opacity.' },
  {
    name: 'line',
    type: 'number',
    default: '2.5',
    description: 'Crisp line width, px; the glow scales with it.',
  },
  {
    name: 'taper',
    type: 'number',
    default: '0',
    description: 'Fade the band ends instead of cutting them, 0–1.',
  },
  { name: 'reverse', type: 'boolean', default: 'false', description: 'Travel counter-clockwise.' },
  { name: 'radius', type: 'number', default: 'pill', description: 'Corner radius, px.' },
  { name: 'bloomOnly', type: 'boolean', default: 'false', description: 'Draw only the soft wash.' },
  {
    name: 'surface',
    type: 'boolean',
    default: 'true',
    description: 'Paint the card surface behind the light.',
  },
  {
    name: 'blend',
    type: "CSSProperties['mixBlendMode']",
    description: 'Blend mode of the light layer.',
  },
  {
    name: 'offset',
    type: 'number',
    default: '0',
    description: 'Shift the band along the lap, 0–1.',
  },
  { name: 'className', type: 'string', description: 'Merged onto the root.' },
]

export function ComposerLoaderPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { active, speed, arc, bloom, taper, reverse, palette } = settings.values
  const [draft, setDraft] = useState('')
  const [isWaiting, setIsWaiting] = useState(false)

  useEffect(() => {
    if (!isWaiting) return
    const timer = window.setTimeout(() => setIsWaiting(false), REPLY_MS)
    return () => window.clearTimeout(timer)
  }, [isWaiting])

  const isLit = active || isWaiting
  const canSend = draft.trim().length > 0

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (isWaiting) {
      setIsWaiting(false)
      return
    }
    if (!canSend) return
    setDraft('')
    setIsWaiting(true)
  }

  const usage = toUsageSnippet({
    component: 'ComposerLoader',
    from: '@/components/ui/composer-loader',
    props: {
      active: { expression: 'isWaitingForReply' },
      colors: palette === 'aurora' ? undefined : { expression: JSON.stringify(PALETTES[palette]) },
      speed,
      arc,
      bloom,
      taper,
      reverse,
    },
    defaults: COMPONENT_DEFAULTS,
    children: '<Composer className="bg-transparent" />',
  })

  return (
    <DemoPage
      eyebrow="ui / composer-loader"
      title="Composer Loader"
      description="An iridescent band of light that orbits a chat composer while the agent works, with a soft bloom bleeding inward from the rim. Type a message and send it to light the composer for a few seconds. Adapted from BoardUI (MIT)."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoSwitch
            label="Active"
            checked={active}
            onCheckedChange={(next) => settings.set('active', next)}
          />
          <DemoSlider
            label="Speed"
            value={speed}
            onValueChange={(next) => settings.set('speed', next)}
            min={1.5}
            max={10}
            step={0.5}
            unit="s"
          />
          <DemoSlider
            label="Arc"
            value={arc}
            onValueChange={(next) => settings.set('arc', next)}
            min={30}
            max={300}
            step={10}
            unit="°"
          />
          <DemoSlider
            label="Bloom"
            value={bloom}
            onValueChange={(next) => settings.set('bloom', next)}
            min={0}
            max={32}
            unit="px"
          />
          <DemoSlider
            label="Taper"
            value={taper}
            onValueChange={(next) => settings.set('taper', next)}
            min={0}
            max={1}
            step={0.05}
          />
          <DemoSwitch
            label="Reverse"
            checked={reverse}
            onCheckedChange={(next) => settings.set('reverse', next)}
          />
          <DemoControlGroup
            title="Colours"
            options={PALETTE_NAMES}
            value={palette}
            onChange={(next) => settings.set('palette', next)}
            format={(name) => (
              <span className="flex items-center gap-2 capitalize">
                <span
                  aria-hidden
                  className="size-3 rounded-full"
                  style={{ background: `linear-gradient(90deg, ${PALETTES[name].join(', ')})` }}
                />
                {name}
              </span>
            )}
          />
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/composer-loader/'], usage, props: PROPS }}
    >
      <div className="flex w-full max-w-xl flex-col items-center gap-4">
        <ComposerLoader
          active={isLit}
          colors={PALETTES[palette]}
          speed={speed}
          arc={arc}
          bloom={bloom}
          taper={taper}
          reverse={reverse}
          className="w-full"
        >
          <form onSubmit={handleSubmit} className="flex h-14 items-center gap-2 pr-2 pl-5">
            <label htmlFor="composer-loader-demo-input" className="sr-only">
              Message
            </label>
            <input
              id="composer-loader-demo-input"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              disabled={isWaiting}
              autoComplete="off"
              placeholder={isWaiting ? 'Thinking…' : 'Ask anything'}
              className="min-w-0 flex-1 bg-transparent text-[15px] text-foreground outline-none placeholder:text-muted-foreground disabled:cursor-default"
            />
            <button
              type="submit"
              disabled={!canSend && !isWaiting}
              aria-label={isWaiting ? 'Stop waiting' : 'Send message'}
              className={cn(
                'grid size-10 shrink-0 place-items-center rounded-full bg-foreground text-background outline-none',
                'transition-[transform,opacity] duration-150 ease-out focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card',
                'active:scale-[0.97] disabled:opacity-30 disabled:active:scale-100 motion-reduce:active:scale-100',
              )}
            >
              {isWaiting ? (
                <Square className="size-3.5 fill-current" strokeWidth={0} aria-hidden />
              ) : (
                <ArrowUp className="size-[18px]" strokeWidth={2.4} aria-hidden />
              )}
            </button>
          </form>
        </ComposerLoader>
        <p className="text-xs text-muted-foreground" aria-live="polite">
          {isWaiting ? 'Waiting for a reply…' : 'Press Enter or the send button to light it up.'}
        </p>
      </div>
    </DemoPage>
  )
}
