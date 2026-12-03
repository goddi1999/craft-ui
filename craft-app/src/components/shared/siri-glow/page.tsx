import { AnimatePresence, motion } from 'motion/react'
import { Mic } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

import {
  DemoAction,
  DemoControlGroup,
  DemoSettings,
  DemoSlider,
  DemoSwitch,
  DemoTextField,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { BrowserWindow } from '@/components/ui/mock-browser-window'
import { PhoneFrame } from '@/components/ui/phone-frame'
import { SIRI_GLOW_COLOR_NAMES, SiriGlow, type SiriGlowColorName } from '@/components/ui/siri-glow'

const DEFAULTS = { thickness: 8, speed: 10, hold: 5 }

type Screen = 'phone' | 'browser'
const SCREENS: Screen[] = ['phone', 'browser']
const SCREEN_LABELS: Record<Screen, string> = { phone: 'Phone', browser: 'Browser' }

const PROPS: DemoPropDoc[] = [
  { name: 'active', type: 'boolean', description: 'Turning it on plays the ripple and starts the edge glow; off fades it out.' },
  { name: 'contentRef', type: 'RefObject<HTMLElement>', description: 'The screen content. The ripple passes over a lit, slightly magnified copy of it; without it the ripple is light only.' },
  { name: 'origin', type: '{ x: number; y: number }', default: '{ x: 100, y: 35 }', description: 'Where the light starts, as a percentage of the screen (the side button by default).' },
  { name: 'color', type: "'rainbow' | 'ink' | 'brown' | 'red' | 'orange' | 'amber' | 'green' | 'turquoise' | 'blue' | 'purple' | 'pink' | 'grey' | 'cream' | 'coral' | 'rose' | 'orchid' | 'indigo' | 'navy' | 'cyan' | 'lime' | 'moss' | 'pine' | 'plum' | 'slate' | 'sand' | string", default: "'rainbow'", description: 'The iOS rainbow, a studio palette colour, or any CSS colour (spread into lighter and deeper steps so it still flows).' },
  { name: 'colors', type: 'string[]', description: 'Exact colours round the edge, clockwise from the top. Overrides color.' },
  { name: 'thickness', type: 'number', default: '0.08', description: 'Resting band width as a share of the shorter side (0.04–0.3).' },
  { name: 'speed', type: 'number', default: '10', description: 'Seconds for the colours to drift once round.' },
  { name: 'onExitComplete', type: '() => void', description: 'Called after the fade-out finishes.' },
  { name: 'className', type: 'string', description: 'Merged onto the overlay; it fills its relative parent and takes its corner radius.' },
]

const LINES = ['w-3/4', 'w-full', 'w-5/6', 'w-2/3']

function MicButton({ active, onToggle }: { active: boolean; onToggle: () => void }) {
  return (
    <div className="flex flex-col items-center gap-3">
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
        onClick={onToggle}
        className="grid size-12 place-items-center rounded-full bg-foreground text-background shadow-lg transition-transform duration-150 ease-out outline-none active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      >
        <Mic className="size-5" />
      </button>
    </div>
  )
}

export function SiriGlowPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { thickness, speed, hold } = settings.values
  const [active, setActive] = useState(false)
  const [screen, setScreen] = useState<Screen>('phone')
  const [color, setColor] = useState<SiriGlowColorName>('rainbow')
  const [customColor, setCustomColor] = useState('')
  const [stayOn, setStayOn] = useState(false)
  const glowColor = customColor.trim() || color
  const contentRef = useRef<HTMLDivElement>(null)
  const toggle = () => setActive((value) => !value)

  // the assistant listens for a few seconds, then lets go
  useEffect(() => {
    if (!active || stayOn) return
    const timer = window.setTimeout(() => setActive(false), hold * 1000)
    return () => window.clearTimeout(timer)
  }, [active, hold, stayOn])

  const usage = toUsageSnippet({
    component: 'SiriGlow',
    from: '@/components/ui/siri-glow',
    props: { active: { expression: 'listening' }, contentRef: { expression: 'screenRef' }, color: glowColor, thickness: thickness / 100, speed },
    defaults: { color: 'rainbow', thickness: 0.08, speed: 10 },
  })

  const glow = <SiriGlow active={active} color={glowColor} thickness={thickness / 100} speed={speed} contentRef={contentRef} />

  return (
    <DemoPage
      eyebrow="ui / siri-glow"
      title="Siri Glow"
      description="The assistant edge glow from iOS 18: light ripples out from the side button, lifting the screen content as it passes, then settles into a band of gold, pink, blue and purple round the rounded edges that drifts and breathes, and fades when it lets go. Tap the mic (or Activate); switch Screen to see it on a desktop browser."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoControlGroup
            title="Screen"
            options={SCREENS}
            value={screen}
            onChange={(next) => {
              setActive(false)
              setScreen(next)
            }}
            format={(value) => SCREEN_LABELS[value]}
          />
          <DemoControlGroup
            title="Colour"
            options={SIRI_GLOW_COLOR_NAMES}
            value={color}
            onChange={(next) => {
              setColor(next)
              setCustomColor('')
            }}
          />
          <DemoTextField label="Custom colour" value={customColor} onValueChange={setCustomColor} placeholder="#7c3aed or oklch(…)" />
          <DemoSlider label="Thickness" value={thickness} min={4} max={30} unit="%" onValueChange={(next) => settings.set('thickness', next)} />
          <DemoSlider label="Drift" value={speed} min={3} max={20} step={0.5} unit="s" onValueChange={(next) => settings.set('speed', next)} />
          <DemoSwitch label="Stay on" checked={stayOn} onCheckedChange={setStayOn} />
          <DemoSlider label="Listen for" value={hold} min={2} max={12} unit="s" onValueChange={(next) => settings.set('hold', next)} />
          <DemoAction onClick={toggle}>{active ? 'Stop' : 'Activate'}</DemoAction>
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/siri-glow/'], usage, props: PROPS }}
    >
      <div data-testid="stage" className="flex w-full justify-center">
        {screen === 'phone' ? (
          <PhoneFrame time="9:41" className="p-0">
            <div ref={contentRef} className="flex flex-1 flex-col px-6 pt-4 pb-10">
              <p className="m-0 text-xs font-medium tracking-wide text-muted-foreground uppercase">Wednesday</p>
              <h3 className="m-0 mt-1 text-2xl font-semibold tracking-tight">Good evening</h3>
              <div className="mt-6 space-y-2.5 rounded-2xl bg-muted/60 p-4">
                {LINES.map((width) => (
                  <div key={width} className={`h-2.5 rounded-full bg-foreground/10 ${width}`} />
                ))}
              </div>
              <div className="mt-3 grid grid-cols-2 gap-3">
                <div className="aspect-square rounded-2xl bg-gradient-to-br from-amber-200 to-rose-300" />
                <div className="aspect-square rounded-2xl bg-gradient-to-br from-sky-200 to-indigo-300" />
              </div>
              <div className="mt-auto">
                <MicButton active={active} onToggle={toggle} />
              </div>
            </div>
            {glow}
          </PhoneFrame>
        ) : (
          <div className="relative w-full max-w-4xl rounded-2xl">
            <BrowserWindow className="w-full max-w-none mask-none" size="xl" headerStyle="full" url="https://example.com/assistant">
              <div ref={contentRef} className="flex h-full flex-col gap-4 p-8">
                <p className="m-0 text-xs font-medium tracking-wide text-muted-foreground uppercase">Wednesday</p>
                <h3 className="m-0 text-3xl font-semibold tracking-tight">Good evening</h3>
                <div className="grid flex-1 grid-cols-3 gap-4">
                  <div className="col-span-2 space-y-3 rounded-2xl bg-muted/60 p-6">
                    {LINES.map((width) => (
                      <div key={width} className={`h-3 rounded-full bg-foreground/10 ${width}`} />
                    ))}
                  </div>
                  <div className="grid gap-4">
                    <div className="rounded-2xl bg-gradient-to-br from-amber-200 to-rose-300" />
                    <div className="rounded-2xl bg-gradient-to-br from-sky-200 to-indigo-300" />
                  </div>
                </div>
                <MicButton active={active} onToggle={toggle} />
              </div>
            </BrowserWindow>
            {glow}
          </div>
        )}
      </div>
    </DemoPage>
  )
}
