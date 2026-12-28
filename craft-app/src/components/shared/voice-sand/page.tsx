import { useEffect, useState } from 'react'

import {
  DemoAction,
  DemoControlGroup,
  DemoSettings,
  DemoSlider,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import {
  SAND_GRAINS,
  SANDS,
  VoiceSand,
  type VoiceSandColor,
  type VoiceSandGrain,
} from '@/components/ui/voice-sand'

const SPOKEN = 'Remind me to call Maya tomorrow morning, then book a quiet table for two.'.split(
  ' ',
)
const COLORS = Object.keys(SANDS) as VoiceSandColor[]
const DEFAULTS = {
  grain: 'glyph' as VoiceSandGrain,
  color: 'white' as VoiceSandColor,
  loudness: 0.6,
}
/** Ms before the first word, and between two words. */
const PAUSE = 1000
const WORD = 380

const PROPS: DemoPropDoc[] = [
  {
    name: 'transcript',
    type: 'string',
    description: 'What was understood so far. New words are blown in from the pile.',
  },
  {
    name: 'listening',
    type: 'boolean',
    description: 'The microphone is on. When it goes off, the pile falls flat.',
  },
  {
    name: 'level',
    type: 'number | (() => number)',
    default: '0.4',
    description: 'Loudness from 0 to 1, or a function that is asked every frame.',
  },
  {
    name: 'grain',
    type: SAND_GRAINS.map((name) => `'${name}'`).join(' | '),
    default: "'glyph'",
    description: 'What the pile is made of.',
  },
  {
    name: 'color',
    type: COLORS.map((name) => `'${name}'`).join(' | '),
    default: "'white'",
    description: 'The colour of the sand. Graphite brings a light panel.',
  },
  { name: 'placeholder', type: 'string', default: "'Listening…'", description: 'Before a word.' },
  {
    name: 'onToggle',
    type: '() => void',
    description: 'The round button, which stops and starts. Left out, there is none.',
  },
  { name: '...props', type: "ComponentProps<'div'>", description: 'Any other div attribute.' },
]

export function VoiceSandPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { grain, color, loudness } = settings.values
  const [listening, setListening] = useState(true)
  const [words, setWords] = useState(0)

  useEffect(() => {
    if (!listening) return
    const done = words >= SPOKEN.length
    const timer = window.setTimeout(
      () => (done ? setListening(false) : setWords(words + 1)),
      words === 0 || done ? PAUSE : WORD,
    )
    return () => window.clearTimeout(timer)
  }, [listening, words])

  const handleToggle = () => {
    if (!listening) setWords(0)
    setListening(!listening)
  }

  // a stand-in for a voice: syllables that come and go
  const toLevel = () => {
    const time = performance.now() / 1000
    const syllable = Math.abs(Math.sin(time * 4.7)) * (0.6 + 0.4 * Math.sin(time * 1.9))
    return loudness * (0.35 + 0.95 * syllable)
  }

  return (
    <DemoPage
      eyebrow="ui / voice-sand"
      title="Voice Sand"
      description="A dictation panel with a pile of sand that rises and leans with the voice. For each word its grains are blown up to the text, and the letters sharpen out of the dust. When you stop, the pile falls flat. This demo plays a sample voice."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoControlGroup
            title="Grain"
            options={SAND_GRAINS}
            value={grain}
            onChange={(next) => settings.set('grain', next)}
          />
          <DemoControlGroup
            title="Sand"
            options={COLORS}
            value={color}
            onChange={(next) => settings.set('color', next)}
            format={(name) => SANDS[name].title}
          />
          <DemoSlider
            label="Loudness"
            value={loudness}
            onValueChange={(next) => settings.set('loudness', next)}
            min={0}
            max={1}
            step={0.05}
          />
          <DemoAction
            onClick={() => {
              setWords(0)
              setListening(true)
            }}
          >
            Speak again
          </DemoAction>
        </DemoSettings>
      }
      docs={{
        paths: ['src/components/ui/voice-sand/'],
        usage: toUsageSnippet({
          component: 'VoiceSand',
          from: '@/components/ui/voice-sand',
          props: {
            transcript: { expression: 'transcript' },
            listening: { expression: 'listening' },
            level: { expression: 'getLevel' },
            grain,
            color,
            onToggle: { expression: 'toggle' },
          },
          defaults: { grain: 'glyph', color: 'white' },
        }),
        props: PROPS,
      }}
    >
      <div className="flex w-full justify-center py-12">
        <VoiceSand
          transcript={SPOKEN.slice(0, words).join(' ')}
          listening={listening}
          level={toLevel}
          grain={grain}
          color={color}
          onToggle={handleToggle}
        />
      </div>
    </DemoPage>
  )
}
