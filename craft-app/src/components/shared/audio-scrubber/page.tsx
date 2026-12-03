import { useState } from 'react'

import { DemoAction, DemoSettings, DemoSlider, useDemoSettings } from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { AudioScrubber } from '@/components/ui/audio-scrubber'

const DEFAULTS = { duration: 30 }

const PROPS: DemoPropDoc[] = [
  { name: 'duration', type: 'number', default: '30', description: 'Length of the clip in seconds.' },
  { name: 'defaultTime', type: 'number', default: '0', description: 'Starting position in seconds.' },
  { name: 'defaultPlaying', type: 'boolean', default: 'false', description: 'Start playing on mount.' },
  { name: 'onSeek', type: '(time: number) => void', description: 'Called on every seek: drag, click or keyboard.' },
  { name: 'onPlayingChange', type: '(playing: boolean) => void', description: 'Called from the play / pause button.' },
  { name: 'onMutedChange', type: '(muted: boolean) => void', description: 'Called from the volume button.' },
  { name: 'label', type: 'string', default: "'Seek'", description: 'Accessible name of the position slider.' },
  { name: 'className', type: 'string', description: 'Merged onto the wrapper.' },
]

export function AudioScrubberPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { duration } = settings.values
  const [replay, setReplay] = useState(0)

  const usage = toUsageSnippet({
    component: 'AudioScrubber',
    from: '@/components/ui/audio-scrubber',
    props: { duration, defaultPlaying: true, onSeek: { expression: '(t) => (audio.currentTime = t)' } },
    defaults: DEFAULTS,
  })

  return (
    <DemoPage
      eyebrow="ui / audio-scrubber"
      title="Audio Scrubber"
      description="A dark audio pill with play / pause, a thin track and a mute button. Press and drag the track and the pill grows: the icons blur away, the track reaches both edges and thickens, and elapsed and remaining time appear above it. Drag past the ends and the track stretches; let go and it collapses."
      previewClassName="min-h-[20rem] bg-[#111111]"
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoSlider label="Duration" value={duration} min={10} max={180} step={5} unit="s" onValueChange={(next) => settings.set('duration', next)} />
          <DemoAction onClick={() => setReplay((count) => count + 1)}>Restart</DemoAction>
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/audio-scrubber/'], usage, props: PROPS }}
    >
      <div data-testid="stage" className="flex flex-col items-center">
        <AudioScrubber key={`${duration}-${replay}`} duration={duration} defaultTime={duration * 0.3} defaultPlaying />
      </div>
    </DemoPage>
  )
}
