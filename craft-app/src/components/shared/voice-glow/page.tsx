import { AudioLines, ChevronDown, Mic, Plus, X } from 'lucide-react'
import { useEffect, useState } from 'react'

import { DemoControlGroup, DemoSettings, useDemoSettings } from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import {
  GLOW_LOOKS,
  VoiceGlow,
  useMicrophone,
  type VoiceGlowColor,
  type VoiceGlowState,
} from '@/components/ui/voice-glow'
import { cn } from '@/lib/utils'

import { demoVoice } from './demo-voice'

const SOURCES = ['demo', 'microphone', 'thinking', 'manual'] as const
type Source = (typeof SOURCES)[number]
const SOURCE_NAMES: Record<Source, string> = {
  demo: 'Demo voice',
  microphone: 'Microphone',
  thinking: 'Thinking',
  manual: 'By hand',
}

const TYPES = ['chat', 'phone'] as const
const TYPE_NAMES = { chat: 'Chat input', phone: 'Phone' } as const
const LOOK_NAMES = { pixel: 'Squares', soft: 'Soft light' } as const

const PALETTES: Record<string, VoiceGlowColor[] | undefined> = {
  All: undefined,
  Warm: ['amber', 'orange', 'coral', 'red', 'rose', 'pink'],
  Cool: ['mint', 'cyan', 'blue', 'indigo', 'purple', 'lavender'],
  Garden: ['lime', 'green', 'turquoise', 'moss', 'amber'],
}
const PALETTE_NAMES = Object.keys(PALETTES)
const LEVELS = [0, 25, 50, 75, 100] as const
const TRANSCRIPT = 'Set a timer for ten minutes and remind me to water the plants'
const WORD_MS = 320

const DEFAULTS = {
  source: 'demo' as Source,
  type: 'chat' as (typeof TYPES)[number],
  look: 'pixel' as (typeof GLOW_LOOKS)[number],
  palette: 'All',
  level: 75 as (typeof LEVELS)[number],
}

const PROPS: DemoPropDoc[] = [
  {
    name: 'state',
    type: "'idle' | 'listening' | 'thinking'",
    description:
      'listening rises with the voice, thinking sweeps from side to side, idle is dark. Left out, it listens while there is a stream or a level.',
  },
  {
    name: 'stream',
    type: 'MediaStream | null',
    description:
      'A microphone stream, as useMicrophone().stream gives it. Its loudness drives the glow.',
  },
  {
    name: 'level',
    type: 'number | (() => number)',
    description:
      'The loudness from 0 to 1, if it does not come from a stream. A function is asked every frame.',
  },
  {
    name: 'look',
    type: "'pixel' | 'soft'",
    default: "'pixel'",
    description: 'Small squares, or a smooth light.',
  },
  {
    name: 'colors',
    type: 'VoiceGlowColor[]',
    default: 'GLOW_COLORS',
    description: 'Our colour names, from left to right. The row drifts slowly.',
  },
  {
    name: 'glowHeight',
    type: 'number',
    default: '56',
    description: 'How high the glow can get, in px.',
  },
  {
    name: 'children',
    type: 'ReactNode',
    description: 'What the glow sits under: a chat input, a phone screen.',
  },
]

const ROUND =
  'grid size-9 shrink-0 place-items-center rounded-full bg-background text-foreground/80 shadow-xs outline-none transition-[transform,color] duration-150 ease-out active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-ring [@media(hover:hover)_and_(pointer:fine)]:hover:text-foreground'

const now = () => performance.now() / 1000

