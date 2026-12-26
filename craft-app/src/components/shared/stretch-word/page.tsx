import { useState } from 'react'

import {
  DemoAction,
  DemoControlGroup,
  DemoSettings,
  DemoSlider,
  DemoSwitch,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import {
  StretchWord,
  type StretchWordItem,
  type StretchWordTone,
  type StretchWordVariant,
} from '@/components/ui/stretch-word'

const TEXTS = ['good ideas', 'curiosity', 'play']
const MIXED: StretchWordItem[] = [
  { text: TEXTS[0], tone: 'lime' },
  { text: TEXTS[1], tone: 'pink', variant: 'deep' },
  { text: TEXTS[2], tone: 'blue' },
]

const COLORS = ['mixed', 'lime', 'green', 'teal', 'blue', 'violet', 'pink', 'orange'] as const
const VARIANTS = ['solid', 'deep'] as const
const SPEEDS = [0.25, 0.5, 1, 2] as const

const COMPONENT_DEFAULTS = {
  tone: 'lime' as StretchWordTone,
  variant: 'solid' as StretchWordVariant,
  autoPlay: true,
  interval: 2500,
  animated: true,
  speed: 1 as (typeof SPEEDS)[number],
}

const DEFAULTS = { ...COMPONENT_DEFAULTS, tone: 'mixed' as (typeof COLORS)[number] }

const PROPS: DemoPropDoc[] = [
  {
    name: 'words',
    type: '(string | StretchWordItem)[]',
    description:
      'Take turns in the chip. An item is { text, tone?, variant? }, so a word can bring its own colour. Renders nothing when empty.',
  },
  {
    name: 'index',
    type: 'number',
    description: 'Index of the word showing, when you control it. Wraps around the list.',
  },
  {
    name: 'defaultIndex',
    type: 'number',
    default: '0',
    description: 'Index of the first word when uncontrolled.',
  },
  {
    name: 'onIndexChange',
    type: '(index: number) => void',
    description: 'Called with the next index when the timer changes the word.',
  },
  {
    name: 'autoPlay',
    type: 'boolean',
    default: 'true',
    description: 'Change to the next word by itself.',
  },
  {
    name: 'interval',
    type: 'number',
    default: '2500',
    description: 'How long each word stays, in ms.',
  },
  {
    name: 'tone',
    type: "'lime' | 'green' | 'teal' | 'blue' | 'violet' | 'pink' | 'orange'",
    default: "'lime'",
    description: 'Colour of words that do not bring their own.',
  },
  {
    name: 'variant',
    type: "'solid' | 'deep'",
    default: "'solid'",
    description: 'Bright chip with dark text, or dark chip with bright text.',
  },
  {
    name: 'animated',
    type: 'boolean',
    default: 'true',
    description: 'Stretch to the new width. When off, or with reduced motion, words just cut.',
  },
  {
    name: 'speed',
    type: 'number',
    default: '1',
    description: 'Speed of the stretch: 2 is twice as fast.',
  },
  {
    name: 'className',
    type: 'string',
    description: 'Merged onto the outer span. The chip takes its size from the text around it.',
  },
  {
    name: 'data-state',
    type: "'idle' | 'stretching'",
    description:
      'Set on the outer span for styling and tests, next to data-index, data-tone and data-variant.',
  },
]

export function StretchWordPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { tone, variant, autoPlay, interval, animated, speed } = settings.values
  const [index, setIndex] = useState(0)
  const mixed = tone === 'mixed'
  const colors = mixed ? {} : { tone, variant }

  const usage = toUsageSnippet({
    component: 'StretchWord',
    from: '@/components/ui/stretch-word',
    props: { words: { expression: 'words' }, ...colors, autoPlay, interval, animated, speed },
    defaults: COMPONENT_DEFAULTS,
  })

  return (
    <DemoPage
      eyebrow="ui / stretch-word"
      title="Stretch Word"
      description="A highlighted word in a headline that keeps changing. The next one cuts in at the width of the last, letters squeezed or pulled, then springs to its own width while the rest of the line follows."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoControlGroup
            title="Tone"
            options={COLORS}
            value={tone}
            onChange={(next) => settings.set('tone', next)}
          />
          {!mixed && (
            <DemoControlGroup
              title="Variant"
              options={VARIANTS}
              value={variant}
              onChange={(next) => settings.set('variant', next)}
            />
          )}
          <DemoSwitch
            label="Stretch"
            checked={animated}
            onCheckedChange={(next) => settings.set('animated', next)}
          />
          {animated && (
            <DemoControlGroup
              title="Speed"
              options={SPEEDS}
              value={speed}
              onChange={(next) => settings.set('speed', next)}
              format={(option) => `${option}×`}
            />
          )}
          <DemoSwitch
            label="Change by itself"
            checked={autoPlay}
            onCheckedChange={(next) => settings.set('autoPlay', next)}
          />
          {autoPlay && (
            <DemoSlider
              label="Interval"
              value={interval}
              onValueChange={(next) => settings.set('interval', next)}
              min={600}
              max={5000}
              step={100}
              unit="ms"
            />
          )}
          <DemoAction onClick={() => setIndex((current) => (current + 1) % TEXTS.length)}>
            Next word
          </DemoAction>
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/stretch-word/'], usage, props: PROPS }}
    >
      <p className="w-[9.6em] max-w-full text-[length:min(52px,7.4vw)] leading-[1.06] font-semibold tracking-[-0.04em]">
        Make more room for
        <br />
        <StretchWord
          words={mixed ? MIXED : TEXTS}
          {...colors}
          index={index}
          onIndexChange={setIndex}
          autoPlay={autoPlay}
          interval={interval}
          animated={animated}
          speed={speed}
        />{' '}
        at work.
      </p>
    </DemoPage>
  )
}
