import { useState } from 'react'

import { DemoSettings, DemoSlider, DemoSwitch, useDemoSettings } from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { EasingRings, type EasingRingsCurve } from '@/components/ui/easing-rings'

const DEFAULTS = { spokes: 56, rings: 11, slowdown: 1, autoPlay: true }

const PROPS: DemoPropDoc[] = [
  { name: 'defaultCurve', type: "'linear' | 'ease-in' | 'ease-out' | 'ease-in-out'", default: "'ease-out'", description: 'Curve selected first.' },
  { name: 'autoPlay', type: 'boolean', default: 'true', description: 'Play the full intro once the stage scrolls into view.' },
  { name: 'spokes', type: 'number', default: '56', description: 'Spokes around the disc.' },
  { name: 'rings', type: 'number', default: '11', description: 'Arrows on each spoke: equal steps in time from the rim to the centre.' },
  { name: 'slowdown', type: 'number', default: '1', description: 'Multiplies every duration; 2 plays at half speed.' },
  { name: 'onCurveChange', type: '(curve) => void', description: 'Called when a curve is picked.' },
  { name: 'className', type: 'string', description: 'Merged onto the root.' },
]

const LABELS: Record<EasingRingsCurve, string> = {
  linear: 'Linear: the same speed all the way, so every arrow matches.',
  'ease-in': 'Ease in: slow from the rim, fastest at the centre.',
  'ease-out': 'Ease out: fastest at the rim, settling slowly into the centre.',
  'ease-in-out': 'Ease in-out: slow at both ends, fastest halfway in.',
}

export function EasingRingsPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { spokes, rings, slowdown, autoPlay } = settings.values
  const [curve, setCurve] = useState<EasingRingsCurve>('ease-out')

  const usage = toUsageSnippet({
    component: 'EasingRings',
    from: '@/components/ui/easing-rings',
    props: { spokes, rings, slowdown, autoPlay },
    defaults: { spokes: 56, rings: 11, slowdown: 1, autoPlay: true },
  })

  return (
    <DemoPage
      eyebrow="ui / easing-rings"
      title="Easing Rings"
      description="An easing visualiser. Arrows drop onto a radius using the chosen curve, the floor tilts into an ellipse, and a card shaped like the curve’s speed sweeps once round the axis, leaving a radial field behind it. Time runs from the rim to the centre; each arrow’s length and colour, cyan to violet, is the speed at that moment. Pick another curve and the card sweeps round again, re-colouring the field as it passes."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoSlider label="Spokes" value={spokes} min={16} max={80} step={4} onValueChange={(next) => settings.set('spokes', next)} />
          <DemoSlider label="Arrows per spoke" value={rings} min={5} max={16} step={1} onValueChange={(next) => settings.set('rings', next)} />
          <DemoSlider label="Slow motion" value={slowdown} min={1} max={4} step={0.5} unit="×" onValueChange={(next) => settings.set('slowdown', next)} />
          <DemoSwitch label="Play intro on load" checked={autoPlay} onCheckedChange={(next) => settings.set('autoPlay', next)} />
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/easing-rings/'], usage, props: PROPS }}
    >
      <div data-testid="stage" className="flex w-full max-w-[34rem] flex-col items-center gap-3">
        <EasingRings spokes={spokes} rings={rings} slowdown={slowdown} autoPlay={autoPlay} onCurveChange={setCurve} />
        <p className="m-0 min-h-5 text-center text-xs text-muted-foreground">{LABELS[curve]}</p>
      </div>
    </DemoPage>
  )
}
