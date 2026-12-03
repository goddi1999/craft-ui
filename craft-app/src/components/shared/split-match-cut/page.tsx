import { useState } from 'react'

import {
  DemoControlGroup,
  DemoSettings,
  DemoSlider,
  DemoSwitch,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { SplitMatchCut, type SplitMatchCutClip } from '@/components/ui/split-match-cut'

// shots whose horizon sits at the same height, so each cut reads as one movement
const CLIPS: SplitMatchCutClip[] = [
  { src: '/lightbox/6-640w.webp', alt: 'A city skyline over a river at dusk' },
  { src: '/lightbox/7-640w.webp', alt: 'A lit bridge over a river under a purple sky' },
  { src: '/lightbox/3-640w.webp', alt: 'Limestone peaks over a still lake' },
  { src: '/lightbox/1-640w.webp', alt: 'A boat in a turquoise bay between cliffs' },
  { src: '/lightbox/2-640w.webp', alt: 'A tunnel of trees over green water' },
]

const RATIOS = ['16:9', '1:1', '9:16'] as const
const RATIO_VALUE: Record<(typeof RATIOS)[number], number> = { '16:9': 16 / 9, '1:1': 1, '9:16': 9 / 16 }

const DEFAULTS = { seam: 50, autoPlay: true, hold: 1400, seamLine: false, ratio: '16:9' as (typeof RATIOS)[number] }
const COMPONENT_DEFAULTS = { seam: 0.5, autoPlay: true, hold: 1400, seamLine: false }

const PROPS: DemoPropDoc[] = [
  { name: 'clips', type: 'SplitMatchCutClip[]', description: '{ src?, background?, alt, position? } per shot. A src ending in .mp4 plays as a muted looping video.' },
  { name: 'seam', type: 'number', default: '0.5', description: 'Where the seam rests, 0 (left) to 1 (right).' },
  { name: 'autoPlay', type: 'boolean', default: 'true', description: 'Run the loop. Off, the seam can be dragged or moved with the arrow keys.' },
  { name: 'hold', type: 'number', default: '1400', description: 'Milliseconds both halves hold side by side before the handover.' },
  { name: 'ratio', type: 'number', description: 'Width / height. Leave out to fill the parent, e.g. inside a card.' },
  { name: 'seamLine', type: 'boolean', default: 'false', description: 'Draw a hairline on the seam.' },
  { name: 'onCut', type: '(index) => void', description: 'Called with the index of the shot on the left after each cut.' },
  { name: 'onSeamChange', type: '(seam) => void', description: 'Called while the seam is dragged or moved with the keys.' },
]

export function SplitMatchCutPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { seam, autoPlay, hold, seamLine, ratio } = settings.values
  const [shot, setShot] = useState(0)

  const usage = toUsageSnippet({
    component: 'SplitMatchCut',
    from: '@/components/ui/split-match-cut',
    props: {
      clips: { expression: 'clips' },
      seam: seam / 100,
      autoPlay,
      hold,
      seamLine,
      ratio: { expression: ratio.replace(':', ' / ') },
    },
    defaults: COMPONENT_DEFAULTS,
  })

  return (
    <DemoPage
      eyebrow="ui / split-match-cut"
      title="Split Match Cut"
      description="The match-cut split screen from short-form edits: the left half is one shot, the right half the next, split by a hard seam. The next shot slides in from the right, both halves hold, then the seam wipes across and hands the frame over, in a loop. Pause it to drag the seam."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoSlider label="Seam" value={seam} onValueChange={(next) => settings.set('seam', next)} min={10} max={90} unit="%" />
          <DemoSlider label="Hold" value={hold} onValueChange={(next) => settings.set('hold', next)} min={400} max={4000} step={100} unit="ms" />
          <DemoSwitch label="Auto-play" checked={autoPlay} onCheckedChange={(next) => settings.set('autoPlay', next)} />
          <DemoSwitch label="Seam line" checked={seamLine} onCheckedChange={(next) => settings.set('seamLine', next)} />
          <DemoControlGroup title="Ratio" options={RATIOS} value={ratio} onChange={(next) => settings.set('ratio', next)} />
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/split-match-cut/'], usage, props: PROPS }}
    >
      <div data-testid="stage" className="flex w-full flex-col items-center gap-3">
        <SplitMatchCut
          clips={CLIPS}
          seam={seam / 100}
          autoPlay={autoPlay}
          hold={hold}
          seamLine={seamLine}
          ratio={RATIO_VALUE[ratio]}
          onCut={setShot}
          className={ratio === '9:16' ? 'w-[15rem] rounded-2xl' : ratio === '1:1' ? 'w-[22rem] rounded-2xl' : 'w-[28rem] max-w-full rounded-2xl'}
        />
        <p className="m-0 h-5 text-sm text-muted-foreground">
          {autoPlay ? `Shot ${shot + 1} of ${CLIPS.length}` : 'Drag the seam or use the arrow keys'}
        </p>
      </div>
    </DemoPage>
  )
}
