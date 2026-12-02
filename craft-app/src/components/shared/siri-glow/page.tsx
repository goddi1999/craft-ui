import { AnimatePresence, motion } from 'motion/react'
import { Mic } from 'lucide-react'
import { useEffect, useState } from 'react'

import { DemoAction, DemoSettings, DemoSlider, useDemoSettings } from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { PhoneFrame } from '@/components/ui/phone-frame'
import { SiriGlow } from '@/components/ui/siri-glow'

const DEFAULTS = { thickness: 8, speed: 6, hold: 5 }

const PROPS: DemoPropDoc[] = [
  { name: 'active', type: 'boolean', description: 'Turning it on plays the wash and starts the edge glow; off fades it out.' },
  { name: 'colors', type: 'string[]', default: 'pink, orange, gold, blue, cyan, purple', description: 'Colours spread round the edge, in order.' },
  { name: 'thickness', type: 'number', default: '0.08', description: 'Soft band width as a share of the shorter side (0.04–0.3).' },
  { name: 'speed', type: 'number', default: '6', description: 'Seconds for the colours to travel once round.' },
  { name: 'onExitComplete', type: '() => void', description: 'Called after the fade-out finishes.' },
  { name: 'className', type: 'string', description: 'Merged onto the overlay; it fills its relative parent.' },
]

const LINES = ['w-3/4', 'w-full', 'w-5/6', 'w-2/3']

export function SiriGlowPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { thickness, speed, hold } = settings.values
  const [active, setActive] = useState(false)

  // the assistant listens for a few seconds, then lets go
  useEffect(() => {
    if (!active) return
    const timer = window.setTimeout(() => setActive(false), hold * 1000)
    return () => window.clearTimeout(timer)
  }, [active, hold])

  const usage = toUsageSnippet({
    component: 'SiriGlow',
    from: '@/components/ui/siri-glow',
    props: { active: { expression: 'listening' }, thickness: thickness / 100, speed },
    defaults: { thickness: 0.08, speed: 6 },
  })

  return (
    <DemoPage
      eyebrow="ui / siri-glow"
      title="Siri Glow"
      description="The assistant edge glow: a wash of pink, orange, blue and purple floods in from the side, drains into a band round the screen edges that flows and breathes, then fades when it lets go. Tap the mic (or Activate) to start it."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoSlider label="Thickness" value={thickness} min={4} max={30} unit="%" onValueChange={(next) => settings.set('thickness', next)} />
          <DemoSlider label="Flow" value={speed} min={2} max={14} step={0.5} unit="s" onValueChange={(next) => settings.set('speed', next)} />
          <DemoSlider label="Listen for" value={hold} min={2} max={12} unit="s" onValueChange={(next) => settings.set('hold', next)} />
          <DemoAction onClick={() => setActive((value) => !value)}>{active ? 'Stop' : 'Activate'}</DemoAction>
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/siri-glow/'], usage, props: PROPS }}
    >
      <div data-testid="stage" className="flex justify-center">
        <PhoneFrame time="9:41" className="p-0">
          <div className="flex flex-1 flex-col px-6 pt-4 pb-10">
            <p className="m-0 text-xs font-medium tracking-wide text-muted-foreground uppercase">Wednesday</p>
            <h3 className="m-0 mt-1 text-2xl font-semibold tracking-tight">Good evening</h3>
            <div className="mt-6 space-y-2.5 rounded-2xl bg-muted/60 p-4">
              {LINES.map((width) => (
                <div key={width} className={`h-2.5 rounded-full bg-foreground/10 ${width}`} />
              ))}
            </div>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <div className="aspect-square rounded-2xl bg-muted/60" />
              <div className="aspect-square rounded-2xl bg-muted/60" />
            </div>

            <div className="mt-auto flex flex-col items-center gap-3">
              <AnimatePresence>
                {active ? (
                  <motion.p
                    key="listening"
                    initial={{ opacity: 0, transform: 'translateY(6px)' }}
                    animate={{ opacity: 1, transform: 'translateY(0px)' }}
                    exit={{ opacity: 0, transition: { duration: 0.2 } }}
                    transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1], delay: 0.25 }}
                    className="m-0 text-sm text-muted-foreground"
                    aria-live="polite"
                  >
                    Listening…
                  </motion.p>
                ) : null}
              </AnimatePresence>
              <button
                type="button"
                aria-pressed={active}
                aria-label={active ? 'Stop listening' : 'Start listening'}
                onClick={() => setActive((value) => !value)}
                className="grid size-12 place-items-center rounded-full bg-foreground text-background shadow-lg transition-transform duration-150 ease-out outline-none active:scale-95 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                <Mic className="size-5" />
              </button>
            </div>
          </div>
          <SiriGlow active={active} thickness={thickness / 100} speed={speed} />
        </PhoneFrame>
      </div>
    </DemoPage>
  )
}
