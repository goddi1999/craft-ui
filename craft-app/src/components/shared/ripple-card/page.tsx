import { useRef } from 'react'

import {
  DemoAction,
  DemoSettings,
  DemoSlider,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import {
  HoloButton,
  RippleCard,
  RippleTrigger,
  type RippleCardHandle,
} from '@/components/ui/ripple-card'

const DEFAULTS = { bend: 16, fringe: 0.22, blur: 7, glow: 0.85, speed: 1 }

const PROPS: DemoPropDoc[] = [
  { name: 'bend', type: 'number', default: '16', description: 'How far the content bends, in px.' },
  {
    name: 'fringe',
    type: 'number',
    default: '0.22',
    description: 'How far red and blue part where it bends, 0 to 1.',
  },
  { name: 'blur', type: 'number', default: '7', description: 'Blur inside the ring, in px.' },
  { name: 'glow', type: 'number', default: '0.85', description: 'Strength of its light, 0 to 1.' },
  { name: 'speed', type: 'number', default: '1', description: '2 takes half the time.' },
  {
    name: 'handleRef',
    type: 'Ref<{ ripple(from) }>',
    description: 'Starts a ripple from code, at an element or a point of the viewport.',
  },
  {
    name: 'RippleTrigger',
    type: "ComponentProps<'button'>",
    description: 'A button inside the card that a ring starts from. It stays sharp above it.',
  },
  {
    name: 'HoloButton',
    type: "ComponentProps<'button'>",
    description: 'A pill that turns holographic under the pointer.',
  },
]

/** The face on the round button: a head and closed eyes in soft light. */
function Portrait() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" className="size-full rounded-full">
      <defs>
        <linearGradient id="ripple-portrait-ground" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#a4b1f5" />
          <stop offset="0.5" stopColor="#c9b3ee" />
          <stop offset="1" stopColor="#8fa0ea" />
        </linearGradient>
        <radialGradient id="ripple-portrait-face" cx="0.4" cy="0.3" r="0.9">
          <stop stopColor="#ffe4e4" />
          <stop offset="1" stopColor="#dba4c4" />
        </radialGradient>
      </defs>
      <rect width="48" height="48" fill="url(#ripple-portrait-ground)" />
      <ellipse cx="24" cy="44" rx="15" ry="9" fill="url(#ripple-portrait-face)" />
      <ellipse cx="24" cy="23" rx="11.5" ry="14" fill="url(#ripple-portrait-face)" />
      <path
        d="M17 24.5q2.4 1.7 4.6 0M26.4 24.5q2.4 1.7 4.6 0M22 31q2 1.4 4 0"
        fill="none"
        stroke="#a06a93"
        strokeWidth="1.1"
        strokeLinecap="round"
      />
    </svg>
  )
}

export function RippleCardPage() {
  const settings = useDemoSettings(DEFAULTS)
  const card = useRef<RippleCardHandle>(null)
  const trigger = useRef<HTMLButtonElement>(null)

  return (
    <DemoPage
      eyebrow="ui / ripple-card"
      title="Ripple Card"
      description="Press the portrait: the text is drawn towards it, then a ring of light runs over the card and everything in it bends, blurs and parts into colours. The card stays a real one underneath. The button below turns holographic under the pointer."
      previewClassName="dark bg-[#101011] text-foreground"
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoSlider
            label="Bend"
            value={settings.values.bend}
            onValueChange={(next) => settings.set('bend', next)}
            min={0}
            max={40}
            step={1}
            unit="px"
          />
          <DemoSlider
            label="Colour fringe"
            value={settings.values.fringe}
            onValueChange={(next) => settings.set('fringe', next)}
            min={0}
            max={1}
            step={0.05}
          />
          <DemoSlider
            label="Blur"
            value={settings.values.blur}
            onValueChange={(next) => settings.set('blur', next)}
            min={0}
            max={16}
            step={1}
            unit="px"
          />
          <DemoSlider
            label="Glow"
            value={settings.values.glow}
            onValueChange={(next) => settings.set('glow', next)}
            min={0}
            max={1}
            step={0.05}
          />
          <DemoSlider
            label="Speed"
            value={settings.values.speed}
            onValueChange={(next) => settings.set('speed', next)}
            min={0.25}
            max={2}
            step={0.25}
            unit="×"
          />
          <DemoAction onClick={() => trigger.current && card.current?.ripple(trigger.current)}>
            Ripple
          </DemoAction>
        </DemoSettings>
      }
      docs={{
        paths: ['src/components/ui/ripple-card/', 'src/components/ui/wave-transition/'],
        usage: toUsageSnippet({
          component: 'RippleCard',
          from: '@/components/ui/ripple-card',
          imports: ['RippleTrigger', 'HoloButton'],
          props: settings.values,
          defaults: DEFAULTS,
          children: '<RippleTrigger aria-label="Send a ripple">…</RippleTrigger>',
        }),
        props: PROPS,
      }}
    >
      <div className="flex w-full justify-center py-8">
        <RippleCard
          handleRef={card}
          {...settings.values}
          className="w-full max-w-md bg-[#212123] p-7 text-[#f3f2f0]"
        >
          <div className="flex items-start justify-between">
            <p className="pt-1 text-sm font-medium">About</p>
            <RippleTrigger
              ref={trigger}
              aria-label="Send a ripple"
              className="-mt-2 -mr-2 size-12 border-2 border-white/80 shadow-[0_6px_14px_rgb(0_0_0/0.45)] focus-visible:ring-white"
            >
              <Portrait />
            </RippleTrigger>
          </div>
          <h2 className="mt-5 font-serif text-2xl leading-tight tracking-tight text-balance">
            I’m Noa, a designer who works between motion, sound and print.
          </h2>
          <div className="mt-4 flex flex-col gap-3 text-sm leading-relaxed text-[#c3c2c6]">
            <p>
              Most of my ideas start as a noise. The snap of a lid or the hum of a lift tells me how
              fast something should move, and when it should stop.
            </p>
            <p>
              I collect ticket stubs, seed packets and labels from fruit crates. They hang over my
              desk, sorted by the colour they seem to have when I close my eyes.
            </p>
          </div>
          <div className="mt-6 flex items-center gap-5">
            <p className="text-sm font-medium">Get in touch</p>
            <HoloButton>Book a call</HoloButton>
          </div>
        </RippleCard>
      </div>
    </DemoPage>
  )
}
