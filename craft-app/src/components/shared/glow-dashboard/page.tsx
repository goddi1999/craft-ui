import { useState } from 'react'

import {
  DemoAction,
  DemoControlGroup,
  DemoSettings,
  DemoSlider,
  DemoSwatches,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { GlowDashboard } from '@/components/ui/glow-dashboard'
import { GLOW_VARIANTS, type GlowVariant } from '@/components/ui/glow-reveal'
import { GLOW_TONES, type GlowTone } from '@/lib/colors'

const VARIANT_NAMES: Record<GlowVariant, string> = {
  sweep: 'Sweep',
  trace: 'Trace',
  wave: 'Wave',
}

const DEFAULTS = { variant: 'sweep' as GlowVariant, tone: 'azure' as GlowTone, speed: 1 }

const SWATCHES = Object.fromEntries(
  Object.entries(GLOW_TONES).map(([name, tone]) => [name, tone.beam]),
) as Record<GlowTone, string>

const union = (names: readonly string[]) => names.map((name) => `'${name}'`).join(' | ')

const PROPS: DemoPropDoc[] = [
  {
    name: 'variant',
    type: union(GLOW_VARIANTS),
    default: "'sweep'",
    description:
      'sweep lights the outline of each block, wipes its content in and sends a leaning beam across, row by row. trace runs a point of light once around the edge. wave sends one beam across the whole page and builds what it touches.',
  },
  {
    name: 'tone',
    type: union(Object.keys(GLOW_TONES)),
    default: "'azure'",
    description: 'Colour of the light, from `GLOW_TONES` in `@/lib/colors`.',
  },
  {
    name: 'speed',
    type: 'number',
    default: '1',
    description: 'Tempo. 1 is 4.6 s for the whole page with sweep, 0.5 is half as fast.',
  },
  {
    name: 'playKey',
    type: 'number',
    default: '0',
    description: 'Change it to build the page again.',
  },
]

export function GlowDashboardPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { variant, tone, speed } = settings.values
  const [plays, setPlays] = useState(0)

  const usage = toUsageSnippet({
    component: 'GlowDashboard',
    from: '@/components/ui/glow-dashboard',
    props: { variant, tone, speed },
    defaults: DEFAULTS,
  })

  return (
    <DemoPage
      eyebrow="ui / glow-dashboard"
      title="Glow Dashboard"
      description="A dashboard that builds itself out of light. Each block starts as a soft glow that sharpens into its outline while the content is wiped in, then a beam crosses it and the light goes out. Choose a beam per card, a light that runs around the edge, or one wave across the page. The arrow on a card plays that card alone."
      layout="fullscreen"
      previewClassName="mx-auto max-w-6xl px-4"
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoControlGroup
            title="Light"
            options={GLOW_VARIANTS}
            value={variant}
            onChange={(next) => settings.set('variant', next)}
            format={(option) => VARIANT_NAMES[option]}
          />
          <DemoSwatches
            label="Colour"
            colors={SWATCHES}
            value={tone}
            onChange={(next) => settings.set('tone', next)}
          />
          <DemoSlider
            label="Speed"
            value={speed}
            onValueChange={(next) => settings.set('speed', next)}
            min={0.25}
            max={1.5}
            step={0.05}
            unit="x"
          />
          <DemoAction onClick={() => setPlays((count) => count + 1)}>Replay</DemoAction>
        </DemoSettings>
      }
      docs={{
        paths: [
          'src/components/ui/glow-dashboard/',
          'src/components/ui/glow-reveal/',
          'src/lib/colors.ts',
        ],
        usage,
        props: PROPS,
      }}
    >
      <GlowDashboard
        variant={variant}
        tone={tone}
        speed={speed}
        playKey={plays}
        className="overflow-hidden rounded-2xl border border-border"
      />
    </DemoPage>
  )
}
