import { useMemo, useState } from 'react'

import { DemoSettings, DemoSlider, useDemoSettings } from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { ramp, SwatchRamp } from '@/components/ui/swatch-ramp'

const DEFAULTS = { threshold: 120, travel: 88, rotate: -5, count: 12, hue: 0, saturation: 0 }

const PROPS: DemoPropDoc[] = [
  { name: 'swatches', type: 'RampSwatch[]', default: 'ramp()', description: '{ color, label } for each swatch, darkest first. ramp({ count, hue, saturation, from, to }) builds an HSL run.' },
  { name: 'title', type: 'string', default: "'greys.'", description: 'Heading above the ramp; an empty string hides it.' },
  { name: 'threshold', type: 'number', default: '120', description: 'How far from the pointer, in pixels, a swatch still lifts.' },
  { name: 'travel', type: 'number', default: '88', description: 'How far the nearest swatch rises, in pixels.' },
  { name: 'rotate', type: 'number', default: '-5', description: 'Tilt of the nearest swatch, in degrees.' },
  { name: 'height / step', type: 'number', default: '64 / 52', description: 'Resting strip height and the step between swatches.' },
  { name: 'onSelect', type: '(swatch, index) => void', description: 'Called on click, Enter or Space.' },
]

export function SwatchRampPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { threshold, travel, rotate, count, hue, saturation } = settings.values
  const [picked, setPicked] = useState<string | null>(null)
  const swatches = useMemo(() => ramp({ count, hue, saturation }), [count, hue, saturation])
  const title = saturation === 0 ? 'greys.' : 'tints.'

  const usage = toUsageSnippet({
    component: 'SwatchRamp',
    from: '@/components/ui/swatch-ramp',
    props: {
      swatches: { expression: `ramp({ count: ${count}, hue: ${hue}, saturation: ${saturation} })` },
      threshold,
      travel,
      rotate,
    },
    defaults: { threshold: 120, travel: 88, rotate: -5 },
  })

  return (
    <DemoPage
      eyebrow="ui / swatch-ramp"
      title="Swatch Ramp"
      description="A ramp of overlapping colour swatches. The swatch under the pointer rises into a taller, tilted card that shows its value, and its neighbours step up with it, less the further they sit. Arrow keys walk the ramp; click or Enter picks a swatch."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoSlider label="Threshold" value={threshold} min={40} max={240} step={4} unit="px" onValueChange={(next) => settings.set('threshold', next)} />
          <DemoSlider label="Travel" value={travel} min={20} max={140} step={2} unit="px" onValueChange={(next) => settings.set('travel', next)} />
          <DemoSlider label="Rotate" value={rotate} min={-12} max={12} step={1} unit="°" onValueChange={(next) => settings.set('rotate', next)} />
          <DemoSlider label="Count" value={count} min={5} max={14} onValueChange={(next) => settings.set('count', next)} />
          <DemoSlider label="Hue" value={hue} min={0} max={360} step={5} unit="°" onValueChange={(next) => settings.set('hue', next)} />
          <DemoSlider label="Saturation" value={saturation} min={0} max={100} step={5} unit="%" onValueChange={(next) => settings.set('saturation', next)} />
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/swatch-ramp/'], usage, props: PROPS }}
    >
      <div
        data-testid="stage"
        className="flex w-full flex-col items-center gap-5 overflow-x-auto rounded-2xl bg-black px-4 pt-10 pb-8"
      >
        <SwatchRamp
          swatches={swatches}
          title={title}
          threshold={threshold}
          travel={travel}
          rotate={rotate}
          onSelect={(swatch) => setPicked(swatch.label)}
        />
        <p className="m-0 h-5 self-start pl-2 font-mono text-xs text-white/50" aria-live="polite">
          {picked ? `Picked ${picked}` : 'Hover the ramp'}
        </p>
      </div>
    </DemoPage>
  )
}