export function VoiceGlowPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { source, type, look, palette, level } = settings.values
  const microphone = useMicrophone()
  const [on, setOn] = useState(true)
  const [words, setWords] = useState(0)

  const thinking = on && source === 'thinking'
  const state: VoiceGlowState = !on ? 'idle' : thinking ? 'thinking' : 'listening'
  const hint = !on ? 'Ask me anything…' : thinking ? 'Thinking…' : 'Listening…'
  const total = TRANSCRIPT.split(' ').length

  // the phone writes down what the demo voice "says", word by word
  useEffect(() => {
    if (state !== 'listening' || type !== 'phone') return
    const timer = window.setInterval(
      () => setWords((count) => (count >= total ? 1 : count + 1)),
      WORD_MS,
    )
    return () => window.clearInterval(timer)
  }, [state, type, total])

  const handleSource = (next: Source) => {
    settings.set('source', next)
    setOn(true)
    if (next === 'microphone') void microphone.start()
    else microphone.stop()
  }

  const handleMic = () => {
    setOn(true)
    if (source === 'microphone') void microphone.start()
  }

  const handleClose = () => {
    setOn(false)
    microphone.stop()
  }

  const glow = {
    state,
    look,
    colors: PALETTES[palette],
    stream: source === 'microphone' ? microphone.stream : null,
    level:
      source === 'manual' ? level / 100 : source === 'demo' ? () => demoVoice(now()) : undefined,
  }

  const buttons = on ? (
    <>
      <button
        type="button"
        aria-label="Microphone on"
        aria-pressed
        className={ROUND}
        onClick={handleMic}
      >
        <Mic className="size-4" />
      </button>
      <button type="button" aria-label="Stop listening" className={ROUND} onClick={handleClose}>
        <X className="size-4" />
      </button>
    </>
  ) : (
    <button type="button" aria-label="Speak" className={ROUND} onClick={handleMic}>
      <AudioLines className="size-4" />
    </button>
  )

  const usage = toUsageSnippet({
    component: 'VoiceGlow',
    from: '@/components/ui/voice-glow',
    props: {
      stream: { expression: 'microphone.stream' },
      look,
      children: { expression: '<ChatInput />' },
    },
    defaults: DEFAULTS,
  })

  return (
    <DemoPage
      eyebrow="ui / voice-glow"
      title="Voice Glow"
      description="A glow of colours that rises with your voice from the bottom of a chat input or a phone screen, then sweeps from side to side while the answer is thought through. Drawn on a canvas in small squares or as a soft light, in our own colours. Try the demo voice, your microphone, or set the loudness by hand. After the Voice library by Jakub Antalik."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoControlGroup
            title="Source"
            options={SOURCES}
            value={source}
            onChange={handleSource}
            format={(option) => SOURCE_NAMES[option]}
          />
          <DemoControlGroup
            title="Type"
            options={TYPES}
            value={type}
            onChange={(next) => settings.set('type', next)}
            format={(option) => TYPE_NAMES[option]}
          />
          <DemoControlGroup
            title="Look"
            options={GLOW_LOOKS}
            value={look}
            onChange={(next) => settings.set('look', next)}
            format={(option) => LOOK_NAMES[option]}
          />
          <DemoControlGroup
            title="Colours"
            options={PALETTE_NAMES}
            value={palette}
            onChange={(next) => settings.set('palette', next)}
          />
          {source === 'manual' ? (
            <DemoControlGroup
              title="Loudness"
              options={LEVELS}
              value={level}
              onChange={(next) => settings.set('level', next)}
              format={(option) => `${option} %`}
            />
          ) : null}
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/voice-glow/'], usage, props: PROPS }}
    >
      <div className="flex w-full flex-col items-center gap-3">
        {type === 'chat' ? (
          <VoiceGlow {...glow} className="w-full max-w-md rounded-3xl bg-muted">
            <div className="flex flex-col gap-4 p-3">
              <p className="px-2 pt-1 text-sm text-muted-foreground">{hint}</p>
              <div className="flex items-center gap-2">
                <button type="button" aria-label="Add a file" className={ROUND}>
                  <Plus className="size-4" />
                </button>
                <span className="ml-auto flex h-9 items-center gap-1 rounded-full bg-background px-3 text-sm shadow-xs">
                  Agent <ChevronDown className="size-3.5 text-muted-foreground" />
                </span>
                {buttons}
              </div>
            </div>
          </VoiceGlow>
        ) : (
          <VoiceGlow
            {...glow}
            glowHeight={110}
            className="h-[26rem] w-full max-w-[17rem] rounded-[2.5rem] bg-muted"
          >
            <div className="flex h-full flex-col justify-end gap-8 p-5 pb-16">
              <p
                className={cn(
                  'min-h-12 text-center text-sm text-balance',
                  !on && 'text-muted-foreground',
                )}
              >
                {state === 'listening' ? TRANSCRIPT.split(' ').slice(0, words).join(' ') : hint}
              </p>
              <div className="flex items-center gap-2">
                <span className="mr-auto flex h-9 items-center gap-1 rounded-full bg-background px-3 text-xs shadow-xs">
                  Agent <ChevronDown className="size-3 text-muted-foreground" />
                </span>
                {buttons}
              </div>
            </div>
          </VoiceGlow>
        )}
        <p role="status" className="min-h-5 text-xs text-muted-foreground">
          {microphone.error ? `Microphone: ${microphone.error}` : null}
        </p>
      </div>
    </DemoPage>
  )
}
